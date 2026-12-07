import { useState } from "react";
import { useSite } from "../i18n";
import type { QuickstartModeId, QuickstartPathId, VerificationTone } from "../content/types";
import { quickstartPathFiles } from "../content/code";
import { CodeBlock } from "./Code";
import { PairingLoop } from "./PairingLoop";
import { ProvisioningDemo } from "./ProvisioningDemo";
import { Check, Clock, FileCode, Info, Reset, Terminal } from "./Icons";
import { Reveal, RichText, SectionHeading } from "./ui";

const VERIFICATION_TONES: Record<VerificationTone, { color: string; borderColor: string; background: string }> = {
  verified: {
    color: "#7ef0bd",
    borderColor: "rgba(126,240,189,0.35)",
    background: "rgba(126,240,189,0.08)",
  },
  bench: {
    color: "#b6b3ff",
    borderColor: "rgba(125,122,255,0.4)",
    background: "rgba(125,122,255,0.1)",
  },
  hardware: {
    color: "#f5c97a",
    borderColor: "rgba(245,201,122,0.35)",
    background: "rgba(245,201,122,0.08)",
  },
};

export function Quickstart() {
  const { t } = useSite();
  const q = t.quickstart;
  const [mode, setMode] = useState<QuickstartModeId>("bench");
  const [pathId, setPathId] = useState<QuickstartPathId>("a");
  const [fileIndex, setFileIndex] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);

  const path = q.paths.find((item) => item.id === pathId) ?? q.paths[0];
  const files = quickstartPathFiles[pathId];
  const file = files[Math.min(fileIndex, files.length - 1)];
  const progress = Math.round((checked.length / q.checklist.steps.length) * 100);

  const choosePath = (id: QuickstartPathId) => {
    setPathId(id);
    setFileIndex(0);
  };

  const toggleStep = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <section id="quickstart" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand-500/[0.06] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={q.eyebrow} title={q.title} lead={q.lead} />
        </Reveal>

        <Reveal delay={40}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="mono-label">{q.modeLabel}</span>
            <div role="tablist" aria-label={q.modeLabel} className="flex flex-wrap gap-2">
              {q.modes.map((item) => {
                const active = item.id === mode;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    onClick={() => setMode(item.id)}
                    aria-selected={active}
                    className={`focus-ring flex flex-col items-start rounded-2xl border px-4 py-2.5 text-left transition ${
                      active
                        ? "border-brand-400/45 bg-brand-500/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        : "border-white/[0.07] bg-white/[0.018] hover:border-white/[0.16] hover:bg-white/[0.035]"
                    }`}
                  >
                    <span className={`text-[12.5px] font-semibold ${active ? "text-white/92" : "text-white/60"}`}>
                      {item.label}
                    </span>
                    <span className="mt-0.5 text-[10px] leading-relaxed text-white/35">{item.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {mode === "bench" ? (
          <>
        <Reveal delay={50}>
          <div className="mt-10">
            <div className="mb-3 flex items-center gap-3">
              <span className="mono-label">{q.pathLabel}</span>
              <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
            </div>
            <div role="tablist" aria-label={q.pathLabel} className="grid gap-2 md:grid-cols-3">
              {q.paths.map((item) => {
                const active = item.id === pathId;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    onClick={() => choosePath(item.id)}
                    aria-selected={active}
                    aria-controls="quickstart-path-panel"
                    className={`focus-ring flex flex-col rounded-2xl border px-4 py-3.5 text-left transition ${
                      active
                        ? "border-brand-400/45 bg-brand-500/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        : "border-white/[0.07] bg-white/[0.018] hover:border-white/[0.16] hover:bg-white/[0.035]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                        active ? "text-brand-300" : "text-white/28"
                      }`}
                    >
                      {item.tab}
                    </span>
                    <span className="mt-1.5 flex items-baseline justify-between gap-3">
                      <span className="text-[14px] font-semibold leading-snug text-white/88">
                        {item.title}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[10px] ${
                          active ? "text-brand-200/90" : "text-white/35"
                        }`}
                      >
                        {item.time}
                      </span>
                    </span>
                    <span className="mt-1 flex items-center gap-1 font-mono text-[9px] text-white/30">
                      <Check size={9} className="shrink-0 text-signal-400/70" />
                      {item.verified}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div
          id="quickstart-path-panel"
          role="tabpanel"
          className="mt-4 grid gap-4 xl:grid-cols-[0.82fr_1.18fr]"
        >
          <Reveal delay={70} className="min-w-0">
            <div className="flex h-full flex-col rounded-3xl border border-white/[0.07] bg-white/[0.018] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <Clock size={12} className="text-brand-300/80" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                    {path.timeLabel}
                  </span>
                  <span className="font-mono text-[11px] text-white/75">{path.time}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-signal-500/25 bg-signal-500/[0.07] px-2.5 py-1 font-mono text-[9px] text-signal-300/85">
                  <Check size={10} />
                  {path.verified}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">
                  {path.tab}
                </span>
              </div>

              <h3 className="mt-4 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                {path.title}
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/48">{path.summary}</p>

              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <span className="mono-label">{path.prereqLabel}</span>
                <ul className="mt-2.5 space-y-1.5">
                  {path.prerequisites.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-white/52">
                      <Check size={12} className="mt-0.5 shrink-0 text-brand-300/70" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <span className="mono-label">{path.troubleshootLabel}</span>
                <div className="mt-2.5 space-y-2">
                  {path.troubleshooting.map((item) => (
                    <div
                      key={item.symptom}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.022] px-3 py-2.5"
                    >
                      <p className="font-mono text-[10.5px] leading-relaxed text-amber-200/80">
                        <RichText text={item.symptom} />
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                        <RichText text={item.fix} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto flex items-start gap-2 pt-5">
                <Info size={13} className="mt-0.5 shrink-0 text-brand-300/70" />
                <p className="text-[10.5px] leading-relaxed text-white/38">{path.note}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={110} className="min-w-0">
            <div className="flex h-full flex-col gap-3">
              <div className="rounded-3xl border border-white/[0.07] bg-white/[0.018] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="mono-label">{path.codeLabel}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {files.map((entry, index) => (
                      <button
                        key={entry.name}
                        type="button"
                        onClick={() => setFileIndex(index)}
                        aria-pressed={index === fileIndex}
                        className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                          index === fileIndex
                            ? "border-brand-400/35 bg-brand-500/[0.12] text-brand-100"
                            : "border-white/[0.08] bg-white/[0.02] text-white/40 hover:border-white/20 hover:text-white/70"
                        }`}
                      >
                        <FileCode size={11} />
                        <span className="max-w-[13rem] truncate">{entry.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <CodeBlock
                  key={`${pathId}-${file.name}`}
                  code={file.code}
                  lang={file.lang}
                  title={file.name}
                  maxHeight="26rem"
                />
              </div>

              <div className="rounded-3xl border border-white/[0.07] bg-white/[0.018] p-4 sm:p-5">
                <div className="mb-2.5 flex items-center gap-2">
                  <Terminal size={13} className="text-signal-400/80" />
                  <span className="mono-label">{path.successLabel}</span>
                </div>
                <pre className="code-scroll m-0 overflow-auto rounded-xl border border-signal-400/15 bg-[#050a08]/85 p-3.5 font-mono text-[11.5px] leading-[1.7] text-signal-100/85">
                  <code>{path.successLog}</code>
                </pre>
              </div>
            </div>
          </Reveal>
        </div>

        {pathId === "c" ? (
          <Reveal delay={90}>
            <div className="mt-4 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
              <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <h3 className="text-[16px] font-semibold tracking-tight text-white/92">
                    {q.checklist.title}
                  </h3>
                  <p className="mt-1 max-w-xl text-[11.5px] text-white/38">{q.checklist.lead}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-white/40">
                      {checked.length}/{q.checklist.steps.length} {q.checklist.progressLabel}
                    </span>
                    <span className="h-1.5 w-28 overflow-hidden rounded-full bg-white/[0.08]">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-brand-400 to-signal-400 transition-[width] duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChecked([])}
                    className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-white/45 transition hover:border-white/20 hover:text-white/75"
                  >
                    <Reset size={11} />
                    {q.checklist.reset}
                  </button>
                </div>
              </div>

              <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
                <ol className="divide-y divide-white/[0.05]">
                  {q.checklist.steps.map((step, index) => {
                    const done = checked.includes(step.id);
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => toggleStep(step.id)}
                          aria-pressed={done}
                          className="focus-ring flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-white/[0.025] sm:px-6"
                        >
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
                              done
                                ? "border-signal-400/60 bg-signal-500/20 text-signal-300"
                                : "border-white/20 bg-white/[0.03] text-transparent"
                            }`}
                          >
                            <Check size={12} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                              <span className="font-mono text-[9px] text-white/25">
                                0{index + 1}
                              </span>
                              <span
                                className={`text-[13px] font-semibold ${
                                  done ? "text-white/45 line-through" : "text-white/85"
                                }`}
                              >
                                {step.title}
                              </span>
                              <code className="font-mono text-[10px] text-brand-300/75">
                                {step.file}
                              </code>
                            </span>
                            <span className="mt-1 block text-[11px] leading-relaxed text-white/40">
                              {step.description}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <div className="border-t border-white/[0.06] p-5 sm:p-6 lg:border-l lg:border-t-0">
                  <span className="mono-label">{q.checklist.templateTitle}</span>
                  <pre className="code-scroll mt-3 overflow-auto rounded-xl border border-white/[0.07] bg-[#06070d]/85 p-3.5 font-mono text-[10.5px] leading-[1.75] text-white/55">
                    <code>{`port/
├─ include/      pecs_config.h overrides
├─ pal_<soc>.c    time_ms · random · lock · log
├─ link_<bus>.c   whole-frame send + reassembly
├─ storage_<fs>.c read · write · erase
└─ tests/         frozen sizes + sealed round trip`}</code>
                  </pre>
                  <p className="mt-3 text-[10.5px] leading-relaxed text-white/32">
                    {q.checklist.templateNote}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        ) : null}
          </>
        ) : (
          <Reveal delay={50}>
            <div className="mt-6 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
              <div className="border-b border-white/[0.07] px-5 py-4 sm:px-6">
                <h3 className="text-[16px] font-semibold tracking-tight text-white/92">
                  {q.production.title}
                </h3>
                <p className="mt-1 max-w-2xl text-[11.5px] leading-relaxed text-white/38">{q.production.lead}</p>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
                {q.production.steps.map((step, index) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.022] px-4 py-3.5"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="font-mono text-[9px] text-white/25">0{index + 1}</span>
                      <span className="text-[13px] font-semibold text-white/85">{step.title}</span>
                      <code className="font-mono text-[10px] text-brand-300/75">{step.file}</code>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-white/40">{step.description}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-start gap-2 border-t border-white/[0.07] px-5 py-3 sm:px-6">
                <Info size={13} className="mt-0.5 shrink-0 text-brand-300/70" />
                <p className="text-[10.5px] leading-relaxed text-white/35">{q.production.note}</p>
              </div>
            </div>
          </Reveal>
        )}

        <Reveal delay={80}>
          <div className="mt-10">
            <div className="px-1">
              <h3 className="text-[19px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                {q.verification.title}
              </h3>
              <p className="mt-1.5 max-w-2xl text-[12px] leading-relaxed text-white/48">{q.verification.lead}</p>
            </div>
            <div className="glass-panel mt-4 overflow-hidden rounded-2xl">
              <div className="hidden grid-cols-[1fr_2.2fr_1.2fr] gap-4 border-b border-white/[0.06] px-5 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/32 md:grid">
                <span>{q.verification.columns.rung}</span>
                <span>{q.verification.columns.proves}</span>
                <span>{q.verification.columns.status}</span>
              </div>
              <ul>
                {q.verification.rows.map((row) => {
                  const tone = VERIFICATION_TONES[row.tone];
                  return (
                    <li
                      key={row.rung}
                      className="grid gap-1.5 border-b border-white/[0.04] px-5 py-3.5 last:border-b-0 md:grid-cols-[1fr_2.2fr_1.2fr] md:items-center md:gap-4"
                    >
                      <span className="text-[12.5px] font-semibold text-[#f2f2fc]">{row.rung}</span>
                      <span className="text-[11.5px] leading-relaxed text-white/48">{row.proves}</span>
                      <span
                        className="w-fit rounded-full border px-2 py-0.5 font-mono text-[9.5px] leading-relaxed"
                        style={{ color: tone.color, borderColor: tone.borderColor, background: tone.background }}
                      >
                        {row.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/28">{q.verification.note}</p>
          </div>
        </Reveal>

        <div id="pairing" className="mt-16 scroll-mt-24">
          <Reveal>
            <PairingLoop />
          </Reveal>
          <Reveal delay={60}>
            <div className="mt-6">
              <ProvisioningDemo />
            </div>
          </Reveal>
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-white/28">{q.footnote}</p>
      </div>
    </section>
  );
}
