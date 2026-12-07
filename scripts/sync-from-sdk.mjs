#!/usr/bin/env node
/**
 * Sync the website's SDK facts from the SDK repository's web-manifest.json.
 *
 * Usage:
 *   node scripts/sync-from-sdk.mjs                # write src/content/generated/sdk-manifest.ts
 *   node scripts/sync-from-sdk.mjs --check        # fail if the committed file is stale
 *   node scripts/sync-from-sdk.mjs --manifest P   # read a specific manifest
 *   node scripts/sync-from-sdk.mjs --out P        # write a specific output path
 *
 * The manifest is the single source of truth for the SDK version, protocol
 * constants, the five-board CI size budgets, the transport status matrix and
 * the v1.2 -> v1.2.1 security-closure highlights. The generated module is
 * committed so site builds never depend on an SDK checkout.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_MANIFEST = resolve(ROOT, "../popopx-embedded/web-manifest.json");
const DEFAULT_OUT = resolve(ROOT, "src/content/generated/sdk-manifest.ts");

const REQUIRED_BOARDS = ["esp32s3", "stm32-f407", "stm32-h563", "zephyr-nrf52840", "rp2040"];
const TIERS = ["minimal", "recommended", "full"];
const STATUSES = ["reference", "adapter_contract", "planned"];
const REQUIRED_PROTOCOL = [
  "frame_header_bytes",
  "frame_max_bytes",
  "payload_max_bytes",
  "plaintext_max_bytes",
  "bind_bytes",
  "credential_header_bytes",
  "credential_max_bytes",
  "pairing_offer_bytes",
  "crl_header_bytes",
  "crl_entry_bytes",
  "crl_max_entries",
  "crl_struct_bytes",
  "replay_window",
  "pair_replay_slots",
  "max_chain",
];

function parseArgs(argv) {
  const opts = { check: false, manifest: DEFAULT_MANIFEST, out: DEFAULT_OUT };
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

function assert(condition, message, errors) {
  if (!condition) errors.push(message);
}

function validate(manifest) {
  const errors = [];
  assert(isObject(manifest), "manifest must be a JSON object", errors);
  if (!isObject(manifest)) return errors;

  assert(manifest.schema === "popopx-web-manifest/1", "schema must be popopx-web-manifest/1", errors);

  const sdk = manifest.sdk;
  assert(isObject(sdk), "sdk must be an object", errors);
  if (isObject(sdk)) {
    assert(isText(sdk.name), "sdk.name must be a non-empty string", errors);
    assert(/^\d+\.\d+\.\d+$/.test(sdk.version ?? ""), "sdk.version must look like N.N.N", errors);
    assert(
      Array.isArray(sdk.version_parts) &&
        sdk.version_parts.length === 3 &&
        sdk.version_parts.every(isInt) &&
        sdk.version_parts.join(".") === sdk.version,
      "sdk.version_parts must be [major, minor, patch] matching sdk.version",
      errors,
    );
    assert(isPosInt(sdk.wire_version), "sdk.wire_version must be a positive integer", errors);
    assert(isText(sdk.commit), "sdk.commit must be a non-empty string", errors);
    assert(sdk.license === "MIT", "sdk.license must be MIT", errors);
    assert(/^https:\/\//.test(sdk.repository ?? ""), "sdk.repository must be an https URL", errors);
  }

  const ci = manifest.ci;
  assert(isObject(ci), "ci must be an object", errors);
  if (isObject(ci)) {
    assert(isPosInt(ci.budget_run), "ci.budget_run must be a positive integer", errors);
    assert(isInt(ci.coverage_floor_pct) && ci.coverage_floor_pct > 0 && ci.coverage_floor_pct <= 100, "ci.coverage_floor_pct must be 1..100", errors);
    assert(
      Array.isArray(ci.measured_targets) && ci.measured_targets.length >= REQUIRED_BOARDS.length,
      "ci.measured_targets must list the measured boards",
      errors,
    );
  }

  const pricing = manifest.pricing;
  assert(isObject(pricing), "pricing must be an object", errors);
  if (isObject(pricing)) {
    for (const flag of ["cloud_required", "per_device_fee", "fleet_cap"]) {
      assert(typeof pricing[flag] === "boolean", `pricing.${flag} must be a boolean`, errors);
    }
    assert(isText(pricing.statement_en), "pricing.statement_en must be a non-empty string", errors);
    assert(isText(pricing.statement_zh), "pricing.statement_zh must be a non-empty string", errors);
  }

  const protocol = manifest.protocol;
  assert(isObject(protocol), "protocol must be an object", errors);
  if (isObject(protocol)) {
    assert(isText(protocol.suite), "protocol.suite must be a non-empty string", errors);
    for (const key of REQUIRED_PROTOCOL) {
      assert(isPosInt(protocol[key]), `protocol.${key} must be a positive integer`, errors);
    }
    assert(isObject(protocol.capabilities), "protocol.capabilities must be an object", errors);
    if (isObject(protocol.capabilities)) {
      for (const key of ["message", "route", "relay", "pair"]) {
        assert(isPosInt(protocol.capabilities[key]), `protocol.capabilities.${key} must be a positive integer`, errors);
      }
    }
    assert(isObject(protocol.defaults), "protocol.defaults must be an object", errors);
    if (isObject(protocol.defaults)) {
      for (const [key, value] of Object.entries(protocol.defaults)) {
        assert(isPosInt(value), `protocol.defaults.${key} must be a positive integer`, errors);
      }
    }
  }

  const budgets = manifest.budgets;
  assert(isObject(budgets), "budgets must be an object", errors);
  if (isObject(budgets)) {
    assert(isObject(budgets.boards), "budgets.boards must be an object", errors);
    if (isObject(budgets.boards)) {
      const boards = Object.keys(budgets.boards);
      assert(boards.length === REQUIRED_BOARDS.length, `budgets.boards must contain exactly ${REQUIRED_BOARDS.length} boards`, errors);
      for (const id of REQUIRED_BOARDS) {
        assert(id in budgets.boards, `budgets.boards.${id} is missing`, errors);
      }
      for (const [id, board] of Object.entries(budgets.boards)) {
        if (!isObject(board)) {
          errors.push(`budgets.boards.${id} must be an object`);
          continue;
        }
        assert(isText(board.label), `budgets.boards.${id}.label must be a non-empty string`, errors);
        assert(isText(board.toolchain), `budgets.boards.${id}.toolchain must be a non-empty string`, errors);
        for (const tier of TIERS) {
          assert(isObject(board[tier]), `budgets.boards.${id}.${tier} must be an object`, errors);
        }
        if (!TIERS.every((tier) => isObject(board[tier]))) continue;
        for (const metric of ["flash", "ram"]) {
          for (const tier of TIERS) {
            assert(isPosInt(board[tier][metric]), `budgets.boards.${id}.${tier}.${metric} must be a positive integer`, errors);
          }
          const [minimal, recommended, full] = TIERS.map((tier) => board[tier][metric]);
          assert(minimal <= recommended && recommended <= full, `budgets.boards.${id}.${metric} must satisfy minimal <= recommended <= full`, errors);
        }
      }
    }
  }

  const transports = manifest.transports;
  assert(isObject(transports), "transports must be an object", errors);
  if (isObject(transports)) {
    assert(isObject(transports.status_labels), "transports.status_labels must be an object", errors);
    if (isObject(transports.status_labels)) {
      for (const status of STATUSES) {
        const label = transports.status_labels[status];
        assert(isObject(label) && isText(label.en) && isText(label.zh), `transports.status_labels.${status} needs en and zh text`, errors);
      }
    }
    assert(Array.isArray(transports.entries), "transports.entries must be an array", errors);
    if (Array.isArray(transports.entries)) {
      const counts = { reference: 0, adapter_contract: 0, planned: 0 };
      for (const entry of transports.entries) {
        if (!isObject(entry)) {
          errors.push("each transport entry must be an object");
          continue;
        }
        assert(isText(entry.id), "transport entry id must be a non-empty string", errors);
        assert(isObject(entry.label) && isText(entry.label.en) && isText(entry.label.zh), `transport ${entry.id ?? "?"} needs en and zh labels`, errors);
        assert(isObject(entry.note) && isText(entry.note.en) && isText(entry.note.zh), `transport ${entry.id ?? "?"} needs en and zh notes`, errors);
        assert(STATUSES.includes(entry.status), `transport ${entry.id ?? "?"} has unknown status`, errors);
        if (STATUSES.includes(entry.status)) counts[entry.status] += 1;
      }
      assert(counts.reference >= 2, "transports need at least 2 reference entries (UART, POSIX)", errors);
      assert(counts.adapter_contract >= 2, "transports need at least 2 adapter-contract entries (BLE, Wi-Fi, CAN-FD)", errors);
    }
  }

  const release = manifest.release;
  assert(isObject(release), "release must be an object", errors);
  if (isObject(release)) {
    assert(isText(release.from) && isText(release.to), "release.from/to must be non-empty strings", errors);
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
  for (const tier of TIERS) picked[tier] = { flash: board[tier].flash, ram: board[tier].ram };
  return picked;
}

/** Rebuild the object in a fixed key order so the emitted file is deterministic. */
function normalize(manifest) {
  const boards = {};
  for (const id of REQUIRED_BOARDS) boards[id] = pickBoard(manifest.budgets.boards[id]);
  const statusLabels = {};
  for (const status of STATUSES) {
    statusLabels[status] = { en: manifest.transports.status_labels[status].en, zh: manifest.transports.status_labels[status].zh };
  }
  return {
    schema: manifest.schema,
    sdk: {
      name: manifest.sdk.name,
      version: manifest.sdk.version,
      version_parts: [...manifest.sdk.version_parts],
      previous_version: manifest.sdk.previous_version,
      wire_version: manifest.sdk.wire_version,
      commit: manifest.sdk.commit,
      license: manifest.sdk.license,
      repository: manifest.sdk.repository,
      license_url: manifest.sdk.license_url,
    },
    ci: {
      budget_run: manifest.ci.budget_run,
      measured_sdk_commit: manifest.ci.measured_sdk_commit,
      coverage_floor_pct: manifest.ci.coverage_floor_pct,
      measured_targets: [...manifest.ci.measured_targets],
      tier_margins: {
        minimal: manifest.ci.tier_margins.minimal,
        recommended: manifest.ci.tier_margins.recommended,
        full: manifest.ci.tier_margins.full,
      },
    },
    pricing: {
      cloud_required: manifest.pricing.cloud_required,
      per_device_fee: manifest.pricing.per_device_fee,
      fleet_cap: manifest.pricing.fleet_cap,
      scale_control: manifest.pricing.scale_control,
      statement_en: manifest.pricing.statement_en,
      statement_zh: manifest.pricing.statement_zh,
    },
    protocol: {
      suite: manifest.protocol.suite,
      ...Object.fromEntries(REQUIRED_PROTOCOL.map((key) => [key, manifest.protocol[key]])),
      pairing_offer_magic: manifest.protocol.pairing_offer_magic,
      crl_slot_max_bytes: manifest.protocol.crl_slot_max_bytes,
      handshake_m1_bytes: manifest.protocol.handshake_m1_bytes,
      handshake_m2_bytes: manifest.protocol.handshake_m2_bytes,
      handshake_m3_bytes: manifest.protocol.handshake_m3_bytes,
      capabilities: {
        message: manifest.protocol.capabilities.message,
        route: manifest.protocol.capabilities.route,
        relay: manifest.protocol.capabilities.relay,
        pair: manifest.protocol.capabilities.pair,
      },
      defaults: {
        max_frame_size: manifest.protocol.defaults.max_frame_size,
        rx_queue_bytes: manifest.protocol.defaults.rx_queue_bytes,
        max_routes: manifest.protocol.defaults.max_routes,
        max_links: manifest.protocol.defaults.max_links,
        max_peers: manifest.protocol.defaults.max_peers,
        max_ttl: manifest.protocol.defaults.max_ttl,
        advertise_interval_ms: manifest.protocol.defaults.advertise_interval_ms,
        advertise_lifetime_ms: manifest.protocol.defaults.advertise_lifetime_ms,
        advert_rate_max: manifest.protocol.defaults.advert_rate_max,
        advert_rate_window_ms: manifest.protocol.defaults.advert_rate_window_ms,
      },
    },
    budgets: {
      schema: manifest.budgets.schema,
      units: manifest.budgets.units,
      source: manifest.budgets.source,
      boards,
    },
    transports: {
      status_labels: statusLabels,
      entries: manifest.transports.entries.map((entry) => ({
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

function render(manifest, manifestPath) {
  const source = relative(ROOT, manifestPath).split("\\").join("/");
  const data = JSON.stringify(normalize(manifest), null, 2);
  return `// Generated by scripts/sync-from-sdk.mjs — do not edit by hand.
// Source: ${source} (${manifest.schema}, SDK ${manifest.sdk.version}).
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
let raw;
try {
  raw = readFileSync(opts.manifest, "utf8");
} catch {
  fail(`cannot read manifest at ${opts.manifest} (set --manifest PATH)`);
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

const output = render(manifest, opts.manifest);

if (opts.check) {
  let current = "";
  try {
    current = readFileSync(opts.out, "utf8");
  } catch {
    fail(`${relative(ROOT, opts.out)} is missing; run \`npm run sync:sdk\``);
  }
  if (current !== output) {
    fail(`${relative(ROOT, opts.out)} is stale; run \`npm run sync:sdk\``);
  }
  console.log(`sync-from-sdk: ${relative(ROOT, opts.out)} is up to date (SDK ${manifest.sdk.version}).`);
  process.exit(0);
}

mkdirSync(dirname(opts.out), { recursive: true });
writeFileSync(opts.out, output);
const boards = Object.values(manifest.budgets.boards)
  .map((board) => board.label)
  .join(", ");
console.log(
  `sync-from-sdk: wrote ${relative(ROOT, opts.out)} — SDK ${manifest.sdk.version}, ` +
    `${Object.keys(manifest.budgets.boards).length} board budgets (${boards}), ` +
    `${manifest.transports.entries.length} transports, ${manifest.release.highlights_en.length} release highlights.`,
);
