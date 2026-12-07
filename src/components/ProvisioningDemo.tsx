import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Input, Spinner } from "glisse";
import { useSite } from "../i18n";
import type {
  ArtifactTabId,
  AuthScopeId,
  AuthStateId,
  DemoChipId,
  DemoStepTagId,
  DisclosureGroupId,
  ProvisioningCopy,
} from "../content/types";
import { CodeBlock, CopyButton } from "./Code";
import {
  AlertTriangle,
  CheckCircle,
  Close,
  Clock,
  Cpu,
  Fingerprint,
  Info,
  Key,
  Lock,
  Network,
  Phone,
  Shield,
} from "./Icons";

type CheckName = keyof ProvisioningCopy["checks"];
type CheckState = keyof ProvisioningCopy["checkState"];
type Phase = keyof ProvisioningCopy["status"];
type Checks = Record<CheckName, CheckState>;
type CommandState = "waiting" | "idle" | "pass" | "tampered" | "revoked";

const DISCLOSURE_TONES: Record<
  DisclosureGroupId,
  { color: string; borderColor: string; background: string; marker: ReactNode }
> = {
  crypto: {
    color: "#7ef0bd",
    borderColor: "rgba(126,240,189,0.22)",
    background: "rgba(126,240,189,0.04)",
    marker: <CheckCircle size={10} className="mt-[3px] shrink-0 text-signal-400/70" />,
  },
  wire: {
    color: "#b6b3ff",
    borderColor: "rgba(125,122,255,0.25)",
    background: "rgba(125,122,255,0.05)",
    marker: <CheckCircle size={10} className="mt-[3px] shrink-0 text-brand-300/70" />,
  },
  simulated: {
    color: "#f5c97a",
    borderColor: "rgba(245,201,122,0.15)",
    background: "rgba(245,201,122,0.035)",
    marker: <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-amber-200/60" />,
  },
  boundary: {
    color: "rgba(255,255,255,0.55)",
    borderColor: "rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.02)",
    marker: <Info size={10} className="mt-[2px] shrink-0 text-white/35" />,
  },
};

const STEP_TAG_TONES: Record<
  DemoStepTagId,
  { color: string; borderColor: string; background: string }
> = {
  "web-crypto": {
    color: "#7ef0bd",
    borderColor: "rgba(126,240,189,0.22)",
    background: "rgba(126,240,189,0.04)",
  },
  "pecs-bytes": {
    color: "#b6b3ff",
    borderColor: "rgba(125,122,255,0.25)",
    background: "rgba(125,122,255,0.05)",
  },
  "simulated-transport": {
    color: "#f5c97a",
    borderColor: "rgba(245,201,122,0.15)",
    background: "rgba(245,201,122,0.035)",
  },
  "hardware-required": {
    color: "rgba(255,255,255,0.55)",
    borderColor: "rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.02)",
  },
};
type Bytes = Uint8Array<ArrayBuffer>;

const AUTH_SEQUENCE: AuthStateId[] = ["idle", "received", "verifying", "stored", "applied"];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const OFFER_LEN = 121;
const OFFER_SIGNED = 57;
const OFFER_MAGIC = 0xb8;
const CRED_HEADER = 97;
const CRED_MAX_LABEL = 32;
const PAIR_LABEL = new TextEncoder().encode("POPOPX-PECS-PAIR-v1");
const CAP_MESSAGE = 0x01;
const CAP_ROUTE = 0x02;
const CAP_RELAY = 0x04;

interface Credential {
  bytes: Bytes;
  prefixLen: number;
  labelBytes: number;
  capabilities: number;
  serial: number;
  notBefore: number;
  notAfter: number;
}

interface AuthorizationGrant {
  alg: "Ed25519";
  aud: string;
  device: string;
  exp: number;
  iat: number;
  iss: string;
  scopes: AuthScopeId[];
  serial: number;
  typ: "POPOPX_AUTHORIZATION";
  v: 1;
}

interface GrantRecord {
  grant: AuthorizationGrant;
  signature: Bytes;
  credential: Credential;
}

interface CrlRecord {
  bytes: Bytes;
  epoch: number;
  issuedAt: number;
  serial: number;
}

const DEFAULT_SCOPES: Record<AuthScopeId, boolean> = {
  "sensor.read": true,
  "gpio.control": true,
  "d2d.relay": false,
  "ota.verify": false,
};

const PENDING: Checks = {
  grant: "pending",
  command: "pending",
  credential: "pending",
  binding: "pending",
  window: "pending",
  revocation: "pending",
};

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function utf8(value: string): Bytes {
  return new TextEncoder().encode(value);
}

function toB64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomBytes(length: number): Bytes {
  return crypto.getRandomValues(new Uint8Array(length));
}

async function sha256(bytes: Bytes): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

function crockford(bytes: Uint8Array, length: number): string {
  let bitBuffer = 0;
  let bitCount = 0;
  let out = "";
  for (const byte of bytes) {
    bitBuffer = (bitBuffer << 8) | byte;
    bitCount += 8;
    while (bitCount >= 5) {
      bitCount -= 5;
      out += ALPHABET[(bitBuffer >>> bitCount) & 31];
      bitBuffer &= (1 << bitCount) - 1;
    }
    if (out.length >= length) break;
  }
  return out.slice(0, length);
}

function concat(...parts: Uint8Array[]): Bytes {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function hexDump(bytes: Uint8Array): string {
  const lines: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 16) {
    const chunk = bytes.slice(offset, offset + 16);
    const hex = Array.from(chunk, (byte) => byte.toString(16).padStart(2, "0")).join(" ");
    const ascii = Array.from(chunk, (byte) =>
      byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ".",
    ).join("");
    lines.push(`${offset.toString(16).padStart(4, "0")}  ${hex.padEnd(47)}  ${ascii}`);
  }
  return lines.join("\n");
}

function certifiedLabel(): Bytes {
  const out = new Uint8Array(32);
  out.set(PAIR_LABEL);
  return out;
}

function buildOffer(publicKey: Bytes, nonce: Bytes, notAfter: number, signature: Bytes): Bytes {
  const out = new Uint8Array(OFFER_LEN);
  const view = new DataView(out.buffer);
  out[0] = OFFER_MAGIC;
  out.set(publicKey, 1);
  out.set(nonce, 33);
  view.setBigInt64(49, BigInt(notAfter), true);
  out.set(signature, OFFER_SIGNED);
  return out;
}

function buildCredentialBytes(
  issuer: Bytes,
  subject: Bytes,
  capabilities: number,
  serial: number,
  notBefore: number,
  notAfter: number,
  label: Uint8Array,
  signature: Bytes,
): Credential {
  const labelBytes = label.slice(0, CRED_MAX_LABEL);
  const prefixLen = CRED_HEADER + labelBytes.length;
  const out = new Uint8Array(prefixLen + signature.length);
  const view = new DataView(out.buffer);
  out[0] = 0x50;
  out[1] = 0x43;
  out[2] = 1;
  out[3] = 0;
  view.setUint16(4, capabilities, true);
  view.setBigUint64(8, BigInt(serial), true);
  view.setBigInt64(16, BigInt(notBefore), true);
  view.setBigInt64(24, BigInt(notAfter), true);
  out.set(issuer, 32);
  out.set(subject, 64);
  out[96] = labelBytes.length;
  out.set(labelBytes, 97);
  out.set(signature, prefixLen);
  return {
    bytes: out,
    prefixLen,
    labelBytes: labelBytes.length,
    capabilities,
    serial,
    notBefore,
    notAfter,
  };
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const fields = Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
  return `{${fields.join(",")}}`;
}

