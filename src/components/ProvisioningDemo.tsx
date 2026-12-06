import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Input, Spinner } from "glisse";
import { useSite } from "../i18n";
import type { ProvisioningCopy } from "../content/types";
import { CodeBlock, CopyButton } from "./Code";
import { AlertTriangle, CheckCircle, Close, Info, Key, Shield } from "./Icons";

type CheckName = keyof ProvisioningCopy["checks"];
type CheckState = keyof ProvisioningCopy["checkState"];
type Phase = keyof ProvisioningCopy["status"];
type Checks = Record<CheckName, CheckState>;
type Bytes = Uint8Array<ArrayBuffer>;

const OFFER_LEN = 121;
const OFFER_SIGNED = 57;
const OFFER_MAGIC = 0xb8;
const CRED_HEADER = 97;
const CRED_MAX_LABEL = 32;
const PAIR_LABEL = new TextEncoder().encode("POPOPX-PECS-PAIR-v1");
const CAP_MESSAGE = 0x01;
const CAP_ROUTE = 0x02;
const CAP_RELAY = 0x04;
const CAP_PAIR = 0x08;

interface Credential {
  bytes: Bytes;
  prefixLen: number;
  labelBytes: number;
  capabilities: number;
  serial: number;
  notBefore: number;
  notAfter: number;
}

const PENDING: Checks = {
  signature: "pending",
  subject: "pending",
  possession: "pending",
  window: "pending",
};

const CAP_LABELS: { bit: number; name: string }[] = [
  { bit: CAP_MESSAGE, name: "MESSAGE" },
  { bit: CAP_ROUTE, name: "ROUTE" },
  { bit: CAP_RELAY, name: "RELAY" },
  { bit: CAP_PAIR, name: "PAIR" },
];

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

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

function signedLabel(): Bytes {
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
  return { bytes: out, prefixLen, labelBytes: labelBytes.length, capabilities, serial, notBefore, notAfter };
}

function tamperCaps(credential: Credential): Credential {
  const bytes = credential.bytes.slice();
  bytes[4] = (bytes[4] ^ 0x7f) & 0xff;
  return { ...credential, bytes, capabilities: new DataView(bytes.buffer).getUint16(4, true) };
}

