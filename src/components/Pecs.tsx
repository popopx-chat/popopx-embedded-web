import { useState } from "react";
import { useSite } from "../i18n";
import type { TierCopy } from "../content/types";
import { SDK_MANIFEST } from "../content/generated/sdk-manifest";
import ECOSYSTEM_STATUS from "../content/ecosystem-status.json";
import { ArrowRight, Check, Cpu, LayersIcon, Zap } from "./Icons";
import { Reveal, RichText, SectionHeading } from "./ui";

function TierCard({ tier, index }: { tier: TierCopy; index: number }) {
  return (
    <article
      className={`glass-panel card-sheen relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-7 ${
        index === 1 ? "border-brand-400/25" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl ${
          index === 1 ? "bg-brand-500/20" : "bg-white/[0.035]"
        }`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/[0.13] text-brand-200">
              {index === 1 ? <Zap size={18} /> : <Cpu size={18} />}
            </span>
            <h3 className="text-[22px] font-semibold tracking-tight text-white">{tier.name}</h3>
          </div>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-300/70">
            {tier.tagline}
          </p>
        </div>
        <span className="chip !text-[9.5px] !text-white/45">{tier.badge}</span>
      </div>

      <p className="relative mt-4 text-[13px] leading-relaxed text-white/50">{tier.description}</p>

      <div className="relative mt-5 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
          <div className="mono-label !text-[8.5px]">FLASH</div>
          <div className="mt-1 text-[20px] font-semibold tracking-tight text-white/90">
            {tier.flash}
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
          <div className="mono-label !text-[8.5px]">RAM</div>
          <div className="mt-1 text-[20px] font-semibold tracking-tight text-white/90">
            {tier.ram}
          </div>
        </div>
      </div>

      <ul className="relative mt-5 space-y-2.5">
        {tier.requirements.map((requirement) => (
          <li key={requirement} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-white/55">
            <Check size={14} className="mt-0.5 shrink-0 text-signal-400/75" />
            <span>{requirement}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

const P = SDK_MANIFEST.protocol;
const WIRE_ROWS = [
  { label: "D2D header", value: P.frame_header_bytes, note: "fixed", tint: "linear-gradient(90deg,#5856d6,#7d7aff)" },
  { label: "Noise m1 / m2 / m3", value: P.handshake_m2_bytes, note: `${P.handshake_m1_bytes} / ${P.handshake_m2_bytes} / ${P.handshake_m3_bytes} B`, tint: "linear-gradient(90deg,#5856d6,#7d7aff)" },
  { label: "Identity bind", value: P.bind_bytes, note: "0xB7 + Ed25519", tint: "linear-gradient(90deg,#5856d6,#7d7aff)" },
  { label: "PC credential", value: P.credential_max_bytes, note: `${P.credential_min_bytes}–${P.credential_max_bytes} B`, tint: "linear-gradient(90deg,#7d7aff,#b6b3ff)" },
  { label: `PR CRL · ${P.crl_max_entries} entries`, value: P.crl_struct_bytes, note: "struct in RAM", tint: "linear-gradient(90deg,#7d7aff,#b6b3ff)" },
  { label: "Max frame", value: P.frame_max_bytes, note: "default cap", tint: "linear-gradient(90deg,#45e0a0,#7ef0bd)" },
];

function WireRow({ label, value, note, tint }: { label: string; value: number; note: string; tint: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">{label}</span>
        <span className="font-mono text-[10px] text-white/65">
          {value} B <span className="text-white/25">· {note}</span>
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.055]">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(1.5, (value / P.frame_max_bytes) * 100)}%`, background: tint }}
        />
      </div>
    </div>
  );
}

export function Pecs() {
  const { t, locale } = useSite();
  const p = t.pecs;
  const zh = locale === "zh";
  const highlights = zh ? SDK_MANIFEST.release.highlights_zh : SDK_MANIFEST.release.highlights_en;
  const [selectedLayer, setSelectedLayer] = useState(p.layers[1]?.id ?? p.layers[0]?.id);
  const layer = p.layers.find((item) => item.id === selectedLayer) ?? p.layers[0];

  return (
    <section id="pecs" className="relative py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={p.eyebrow}
            title={p.title}
            lead={p.lead}
            action={
              <a
                href="#docs/pecs"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[12px] text-white/65 transition hover:border-brand-400/30 hover:text-white"
              >
                {p.cta}
                <ArrowRight size={14} />
              </a>
            }
          />
        </Reveal>

        <div className="mt-4 pt-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="mono-label">{p.tiersLabel}</span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {p.tiers.map((tier, index) => (
              <Reveal key={tier.id} delay={index * 90}>
                <TierCard tier={tier} index={index} />
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={100}>
          <div className="mt-4 overflow-hidden rounded-3xl border border-brand-400/20 bg-brand-500/[0.045] p-5 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
              <div>
                <div className="mono-label !text-[9px]">{p.releaseLabel}</div>
                <h3 className="mt-2 text-[18px] font-semibold tracking-tight text-white/92">{p.releaseTitle}</h3>
                <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-white/55">
                    v{SDK_MANIFEST.release.from}
                  </span>
                  <ArrowRight size={12} className="text-white/30" />
                  <span className="rounded-full border border-brand-400/40 bg-brand-500/[0.16] px-2.5 py-1 text-brand-200">
                    v{SDK_MANIFEST.release.to}
                  </span>
                </div>
                <p className="mt-3 text-[12px] leading-relaxed text-white/45">{p.releaseLead}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-signal-500/25 bg-signal-500/[0.07] px-2.5 py-1 text-[9.5px] text-signal-300/85">
                  <Check size={11} />
                  {p.releaseUnchanged}
                </span>
                <p className="mt-2 break-all font-mono text-[9px] leading-relaxed text-white/30">
                  {p.releaseVerifiedLabel} {ECOSYSTEM_STATUS.sdk.verified} · {p.releaseSourceLabel}{" "}
                  {ECOSYSTEM_STATUS.sdk.source_commit.slice(0, 7)} · {p.releaseHashLabel}{" "}
                  {ECOSYSTEM_STATUS.sdk.manifest_sha256.slice(0, 12)}…
                </p>
              </div>
              <div>
                <div className="mono-label !text-[9px]">{p.releaseHighlightsLabel}</div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3 text-[11px] leading-relaxed text-white/48"
                    >
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-4 grid gap-4 rounded-3xl border border-white/[0.07] bg-white/[0.018] p-5 sm:p-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
            <div>
              <div className="mono-label">{p.budgetLabel}</div>
              <h3 className="mt-2 text-[18px] font-semibold tracking-tight text-white/90">
                {p.envelopeTitle}
              </h3>
              <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-white/42">
                <RichText text={p.envelopeNote} />
              </p>
            </div>
            <div>
              <div className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                {WIRE_ROWS.map((row) => (
                  <WireRow key={row.label} {...row} />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[8.5px] text-white/25">
                <span>0 B</span>
                <span className="h-px flex-1 bg-white/[0.06]" />
                <span>bar scale · 1,024 B frame cap</span>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-16">
          <Reveal>
            <SectionHeading
              eyebrow={zh ? "架构" : "ARCHITECTURE"}
              title={p.layersTitle}
              lead={p.layersLead}
            />
          </Reveal>
          <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal delay={60}>
              <div className="space-y-2">
                {p.layers.map((item) => {
                  const active = item.id === layer.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedLayer(item.id)}
                      aria-pressed={active}
                      className={`focus-ring group flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition ${
                        active
                          ? "border-brand-400/40 bg-brand-500/[0.1]"
                          : "border-white/[0.07] bg-white/[0.018] hover:border-white/[0.15] hover:bg-white/[0.035]"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border font-mono text-[11px] ${
                          active
                            ? "border-brand-400/40 bg-brand-500/15 text-brand-200"
                            : "border-white/10 bg-white/[0.03] text-white/40"
                        }`}
                      >
                        {item.index}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-semibold text-white/88">{item.name}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-white/38">
                          {item.subtitle}
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        className={`shrink-0 transition ${
                          active ? "text-brand-300" : "text-white/15 group-hover:text-white/40"
                        }`}
                      />
                    </button>
                  );
                })}
                <p className="pt-1 text-[10px] text-white/28">{p.layersHint}</p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="glass-panel relative h-full overflow-hidden rounded-2xl p-5 sm:p-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 -top-8 font-mono text-[110px] font-semibold leading-none text-white/[0.035]"
                >
                  {layer.index}
                </span>
                <div className="relative">
                  <div className="mono-label">{layer.index}</div>
                  <h3 className="mt-1.5 text-[20px] font-semibold tracking-tight text-white">
                    {layer.name}
                  </h3>
                  <p className="mt-1 text-[12px] text-white/42">{layer.subtitle}</p>
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    {layer.modules.map((module) => (
                      <div
                        key={module.name}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3 transition hover:border-brand-400/20 hover:bg-brand-500/[0.05]"
                      >
                        <div className="font-mono text-[10.5px] font-medium text-brand-200/90">
                          {module.name}
                        </div>
                        <div className="mt-1 text-[10.5px] leading-snug text-white/38">
                          {module.description}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                    <LayersIcon size={12} />
                    PECS v{SDK_MANIFEST.sdk.version} · C11 ABI
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-16">
          <Reveal>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="eyebrow">{zh ? "芯片" : "SILICON"}</div>
                <h3 className="mt-2 text-[24px] font-semibold tracking-tight text-white sm:text-[28px]">
                  {p.chipsTitle}
                </h3>
                <p className="mt-1.5 max-w-xl text-[12px] text-white/40">{p.chipsLead}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {(["reference", "planned"] as const).map((status) => (
                  <span key={status} className="flex items-center gap-1.5 text-[10px] text-white/38">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        status === "reference" ? "bg-signal-400" : "bg-white/25"
                      }`}
                    />
                    {p.statusLabels[status]}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="glass-panel mt-5 overflow-hidden rounded-2xl">
              <div className="scroll-fade overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08]">
                      {[
                        p.chipColumns.family,
                        p.chipColumns.os,
                        p.chipColumns.pecs,
                        p.chipColumns.secure,
                        p.chipColumns.status,
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-white/32"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {p.chips.map((chip) => (
                      <tr
                        key={chip.family}
                        className="border-b border-white/[0.045] transition last:border-b-0 hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-3">
                          <div className="text-[12px] font-medium text-white/80">{chip.family}</div>
                          <div className="mt-0.5 font-mono text-[9.5px] text-white/35">{chip.parts}</div>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-white/48">{chip.os}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9.5px] text-brand-200/80">
                            {chip.pecs}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-white/48">{chip.secure}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9.5px] ${
                              chip.status === "reference"
                                ? "border-signal-500/25 bg-signal-500/[0.07] text-signal-300/85"
                                : "border-white/10 bg-white/[0.03] text-white/40"
                            }`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${
                                chip.status === "reference" ? "bg-signal-400" : "bg-white/30"
                              }`}
                            />
                            {p.statusLabels[chip.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-16">
          <Reveal>
            <div className="flex flex-col gap-2">
              <div className="eyebrow">{zh ? "合规" : "CONFORMANCE"}</div>
              <h3 className="text-[24px] font-semibold tracking-tight text-white sm:text-[28px]">
                {p.certificationTitle}
              </h3>
              <p className="max-w-xl text-[12px] text-white/40">{p.certificationLead}</p>
            </div>
          </Reveal>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {p.certificationSteps.map((step, index) => (
              <Reveal key={step.title} delay={index * 60}>
                <div className="relative h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-brand-400/30 bg-brand-500/[0.1] font-mono text-[10px] text-brand-200">
                      0{index + 1}
                    </span>
                    {index < p.certificationSteps.length - 1 ? (
                      <ArrowRight size={13} className="text-white/15" />
                    ) : (
                      <Check size={13} className="text-signal-400/60" />
                    )}
                  </div>
                  <div className="mt-3 text-[13px] font-medium text-white/82">{step.title}</div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-white/38">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-white/28">{p.footnote}</p>
      </div>
    </section>
  );
}