async function signBytes(key: CryptoKey, data: Bytes): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, data));
}

async function verifyBytes(
  key: CryptoKey,
  signature: Bytes,
  data: Bytes,
): Promise<boolean> {
  try {
    return await crypto.subtle.verify({ name: "Ed25519" }, key, signature, data);
  } catch {
    return false;
  }
}

function capMask(scopes: AuthScopeId[]): number {
  let caps = 0;
  for (const scope of scopes) {
    if (scope === "d2d.relay") caps |= CAP_RELAY;
    else if (scope === "ota.verify") caps |= CAP_MESSAGE | CAP_ROUTE;
    else caps |= CAP_MESSAGE;
  }
  return caps;
}

async function buildCrl(
  issuer: Bytes,
  subject: Bytes,
  serial: number,
  epoch: number,
  issuedAt: number,
  ownerKey: CryptoKey,
): Promise<CrlRecord> {
  const entrySize = 40;
  const prefixLen = 56 + entrySize;
  const out = new Uint8Array(prefixLen + 64);
  const view = new DataView(out.buffer);
  out[0] = 0x50;
  out[1] = 0x52;
  out[2] = 1;
  out[3] = 0;
  view.setUint32(4, epoch, true);
  view.setBigInt64(8, BigInt(issuedAt), true);
  view.setUint32(16, 0, true);
  view.setUint32(20, 1, true);
  out.set(issuer, 24);
  out.set(subject, 56);
  view.setBigUint64(88, BigInt(serial), true);
  const signature = await signBytes(ownerKey, out.slice(0, prefixLen));
  out.set(signature, prefixLen);
  return { bytes: out, epoch, issuedAt, serial };
}

