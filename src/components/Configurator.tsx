import { useMemo, useState } from "react";
import { Slider } from "glisse";
import { useSite } from "../i18n";
import type { ConfigPresetId } from "../content/types";
import {
  buildConfigHeader,
  chipPresets,
  defaultConfig,
  estimateBudget,
  type ConfigState,
} from "../content/code";
import { CodeBlock } from "./Code";
import { Download, Reset } from "./Icons";
import { SDK_MANIFEST } from "../content/generated/sdk-manifest";

function Knob({
  label,
  hint,
  value,
  unit,
  children,
}: {
  label: string;
  hint: string;
  value: string;
  unit?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/[0.055] py-3.5 last:border-b-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10.5px] text-white/70">{label}</span>
        <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.035] px-2 py-0.5 font-mono text-[10px] text-brand-200">
          {value}
          {unit ? <span className="ml-0.5 text-white/35">{unit}</span> : null}
        </span>
      </div>
      <p className="mt-1 text-[10px] leading-snug text-white/30">{hint}</p>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
      <div className="mono-label !text-[8.5px]">{label}</div>
      <div className="mt-1.5 font-mono text-[19px] font-semibold leading-none tracking-tight text-white/90">
        {value}
      </div>
      {sub ? <div className="mt-1 font-mono text-[9px] text-white/32">{sub}</div> : null}
    </div>
  );
}