export function ProvisioningDemo() {
  const { t } = useSite();
  const p = t.quickstart.provisioning;

  const [phase, setPhase] = useState<Phase>("idle");
  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [credential, setCredential] = useState<Credential | null>(null);
  const [checks, setChecks] = useState<Checks>(PENDING);
  const [log, setLog] = useState<string[]>([p.terminalIdle]);
  const [qr, setQr] = useState<string | null>(null);

  const ownerKeys = useRef<CryptoKeyPair | null>(null);
  const ownerPublic = useRef<Bytes | null>(null);
  const deviceKeys = useRef<CryptoKeyPair | null>(null);
  const devicePublic = useRef<Bytes | null>(null);
  const offer = useRef<Bytes | null>(null);
  const credentialRef = useRef<Credential | null>(null);
  const deviceIdRef = useRef<string | null>(null);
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

  const generate = async (): Promise<boolean> => {
    try {
      const name = label.trim() || "unlabeled-node";
      setLog([
        `$ popopx-provision --label "${name}"`,
        "> Ed25519 keypairs · offer 0xB8 · local only",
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
      const signature = new Uint8Array(
        await crypto.subtle.sign({ name: "Ed25519" }, device.privateKey, concat(signedLabel(), prefix)),
      );
      const nextOffer = buildOffer(devicePub, nonce, 0, signature);

      ownerKeys.current = owner;
      ownerPublic.current = ownerPub;
      deviceKeys.current = device;
      devicePublic.current = devicePub;
      deviceIdRef.current = id;
      offer.current = nextOffer;
      credentialRef.current = null;

      setDeviceId(id);
      setCredential(null);
      setChecks(PENDING);
      setPhase("generated");
      appendLog([
        `✓ device Ed25519 keypair · ${id}`,
        `✓ offer 0xB8 · ${OFFER_LEN} B · self-signed`,
        "✓ owner keypair (demo, in-memory)",
        "> awaiting owner credential",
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
      return true;
    } catch (error) {
      if (supported === false) {
        setPhase("unsupported");
      } else {
        appendLog([`✗ ${error instanceof Error ? error.message : String(error)}`]);
      }
      return false;
    }
  };

  const sign = async (): Promise<boolean> => {
    const owner = ownerKeys.current;
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    if (!owner || !issuer || !subject) return false;
    try {
      const now = Math.floor(Date.now() / 1000);
      const labelBytes = new TextEncoder().encode(label.trim() || "unlabeled-node").slice(0, CRED_MAX_LABEL);
      const capabilities = CAP_MESSAGE | CAP_ROUTE;
      const prefix = buildCredentialBytes(
        issuer,
        subject,
        capabilities,
        1,
        now,
        now + 7 * 24 * 3600,
        labelBytes,
        new Uint8Array(64),
      );
      const signature = new Uint8Array(
        await crypto.subtle.sign(
          { name: "Ed25519" },
          owner.privateKey,
          prefix.bytes.slice(0, prefix.prefixLen),
        ),
      );
      const next = buildCredentialBytes(
        issuer,
        subject,
        capabilities,
        1,
        now,
        now + 7 * 24 * 3600,
        labelBytes,
        signature,
      );
      credentialRef.current = next;
      setCredential(next);
      setChecks(PENDING);
      setPhase("authorized");
      appendLog([
        `$ popopx-provision authorize ${deviceIdRef.current}`,
        `✓ PC credential · ${next.bytes.length} B · label ${next.labelBytes} B`,
        "✓ Ed25519 signature over bytes [0, 97+N)",
        "> ready for local verification",
      ]);
      return true;
    } catch (error) {
      appendLog([`✗ ${error instanceof Error ? error.message : String(error)}`]);
      return false;
    }
  };

  const checkCredential = async (current: Credential): Promise<Checks> => {
    const results: Checks = {
      signature: "fail",
      subject: "fail",
      possession: "fail",
      window: "fail",
    };
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    const device = deviceKeys.current;
    const currentOffer = offer.current;
    if (!issuer || !subject || !device || !currentOffer) return results;

    try {
      const ownerKey = await crypto.subtle.importKey("raw", issuer, { name: "Ed25519" }, false, [
        "verify",
      ]);
      results.signature = (await crypto.subtle.verify(
        { name: "Ed25519" },
        ownerKey,
        current.bytes.slice(current.prefixLen),
        current.bytes.slice(0, current.prefixLen),
      ))
        ? "pass"
        : "fail";
    } catch {
      results.signature = "fail";
    }

    results.subject = toHex(current.bytes.slice(64, 96)) === toHex(subject) ? "pass" : "fail";

    try {
      const offerKey = await crypto.subtle.importKey("raw", subject, { name: "Ed25519" }, false, [
        "verify",
      ]);
      const offerPrefix = currentOffer.slice(0, OFFER_SIGNED);
      const offerOk = await crypto.subtle.verify(
        { name: "Ed25519" },
        offerKey,
        currentOffer.slice(OFFER_SIGNED),
        concat(signedLabel(), offerPrefix),
      );
      const offerSubject = toHex(currentOffer.slice(1, 33)) === toHex(subject);
      results.possession = offerOk && offerSubject ? "pass" : "fail";
    } catch {
      results.possession = "fail";
    }

    const now = Math.floor(Date.now() / 1000);
    results.window =
      now >= current.notBefore && (current.notAfter === 0 || now < current.notAfter)
        ? "pass"
        : "expired";
    return results;
  };

  const verifyNow = async (): Promise<void> => {
    const current = credentialRef.current;
    if (!current) return;
    const results = await checkCredential(current);
    setChecks(results);
    const next: Phase =
      results.window === "expired"
        ? "expired"
        : results.signature === "pass" && results.subject === "pass" && results.possession === "pass"
          ? "verified"
          : "tampered";
    setPhase(next);
    appendLog([
      `$ popopx-provision verify ${deviceIdRef.current}`,
      results.signature === "pass" ? "✓ issuer signature valid" : "✗ signature mismatch",
      results.subject === "pass" ? "✓ subject key equals device" : "✗ subject key mismatch",
      results.possession === "pass" ? "✓ 0xB8 offer binding valid" : "✗ offer binding failed",
      results.window === "pass" ? "✓ inside validity window" : "✗ outside validity window",
    ]);
  };

  const tamper = async (): Promise<void> => {
    const current = credentialRef.current;
    if (!current) return;
    const mutated = tamperCaps(current);
    credentialRef.current = mutated;
    setCredential(mutated);
    const results = await checkCredential(mutated);
    setChecks(results);
    setPhase("tampered");
    appendLog([
      "> flipping capability byte at offset 4",
      "✗ signature no longer covers the credential",
      "→ rejected before any session opens",
    ]);
  };

  const expire = async (): Promise<void> => {
    const owner = ownerKeys.current;
    const issuer = ownerPublic.current;
    const subject = devicePublic.current;
    const current = credentialRef.current;
    if (!owner || !issuer || !subject || !current) return;
    try {
      const now = Math.floor(Date.now() / 1000);
      const labelBytes = current.bytes.slice(97, 97 + current.labelBytes);
      const prefix = buildCredentialBytes(
        issuer,
        subject,
        current.capabilities,
        current.serial,
        now - 7200,
        now - 60,
        labelBytes,
        new Uint8Array(64),
      );
      const signature = new Uint8Array(
        await crypto.subtle.sign(
          { name: "Ed25519" },
          owner.privateKey,
          prefix.bytes.slice(0, prefix.prefixLen),
        ),
      );
      const next = buildCredentialBytes(
        issuer,
        subject,
        current.capabilities,
        current.serial,
        now - 7200,
        now - 60,
        labelBytes,
        signature,
      );
      credentialRef.current = next;
      setCredential(next);
      const results = await checkCredential(next);
      setChecks(results);
      setPhase("expired");
      appendLog([
        "$ popopx-provision expire --not-after now-60",
        "✓ credential re-signed by the owner",
        "✗ not_after is in the past · rejected offline",
      ]);
    } catch (error) {
      appendLog([`✗ ${error instanceof Error ? error.message : String(error)}`]);
    }
  };

  const reset = (): void => {
    ownerKeys.current = null;
    ownerPublic.current = null;
    deviceKeys.current = null;
    devicePublic.current = null;
    offer.current = null;
    credentialRef.current = null;
    deviceIdRef.current = null;
    setDeviceId(null);
    setCredential(null);
    setChecks(PENDING);
    setQr(null);
    setPhase(supported === false ? "unsupported" : "idle");
    setLog([p.terminalIdle]);
  };

  const runAll = async (): Promise<void> => {
    const generated = await generate();
    if (!generated) return;
    const signed = await sign();
    if (!signed) return;
    await verifyNow();
  };

  const token = credential ? hexDump(credential.bytes) : null;
  const hasCredential = Boolean(credential);

  const statusTone: Record<Phase, { className: string; icon: ReactNode }> = {
    idle: {
      className: "border-white/10 bg-white/[0.03] text-white/55",
      icon: <Shield size={14} />,
    },
    generated: {
      className: "border-brand-400/30 bg-brand-500/[0.08] text-brand-200",
      icon: <Key size={14} />,
    },
    authorized: {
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
      icon: <AlertTriangle size={14} />,
    },
    unsupported: {
      className: "border-[#ff7a8a]/30 bg-[#ff7a8a]/[0.07] text-[#ff9aa6]",
      icon: <Info size={14} />,
    },
  };

  const checkIcon = (state: CheckState) => {
    if (state === "pass") return <CheckCircle size={14} className="text-signal-400/85" />;
    if (state === "fail") return <Close size={14} className="text-[#ff9aa6]" />;
    if (state === "expired") return <AlertTriangle size={14} className="text-amber-soft" />;
    return <span className="h-1.5 w-1.5 rounded-full bg-white/25" />;
  };

  const checkTone = (state: CheckState) =>
    state === "pass"
      ? "text-signal-300/85"
      : state === "fail"
        ? "text-[#ff9aa6]"
        : state === "expired"
          ? "text-amber-soft"
          : "text-white/28";

  const tone = statusTone[phase];

  return (
    <div className="glass-panel overflow-hidden rounded-[28px]">
      <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="chip border-brand-400/25 bg-brand-500/[0.1] !text-[9.5px] !text-brand-200">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-signal-400" />
            {p.badge}
          </span>
          {supported === false ? (
            <span className="chip !text-[9px] !text-[#ff9aa6]">Web Crypto · Ed25519</span>
          ) : null}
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

      <div className="grid gap-0 xl:grid-cols-[0.96fr_1.04fr]">
        <div className="border-b border-white/[0.07] p-5 sm:p-7 xl:border-b-0 xl:border-r">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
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
                disabled={busy}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="filled"
                size="md"
                tint="#5856d6"
                loading={busy}
                disabled={supported !== true}
                onClick={() => void withBusy(async () => { await generate(); })}
              >
                {deviceId ? p.regenerate : p.generate}
              </Button>
              <Button
                variant="glass"
                size="md"
                disabled={supported !== true}
                onClick={() =>
                  void withBusy(async () => {
                    reset();
                    await runAll();
                  })
                }
              >
                {p.runAll}
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              variant="glass"
              size="sm"
              disabled={busy || phase !== "generated"}
              onClick={() => void withBusy(async () => { await sign(); })}
            >
              {p.sign}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || !hasCredential || phase === "tampered" || phase === "expired"}
              onClick={() => void withBusy(verifyNow)}
            >
              {p.verify}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || !hasCredential || phase === "tampered" || phase === "expired"}
              onClick={() => void withBusy(tamper)}
            >
              {p.tamper}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || !hasCredential || phase === "tampered" || phase === "expired"}
              onClick={() => void withBusy(expire)}
            >
              {p.expire}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || phase === "idle" || phase === "unsupported"}
              onClick={reset}
            >
              {p.reset}
            </Button>
            {busy ? <Spinner size="sm" /> : null}
          </div>

          <div className={`mt-4 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 ${tone.className}`}>
            {busy ? <Spinner size="sm" /> : tone.icon}
            <div className="min-w-0">
              <div className="text-[12px] font-medium">{p.status[phase]}</div>
              <div className="mt-0.5 text-[10px] text-white/32">{p.statusNote}</div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[150px_1fr]">
            <div className="flex min-h-[168px] flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3">
              <div className="mono-label mb-2 !text-[8.5px]">{p.qrTitle}</div>
              {qr ? (
                <img
                  src={qr}
                  alt={p.qrTitle}
                  width={132}
                  height={132}
                  className="h-[132px] w-[132px] rounded-lg bg-white p-1.5"
                />
              ) : (
                <div className="grid h-[132px] w-[132px] place-items-center rounded-lg border border-dashed border-white/12 p-3 text-center text-[9.5px] leading-snug text-white/28">
                  {supported === null ? <Spinner size="sm" /> : p.qrWaiting}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="mono-label !text-[8.5px]">{p.checksTitle}</div>
                {deviceId ? (
                  <span className="max-w-[150px] truncate font-mono text-[8.5px] text-white/35">
                    {deviceId}
                  </span>
                ) : null}
              </div>
              <ul className="mt-2 space-y-1.5">
                {(Object.keys(p.checks) as CheckName[]).map((name) => {
                  const state = checks[name];
                  return (
                    <li
                      key={name}
                      className="flex items-center gap-2 rounded-lg border border-white/[0.055] bg-white/[0.02] px-2.5 py-1.5"
                    >
                      {checkIcon(state)}
                      <span className="min-w-0 flex-1 truncate text-[10.5px] text-white/55">
                        {p.checks[name]}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[8.5px] uppercase tracking-[0.1em] ${checkTone(state)}`}
                      >
                        {p.checkState[state]}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[9px] leading-snug text-white/24">{p.qrHint}</p>
            </div>
          </div>

          {credential ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                <div className="mono-label !text-[8px]">PC</div>
                <div className="mt-1 font-mono text-[10px] text-white/62">
                  {credential.bytes.length} B · label {credential.labelBytes} B
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                <div className="mono-label !text-[8px]">window</div>
                <div className="mt-1 font-mono text-[10px] text-white/62">
                  {credential.notAfter - credential.notBefore} s
                </div>
              </div>
            </div>
          ) : null}

          {credential ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mono-label mr-1 !text-[8.5px]">{p.scopesLabel}</span>
              {CAP_LABELS.filter((cap) => credential.capabilities & cap.bit).map((cap) => (
                <span key={cap.bit} className="chip !px-2 !py-0.5 !text-[8.5px] !text-brand-200/70">
                  {cap.name}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col p-5 sm:p-7">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#05060c]">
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
              className="code-scroll max-h-[210px] min-h-[160px] overflow-auto p-3 font-mono text-[10px] leading-[1.7]"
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
                        : "text-white/55";
                return (
                  <div key={index} className={`break-all whitespace-pre-wrap ${toneClass}`}>
                    {line}
                  </div>
                );
              })}
              <span className="inline-block h-3 w-1.5 animate-pulse bg-brand-300/70 align-middle" />
            </div>
          </div>

          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            {token ? (
              <>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="mono-label !text-[8.5px]">{p.viewRaw}</span>
                  <CopyButton text={token} label={p.copyToken} compact />
                </div>
                <CodeBlock
                  code={token}
                  lang="text"
                  title={`${p.tokenTitle} · ${credential?.bytes.length} B`}
                  maxHeight="16rem"
                  showCopy={false}
                  className="flex-1"
                />
              </>
            ) : (
              <div className="grid flex-1 place-items-center rounded-2xl border border-dashed border-white/[0.09] p-6 text-center">
                <div>
                  <Key size={22} className="mx-auto text-white/15" />
                  <p className="mt-2 text-[11px] text-white/26">{p.tokenWaiting}</p>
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