function shot(bytes: Uint8Array, max = 18): string {
  const value = toB64Url(bytes);
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

export function ProvisioningDemo() {
  const { t, locale } = useSite();
  const p = t.quickstart.provisioning;

  const [phase, setPhase] = useState<Phase>("idle");
  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");
  const [chip, setChip] = useState<DemoChipId>(p.chips[0].id);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [offer, setOffer] = useState<{ bytes: Bytes; publicKey: Bytes } | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [scopes, setScopes] = useState<Record<AuthScopeId, boolean>>(DEFAULT_SCOPES);
  const [validitySeconds, setValiditySeconds] = useState(p.validity[2].seconds);
  const [grant, setGrant] = useState<GrantRecord | null>(null);
  const [crl, setCrl] = useState<CrlRecord | null>(null);
  const [authState, setAuthState] = useState<AuthStateId>("idle");
  const [delivered, setDelivered] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [checks, setChecks] = useState<Checks>(PENDING);
  const [commandState, setCommandState] = useState<CommandState>("waiting");
  const [log, setLog] = useState<string[]>([p.terminalIdle]);
  const [tab, setTab] = useState<ArtifactTabId>("auth");

  const ownerKeys = useRef<CryptoKeyPair | null>(null);
  const ownerPublic = useRef<Bytes | null>(null);
  const devicePublic = useRef<Bytes | null>(null);
  const offerBytes = useRef<Bytes | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const signedGrant = useRef<GrantRecord | null>(null);
  const busyRef = useRef(false);
  const terminal = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (typeof crypto === "undefined" || !crypto.subtle) throw new Error("no subtle");
        await crypto.subtle.generateKey({ name: "Ed25519" }, false, ["sign", "verify"]);
        if (!cancelled) setSupported(true);
      } catch {
        if (!cancelled) {
          setSupported(false);
          setPhase("unsupported");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const node = terminal.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [log]);

  const appendLog = (lines: string[]) => setLog((prev) => [...prev, ...lines]);

  const withBusy = async (task: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await task();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const activeChip = p.chips.find((item) => item.id === chip) ?? p.chips[0];
  const deviceLabelValue = label.trim() || `${activeChip.label} node`;
  const selectedScopes = p.scopes.filter((scope) => scopes[scope.id]).map((scope) => scope.id);
  const stepIndex = !offer
    ? 0
    : !scanned
      ? 1
      : !confirmed
        ? 1
        : !grant
          ? 2
          : !delivered
            ? 3
            : !sessionOpen
              ? 4
              : 5;

  const resetState = () => {
    ownerKeys.current = null;
    ownerPublic.current = null;
    devicePublic.current = null;
    offerBytes.current = null;
    deviceIdRef.current = null;
    signedGrant.current = null;
    setDeviceId(null);
    setOffer(null);
    setQr(null);
    setScanned(false);
    setConfirmed(false);
    setGrant(null);
    setCrl(null);
    setAuthState("idle");
    setDelivered(false);
    setSessionOpen(false);
    setChecks(PENDING);
    setCommandState("waiting");
    setTab("auth");
    setPhase(supported === false ? "unsupported" : "idle");
    setLog([p.terminalIdle]);
  };

  const selectChip = (next: DemoChipId) => {
    if (busy || next === chip) return;
    resetState();
    setChip(next);
  };

  const generate = async (): Promise<void> => {
    try {
      const name = deviceLabelValue;
      setLabel(name);
      setLog([
        `$ popopx-provision --target ${activeChip.label} --label "${name}"`,
        "> Ed25519 keypairs · 0xB8 offer · local only",
      ]);
      const [device, owner] = await Promise.all([
        crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]),
        crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]),
      ]);
      const devicePub = new Uint8Array(await crypto.subtle.exportKey("raw", device.publicKey));
      const ownerPub = new Uint8Array(await crypto.subtle.exportKey("raw", owner.publicKey));
      const digest = await sha256(devicePub);
      const id = `POPX-${(crockford(digest, 16).match(/.{4}/g) ?? []).join("-")}`;

      const nonce = randomBytes(16);
      const prefix = new Uint8Array(OFFER_SIGNED);
      prefix[0] = OFFER_MAGIC;
      prefix.set(devicePub, 1);
      prefix.set(nonce, 33);
      new DataView(prefix.buffer).setBigInt64(49, 0n, true);
      const signature = await signBytes(device.privateKey, concat(certifiedLabel(), prefix));
      const nextOffer = buildOffer(devicePub, nonce, 0, signature);

      ownerKeys.current = owner;
      ownerPublic.current = ownerPub;
      devicePublic.current = devicePub;
      offerBytes.current = nextOffer;
      deviceIdRef.current = id;
      signedGrant.current = null;

      setDeviceId(id);
      setOffer({ bytes: nextOffer, publicKey: devicePub });
      setScanned(false);
      setConfirmed(false);
      setGrant(null);
      setCrl(null);
      setAuthState("idle");
      setDelivered(false);
      setSessionOpen(false);
      setChecks(PENDING);
      setCommandState("waiting");
      setTab("auth");
      setPhase("offer");
      appendLog([
        `✓ device Ed25519 keypair · ${id}`,
        `✓ 0xB8 offer · ${OFFER_LEN} B · self-signed`,
        "✓ owner keypair (demo, in-memory)",
        "> awaiting wallet scan",
      ]);

      const uri = `popopx://pair?v=1&d=${toB64Url(nextOffer)}`;
      const QRCode = (await import("qrcode")).default;
      const dataUrl = await QRCode.toDataURL(uri, {
        errorCorrectionLevel: "M",
        margin: 1,
        width: 260,
        color: { dark: "#12132a", light: "#ffffff" },
      });
      setQr(dataUrl);
    } catch (error) {
      if (supported === false) setPhase("unsupported");
      appendLog([`✗ ${error instanceof Error ? error.message : String(error)}`]);
    }
  };

  const scan = async (): Promise<void> => {
    const current = offerBytes.current;
    const subject = devicePublic.current;
    if (!current || !subject) return;
    const deviceKey = await crypto.subtle.importKey("raw", subject, { name: "Ed25519" }, false, [
      "verify",
    ]);
    const signatureOk = await verifyBytes(
      deviceKey,
      current.slice(OFFER_SIGNED),
      concat(certifiedLabel(), current.slice(0, OFFER_SIGNED)),
    );
    const subjectOk = toHex(current.slice(1, 33)) === toHex(subject);
    if (current[0] !== OFFER_MAGIC || current.length !== OFFER_LEN || !signatureOk || !subjectOk) {
      appendLog(["✗ offer self-signature rejected", "→ wallet refuses the pairing request"]);
      return;
    }
    setScanned(true);
    setPhase("scanned");
    appendLog([
      "> wallet scanned popopx://pair?v=1",
      "✓ 0xB8 self-signature verified",
      "> owner reviewing scopes",
    ]);
  };

  const toggleScope = (id: AuthScopeId) => {
    if (confirmed || grant) return;
    setScopes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const confirmPermissions = () => {
    if (selectedScopes.length === 0) return;
    setConfirmed(true);
    appendLog([
      "> owner confirmed application scopes",
      `✓ ${selectedScopes.join(", ")}`,
      `✓ validity ${p.validity.find((item) => item.seconds === validitySeconds)?.label ?? ""}`,
    ]);
  };

  const checkAuthorization = async (
    record: GrantRecord,
    currentCrl: CrlRecord | null,
  ): Promise<Checks> => {
    const results: Checks = {
      grant: "fail",
      command: "pending",
      credential: "fail",
      binding: "fail",
      window: "fail",
      revocation: "pass",
    };
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    const currentOffer = offerBytes.current;
    if (!issuer || !subject || !currentOffer) return results;

    let ownerKey: CryptoKey | null = null;
    try {
      ownerKey = await crypto.subtle.importKey("raw", issuer, { name: "Ed25519" }, false, [
        "verify",
      ]);
    } catch {
      return results;
    }

    results.grant = (await verifyBytes(
      ownerKey,
      record.signature,
      utf8(canonicalJson(record.grant)),
    ))
      ? "pass"
      : "fail";

    const cred = record.credential;
    const credSignature = await verifyBytes(
      ownerKey,
      cred.bytes.slice(cred.prefixLen),
      cred.bytes.slice(0, cred.prefixLen),
    );
    const issuerOk = toHex(cred.bytes.slice(32, 64)) === toHex(issuer);
    const subjectOk = toHex(cred.bytes.slice(64, 96)) === toHex(subject);
    const capsOk = cred.capabilities === capMask(record.grant.scopes);
    results.credential = credSignature && issuerOk && subjectOk && capsOk ? "pass" : "fail";

    const deviceKey = await crypto.subtle.importKey("raw", subject, { name: "Ed25519" }, false, [
      "verify",
    ]);
    const offerSignature = await verifyBytes(
      deviceKey,
      currentOffer.slice(OFFER_SIGNED),
      concat(certifiedLabel(), currentOffer.slice(0, OFFER_SIGNED)),
    );
    const offerSubject = toHex(currentOffer.slice(1, 33)) === toHex(subject);
    const offerMagic = currentOffer[0] === OFFER_MAGIC && currentOffer.length === OFFER_LEN;
    results.binding = offerSignature && offerSubject && offerMagic ? "pass" : "fail";

    const now = Math.floor(Date.now() / 1000);
    const grantWindow = now >= record.grant.iat && now < record.grant.exp;
    const credWindow = now >= cred.notBefore && now < cred.notAfter;
    results.window = grantWindow && credWindow ? "pass" : "expired";

    if (!currentCrl) {
      results.revocation = "pass";
      return results;
    }

    const view = new DataView(currentCrl.bytes.buffer);
    const magicOk =
      currentCrl.bytes[0] === 0x50 &&
      currentCrl.bytes[1] === 0x52 &&
      currentCrl.bytes[2] === 1 &&
      currentCrl.bytes[3] === 0;
    const count = magicOk ? view.getUint32(20, true) : 0;
    const prefixLen = 56 + count * 40;
    const crlIssuerOk =
      prefixLen <= currentCrl.bytes.length - 64 &&
      toHex(currentCrl.bytes.slice(24, 56)) === toHex(issuer);
    const crlSignatureOk = await verifyBytes(
      ownerKey,
      currentCrl.bytes.slice(prefixLen),
      currentCrl.bytes.slice(0, prefixLen),
    );
    const issuedOk = now >= currentCrl.issuedAt;
    let revoked = false;
    for (let index = 0; index < count; index += 1) {
      const offset = 56 + index * 40;
      if (toHex(currentCrl.bytes.slice(offset, offset + 32)) !== toHex(subject)) continue;
      const serial = Number(view.getBigUint64(offset + 32, true));
      if (serial === 0 || serial === cred.serial) revoked = true;
    }
    results.revocation =
      !magicOk || !crlIssuerOk || !crlSignatureOk || !issuedOk
        ? "fail"
        : revoked
          ? "revoked"
          : "pass";
    return results;
  };

  const signAuthorization = async (): Promise<void> => {
    const owner = ownerKeys.current;
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    const id = deviceIdRef.current;
    if (!owner || !issuer || !subject || !id || selectedScopes.length === 0) return;

    const now = Math.floor(Date.now() / 1000);
    const grantValue: AuthorizationGrant = {
      alg: "Ed25519",
      aud: id,
      device: toB64Url(subject),
      exp: now + validitySeconds,
      iat: now,
      iss: toB64Url(issuer),
      scopes: selectedScopes,
      serial: 1,
      typ: "POPOPX_AUTHORIZATION",
      v: 1,
    };
    const canonical = canonicalJson(grantValue);
    const authSignature = await signBytes(owner.privateKey, utf8(canonical));
    const caps = capMask(selectedScopes);
    const labelBytes = utf8(deviceLabelValue).slice(0, CRED_MAX_LABEL);
    const draft = buildCredentialBytes(
      issuer,
      subject,
      caps,
      1,
      now,
      now + validitySeconds,
      labelBytes,
      new Uint8Array(64),
    );
    const credSignature = await signBytes(owner.privateKey, draft.bytes.slice(0, draft.prefixLen));
    const credential = buildCredentialBytes(
      issuer,
      subject,
      caps,
      1,
      now,
      now + validitySeconds,
      labelBytes,
      credSignature,
    );
    const record: GrantRecord = { grant: grantValue, signature: authSignature, credential };
    signedGrant.current = record;
    setGrant(record);
    setCrl(null);
    const results = await checkAuthorization(record, null);
    setChecks({ ...results, command: "pending" });
    setPhase("signed");
    setCommandState("idle");
    setTab("auth");
    appendLog([
      `$ wallet sign --typ POPOPX_AUTHORIZATION --alg Ed25519`,
      `✓ RFC 8785 canonical JSON · ${utf8(canonical).length} B`,
      `✓ Ed25519 signature · ${authSignature.length} B`,
      `✓ PC credential · ${credential.bytes.length} B · caps 0x${caps.toString(16).padStart(2, "0")}`,
      "> grant ready for offline enforcement",
    ]);
  };

  const deliverCredential = async (): Promise<void> => {
    const record = grant;
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    if (!record || !issuer || !subject || delivered) return;
    const cred = record.credential;

    setAuthState("received");
    appendLog([
      "> GATT write · Auth 0005 · simulated link (MTU 247)",
      `→ PC credential ${cred.bytes.length} B queued`,
      '→ Auth read · state 1 · "awaiting credential"',
    ]);
    await sleep(320);

    setAuthState("verifying");
    appendLog(["→ Auth state 2 · VERIFYING · decode, subject, caps, signature"]);
    await sleep(320);

    const ownerKey = await crypto.subtle.importKey("raw", issuer, { name: "Ed25519" }, false, [
      "verify",
    ]);
    const sigOk = await verifyBytes(
      ownerKey,
      cred.bytes.slice(cred.prefixLen),
      cred.bytes.slice(0, cred.prefixLen),
    );
    const issuerOk = toHex(cred.bytes.slice(32, 64)) === toHex(issuer);
    const subjectOk = toHex(cred.bytes.slice(64, 96)) === toHex(subject);
    const capsOk = cred.capabilities === capMask(record.grant.scopes);
    const now = Math.floor(Date.now() / 1000);
    const windowOk = now >= cred.notBefore && now < cred.notAfter;

    if (!(sigOk && issuerOk && subjectOk && capsOk && windowOk)) {
      setAuthState("failed");
      setPhase("tampered");
      appendLog([
        "✗ Auth state 5 · FAILED",
        "✗ credential rejected — previous credential and live handle untouched",
      ]);
      return;
    }

    setAuthState("stored");
    appendLog(['✓ Auth state 3 · STORED · "credential stored"']);
    await sleep(320);

    setAuthState("applied");
    setDelivered(true);
    appendLog([
      '✓ Auth state 4 · APPLIED · "credential stored"',
      "→ PECS handle reinitialised with the new credential",
      "> ready to open a session",
    ]);
  };

  const startSession = async (): Promise<void> => {
    if (!delivered || sessionOpen) return;
    appendLog([
      "> GATT link up · simulated transport",
      "→ m1 · 32 B (e)",
      "← m2 · 80 B (e, ee, s, es)",
      "→ m3 · 48 B (s, se; empty payload)",
      "→ 97-byte identity binds per profile layout (not computed here)",
    ]);
    await sleep(420);
    setSessionOpen(true);
    setPhase("signed");
    appendLog([
      "> session ACTIVE (simulated — no keys derived in this tab)",
      "→ enforcement unlocked",
    ]);
  };

  const sendCommand = async (): Promise<void> => {
    const record = grant;
    const owner = ownerKeys.current;
    const issuer = ownerPublic.current;
    if (!record || !owner || !issuer) return;

    const command = {
      cmd: "setpoint",
      device: record.grant.aud,
      grant: record.grant.serial,
      nonce: toB64Url(randomBytes(8)),
      value: 21.5,
    };
    const commandBytes = utf8(canonicalJson(command));
    const commandSignature = await signBytes(owner.privateKey, commandBytes);
    const ownerKey = await crypto.subtle.importKey("raw", issuer, { name: "Ed25519" }, false, [
      "verify",
    ]);
    const commandOk = await verifyBytes(ownerKey, commandSignature, commandBytes);
    const auth = await checkAuthorization(record, crl);
    const results: Checks = { ...auth, command: commandOk ? "pass" : "fail" };
    setChecks(results);

    const authorized =
      commandOk &&
      results.grant === "pass" &&
      results.credential === "pass" &&
      results.binding === "pass" &&
      results.window === "pass" &&
      results.revocation === "pass";

    appendLog([
      `$ popopx-ctrl --grant ${record.grant.serial} --setpoint 21.5`,
      results.grant === "pass" ? "✓ grant signature valid" : "✗ grant signature rejected",
      results.command === "pass" ? "✓ command signature valid" : "✗ command signature rejected",
      results.credential === "pass" ? "✓ PC credential verified" : "✗ PC credential rejected",
      results.binding === "pass" ? "✓ 0xB8 device binding valid" : "✗ device binding failed",
      results.window === "pass" ? "✓ inside validity window" : "✗ outside validity window",
      results.revocation === "pass"
        ? "✓ CRL checked · not revoked"
        : results.revocation === "revoked"
          ? "✗ subject revoked by POPOPX_CRL"
          : "✗ CRL verification failed",
    ]);

    if (authorized) {
      setPhase("verified");
      setCommandState("pass");
      appendLog(["→ execute: setpoint = 21.5 °C"]);
    } else if (results.revocation === "revoked") {
      setPhase("revoked");
      setCommandState("revoked");
      appendLog(["→ command dropped before actuation"]);
    } else {
      setPhase(results.window === "expired" ? "expired" : "tampered");
      setCommandState("tampered");
      appendLog(["→ command dropped before actuation"]);
    }
  };

  const tamperGrant = async (): Promise<void> => {
    const record = grant;
    if (!record) return;
    const mutated: GrantRecord = {
      ...record,
      grant: { ...record.grant, exp: record.grant.exp + 3600 },
    };
    setGrant(mutated);
    const results = await checkAuthorization(mutated, crl);
    setChecks({ ...results, command: "pending" });
    setPhase("tampered");
    setCommandState("tampered");
    setTab("auth");
    appendLog([
      "> modifying grant exp without a new signature",
      "✗ canonical JSON no longer matches the signature",
      "→ device rejects the next command",
    ]);
  };

  const revoke = async (): Promise<void> => {
    const record = signedGrant.current;
    const owner = ownerKeys.current;
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    if (!record || !owner || !issuer || !subject || crl) return;

    const now = Math.floor(Date.now() / 1000);
    const epoch = 1;
    const nextCrl = await buildCrl(issuer, subject, record.credential.serial, epoch, now, owner.privateKey);
    signedGrant.current = record;
    setGrant(record);
    setCrl(nextCrl);
    const results = await checkAuthorization(record, nextCrl);
    setChecks({ ...results, command: "pending" });
    setPhase("revoked");
    setCommandState("revoked");
    setTab("crl");
    appendLog([
      `$ wallet revoke --subject ${record.grant.aud} --serial ${record.credential.serial}`,
      `✓ POPOPX_CRL · ${nextCrl.bytes.length} B · epoch ${epoch} · 1 entry`,
      "✓ Ed25519 issuer signature",
      "> CRL handed to the device over the local link",
      "→ next command refused while offline",
    ]);
  };

  const statusTone: Record<Phase, { className: string; icon: ReactNode }> = {
    idle: {
      className: "border-white/10 bg-white/[0.03] text-white/55",
      icon: <Shield size={14} />,
    },
    offer: {
      className: "border-brand-400/30 bg-brand-500/[0.08] text-brand-200",
      icon: <Key size={14} />,
    },
    scanned: {
      className: "border-brand-400/30 bg-brand-500/[0.08] text-brand-200",
      icon: <Fingerprint size={14} />,
    },
    signed: {
      className: "border-brand-400/30 bg-brand-500/[0.08] text-brand-200",
      icon: <CheckCircle size={14} />,
    },
    verified: {
      className: "border-signal-500/30 bg-signal-500/[0.08] text-signal-300",
      icon: <CheckCircle size={14} />,
    },
    tampered: {
      className: "border-[#ff7a8a]/30 bg-[#ff7a8a]/[0.07] text-[#ff9aa6]",
      icon: <AlertTriangle size={14} />,
    },
    expired: {
      className: "border-amber-soft/30 bg-amber-soft/[0.07] text-amber-soft",
      icon: <Clock size={14} />,
    },
    revoked: {
      className: "border-amber-soft/30 bg-amber-soft/[0.07] text-amber-soft",
      icon: <Lock size={14} />,
    },
    unsupported: {
      className: "border-[#ff7a8a]/30 bg-[#ff7a8a]/[0.07] text-[#ff9aa6]",
      icon: <Info size={14} />,
    },
  };

  const checkIcon = (state: CheckState) => {
    if (state === "pass") return <CheckCircle size={14} className="text-signal-400/85" />;
    if (state === "fail") return <Close size={14} className="text-[#ff9aa6]" />;
    if (state === "revoked") return <Lock size={14} className="text-amber-soft" />;
    if (state === "expired") return <Clock size={14} className="text-amber-soft" />;
    return <span className="h-1.5 w-1.5 rounded-full bg-white/25" />;
  };

  const checkTone = (state: CheckState) =>
    state === "pass"
      ? "text-signal-300/85"
      : state === "fail"
        ? "text-[#ff9aa6]"
        : state === "revoked" || state === "expired"
          ? "text-amber-soft"
          : "text-white/28";

  const tone = statusTone[phase];
  const lockText = !grant ? null : !delivered ? p.authLocked : !sessionOpen ? p.sessionLocked : null;
  const resultText =
    lockText ??
    (commandState === "pass"
      ? p.commandPass
      : commandState === "tampered"
        ? p.commandTampered
        : commandState === "revoked"
          ? p.commandRevoked
          : commandState === "idle"
            ? p.commandIdle
            : p.commandWaiting);
  const resultTone =
    commandState === "pass"
      ? "border-signal-500/25 bg-signal-500/[0.06] text-signal-200"
      : commandState === "revoked"
        ? "border-amber-soft/25 bg-amber-soft/[0.06] text-amber-soft"
        : commandState === "tampered"
          ? "border-[#ff7a8a]/25 bg-[#ff7a8a]/[0.06] text-[#ff9aa6]"
          : "border-white/[0.08] bg-white/[0.02] text-white/42";

  const formatExpiry = (seconds: number) =>
    new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(seconds * 1000));

  const authText = grant
    ? `${JSON.stringify(grant.grant, null, 2)}\n\n// ${p.labels.signature} · Ed25519 · 64 B\n${toB64Url(grant.signature)}`
    : null;
  const credentialText = grant
    ? `// PC credential · ${grant.credential.bytes.length} B · label ${grant.credential.labelBytes} B\n${hexDump(grant.credential.bytes)}`
    : null;
  const crlText = crl
    ? `// POPOPX_CRL · epoch ${crl.epoch} · serial ${crl.serial} · ${crl.bytes.length} B\n${hexDump(crl.bytes)}`
    : null;
  const artifactText =
    tab === "auth" ? authText : tab === "credential" ? credentialText : crlText;
  const artifactLang = tab === "auth" ? "json" : "text";
  const artifactBytes =
    tab === "auth"
      ? grant
        ? utf8(authText ?? "").length
        : null
      : tab === "credential"
        ? grant?.credential.bytes.length ?? null
        : crl?.bytes.length ?? null;

  return (
    <div className="glass-panel overflow-hidden rounded-[28px]">
      <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="chip border-brand-400/25 bg-brand-500/[0.1] !text-[9.5px] !text-brand-200">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-signal-400" />
            {p.badge}
          </span>
          <span className="chip !text-[9px] !text-white/35">Web Crypto · Ed25519 · RFC 8785</span>
        </div>
        <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#f4f4ff] sm:text-[28px]">
          {p.title}
        </h3>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-white/45">{p.lead}</p>
      </div>

      {supported === false ? (
        <div className="border-b border-[#ff7a8a]/20 bg-[#ff7a8a]/[0.05] px-5 py-3 text-[12px] text-[#ff9aa6] sm:px-7">
          {p.unsupported}
        </div>
      ) : null}

      <div className="border-b border-white/[0.07] px-5 py-4 sm:px-7">
        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/38">
          <Info size={11} />
          {p.disclosureTitle}
        </div>
        <div className="mt-2.5 grid gap-2 md:grid-cols-2">
          {p.disclosureGroups.map((group) => {
            const tone = DISCLOSURE_TONES[group.id];
            return (
              <div
                key={group.id}
                className="rounded-xl border px-3.5 py-3"
                style={{ borderColor: tone.borderColor, background: tone.background }}
              >
                <div className="font-mono text-[8.5px] uppercase tracking-[0.14em]" style={{ color: tone.color }}>
                  {group.title}
                </div>
                <ul className="mt-1.5 space-y-1">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-white/45">
                      {tone.marker}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-b border-white/[0.07] px-5 py-4 sm:px-7">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {p.steps.map((step, index) => {
            const done = index < stepIndex;
            const active = index === stepIndex;
            return (
              <li
                key={step.id}
                aria-current={active ? "step" : undefined}
                className={`rounded-xl border px-3 py-2.5 ${
                  active
                    ? "border-brand-400/35 bg-brand-500/[0.09]"
                    : done
                      ? "border-signal-500/20 bg-signal-500/[0.035]"
                      : "border-white/[0.07] bg-white/[0.015]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[8.5px] ${
                      done
                        ? "border-signal-500/30 bg-signal-500/10 text-signal-300"
                        : active
                          ? "border-brand-400/40 bg-brand-500/15 text-brand-200"
                          : "border-white/12 text-white/30"
                    }`}
                  >
                    {done ? <CheckCircle size={11} /> : `0${index + 1}`}
                  </span>
                  <span
                    className={`min-w-0 text-[10.5px] font-medium leading-snug ${
                      active ? "text-white/85" : done ? "text-white/58" : "text-white/32"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                <div className="mt-1 pl-7 font-mono text-[8px] uppercase leading-snug tracking-[0.08em] text-white/25">
                  {step.note}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1 pl-7">
                  {step.tags.map((tag) => {
                    const tone = STEP_TAG_TONES[tag];
                    return (
                      <span
                        key={tag}
                        className="rounded-full border px-1.5 py-px font-mono text-[7.5px] uppercase tracking-[0.06em]"
                        style={{ color: tone.color, borderColor: tone.borderColor, background: tone.background }}
                      >
                        {p.stepTags[tag]}
                      </span>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid xl:grid-cols-[1.04fr_0.96fr]">
        <div className="flex flex-col border-b border-white/[0.07] p-5 sm:p-7 xl:border-b-0 xl:border-r">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/[0.08] text-brand-200">
                <Cpu size={16} />
              </span>
              <div>
                <div className="mono-label !text-[8.5px]">{p.mcuTitle}</div>
                <div className="mt-0.5 font-mono text-[9px] text-white/32">
                  {activeChip.label} · {activeChip.meta}
                </div>
              </div>
            </div>
            <span className="chip !px-2 !py-0.5 !text-[8.5px] !text-white/35">
              {p.chipLabel}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {p.chips.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={chip === item.id}
                disabled={busy}
                onClick={() => selectChip(item.id)}
                className={`focus-ring rounded-xl border px-2.5 py-2 text-left transition ${
                  chip === item.id
                    ? "border-brand-400/35 bg-brand-500/[0.1] text-white"
                    : "border-white/[0.07] bg-white/[0.02] text-white/48 hover:border-white/15 hover:text-white/75"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <span className="block text-[10.5px] font-medium">{item.label}</span>
                <span className="mt-0.5 block truncate font-mono text-[7.5px] text-white/28">
                  {item.meta}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label className="mono-label block !text-[9px]" htmlFor="provision-label">
                {p.deviceLabel}
              </label>
              <Input
                id="provision-label"
                className="mt-2"
                value={label}
                onValueChange={setLabel}
                placeholder={p.devicePlaceholder}
                maxLength={48}
                disabled={busy || Boolean(grant)}
              />
            </div>
            <Button
              variant="filled"
              size="md"
              tint="#5856d6"
              loading={busy}
              disabled={supported !== true}
              onClick={() => void withBusy(generate)}
            >
              {deviceId ? p.regenerate : p.generate}
            </Button>
          </div>

          <div className={`mt-4 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 ${tone.className}`}>
            {busy ? <Spinner size="sm" /> : tone.icon}
            <div className="min-w-0">
              <div className="text-[12px] font-medium">{p.status[phase]}</div>
              <div className="mt-0.5 text-[10px] text-white/32">{p.statusNote}</div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[150px_1fr]">
            <div className="flex min-h-[176px] flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3">
              <div className="mono-label mb-2 !text-[8.5px]">{p.offerTitle}</div>
              {qr ? (
                <img
                  src={qr}
                  alt={p.offerTitle}
                  width={132}
                  height={132}
                  className="h-[132px] w-[132px] rounded-lg bg-white p-1.5"
                />
              ) : (
                <div className="grid h-[132px] w-[132px] place-items-center rounded-lg border border-dashed border-white/12 p-3 text-center text-[9.5px] leading-snug text-white/28">
                  {supported === null ? <Spinner size="sm" /> : p.offerWaiting}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              {offer && deviceId ? (
                <div className="space-y-2.5">
                  <div>
                    <div className="mono-label !text-[8px]">{p.labels.deviceId}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-white/68">{deviceId}</div>
                  </div>
                  <div>
                    <div className="mono-label !text-[8px]">{p.labels.publicKey}</div>
                    <div className="mt-0.5 break-all font-mono text-[9px] leading-relaxed text-white/48">
                      {toB64Url(offer.publicKey)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[9.5px] text-signal-300/80">
                    <CheckCircle size={12} />
                    {p.offerVerified}
                  </div>
                  <div className="flex gap-2 font-mono text-[8px] uppercase tracking-[0.08em] text-white/28">
                    <span>MAGIC 0xB8</span>
                    <span>·</span>
                    <span>{OFFER_LEN} B</span>
                    <span>·</span>
                    <span>ED25519</span>
                  </div>
                  <p className="text-[9px] leading-snug text-white/24">{p.offerHint}</p>
                </div>
              ) : (
                <div className="grid h-full min-h-[132px] place-items-center text-center">
                  <div>
                    <Key size={22} className="mx-auto text-white/15" />
                    <p className="mt-2 max-w-[220px] text-[10px] leading-snug text-white/26">
                      {p.offerWaiting}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#05060c]">
            <div className="flex items-center gap-2 border-b border-white/[0.07] px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#ff6b6b]/60" />
              <span className="h-2 w-2 rounded-full bg-[#f5c97a]/60" />
              <span className="h-2 w-2 rounded-full bg-[#45e0a0]/60" />
              <span className="ml-1 truncate font-mono text-[9px] text-white/35">{p.terminalTitle}</span>
              <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-signal-300/50">
                local
              </span>
            </div>
            <div
              ref={terminal}
              className="code-scroll min-h-[150px] flex-1 overflow-auto p-3 font-mono text-[10px] leading-[1.7]"
            >
              {log.map((line, index) => {
                const toneClass = line.startsWith("✓")
                  ? "text-signal-300/80"
                  : line.startsWith("✗")
                    ? "text-[#ff9aa6]"
                    : line.startsWith("$")
                      ? "text-brand-200"
                      : line.startsWith(">")
                        ? "text-white/32"
                        : line.startsWith("→")
                          ? "text-brand-300/75"
                          : "text-white/55";
                return (
                  <div key={index} className="break-all whitespace-pre-wrap">
                    <span className={toneClass}>{line}</span>
                  </div>
                );
              })}
              <span className="inline-block h-3 w-1.5 animate-pulse bg-brand-300/70 align-middle" />
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col p-5 sm:p-7">
          <div className="overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#080912] shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-2xl border border-brand-400/25 bg-brand-500/[0.12] text-brand-200">
                <Phone size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-medium text-white/85">{p.walletTitle}</div>
                <div className="truncate text-[8.5px] text-white/32">{p.walletSubtitle}</div>
              </div>
              <span className="shrink-0 rounded-full border border-signal-500/20 bg-signal-500/[0.06] px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-signal-300/70">
                {p.walletStatus}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {!offer ? (
                <div className="grid min-h-[430px] place-items-center rounded-2xl border border-dashed border-white/[0.09] p-6 text-center">
                  <div>
                    <Fingerprint size={26} className="mx-auto text-white/15" />
                    <p className="mt-2 max-w-[240px] text-[11px] leading-relaxed text-white/28">
                      {p.scanHint}
                    </p>
                  </div>
                </div>
              ) : !scanned ? (
                <div className="grid min-h-[430px] place-items-center rounded-2xl border border-dashed border-brand-400/20 bg-brand-500/[0.025] p-6 text-center">
                  <div className="max-w-[280px]">
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-brand-400/25 bg-brand-500/[0.08] text-brand-200">
                      <Fingerprint size={28} />
                    </span>
                    <p className="mt-3 text-[13px] font-medium text-white/85">{p.scanTitle}</p>
                    <p className="mt-1.5 text-[10px] leading-relaxed text-white/35">{p.scanHint}</p>
                    <Button
                      className="mt-4"
                      variant="filled"
                      size="md"
                      tint="#5856d6"
                      loading={busy}
                      disabled={supported !== true}
                      onClick={() => void withBusy(scan)}
                    >
                      {p.scan}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5">
                    <div className="flex items-center gap-2">
                      <Shield size={13} className="text-brand-300/80" />
                      <span className="mono-label !text-[8.5px]">{p.requestTitle}</span>
                      <span className="ml-auto rounded-full border border-signal-500/20 bg-signal-500/[0.06] px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] text-signal-300/70">
                        0xB8 ✓
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[10px] text-white/60">{deviceId}</div>
                    <div className="mt-0.5 text-[9.5px] text-white/30">
                      {activeChip.label} · {p.requestLine}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="mono-label !text-[8.5px]">{p.permissionsTitle}</div>
                      <span className="font-mono text-[8px] text-white/24">
                        {selectedScopes.length}/{p.scopes.length}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {p.scopes.map((scope) => {
                        const checked = scopes[scope.id];
                        return (
                          <label
                            key={scope.id}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                              checked
                                ? "border-brand-400/25 bg-brand-500/[0.055]"
                                : "border-white/[0.07] bg-white/[0.015]"
                            } ${confirmed || grant ? "cursor-not-allowed opacity-80" : "hover:border-white/15"}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={busy || confirmed || Boolean(grant)}
                              onChange={() => toggleScope(scope.id)}
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#6f6cf0]"
                            />
                            <span className="min-w-0">
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <code className="font-mono text-[9px] text-brand-200/85">{scope.id}</code>
                                <span className="text-[10px] font-medium text-white/68">{scope.label}</span>
                              </span>
                              <span className="mt-0.5 block text-[9px] leading-snug text-white/32">
                                {scope.description}
                              </span>
                              <span className="mt-1 inline-block rounded border border-white/[0.07] bg-white/[0.025] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.06em] text-white/28">
                                {scope.pecs}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[8.5px] leading-snug text-white/22">{p.permissionsHint}</p>
                  </div>

                  <div>
                    <div className="mono-label !text-[8.5px]">{p.validityLabel}</div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {p.validity.map((option) => (
                        <button
                          key={option.seconds}
                          type="button"
                          aria-pressed={validitySeconds === option.seconds}
                          disabled={busy || confirmed || Boolean(grant)}
                          onClick={() => {
                            if (!confirmed && !grant) setValiditySeconds(option.seconds);
                          }}
                          className={`focus-ring rounded-lg border px-2 py-1.5 font-mono text-[9px] transition ${
                            validitySeconds === option.seconds
                              ? "border-brand-400/35 bg-brand-500/[0.1] text-brand-200"
                              : "border-white/[0.07] bg-white/[0.02] text-white/38 hover:border-white/15"
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {grant ? (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-signal-500/25 bg-signal-500/[0.045] p-3.5">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-signal-300" />
                        <span className="text-[11.5px] font-medium text-signal-200">{p.signed}</span>
                      </div>
                      <p className="mt-1.5 text-[9px] leading-relaxed text-white/35">{p.signedHint}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {grant.grant.scopes.map((scope) => (
                          <span
                            key={scope}
                            className="rounded-full border border-brand-400/20 bg-brand-500/[0.07] px-2 py-0.5 font-mono text-[8px] text-brand-200/80"
                          >
                            {scope}
                          </span>
                        ))}
                      </div>
                      <dl className="mt-2.5 grid grid-cols-2 gap-2 text-[8.5px]">
                        <div>
                          <dt className="font-mono uppercase tracking-[0.08em] text-white/25">
                            {p.labels.serial}
                          </dt>
                          <dd className="mt-0.5 font-mono text-white/55">{grant.grant.serial}</dd>
                        </div>
                        <div>
                          <dt className="font-mono uppercase tracking-[0.08em] text-white/25">
                            {p.labels.expires}
                          </dt>
                          <dd className="mt-0.5 font-mono text-white/55">{formatExpiry(grant.grant.exp)}</dd>
                        </div>
                      </dl>
                      <div className="mt-2 break-all rounded-lg border border-white/[0.06] bg-black/20 px-2 py-1.5 font-mono text-[8px] leading-relaxed text-white/35">
                        {p.labels.signature} · {shot(grant.signature, 34)}
                      </div>
                      <Button
                        className="mt-3 w-full"
                        variant="glass"
                        size="sm"
                        disabled={busy || Boolean(crl)}
                        onClick={() => void withBusy(revoke)}
                      >
                        {crl ? p.revoked : p.revoke}
                      </Button>
                        <p className="mt-1.5 text-[8.5px] leading-snug text-white/24">{p.revokeHint}</p>
                      </div>

                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5">
                        <div className="flex items-center gap-2">
                          <Shield size={13} className="text-brand-300/80" />
                          <span className="mono-label !text-[8.5px]">{p.authMailboxTitle}</span>
                          <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] text-white/40">
                            {p.authReadLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[8.5px] leading-relaxed text-white/28">
                          {p.authMailboxHint}
                        </p>
                        <ol className="mt-2.5 space-y-1">
                          {AUTH_SEQUENCE.map((state, index) => {
                            const currentIndex = AUTH_SEQUENCE.indexOf(authState);
                            const done = delivered || (currentIndex >= 0 && index < currentIndex);
                            const active = authState === state && !delivered;
                            return (
                              <li
                                key={state}
                                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                                  active
                                    ? "border-brand-400/30 bg-brand-500/[0.08]"
                                    : done
                                      ? "border-signal-500/15 bg-signal-500/[0.03]"
                                      : "border-white/[0.05] bg-white/[0.012]"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                    done
                                      ? "bg-signal-400"
                                      : active
                                        ? "animate-pulse-dot bg-brand-300"
                                        : "bg-white/20"
                                  }`}
                                />
                                <span
                                  className={`font-mono text-[8.5px] ${
                                    done
                                      ? "text-signal-300/80"
                                      : active
                                        ? "text-brand-200"
                                        : "text-white/30"
                                  }`}
                                >
                                  {p.authStates[state]}
                                </span>
                                {active && busy ? <Spinner size="sm" className="ml-auto" /> : null}
                              </li>
                            );
                          })}
                          {authState === "failed" ? (
                            <li className="flex items-center gap-2 rounded-lg border border-[#ff7a8a]/25 bg-[#ff7a8a]/[0.05] px-2.5 py-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#ff9aa6]" />
                              <span className="font-mono text-[8.5px] text-[#ff9aa6]">
                                {p.authStates.failed}
                              </span>
                            </li>
                          ) : null}
                        </ol>
                        {!delivered ? (
                          <Button
                            className="mt-3 w-full"
                            variant="glass"
                            size="sm"
                            disabled={busy || phase === "unsupported"}
                            onClick={() => void withBusy(deliverCredential)}
                          >
                            {p.deliver}
                          </Button>
                        ) : (
                          <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-signal-500/25 bg-signal-500/[0.05] px-2.5 py-1.5 text-[10px] text-signal-200">
                            <CheckCircle size={12} />
                            {p.delivered}
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5">
                        <div className="flex items-center gap-2">
                          <Network size={13} className="text-brand-300/80" />
                          <span className="mono-label !text-[8.5px]">{p.sessionTitle}</span>
                          <span className="ml-auto font-mono text-[8px] text-white/28">
                            32 / 80 / 48 B
                          </span>
                        </div>
                        <p className="mt-1.5 text-[8.5px] leading-relaxed text-white/28">
                          {p.sessionHint}
                        </p>
                        {sessionOpen ? (
                          <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-signal-500/25 bg-signal-500/[0.05] px-2.5 py-1.5 text-[10px] text-signal-200">
                            <CheckCircle size={12} />
                            {p.sessionOpen}
                          </div>
                        ) : (
                          <Button
                            className="mt-2.5 w-full"
                            variant="glass"
                            size="sm"
                            disabled={!delivered || busy}
                            onClick={() => void withBusy(startSession)}
                          >
                            {delivered ? p.startSession : p.sessionLocked}
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : confirmed ? (
                    <div className="rounded-2xl border border-brand-400/25 bg-brand-500/[0.05] p-3.5">
                      <div className="flex items-center gap-2 text-[10.5px] text-brand-200">
                        <Key size={13} />
                        {p.confirmHint}
                      </div>
                      <Button
                        className="mt-3 w-full"
                        variant="filled"
                        size="md"
                        tint="#5856d6"
                        loading={busy}
                        onClick={() => void withBusy(signAuthorization)}
                      >
                        {p.sign}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="w-full"
                      variant="filled"
                      size="md"
                      tint="#5856d6"
                      disabled={busy || selectedScopes.length === 0}
                      onClick={confirmPermissions}
                    >
                      {p.confirm}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
              <div className="mono-label !text-[7.5px]">{p.labels.offer}</div>
              <div className="mt-0.5 font-mono text-[9.5px] text-white/62">
                {offer ? `${OFFER_LEN} B` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
              <div className="mono-label !text-[7.5px]">{p.labels.credential}</div>
              <div className="mt-0.5 font-mono text-[9.5px] text-white/62">
                {grant ? `${grant.credential.bytes.length} B` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
              <div className="mono-label !text-[7.5px]">{p.labels.crl}</div>
              <div className="mt-0.5 font-mono text-[9.5px] text-white/62">
                {crl ? `${crl.bytes.length} B` : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.07] p-5 sm:p-7">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="eyebrow">
              <span className="inline-block h-px w-8 bg-gradient-to-r from-brand-400/80 to-transparent" />
              STEP 06
            </div>
            <h4 className="mt-2 text-[18px] font-semibold tracking-[-0.01em] text-[#f2f2fc]">
              {p.enforcementTitle}
            </h4>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/32">{p.enforcementHint}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="filled"
              size="sm"
              tint="#2f9e73"
              disabled={!grant || !sessionOpen || busy}
              onClick={() => void withBusy(sendCommand)}
            >
              {p.commandSend}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={!grant || !sessionOpen || busy || Boolean(crl) || phase === "tampered"}
              onClick={() => void withBusy(tamperGrant)}
            >
              {p.commandTamper}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || (!offer && phase !== "unsupported")}
              onClick={resetState}
            >
              {p.reset}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <div className="mono-label !text-[8.5px]">{p.checksTitle}</div>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {(Object.keys(p.checks) as CheckName[]).map((name) => {
              const state = checks[name];
              return (
                <div
                  key={name}
                  className="flex items-center gap-2 rounded-lg border border-white/[0.055] bg-white/[0.02] px-2.5 py-2"
                >
                  {checkIcon(state)}
                  <span className="min-w-0 flex-1 text-[10px] leading-snug text-white/52">
                    {p.checks[name]}
                  </span>
                  <span
                    className={`shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] ${checkTone(state)}`}
                  >
                    {p.checkState[state]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`mt-3 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 ${resultTone}`}>
          {commandState === "pass" ? (
            <CheckCircle size={15} />
          ) : commandState === "tampered" ? (
            <AlertTriangle size={15} />
          ) : commandState === "revoked" ? (
            <Lock size={15} />
          ) : (
            <Info size={15} />
          )}
          <span className="text-[11px] font-medium">{resultText}</span>
          {busy ? <Spinner size="sm" className="ml-auto" /> : null}
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="mono-label !text-[8.5px]">{p.artifactsTitle}</div>
            {artifactText ? <CopyButton text={artifactText} label={p.copy} compact /> : null}
          </div>
          <div role="tablist" aria-label={p.artifactsTitle} className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(p.artifactTabs) as ArtifactTabId[]).map((id) => {
              const selected = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(id)}
                  className={`focus-ring rounded-full border px-2.5 py-1 font-mono text-[8.5px] transition ${
                    selected
                      ? "border-brand-400/30 bg-brand-500/[0.1] text-brand-200"
                      : "border-white/[0.08] bg-white/[0.02] text-white/35 hover:border-white/15 hover:text-white/65"
                  }`}
                >
                  {p.artifactTabs[id]}
                </button>
              );
            })}
          </div>
          <div className="mt-2">
            {artifactText ? (
              <CodeBlock
                code={artifactText}
                lang={artifactLang}
                title={`${p.artifactTabs[tab]}${artifactBytes ? ` · ${artifactBytes} B` : ""}`}
                maxHeight="17rem"
                showCopy={false}
              />
            ) : (
              <div className="grid min-h-[140px] place-items-center rounded-2xl border border-dashed border-white/[0.09] p-5 text-center">
                <div>
                  <Network size={20} className="mx-auto text-white/15" />
                  <p className="mt-2 max-w-xs text-[10px] leading-relaxed text-white/26">
                    {p.artifactWaiting[tab]}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.07] bg-white/[0.015] px-5 py-3.5 sm:px-7">
        <p className="text-[10px] leading-relaxed text-white/28">{p.note}</p>
      </div>
    </div>
  );
}