export function Configurator() {
  const { t } = useSite();
  const c = t.examples.configurator;
  const [cfg, setCfg] = useState<ConfigState>({ ...defaultConfig });
  const [presetId, setPresetId] = useState<ConfigPresetId | null>(null);
  const budget = useMemo(() => estimateBudget(cfg), [cfg]);
  const header = useMemo(() => buildConfigHeader(cfg), [cfg]);

  const fits = budget.highLevel <= 16 * 1024;
  const tight = budget.highLevel <= 32 * 1024;
  const status = fits ? c.statusFits : tight ? c.statusTight : c.statusOver;
  const statusTone = fits
    ? "border-signal-500/25 bg-signal-500/[0.07] text-signal-300"
    : tight
      ? "border-amber-soft/25 bg-amber-soft/[0.06] text-amber-soft"
      : "border-[#ff7a8a]/30 bg-[#ff7a8a]/[0.07] text-[#ff9aa6]";

  const set = <K extends keyof ConfigState>(key: K, value: ConfigState[K]) => {
    setPresetId(null);
    setCfg((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: ConfigPresetId) => {
    setPresetId(id);
    setCfg({ ...chipPresets[id] });
  };

  const downloadHeader = () => {
    const url = URL.createObjectURL(new Blob([header], { type: "text/x-c" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pecs_config.h";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div className="flex flex-col gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-white/92">{c.title}</h3>
          <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-white/38">{c.lead}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={downloadHeader}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-brand-400/25 bg-brand-500/[0.09] px-3 py-1.5 font-mono text-[10px] text-brand-100/85 transition hover:border-brand-400/45 hover:text-brand-50"
          >
            <Download size={12} />
            {c.download}
          </button>
          <button
            type="button"
            onClick={() => {
              setPresetId(null);
              setCfg({ ...defaultConfig });
            }}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-white/45 transition hover:border-white/20 hover:text-white/75"
          >
            <Reset size={12} />
            {c.reset}
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="border-b border-white/[0.06] p-5 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="mono-label !text-[9px]">{c.presetsLabel}</div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {c.presets.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  aria-pressed={active}
                  className={`focus-ring rounded-xl border px-2.5 py-2 text-left transition ${
                    active
                      ? "border-brand-400/45 bg-brand-500/[0.12]"
                      : "border-white/[0.07] bg-white/[0.022] hover:border-white/20 hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`block font-mono text-[10.5px] ${
                      active ? "text-brand-100" : "text-white/70"
                    }`}
                  >
                    {preset.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[9px] text-white/32">
                    {preset.meta}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mono-label mt-5 !text-[9px]">{c.knobsLabel}</div>
          <div className="mt-1">
            <Knob
              label={c.frameSize.label}
              hint={c.frameSize.hint}
              value={String(cfg.frameSize)}
              unit="B"
            >
              <Slider
                value={cfg.frameSize}
                min={128}
                max={SDK_MANIFEST.protocol.frame_max_bytes}
                step={128}
                onValueChange={(value) => set("frameSize", value)}
                aria-label={c.frameSize.label}
              />
            </Knob>
            <Knob
              label={c.rxQueue.label}
              hint={c.rxQueue.hint}
              value={String(cfg.rxQueue)}
              unit="B"
            >
              <Slider
                value={cfg.rxQueue}
                min={2048}
                max={16384}
                step={2048}
                onValueChange={(value) => set("rxQueue", value)}
                aria-label={c.rxQueue.label}
              />
            </Knob>
            <Knob label={c.routes.label} hint={c.routes.hint} value={String(cfg.routes)}>
              <Slider
                value={cfg.routes}
                min={4}
                max={32}
                step={4}
                onValueChange={(value) => set("routes", value)}
                aria-label={c.routes.label}
              />
            </Knob>
            <Knob label={c.links.label} hint={c.links.hint} value={String(cfg.links)}>
              <Slider
                value={cfg.links}
                min={1}
                max={4}
                step={1}
                onValueChange={(value) => set("links", value)}
                aria-label={c.links.label}
              />
            </Knob>
            <Knob label={c.ttl.label} hint={c.ttl.hint} value={String(cfg.ttl)}>
              <Slider
                value={cfg.ttl}
                min={4}
                max={32}
                step={4}
                onValueChange={(value) => set("ttl", value)}
                aria-label={c.ttl.label}
              />
            </Knob>
            <Knob
              label={c.handshake.label}
              hint={c.handshake.hint}
              value={String(cfg.handshake)}
              unit="B"
            >
              <Slider
                value={cfg.handshake}
                min={128}
                max={512}
                step={128}
                onValueChange={(value) => set("handshake", value)}
                aria-label={c.handshake.label}
              />
            </Knob>
          </div>
        </div>

        <div className="flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="mono-label !text-[9px]">{c.totalLabel}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[34px] font-semibold leading-none tracking-tight text-gradient-soft">
                  {(budget.ram / 1024).toFixed(1)}
                </span>
                <span className="font-mono text-[10px] text-white/40">KiB RAM</span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-[9.5px] text-white/35">
                <span className="h-1 w-1 rounded-full bg-brand-300/70" aria-hidden="true" />
                <span>{c.highLevelLabel}</span>
                <span className="text-white/60">≈ {(budget.highLevel / 1024).toFixed(1)} KiB</span>
              </div>
            </div>
            <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] ${statusTone}`}>
              {status}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Stat
              label={c.payloadLabel}
              value={`${budget.maxPayload} B`}
              sub={`frame − ${SDK_MANIFEST.protocol.frame_header_bytes}`}
            />
            <Stat
              label={c.encryptedLabel}
              value={`${budget.maxEncrypted} B`}
              sub={`frame − ${SDK_MANIFEST.protocol.frame_header_bytes} − ${SDK_MANIFEST.protocol.session_seq_len} − ${SDK_MANIFEST.protocol.aead_tag_len}`}
            />
          </div>

          <div className="mt-4 rounded-2xl border border-white/[0.065] bg-white/[0.018] p-3.5">
            <div className="mono-label !text-[8.5px]">{c.staticRamLabel}</div>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[9.5px]">
              {[
                [c.routerFixed, `${budget.router} B`],
                ["PECS_RX_QUEUE_BYTES", `${cfg.rxQueue} B`],
                [c.sessionRam, `${budget.session} B`],
                [c.credentialRam, `${budget.credential} B`],
                [c.crlRam, `${budget.crl} B`],
                [c.identityLabel, `${budget.identity} B`],
                [c.scratchLabel, `${budget.scratch} B`],
              ].map(([label, value]) => (
                <li key={label} className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-white/34">{label}</span>
                  <span className="shrink-0 text-white/66">{value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex-1">
            <CodeBlock
              code={header}
              lang="c"
              title={c.headerTitle}
              maxHeight="15.5rem"
              className="h-full"
            />
          </div>
          <p className="mt-2 text-[9.5px] leading-relaxed text-white/38">{c.downloadNote}</p>
          <p className="mt-2 text-[9.5px] leading-relaxed text-white/26">{c.note}</p>
        </div>
      </div>
    </div>
  );
}
