#!/usr/bin/env node
/**
 * Sync the website's SDK facts from the SDK repository's web manifest.
 *
 * Usage:
 *   node scripts/sync-from-sdk.mjs                # regenerate the TS module from public/web-manifest.json
 *   node scripts/sync-from-sdk.mjs --check        # fail if public/web-manifest.json or the TS module is stale
 *   node scripts/sync-from-sdk.mjs --manifest P   # import an SDK manifest: write public copy (verbatim) + TS
 *   node scripts/sync-from-sdk.mjs --out P        # override the TS output path
 *
 * public/web-manifest.json is the committed, servable copy of
 * ../popopx-embedded/generated/web-manifest.json. The generated TS module is
 * committed too, so site builds and CI checks never need an SDK checkout;
 * `npm run sync:sdk:from-sdk` re-imports the SDK file when it is available.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_COPY = resolve(ROOT, "public/web-manifest.json");
const DEFAULT_OUT = resolve(ROOT, "src/content/generated/sdk-manifest.ts");
const STATUS_FILE = resolve(ROOT, "src/content/ecosystem-status.json");
const STATUS_SCHEMA = "popopx-ecosystem-status/1";

const REQUIRED_BOARDS = ["esp32s3", "stm32f407", "stm32h563", "nrf52840", "rp2040"];
const TIERS = ["minimal", "recommended", "full"];
const STATUSES = ["reference", "contract", "custom"];
const MOBILE_VERIFICATION_LEVELS = ["compile_and_simulated"];
const HARDWARE_MATRIX_SCHEMA = 1;
const HARDWARE_LEVELS = ["compile_verified", "host_simulated", "hardware_pending"];
const HARDWARE_LANES = [
  "offer",
  "session",
  "d2d",
  "credential",
  "crl_legacy",
  "crl_fragments",
  "receipts",
];
const REQUIRED_WIRE_INTS = [
  "wire_version",
  "frame_header_len",
  "max_frame_size",
  "max_payload",
  "plaintext_max_bytes",
  "session_seq_len",
  "aead_tag_len",
  "bind_len",
  "credential_header_len",
  "credential_max_size",
  "credential_max_label",
  "sig_len",
  "credential_min_size",
  "replay_window",
  "max_ttl",
  "max_routes",
  "max_links",
  "max_peers",
  "topic_max_len",
  "rx_queue_bytes",
  "bcast_dedup_slots",
  "ota_max_publishers",
  "rekey_tombstone_frames",
];
const WIRE_OBJECTS = {
  crl: ["header_len", "entry_len", "max_entries", "slot_max_size", "struct_bytes"],
  pairing: ["offer_len", "replay_slots"],
  advertise: ["interval_ms", "lifetime_ms", "rate_max", "rate_window_ms"],
  handshake: ["m1", "m2", "m3"],
};

function parseArgs(argv) {
  const opts = { check: false, manifest: null, out: DEFAULT_OUT };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") opts.check = true;
    else if (arg === "--manifest") opts.manifest = resolve(argv[++i] ?? "");
    else if (arg.startsWith("--manifest=")) opts.manifest = resolve(arg.slice("--manifest=".length));
    else if (arg === "--out") opts.out = resolve(argv[++i] ?? "");
    else if (arg.startsWith("--out=")) opts.out = resolve(arg.slice("--out=".length));
    else if (arg === "--help" || arg === "-h") {
      console.log("usage: node scripts/sync-from-sdk.mjs [--check] [--manifest PATH] [--out PATH]");
      process.exit(0);
    } else {
      fail(`unknown argument: ${arg}`);
    }
  }
  return opts;
}

function fail(message) {
  console.error(`sync-from-sdk: ${message}`);
  process.exit(1);
}

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isInt = (value) => Number.isInteger(value);
const isPosInt = (value) => isInt(value) && value > 0;
const isHttps = (value) => /^https:\/\//.test(value ?? "");

function assert(condition, message, errors) {
  if (!condition) errors.push(message);
}

function isBilingual(value) {
  return isObject(value) && isText(value.en) && isText(value.zh);
}

function validateHardwareMatrix(manifest, errors) {
  const matrix = manifest.hardware_matrix;
  assert(isObject(matrix), "hardware_matrix must be an object", errors);
  if (!isObject(matrix)) return;

  assert(matrix.schema_version === HARDWARE_MATRIX_SCHEMA, `hardware_matrix.schema_version must be ${HARDWARE_MATRIX_SCHEMA}`, errors);
  assert(/^[0-9a-f]{7,40}$/.test(matrix.sdk_commit ?? ""), "hardware_matrix.sdk_commit must be a git SHA", errors);
  if (isObject(manifest.ci)) {
    assert(
      matrix.sdk_commit === manifest.ci.measured_sdk_commit,
      "hardware_matrix.sdk_commit must equal ci.measured_sdk_commit (budget baseline)",
      errors,
    );
  }

  const levels = matrix.verification_levels;
  assert(isObject(levels), "hardware_matrix.verification_levels must be an object", errors);
  if (isObject(levels)) {
    assert(
      Object.keys(levels).sort().join(",") === [...HARDWARE_LEVELS].sort().join(","),
      `hardware_matrix.verification_levels must contain exactly ${HARDWARE_LEVELS.join(", ")}`,
      errors,
    );
    for (const level of HARDWARE_LEVELS) {
      assert(isBilingual(levels[level]), `hardware_matrix.verification_levels.${level} needs en and zh text`, errors);
    }
  }

  const boards = matrix.boards;
  assert(Array.isArray(boards), "hardware_matrix.boards must be an array", errors);
  if (Array.isArray(boards)) {
    const ids = boards.map((board) => board?.id);
    assert(
      [...ids].sort().join(",") === [...REQUIRED_BOARDS].sort().join(","),
      `hardware_matrix.boards must cover exactly ${REQUIRED_BOARDS.join(", ")}`,
      errors,
    );
    for (const board of boards) {
      if (!isObject(board)) {
        errors.push("each hardware_matrix board must be an object");
        continue;
      }
      assert(isText(board.label), `hardware_matrix board ${board.id ?? "?"} needs a label`, errors);
      assert(HARDWARE_LEVELS.includes(board.level), `hardware_matrix board ${board.id ?? "?"} has an unknown level`, errors);
      assert(HARDWARE_LEVELS.includes(board.on_device), `hardware_matrix board ${board.id ?? "?"} has an unknown on_device level`, errors);
      assert(isText(board.ci_job), `hardware_matrix board ${board.id ?? "?"} needs a ci_job`, errors);
      assert(isText(board.ci_step), `hardware_matrix board ${board.id ?? "?"} needs a ci_step`, errors);
      assert(isText(board.runbook), `hardware_matrix board ${board.id ?? "?"} needs a runbook path`, errors);
      assert(
        Array.isArray(board.evidence) && board.evidence.length > 0 && board.evidence.every(isText),
        `hardware_matrix board ${board.id ?? "?"} needs a non-empty evidence path list`,
        errors,
      );
    }
    const boardIds = new Set(ids);

    const combinations = matrix.combinations;
    assert(Array.isArray(combinations) && combinations.length > 0, "hardware_matrix.combinations must be a non-empty array", errors);
    if (Array.isArray(combinations)) {
      for (const combo of combinations) {
        if (!isObject(combo)) {
          errors.push("each hardware_matrix combination must be an object");
          continue;
        }
        assert(isText(combo.id), "hardware_matrix combination needs an id", errors);
        assert(boardIds.has(combo.device), `hardware_matrix combination ${combo.id ?? "?"} names an unknown device`, errors);
        assert(isBilingual(combo.label), `hardware_matrix combination ${combo.id ?? "?"} needs en and zh labels`, errors);
        assert(
          Array.isArray(combo.evidence) && combo.evidence.length > 0 && combo.evidence.every(isText),
          `hardware_matrix combination ${combo.id ?? "?"} needs a non-empty evidence path list`,
          errors,
        );
        assert(isObject(combo.lanes), `hardware_matrix combination ${combo.id ?? "?"} needs lanes`, errors);
        if (isObject(combo.lanes)) {
          assert(
            Object.keys(combo.lanes).sort().join(",") === [...HARDWARE_LANES].sort().join(","),
            `hardware_matrix combination ${combo.id ?? "?"} must carry the ${HARDWARE_LANES.length} known lanes`,
            errors,
          );
          for (const lane of HARDWARE_LANES) {
            const entry = combo.lanes[lane];
            assert(isObject(entry), `hardware_matrix ${combo.id ?? "?"}.${lane} must be an object`, errors);
            if (!isObject(entry)) continue;
            assert(HARDWARE_LEVELS.includes(entry.level), `hardware_matrix ${combo.id ?? "?"}.${lane} has an unknown level`, errors);
            assert(isBilingual(entry.note), `hardware_matrix ${combo.id ?? "?"}.${lane} needs en and zh notes`, errors);
          }
        }
      }
    }
  }

  const evidence = matrix.evidence;
  assert(isObject(evidence), "hardware_matrix.evidence must be an object", errors);
  if (isObject(evidence)) {
    assert(Array.isArray(evidence.ci_runs) && evidence.ci_runs.length > 0, "hardware_matrix.evidence.ci_runs must be a non-empty array", errors);
    if (Array.isArray(evidence.ci_runs)) {
      for (const run of evidence.ci_runs) {
        assert(isObject(run), "each ci_run must be an object", errors);
        if (!isObject(run)) continue;
        assert(/^[0-9a-f]{7,40}$/.test(run.commit ?? ""), "ci_run.commit must be a git SHA", errors);
        assert(isPosInt(run.id), "ci_run.id must be a positive integer", errors);
        assert(isBilingual(run.proves), `ci_run ${run.commit ?? "?"} needs en and zh proves text`, errors);
      }
    }
    assert(
      Array.isArray(evidence.host_tests) && evidence.host_tests.length > 0,
      "hardware_matrix.evidence.host_tests must be a non-empty array",
      errors,
    );
    if (Array.isArray(evidence.host_tests)) {
      for (const test of evidence.host_tests) {
        assert(isObject(test), "each host_test must be an object", errors);
        if (!isObject(test)) continue;
        assert(isText(test.suite), "host_test.suite must be a non-empty string", errors);
        assert(isPosInt(test.checks), "host_test.checks must be a positive integer", errors);
        assert(test.failures === 0, "host_test.failures must be 0 for a green ledger", errors);
        assert(isText(test.where), "host_test.where must be a non-empty string", errors);
      }
    }
    assert(Array.isArray(evidence.hardware_runs), "hardware_matrix.evidence.hardware_runs must be an array (empty until a real run exists)", errors);
  }
}

function validate(manifest) {
  const errors = [];
  assert(isObject(manifest), "manifest must be a JSON object", errors);
  if (!isObject(manifest)) return errors;

  assert(manifest.schema === "popopx-web-manifest/1", "schema must be popopx-web-manifest/1", errors);

  const product = manifest.product;
  assert(isObject(product), "product must be an object", errors);
  if (isObject(product)) {
    assert(isText(product.name), "product.name must be a non-empty string", errors);
    assert(/^\d+\.\d+\.\d+$/.test(product.version ?? ""), "product.version must look like N.N.N", errors);
    assert(isText(product.previous_version), "product.previous_version must be a non-empty string", errors);
    assert(product.previous_version !== product.version, "product.previous_version must differ from product.version", errors);
    assert(isObject(product.license), "product.license must be an object", errors);
    if (isObject(product.license)) {
      assert(product.license.spdx === "MIT", "product.license.spdx must be MIT", errors);
      assert(isText(product.license.file), "product.license.file must be a non-empty string", errors);
    }
    assert(isHttps(product.repository), "product.repository must be an https URL", errors);
    assert(isHttps(product.license_url), "product.license_url must be an https URL", errors);
  }

  const ci = manifest.ci;
  assert(isObject(ci), "ci must be an object", errors);
  if (isObject(ci)) {
    assert(isPosInt(ci.budget_run), "ci.budget_run must be a positive integer", errors);
    assert(isText(ci.measured_sdk_commit), "ci.measured_sdk_commit must be a non-empty string", errors);
    assert(isInt(ci.coverage_floor_pct) && ci.coverage_floor_pct > 0 && ci.coverage_floor_pct <= 100, "ci.coverage_floor_pct must be 1..100", errors);
  }

  const wire = manifest.wire;
  assert(isObject(wire), "wire must be an object", errors);
  if (isObject(wire)) {
    assert(isText(wire.suite), "wire.suite must be a non-empty string", errors);
    assert(isText(wire.queue_overflow_policy), "wire.queue_overflow_policy must be a non-empty string", errors);
    for (const key of REQUIRED_WIRE_INTS) {
      assert(isPosInt(wire[key]), `wire.${key} must be a positive integer`, errors);
    }
    for (const [group, keys] of Object.entries(WIRE_OBJECTS)) {
      assert(isObject(wire[group]), `wire.${group} must be an object`, errors);
      if (isObject(wire[group])) {
        for (const key of keys) {
          assert(isPosInt(wire[group][key]), `wire.${group}.${key} must be a positive integer`, errors);
        }
      }
    }
    if (REQUIRED_WIRE_INTS.every((key) => isPosInt(wire[key]))) {
      assert(wire.max_payload === wire.max_frame_size - wire.frame_header_len, "wire.max_payload must equal max_frame_size - frame_header_len", errors);
      assert(wire.plaintext_max_bytes === wire.max_payload - wire.session_seq_len - wire.aead_tag_len, "wire.plaintext_max_bytes must equal max_payload - session_seq_len - aead_tag_len", errors);
      assert(wire.credential_min_size === wire.credential_header_len + wire.sig_len, "wire.credential_min_size must equal credential_header_len + sig_len", errors);
      assert(wire.credential_max_size === wire.credential_header_len + wire.credential_max_label + wire.sig_len, "wire.credential_max_size must equal header + max_label + sig_len", errors);
    }
  }

  const boards = manifest.boards;
  assert(isObject(boards), "boards must be an object", errors);
  if (isObject(boards)) {
    const ids = Object.keys(boards).sort();
    assert(ids.join(",") === [...REQUIRED_BOARDS].sort().join(","), `boards must contain exactly ${REQUIRED_BOARDS.join(", ")}`, errors);
    for (const id of REQUIRED_BOARDS) {
      const board = boards[id];
      if (!isObject(board)) {
        errors.push(`boards.${id} must be an object`);
        continue;
      }
      assert(isText(board.label), `boards.${id}.label must be a non-empty string`, errors);
      assert(isText(board.toolchain), `boards.${id}.toolchain must be a non-empty string`, errors);
      for (const metric of ["flash", "ram"]) {
        assert(isObject(board[metric]), `boards.${id}.${metric} must be an object`, errors);
        if (!isObject(board[metric])) continue;
        for (const tier of TIERS) {
          assert(isPosInt(board[metric][tier]), `boards.${id}.${metric}.${tier} must be a positive integer`, errors);
        }
        if (TIERS.every((tier) => isPosInt(board[metric][tier]))) {
          const [minimal, recommended, full] = TIERS.map((tier) => board[metric][tier]);
          assert(minimal <= recommended && recommended <= full, `boards.${id}.${metric} must satisfy minimal <= recommended <= full`, errors);
        }
      }
    }
  }

  const labels = manifest.transport_status_labels;
  assert(isObject(labels), "transport_status_labels must be an object", errors);
  if (isObject(labels)) {
    for (const status of STATUSES) {
      const label = labels[status];
      assert(isObject(label) && isText(label.en) && isText(label.zh), `transport_status_labels.${status} needs en and zh text`, errors);
    }
  }

  const vocabulary = manifest.transport_status_vocabulary;
  assert(isObject(vocabulary), "transport_status_vocabulary must be an object", errors);
  if (isObject(vocabulary)) {
    assert(
      Object.keys(vocabulary).sort().join(",") === [...STATUSES].sort().join(","),
      `transport_status_vocabulary must contain exactly ${STATUSES.join(", ")}`,
      errors,
    );
    for (const status of STATUSES) {
      assert(isText(vocabulary[status]), `transport_status_vocabulary.${status} must be a non-empty string`, errors);
    }
  }

  const transports = manifest.transports;
  assert(Array.isArray(transports), "transports must be an array", errors);
  if (Array.isArray(transports)) {
    const ids = new Set();
    for (const entry of transports) {
      if (!isObject(entry)) {
        errors.push("each transport entry must be an object");
        continue;
      }
      assert(isText(entry.id), "transport entry id must be a non-empty string", errors);
      assert(!ids.has(entry.id), `duplicate transport id ${entry.id}`, errors);
      ids.add(entry.id);
      assert(isObject(entry.label) && isText(entry.label.en) && isText(entry.label.zh), `transport ${entry.id ?? "?"} needs en and zh labels`, errors);
      assert(isObject(entry.note) && isText(entry.note.en) && isText(entry.note.zh), `transport ${entry.id ?? "?"} needs en and zh notes`, errors);
      assert(
        Array.isArray(entry.evidence) && entry.evidence.length > 0 && entry.evidence.every(isText),
        `transport ${entry.id ?? "?"} needs a non-empty evidence path list`,
        errors,
      );
      assert(STATUSES.includes(entry.status), `transport ${entry.id ?? "?"} has unknown status`, errors);
    }
    assert(transports.some((entry) => entry?.status === "reference"), "transports need at least one reference entry", errors);
    assert(transports.some((entry) => entry?.status !== "reference"), "transports need at least one non-reference entry", errors);
  }

  const mobile = manifest.mobile_profile;
  assert(isObject(mobile), "mobile_profile must be an object", errors);
  if (isObject(mobile)) {
    const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value ?? "");
    assert(/^v\d+\.\d+$/.test(mobile.profile_version ?? ""), "mobile_profile.profile_version must look like vN.N", errors);
    assert(isUuid(mobile.service_uuid), "mobile_profile.service_uuid must be a lowercase UUID", errors);
    assert(isObject(mobile.characteristics), "mobile_profile.characteristics must be an object", errors);
    if (isObject(mobile.characteristics)) {
      for (const key of ["rx", "tx", "offer", "auth", "crl"]) {
        assert(isUuid(mobile.characteristics[key]), `mobile_profile.characteristics.${key} must be a lowercase UUID`, errors);
      }
    }
    assert(mobile.phone_role === "initiator", "mobile_profile.phone_role must be initiator", errors);
    assert(mobile.device_role === "responder", "mobile_profile.device_role must be responder", errors);
    assert(isPosInt(mobile.max_frame_bytes), "mobile_profile.max_frame_bytes must be a positive integer", errors);
    assert(isPosInt(mobile.credential_max_bytes), "mobile_profile.credential_max_bytes must be a positive integer", errors);
    assert(
      MOBILE_VERIFICATION_LEVELS.includes(mobile.verification_level),
      `mobile_profile.verification_level must be one of ${MOBILE_VERIFICATION_LEVELS.join(", ")}`,
      errors,
    );
    assert(
      mobile.crl_chunking_supported === true,
      "mobile_profile.crl_chunking_supported must be true (the site documents the v0.3 fragment protocol)",
      errors,
    );
  }

  validateHardwareMatrix(manifest, errors);

  const release = manifest.release;
  assert(isObject(release), "release must be an object", errors);
  if (isObject(release)) {
    assert(isText(release.from) && isText(release.to), "release.from/to must be non-empty strings", errors);
    assert(isText(release.kind), "release.kind must be a non-empty string", errors);
    assert(isText(release.commit), "release.commit must be a non-empty string", errors);
    if (isObject(product)) {
      assert(release.to === product.version, "release.to must equal product.version", errors);
      assert(release.from === product.previous_version, "release.from must equal product.previous_version", errors);
    }
    if (isObject(ci)) {
      assert(release.commit === ci.measured_sdk_commit, "release.commit must equal ci.measured_sdk_commit", errors);
    }
    assert(release.wire_format_unchanged === true, "release.wire_format_unchanged must be true for a security-closure release", errors);
    assert(
      Array.isArray(release.highlights_en) && release.highlights_en.length >= 4 && release.highlights_en.every(isText),
      "release.highlights_en needs at least 4 non-empty strings",
      errors,
    );
    assert(
      Array.isArray(release.highlights_zh) &&
        release.highlights_zh.length === (release.highlights_en ?? []).length &&
        release.highlights_zh.every(isText),
      "release.highlights_zh must mirror release.highlights_en",
      errors,
    );
  }

  return errors;
}

function pickBoard(board) {
  const picked = { label: board.label, toolchain: board.toolchain };
  for (const tier of TIERS) picked[tier] = { flash: board.flash[tier], ram: board.ram[tier] };
  return picked;
}

function pickHardwareMatrix(matrix) {
  const levels = {};
  for (const level of HARDWARE_LEVELS) {
    levels[level] = { en: matrix.verification_levels[level].en, zh: matrix.verification_levels[level].zh };
  }
  const boards = matrix.boards.map((board) => ({
    id: board.id,
    label: board.label,
    level: board.level,
    on_device: board.on_device,
    ci_job: board.ci_job,
    ci_step: board.ci_step,
    runbook: board.runbook,
    evidence: [...board.evidence],
  }));
  const combinations = matrix.combinations.map((combo) => {
    const lanes = {};
    for (const lane of HARDWARE_LANES) {
      lanes[lane] = {
        level: combo.lanes[lane].level,
        note: { en: combo.lanes[lane].note.en, zh: combo.lanes[lane].note.zh },
      };
    }
    return {
      id: combo.id,
      device: combo.device,
      label: { en: combo.label.en, zh: combo.label.zh },
      evidence: [...combo.evidence],
      lanes,
    };
  });
  return {
    schema_version: matrix.schema_version,
    sdk_commit: matrix.sdk_commit,
    verification_levels: levels,
    boards,
    combinations,
    evidence: {
      ci_runs: matrix.evidence.ci_runs.map((run) => ({
        commit: run.commit,
        id: run.id,
        proves: { en: run.proves.en, zh: run.proves.zh },
      })),
      host_tests: matrix.evidence.host_tests.map((test) => ({
        suite: test.suite,
        checks: test.checks,
        failures: test.failures,
        where: test.where,
      })),
      hardware_runs: [...matrix.evidence.hardware_runs],
    },
  };
}

/** Rebuild the object in a fixed key order so the emitted file is deterministic. */
function normalize(manifest) {
  const w = manifest.wire;
  const boards = {};
  for (const id of REQUIRED_BOARDS) boards[id] = pickBoard(manifest.boards[id]);
  const statusLabels = {};
  for (const status of STATUSES) {
    statusLabels[status] = { en: manifest.transport_status_labels[status].en, zh: manifest.transport_status_labels[status].zh };
  }
  const statusVocabulary = {};
  for (const status of STATUSES) statusVocabulary[status] = manifest.transport_status_vocabulary[status];
  return {
    schema: manifest.schema,
    sdk: {
      name: manifest.product.name,
      version: manifest.product.version,
      version_parts: manifest.product.version.split(".").map((part) => Number(part)),
      previous_version: manifest.product.previous_version,
      wire_version: w.wire_version,
      commit: manifest.release.commit,
      license: manifest.product.license.spdx,
      repository: manifest.product.repository,
      license_url: manifest.product.license_url,
    },
    ci: {
      budget_run: manifest.ci.budget_run,
      measured_sdk_commit: manifest.ci.measured_sdk_commit,
      coverage_floor_pct: manifest.ci.coverage_floor_pct,
    },
    protocol: {
      suite: w.suite,
      frame_header_bytes: w.frame_header_len,
      frame_max_bytes: w.max_frame_size,
      payload_max_bytes: w.max_payload,
      plaintext_max_bytes: w.plaintext_max_bytes,
      session_seq_len: w.session_seq_len,
      aead_tag_len: w.aead_tag_len,
      bind_bytes: w.bind_len,
      credential_header_bytes: w.credential_header_len,
      credential_max_bytes: w.credential_max_size,
      credential_max_label: w.credential_max_label,
      credential_min_bytes: w.credential_min_size,
      sig_len: w.sig_len,
      pairing_offer_bytes: w.pairing.offer_len,
      pair_replay_slots: w.pairing.replay_slots,
      crl_header_bytes: w.crl.header_len,
      crl_entry_bytes: w.crl.entry_len,
      crl_max_entries: w.crl.max_entries,
      crl_struct_bytes: w.crl.struct_bytes,
      crl_slot_max_bytes: w.crl.slot_max_size,
      replay_window: w.replay_window,
      max_ttl: w.max_ttl,
      max_routes: w.max_routes,
      max_links: w.max_links,
      max_peers: w.max_peers,
      topic_max_len: w.topic_max_len,
      handshake_m1_bytes: w.handshake.m1,
      handshake_m2_bytes: w.handshake.m2,
      handshake_m3_bytes: w.handshake.m3,
      rx_queue_bytes: w.rx_queue_bytes,
      bcast_dedup_slots: w.bcast_dedup_slots,
      advertise_interval_ms: w.advertise.interval_ms,
      advertise_lifetime_ms: w.advertise.lifetime_ms,
      advert_rate_max: w.advertise.rate_max,
      advert_rate_window_ms: w.advertise.rate_window_ms,
      ota_max_publishers: w.ota_max_publishers,
      rekey_tombstone_frames: w.rekey_tombstone_frames,
      queue_overflow_policy: w.queue_overflow_policy,
    },
    budgets: {
      schema: 2,
      units: "bytes",
      source: "scripts/size-budgets.json",
      boards,
    },
    transports: {
      status_labels: statusLabels,
      status_vocabulary: statusVocabulary,
      entries: manifest.transports.map((entry) => ({
        id: entry.id,
        label: { en: entry.label.en, zh: entry.label.zh },
        status: entry.status,
        note: { en: entry.note.en, zh: entry.note.zh },
        evidence: [...entry.evidence],
      })),
    },
    mobile_profile: {
      profile_version: manifest.mobile_profile.profile_version,
      service_uuid: manifest.mobile_profile.service_uuid,
      characteristics: {
        rx: manifest.mobile_profile.characteristics.rx,
        tx: manifest.mobile_profile.characteristics.tx,
        offer: manifest.mobile_profile.characteristics.offer,
        auth: manifest.mobile_profile.characteristics.auth,
        crl: manifest.mobile_profile.characteristics.crl,
      },
      phone_role: manifest.mobile_profile.phone_role,
      device_role: manifest.mobile_profile.device_role,
      max_frame_bytes: manifest.mobile_profile.max_frame_bytes,
      credential_max_bytes: manifest.mobile_profile.credential_max_bytes,
      crl_chunking_supported: manifest.mobile_profile.crl_chunking_supported,
      verification_level: manifest.mobile_profile.verification_level,
    },
    hardware_matrix: pickHardwareMatrix(manifest.hardware_matrix),
    release: {
      from: manifest.release.from,
      to: manifest.release.to,
      kind: manifest.release.kind,
      wire_format_unchanged: manifest.release.wire_format_unchanged,
      highlights_en: [...manifest.release.highlights_en],
      highlights_zh: [...manifest.release.highlights_zh],
    },
  };
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function runGit(root, args, label) {
  try {
    return execFileSync("git", ["-C", root, ...args], { encoding: "buffer", maxBuffer: 16 * 1024 * 1024 });
  } catch (error) {
    fail(`${label ?? `git ${args.join(" ")}`} failed: ${error.message}`);
  }
}

/**
 * Import-time provenance: the manifest must be committed at HEAD, and HEAD must
 * be a real git checkout. The returned SHA and SHA-256 are what the status file
 * records; `--check --manifest` re-measures both.
 */
function readProvenance(manifestPath, bytes) {
  let realFile;
  try {
    realFile = realpathSync(manifestPath);
  } catch (error) {
    fail(`cannot resolve ${manifestPath}: ${error.message}`);
  }
  const root = runGit(dirname(realFile), ["rev-parse", "--show-toplevel"], "git rev-parse --show-toplevel").toString("utf8").trim();
  const realRoot = realpathSync(root);
  const rel = relative(realRoot, realFile).split(sep).join("/");
  const commit = runGit(realRoot, ["rev-parse", "HEAD"], "git rev-parse HEAD").toString("utf8").trim();
  let committed;
  try {
    committed = execFileSync("git", ["-C", realRoot, "show", `HEAD:${rel}`], { maxBuffer: 16 * 1024 * 1024 });
  } catch {
    fail(`${rel} is not tracked at ${commit.slice(0, 7)} in ${realRoot}`);
  }
  if (!committed.equals(bytes)) {
    fail(`${rel} differs from ${commit.slice(0, 7)}; commit the regenerated manifest before importing`);
  }
  return { root: realRoot, path: rel, commit, sha256: sha256(bytes) };
}

function readStatus() {
  let raw;
  try {
    raw = readFileSync(STATUS_FILE, "utf8");
  } catch {
    fail(`${relative(ROOT, STATUS_FILE)} is missing; run \`npm run sync:sdk:from-sdk\``);
  }
  let status;
  try {
    status = JSON.parse(raw);
  } catch (error) {
    fail(`${relative(ROOT, STATUS_FILE)} is not valid JSON: ${error.message}`);
  }
  const problems = [];
  assert(isObject(status), "ecosystem status must be a JSON object", problems);
  if (isObject(status)) {
    assert(status.schema === STATUS_SCHEMA, `ecosystem status schema must be ${STATUS_SCHEMA}`, problems);
    const sdk = status.sdk;
    assert(isObject(sdk), "ecosystem status needs an sdk object", problems);
    if (isObject(sdk)) {
      assert(/^\d+\.\d+\.\d+$/.test(sdk.version ?? ""), "ecosystem status sdk.version must look like N.N.N", problems);
      assert(/^[0-9a-f]{7,40}$/.test(sdk.release_commit ?? ""), "ecosystem status sdk.release_commit must be a git SHA", problems);
      assert(/^[0-9a-f]{40}$/.test(sdk.source_commit ?? ""), "ecosystem status sdk.source_commit must be a full 40-hex git SHA", problems);
      assert(/^[0-9a-f]{64}$/.test(sdk.manifest_sha256 ?? ""), "ecosystem status sdk.manifest_sha256 must be a SHA-256", problems);
      assert(/^\d{4}-\d{2}-\d{2}$/.test(sdk.verified ?? ""), "ecosystem status sdk.verified must be an ISO date", problems);
    }
  }
  if (problems.length) fail(`ecosystem status validation failed:\n  - ${problems.join("\n  - ")}`);
  return status;
}

function assertStatusMatches(status, manifest, bytes) {
  const sdk = status.sdk;
  if (sdk.version !== manifest.product.version) {
    fail(`ecosystem status records SDK ${sdk.version}, manifest says ${manifest.product.version}; re-run \`npm run sync:sdk:from-sdk\``);
  }
  if (sdk.release_commit !== manifest.release.commit) {
    fail(`ecosystem status records release ${sdk.release_commit}, manifest says ${manifest.release.commit}; re-run \`npm run sync:sdk:from-sdk\``);
  }
  const actual = sha256(bytes);
  if (sdk.manifest_sha256 !== actual) {
    fail(`ecosystem status records manifest ${sdk.manifest_sha256.slice(0, 12)}…, actual ${actual.slice(0, 12)}…; re-run \`npm run sync:sdk:from-sdk\``);
  }
}

function render(manifest) {
  const data = JSON.stringify(normalize(manifest), null, 2);
  return `// Generated by scripts/sync-from-sdk.mjs — do not edit by hand.
// Source: public/web-manifest.json (${manifest.schema}, SDK ${manifest.product.version}).
// Provenance: src/content/ecosystem-status.json — verify with \`npm run sync:sdk:check\`.
// Regenerate with \`npm run sync:sdk\`; verify freshness with \`npm run sync:sdk:check\`.

export const SDK_MANIFEST = ${data} as const;

export type SdkManifest = typeof SDK_MANIFEST;
export type TransportStatus = keyof SdkManifest["transports"]["status_labels"];
export type BudgetBoardId = keyof SdkManifest["budgets"]["boards"];
export type BudgetTier = "minimal" | "recommended" | "full";

export const SDK_VERSION = SDK_MANIFEST.sdk.version;

/** Bytes -> KiB with one decimal, e.g. 274986 -> "268.5". */
export function formatKiB(bytes: number): string {
  return (bytes / 1024).toFixed(1);
}
`;
}

const opts = parseArgs(process.argv.slice(2));
const importing = opts.manifest !== null;
const source = importing ? opts.manifest : PUBLIC_COPY;

let bytes;
try {
  bytes = readFileSync(source);
} catch {
  fail(`cannot read manifest at ${relative(ROOT, source)} (run \`npm run sync:sdk:from-sdk\` to import it)`);
}

let manifest;
try {
  manifest = JSON.parse(bytes.toString("utf8"));
} catch (error) {
  fail(`manifest is not valid JSON: ${error.message}`);
}

const errors = validate(manifest);
if (errors.length) {
  fail(`manifest validation failed:\n  - ${errors.join("\n  - ")}`);
}

const output = render(manifest);

if (opts.check) {
  // Layer 1 (offline): the committed status file agrees with the committed copy.
  const status = readStatus();
  assertStatusMatches(status, manifest, bytes);

  // Layer 2 (with an SDK checkout): HEAD and bytes are exactly what was imported.
  if (importing) {
    const provenance = readProvenance(source, bytes);
    if (provenance.commit !== status.sdk.source_commit) {
      fail(
        `upstream HEAD is ${provenance.commit.slice(0, 7)}, ecosystem status records ${status.sdk.source_commit.slice(0, 7)}; ` +
          `upstream freshness gate failed — re-run \`npm run sync:sdk:from-sdk\` and redeploy`,
      );
    }
    let publicBytes;
    try {
      publicBytes = readFileSync(PUBLIC_COPY);
    } catch {
      fail(`${relative(ROOT, PUBLIC_COPY)} is missing; run \`npm run sync:sdk\``);
    }
    if (!publicBytes.equals(bytes)) {
      fail(`${relative(ROOT, PUBLIC_COPY)} differs from ${relative(ROOT, source)}; run \`npm run sync:sdk\``);
    }

    // Release gate: the recorded release must still be an ancestor of the
    // imported source commit, and the hardware matrix must describe that
    // release's measured baseline (both re-proven against the checkout).
    try {
      execFileSync(
        "git",
        ["-C", provenance.root, "merge-base", "--is-ancestor", status.sdk.release_commit, provenance.commit],
        { stdio: "ignore" },
      );
    } catch {
      fail(
        `release commit ${status.sdk.release_commit} is not an ancestor of upstream HEAD ${provenance.commit.slice(0, 7)}`,
      );
    }
    console.log(
      `sync-from-sdk: release gate ok — SDK ${status.sdk.version} at ${status.sdk.release_commit}, ` +
        `source HEAD ${provenance.commit.slice(0, 7)}, manifest ${status.sdk.manifest_sha256.slice(0, 12)}…, ` +
        `hardware matrix at ${manifest.hardware_matrix.sdk_commit} ` +
        `(${manifest.hardware_matrix.boards.length} boards, ${manifest.hardware_matrix.combinations.length} phone combinations).`,
    );
  }

  // Derivation: the committed TS module is exactly what this manifest renders to.
  let current = "";
  try {
    current = readFileSync(opts.out, "utf8");
  } catch {
    fail(`${relative(ROOT, opts.out)} is missing; run \`npm run sync:sdk\``);
  }
  if (current !== output) {
    fail(`${relative(ROOT, opts.out)} is stale; run \`npm run sync:sdk\``);
  }
  console.log(
    `sync-from-sdk: ${relative(ROOT, opts.out)} is up to date (SDK ${manifest.product.version}, source ${status.sdk.source_commit.slice(0, 7)}, manifest ${status.sdk.manifest_sha256.slice(0, 12)}…).`,
  );
  process.exit(0);
}

const provenance = importing ? readProvenance(source, bytes) : null;

if (importing) {
  const releaseCommit = manifest.release.commit;
  try {
    execFileSync("git", ["-C", provenance.root, "cat-file", "-e", `${releaseCommit}^{commit}`], { stdio: "ignore" });
  } catch {
    fail(`release commit ${releaseCommit} does not exist in ${provenance.root}`);
  }
  try {
    execFileSync("git", ["-C", provenance.root, "merge-base", "--is-ancestor", releaseCommit, provenance.commit], { stdio: "ignore" });
  } catch {
    fail(`release commit ${releaseCommit} is not an ancestor of ${provenance.commit.slice(0, 7)}`);
  }

  const status = {
    schema: STATUS_SCHEMA,
    sdk: {
      version: manifest.product.version,
      release_commit: releaseCommit,
      source_commit: provenance.commit,
      manifest_sha256: provenance.sha256,
      verified: new Date().toISOString().slice(0, 10),
    },
  };

  mkdirSync(dirname(STATUS_FILE), { recursive: true });
  writeFileSync(STATUS_FILE, `${JSON.stringify(status, null, 2)}\n`);
  mkdirSync(dirname(PUBLIC_COPY), { recursive: true });
  writeFileSync(PUBLIC_COPY, bytes);
  mkdirSync(dirname(opts.out), { recursive: true });
  writeFileSync(opts.out, output);

  const boardLabels = REQUIRED_BOARDS.map((id) => manifest.boards[id].label).join(", ");
  console.log(
    `sync-from-sdk: imported ${provenance.path} at ${provenance.commit.slice(0, 7)} ` +
      `(release ${releaseCommit}, manifest ${provenance.sha256.slice(0, 12)}…) — SDK ${manifest.product.version}, ` +
      `Mobile Profile ${manifest.mobile_profile.profile_version} (CRL chunking ${manifest.mobile_profile.crl_chunking_supported ? "on" : "off"}), ` +
      `${REQUIRED_BOARDS.length} board budgets (${boardLabels}), ${manifest.transports.length} transports, ` +
      `${manifest.hardware_matrix.combinations.length} interop combinations, ` +
      `${manifest.release.highlights_en.length} release highlights.`,
  );
  console.log(
    `sync-from-sdk: wrote ${relative(ROOT, PUBLIC_COPY)}, ${relative(ROOT, STATUS_FILE)} and ${relative(ROOT, opts.out)}.`,
  );
  process.exit(0);
}

// Plain regeneration: never move the recorded provenance, only prove it still matches.
assertStatusMatches(readStatus(), manifest, bytes);
mkdirSync(dirname(opts.out), { recursive: true });
writeFileSync(opts.out, output);
const boardLabels = REQUIRED_BOARDS.map((id) => manifest.boards[id].label).join(", ");
console.log(
  `sync-from-sdk: wrote ${relative(ROOT, opts.out)} — SDK ${manifest.product.version}, ` +
    `${REQUIRED_BOARDS.length} board budgets (${boardLabels}), ` +
    `${manifest.transports.length} transports, ${manifest.release.highlights_en.length} release highlights.`,
);
