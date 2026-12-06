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

interface DemoGrant {
  v: number;
  type: string;
  issuer: string;
  subject: string;
  device_public_key: string;
  scopes: string[];
  transports: string[];
  issued_at: string;
  expires_at: string;
  crl_epoch: number;
  nonce: string;
}

interface CrlEntry {
  id: string;
  key_sha256: string;
  revoked_at: string;
  reason: string;
}

interface CrlState {
  epoch: number;
  entries: CrlEntry[];
  body: Record<string, unknown> | null;
  signature: string | null;
}

const PENDING: Checks = {
  signature: "pending",
  binding: "pending",
  possession: "pending",
  crl: "pending",
};

const EMPTY_CRL: CrlState = { epoch: 41, entries: [], body: null, signature: null };

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function toB64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(value: string): Bytes {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)));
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

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

export function ProvisioningDemo() {
  const { t } = useSite();
  const p = t.quickstart.provisioning;

  const [phase, setPhase] = useState<Phase>("idle");
  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [grant, setGrant] = useState<DemoGrant | null>(null);
  const [checks, setChecks] = useState<Checks>(PENDING);
  const [crl, setCrl] = useState<CrlState>(EMPTY_CRL);
  const [log, setLog] = useState<string[]>([p.terminalIdle]);
  const [qr, setQr] = useState<string | null>(null);
  const [tampered, setTampered] = useState(false);

  const ownerKeys = useRef<CryptoKeyPair | null>(null);
  const ownerPublic = useRef<Bytes | null>(null);
  const deviceKeys = useRef<CryptoKeyPair | null>(null);
  const devicePublic = useRef<Bytes | null>(null);
  const devicePublicB64 = useRef<string | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const grantRef = useRef<DemoGrant | null>(null);
  const signatureRef = useRef<string | null>(null);
  const crlRef = useRef<CrlState>(EMPTY_CRL);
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
        "> crypto.getRandomValues · keys stay in this tab",
      ]);
      const [device, owner] = await Promise.all([
        crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]),
        crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]),
      ]);
      const devicePublicBytes = new Uint8Array(
        await crypto.subtle.exportKey("raw", device.publicKey),
      );
      const ownerPublicBytes = new Uint8Array(await crypto.subtle.exportKey("raw", owner.publicKey));
      const digest = await sha256(devicePublicBytes);
      const id = `POPX-${(crockford(digest, 16).match(/.{4}/g) ?? []).join("-")}`;
      const now = new Date();
      const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const nextGrant: DemoGrant = {
        v: 1,
        type: "POPOPX_AUTHORIZATION",
        issuer: "popx:owner:9c1e71f0",
        subject: `popx:device:${id}`,
        device_public_key: `ed25519:${toB64Url(devicePublicBytes)}`,
        scopes: ["msg:publish", "msg:subscribe", "actuate:motor1"],
        transports: ["wifi", "ble", "can"],
        issued_at: now.toISOString(),
        expires_at: expires.toISOString(),
        crl_epoch: 41,
        nonce: randomHex(6),
      };

      ownerKeys.current = owner;
      ownerPublic.current = ownerPublicBytes;
      deviceKeys.current = device;
      devicePublic.current = devicePublicBytes;
      devicePublicB64.current = toB64Url(devicePublicBytes);
      deviceIdRef.current = id;
      grantRef.current = nextGrant;
      signatureRef.current = null;
      crlRef.current = EMPTY_CRL;

      setDeviceId(id);
      setGrant(nextGrant);
      setSignature(null);
      setChecks(PENDING);
      setCrl(EMPTY_CRL);
      setPhase("generated");
      setTampered(false);
      setQr(null);
      appendLog([
        `✓ Ed25519 device keypair · ${id}`,
        "✓ owner keypair (demo, in-memory)",
        "> awaiting owner signature",
      ]);

      const payload =
        `popopx://pair?v=1&id=${id}&pk=${toB64Url(devicePublicBytes)}` +
        `&n=${nextGrant.nonce}&caps=wifi,ble,can`;
      const QRCode = (await import("qrcode")).default;
      const dataUrl = await QRCode.toDataURL(payload, {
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
    const current = grantRef.current;
    if (!current || !ownerKeys.current) return false;
    try {
      const bytes = new TextEncoder().encode(stableStringify(current));
      const signatureBytes = await crypto.subtle.sign(
        { name: "Ed25519" },
        ownerKeys.current.privateKey,
        bytes,
      );
      const sig = toB64Url(new Uint8Array(signatureBytes));
      signatureRef.current = sig;
      setSignature(sig);
      setChecks(PENDING);
      setPhase("authorized");
      appendLog([
        `$ popopx-provision authorize ${deviceIdRef.current}`,
        "✓ POPOPX_AUTHORIZATION signed · Ed25519 · JCS",
        "> token ready for verification",
      ]);
      return true;
    } catch (error) {
      appendLog([`✗ ${error instanceof Error ? error.message : String(error)}`]);
      return false;
    }
  };

  const checkGrant = async (
    current: DemoGrant,
    sig: string,
    crlState: CrlState,
  ): Promise<Checks> => {
    const results: Checks = {
      signature: "fail",
      binding: "fail",
      possession: "fail",
      crl: "pass",
    };
    const ownerBytes = ownerPublic.current;
    const devPub = devicePublicB64.current;
    const id = deviceIdRef.current;
    if (!ownerBytes || !devPub || !id) return results;

    try {
      const ownerKey = await crypto.subtle.importKey(
        "raw",
        ownerBytes,
        { name: "Ed25519" },
        false,
        ["verify"],
      );
      const bytes = new TextEncoder().encode(stableStringify(current));
      results.signature = (await crypto.subtle.verify(
        { name: "Ed25519" },
        ownerKey,
        fromB64Url(sig),
        bytes,
      ))
        ? "pass"
        : "fail";
    } catch {
      results.signature = "fail";
    }

    const embedded = current.device_public_key.replace(/^ed25519:/, "");
    results.binding =
      current.subject === `popx:device:${id}` && embedded === devPub ? "pass" : "fail";

    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const keys = deviceKeys.current;
      if (!keys) throw new Error("no device key");
      const proof = await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, challenge);
      const verifyKey = await crypto.subtle.importKey(
        "raw",
        fromB64Url(embedded),
        { name: "Ed25519" },
        false,
        ["verify"],
      );
      results.possession = (await crypto.subtle.verify(
        { name: "Ed25519" },
        verifyKey,
        proof,
        challenge,
      ))
        ? "pass"
        : "fail";
    } catch {
      results.possession = "fail";
    }

    const hit = crlState.entries.some((entry) => entry.id === id);
    if (crlState.entries.length && crlState.signature && crlState.body) {
      try {
        const ownerKey = await crypto.subtle.importKey(
          "raw",
          ownerBytes,
          { name: "Ed25519" },
          false,
          ["verify"],
        );
        const valid = await crypto.subtle.verify(
          { name: "Ed25519" },
          ownerKey,
          fromB64Url(crlState.signature),
          new TextEncoder().encode(stableStringify(crlState.body)),
        );
        results.crl = valid ? (hit ? "revoked" : "pass") : "fail";
      } catch {
        results.crl = "fail";
      }
    } else {
      results.crl = hit ? "revoked" : "pass";
    }
    return results;
  };

  const verifyNow = async (): Promise<void> => {
    const current = grantRef.current;
    const sig = signatureRef.current;
    if (!current || !sig) return;
    const results = await checkGrant(current, sig, crlRef.current);
    setChecks(results);
    const next: Phase =
      results.crl === "revoked"
        ? "revoked"
        : results.signature !== "pass" || results.binding !== "pass" || results.possession !== "pass"
          ? "tampered"
          : results.crl === "pass"
            ? "verified"
            : "tampered";
    setPhase(next);
    appendLog([
      `$ popopx-provision verify ${deviceIdRef.current}`,
      results.signature === "pass" ? "✓ owner signature valid" : "✗ signature mismatch",
      results.binding === "pass" ? "✓ subject key binding" : "✗ subject key mismatch",
      results.possession === "pass" ? "✓ device possession proof" : "✗ possession proof failed",
      results.crl === "revoked"
        ? "✗ CRL hit · device revoked"
        : results.crl === "pass"
          ? "✓ CRL epoch clear"
          : "✗ CRL verification failed",
    ]);
  };

  const tamper = async (): Promise<void> => {
    const current = grantRef.current;
    const sig = signatureRef.current;
    if (!current || !sig) return;
    const mutated: DemoGrant = { ...current, scopes: [...current.scopes, "actuate:door"] };
    grantRef.current = mutated;
    setGrant(mutated);
    setTampered(true);
    const results = await checkGrant(mutated, sig, crlRef.current);
    setChecks(results);
    setPhase(results.crl === "revoked" ? "revoked" : "tampered");
    appendLog([
      "> mutating grant · scopes += actuate:door",
      "✗ signature no longer covers the body",
      "→ verification rejects before any frame is sent",
    ]);
  };

  const revoke = async (): Promise<void> => {
    const current = grantRef.current;
    const sig = signatureRef.current;
    const owner = ownerKeys.current;
    const id = deviceIdRef.current;
    const pub = devicePublic.current;
    if (!current || !sig || !owner || !id || !pub) return;
    const keyHash = toHex(await sha256(pub));
    const body: Record<string, unknown> = {
      v: 1,
      type: "POPOPX_CRL",
      epoch: 42,
      issued_at: new Date().toISOString(),
      entries: [{ id, key_sha256: keyHash, revoked_at: new Date().toISOString(), reason: "device-lost" }],
    };
    const signatureBytes = await crypto.subtle.sign(
      { name: "Ed25519" },
      owner.privateKey,
      new TextEncoder().encode(stableStringify(body)),
    );
    const nextCrl: CrlState = {
      epoch: 42,
      entries: body.entries as CrlEntry[],
      body,
      signature: toB64Url(new Uint8Array(signatureBytes)),
    };
    crlRef.current = nextCrl;
    setCrl(nextCrl);
    const results = await checkGrant(current, sig, nextCrl);
    setChecks(results);
    setPhase("revoked");
    appendLog([
      "$ popopx-provision crl sign --epoch 42",
      "✓ CRL signed by the owner key",
      `✗ ${id} refused at the next handshake`,
    ]);
  };

  const reset = (): void => {
    ownerKeys.current = null;
    ownerPublic.current = null;
    deviceKeys.current = null;
    devicePublic.current = null;
    devicePublicB64.current = null;
    deviceIdRef.current = null;
    grantRef.current = null;
    signatureRef.current = null;
    crlRef.current = EMPTY_CRL;
    setDeviceId(null);
    setGrant(null);
    setSignature(null);
    setChecks(PENDING);
    setCrl(EMPTY_CRL);
    setQr(null);
    setTampered(false);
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

  const token = grant && signature ? JSON.stringify({ ...grant, signature }, null, 2) : null;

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
    revoked: {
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
    if (state === "revoked") return <AlertTriangle size={14} className="text-amber-soft" />;
    return <span className="h-1.5 w-1.5 rounded-full bg-white/25" />;
  };

  const checkTone = (state: CheckState) =>
    state === "pass"
      ? "text-signal-300/85"
      : state === "fail"
        ? "text-[#ff9aa6]"
        : state === "revoked"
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
              disabled={busy || !signature || phase === "revoked"}
              onClick={() => void withBusy(verifyNow)}
            >
              {p.verify}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || !signature || tampered || phase === "revoked"}
              onClick={() => void withBusy(tamper)}
            >
              {p.tamper}
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy || !signature || phase === "revoked"}
              onClick={() => void withBusy(revoke)}
            >
              {p.revoke}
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

          <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
            <div className="flex items-center justify-between">
              <span className="mono-label !text-[8.5px]">{p.tableLabel}</span>
              <span className="font-mono text-[9px] text-white/40">epoch {crl.epoch}</span>
            </div>
            {crl.entries.length ? (
              <div className="mt-1.5 space-y-1">
                {crl.entries.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 font-mono text-[9px]">
                    <span className="truncate text-[#ff9aa6]/80">{entry.id}</span>
                    <span className="ml-auto shrink-0 text-white/30">{entry.reason}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[9.5px] text-white/26">{p.tableWaiting}</p>
            )}
          </div>

          {grant ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mono-label mr-1 !text-[8.5px]">{p.scopesLabel}</span>
              {grant.scopes.map((scope) => (
                <span key={scope} className="chip !px-2 !py-0.5 !text-[8.5px] !text-brand-200/70">
                  {scope}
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
                  lang="json"
                  title={p.tokenTitle}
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
