import { useMemo, useState } from "react";
import { Select, Slider, Stepper, Switch } from "glisse";
import { useSite } from "../i18n";
import type { ConfigState, LinkProfile } from "../content/code";
import {
  buildConfigHeader,
  defaultConfig,
  estimateBudget,
  fullEnvelope,
  liteEnvelope,
} from "../content/code";
import { CodeBlock } from "./Code";
import { Reset } from "./Icons";

const LINK_LABELS: Record<LinkProfile, string> = {
  wifi: "Wi-Fi",
  ble: "BLE 5",
  uart: "UART",
  can: "CAN-FD",
};

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.055] py-3 last:border-b-0">
      <div className="min-w-0">
        <div className="break-all font-mono text-[10.5px] text-white/72">{label}</div>
        <p className="mt-1 text-[10.5px] leading-snug text-white/32">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

function BudgetBar({
  label,
  value,
  max,
  marker,
  tint,
}: {
  label: string;
  value: number;
  max: number;
  marker: number;
  tint: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/36">{label}</span>
        <span className="font-mono text-[13px] text-white/82">
          {value.toFixed(1)} <span className="text-[9px] text-white/32">KiB</span>
        </span>
      </div>
      <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-white/[0.055]">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: tint }}
        />
        <span
          aria-hidden="true"
          title="PECS-Lite envelope"
          className="absolute top-0 h-full w-px bg-white/45"
          style={{ left: `${Math.min(100, (marker / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export function Configurator() {
  const { t, locale } = useSite();
  const c = t.examples.configurator;
  const zh = locale === "zh";
  const [cfg, setCfg] = useState<ConfigState>({ ...defaultConfig });
  const budget = useMemo(() => estimateBudget(cfg), [cfg]);
  const header = useMemo(() => buildConfigHeader(cfg), [cfg]);

  const fitsLite = budget.flash <= liteEnvelope.flash && budget.ram <= liteEnvelope.ram;
  const fitsFull = budget.flash <= fullEnvelope.flash && budget.ram <= fullEnvelope.ram;
  const status = fitsLite ? c.fitsLite : fitsFull ? c.needsFull : c.exceedsFull;
  const statusTone = fitsLite
    ? "border-signal-500/25 bg-signal-500/[0.07] text-signal-300"
    : fitsFull
      ? "border-amber-soft/25 bg-amber-soft/[0.06] text-amber-soft"
      : "border-[#ff7a8a]/30 bg-[#ff7a8a]/[0.07] text-[#ff9aa6]";

  const platform = Math.min(
    100,
    Math.max((budget.flash / fullEnvelope.flash) * 100, (budget.ram / fullEnvelope.ram) * 100),
  );

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div className="flex flex-col gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-white/92">{c.title}</h3>
          <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-white/38">{c.lead}</p>
        </div>
        <button
          type="button"
          onClick={() => setCfg({ ...defaultConfig })}
          className="focus-ring inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-white/45 transition hover:border-white/20 hover:text-white/75 sm:self-auto"
        >
          <Reset size={12} />
          {c.reset}
        </button>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="border-b border-white/[0.06] p-5 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="mono-label !text-[9px]">{zh ? "功能宏" : "FEATURE MACROS"}</div>
          <div className="mt-1">
            <ToggleRow
              label={c.toggles.d2d.label}
              hint={c.toggles.d2d.hint}
              checked={cfg.d2d}
              onChange={(value) => setCfg((prev) => ({ ...prev, d2d: value }))}
            />
            <ToggleRow
              label={c.toggles.crl.label}
              hint={c.toggles.crl.hint}
              checked={cfg.crl}
              onChange={(value) => setCfg((prev) => ({ ...prev, crl: value }))}
            />
            <ToggleRow
              label={c.toggles.persist.label}
              hint={c.toggles.persist.hint}
              checked={cfg.persist}
              onChange={(value) => setCfg((prev) => ({ ...prev, persist: value }))}
            />
            <ToggleRow
              label={c.toggles.metrics.label}
              hint={c.toggles.metrics.hint}
              checked={cfg.metrics}
              onChange={(value) => setCfg((prev) => ({ ...prev, metrics: value }))}
            />
          </div>

          <div className="mt-5 space-y-5 border-t border-white/[0.06] pt-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[10.5px] text-white/70">{c.packetSize.label}</span>
                <span className="rounded-md border border-white/10 bg-white/[0.035] px-2 py-0.5 font-mono text-[10px] text-brand-200">
                  {cfg.packetSize}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-white/30">{c.packetSize.hint}</p>
              <div className="mt-2.5">
                <Slider
                  value={cfg.packetSize}
                  min={128}
                  max={1024}
                  step={128}
                  onValueChange={(value) => setCfg((prev) => ({ ...prev, packetSize: value }))}
                  aria-label={c.packetSize.label}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[10.5px] text-white/70">{c.queueDepth.label}</div>
                <p className="mt-1 text-[10px] text-white/30">{c.queueDepth.hint}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="w-8 text-right font-mono text-[12px] text-brand-200">
                  {cfg.queueDepth}
                </span>
                <Stepper
                  value={cfg.queueDepth}
                  min={8}
                  max={64}
                  step={8}
                  size="sm"
                  onValueChange={(value) => setCfg((prev) => ({ ...prev, queueDepth: value }))}
                  aria-label={c.queueDepth.label}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[10.5px] text-white/70">{c.link.label}</div>
                <p className="mt-1 text-[10px] text-white/30">{c.link.hint}</p>
              </div>
              <Select
                size="sm"
                value={cfg.link}
                onValueChange={(value) =>
                  setCfg((prev) => ({ ...prev, link: value as LinkProfile }))
                }
                aria-label={c.link.label}
                items={(Object.keys(LINK_LABELS) as LinkProfile[]).map((link) => ({
                  value: link,
                  label: LINK_LABELS[link],
                }))}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="mono-label !text-[9px]">{c.totalLabel}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[34px] font-semibold leading-none tracking-tight text-gradient-soft">
                  {budget.flash.toFixed(1)}
                </span>
                <span className="font-mono text-[10px] text-white/40">KiB flash</span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-[22px] font-semibold leading-none tracking-tight text-white/82">
                  {budget.ram.toFixed(1)}
                </span>
                <span className="font-mono text-[10px] text-white/35">KiB RAM</span>
              </div>
            </div>
            <div className="text-right">
              <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] ${statusTone}`}>
                {status}
              </span>
              <div className="mt-2 font-mono text-[9px] text-white/28">
                {Math.round(platform)}% {zh ? "Full 包络" : "of Full"}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <BudgetBar
              label={c.flash}
              value={budget.flash}
              max={fullEnvelope.flash}
              marker={liteEnvelope.flash}
              tint="linear-gradient(90deg,#5856d6,#7d7aff)"
            />
            <BudgetBar
              label={c.ram}
              value={budget.ram}
              max={fullEnvelope.ram}
              marker={liteEnvelope.ram}
              tint="linear-gradient(90deg,#3b39a3,#8f8cff)"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
            <span className="flex items-center gap-1.5 font-mono text-[9px] text-white/32">
              <span className="h-2 w-px bg-white/45" />
              {c.envelopeLite} · {liteEnvelope.flash}/{liteEnvelope.ram} KiB
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[9px] text-white/32">
              <span className="h-2 w-px bg-white/20" />
              {c.envelopeFull} · {fullEnvelope.flash}/{fullEnvelope.ram} KiB
            </span>
          </div>

          <div className="mt-5 flex-1">
            <CodeBlock
              code={header}
              lang="c"
              title={c.headerTitle}
              maxHeight="15.5rem"
              className="h-full"
            />
          </div>
          <p className="mt-3 text-[9.5px] leading-relaxed text-white/26">{c.note}</p>
        </div>
      </div>
    </div>
  );
}
