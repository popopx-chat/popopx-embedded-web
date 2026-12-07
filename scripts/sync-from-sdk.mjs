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
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_COPY = resolve(ROOT, "public/web-manifest.json");
const DEFAULT_OUT = resolve(ROOT, "src/content/generated/sdk-manifest.ts");

const REQUIRED_BOARDS = ["esp32s3", "stm32f407", "stm32h563", "nrf52840", "rp2040"];
const TIERS = ["minimal", "recommended", "full"];
const STATUSES = ["reference", "contract", "custom"];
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
      assert(STATUSES.includes(entry.status), `transport ${entry.id ?? "?"} has unknown status`, errors);
    }
    assert(transports.some((entry) => entry?.status === "reference"), "transports need at least one reference entry", errors);
    assert(transports.some((entry) => entry?.status !== "reference"), "transports need at least one non-reference entry", errors);
  }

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

/** Rebuild the object in a fixed key order so the emitted file is deterministic. */
function normalize(manifest) {
  const w = manifest.wire;
  const boards = {};
  for (const id of REQUIRED_BOARDS) boards[id] = pickBoard(manifest.boards[id]);
  const statusLabels = {};
  for (const status of STATUSES) {
    statusLabels[status] = { en: manifest.transport_status_labels[status].en, zh: manifest.transport_status_labels[status].zh };
  }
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
      entries: manifest.transports.map((entry) => ({
        id: entry.id,
        label: { en: entry.label.en, zh: entry.label.zh },
        status: entry.status,
        note: { en: entry.note.en, zh: entry.note.zh },
      })),
    },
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

function render(manifest) {
  const data = JSON.stringify(normalize(manifest), null, 2);
  return `// Generated by scripts/sync-from-sdk.mjs — do not edit by hand.
// Source: public/web-manifest.json (${manifest.schema}, SDK ${manifest.product.version}).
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

let raw;
try {
  raw = readFileSync(source, "utf8");
} catch {
  fail(`cannot read manifest at ${relative(ROOT, source)} (run \`npm run sync:sdk:from-sdk\` to import it)`);
}

let manifest;
try {
  manifest = JSON.parse(raw);
} catch (error) {
  fail(`manifest is not valid JSON: ${error.message}`);
}

const errors = validate(manifest);
if (errors.length) {
  fail(`manifest validation failed:\n  - ${errors.join("\n  - ")}`);
}

const output = render(manifest);

if (opts.check) {
  if (importing) {
    let publicRaw = "";
    try {
      publicRaw = readFileSync(PUBLIC_COPY, "utf8");
    } catch {
      fail(`${relative(ROOT, PUBLIC_COPY)} is missing; run \`npm run sync:sdk\``);
    }
    if (publicRaw !== raw) {
      fail(`${relative(ROOT, PUBLIC_COPY)} differs from ${relative(ROOT, source)}; run \`npm run sync:sdk\``);
    }
  }
  let current = "";
  try {
    current = readFileSync(opts.out, "utf8");
  } catch {
    fail(`${relative(ROOT, opts.out)} is missing; run \`npm run sync:sdk\``);
  }
  if (current !== output) {
    fail(`${relative(ROOT, opts.out)} is stale; run \`npm run sync:sdk\``);
  }
  console.log(`sync-from-sdk: ${relative(ROOT, opts.out)} is up to date (SDK ${manifest.product.version}).`);
  process.exit(0);
}

if (importing) {
  mkdirSync(dirname(PUBLIC_COPY), { recursive: true });
  writeFileSync(PUBLIC_COPY, raw);
}
mkdirSync(dirname(opts.out), { recursive: true });
writeFileSync(opts.out, output);
const boardLabels = REQUIRED_BOARDS.map((id) => manifest.boards[id].label).join(", ");
console.log(
  `sync-from-sdk: wrote ${relative(ROOT, opts.out)}` +
    (importing ? ` and ${relative(ROOT, PUBLIC_COPY)}` : "") +
    ` — SDK ${manifest.product.version}, ${REQUIRED_BOARDS.length} board budgets (${boardLabels}), ` +
    `${manifest.transports.length} transports, ${manifest.release.highlights_en.length} release highlights.`,
);
