import { useState } from "react";
import { SegmentedControl } from "glisse";
import { useSite } from "../i18n";
import type { GuideId } from "../content/types";
import { guideFiles, quickstartSteps } from "../content/code";
import { CodeBlock } from "./Code";
import { ProvisioningDemo } from "./ProvisioningDemo";
import { Clock, FileCode, Info, Terminal } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

export function Quickstart() {
  const { t } = useSite();
  const q = t.quickstart;
  const [stepIndex, setStepIndex] = useState(0);
  const [guideId, setGuideId] = useState<GuideId>("espidf");
  const [fileIndex, setFileIndex] = useState(0);

  const step = quickstartSteps[Math.min(stepIndex, quickstartSteps.length - 1)];
  const guide = q.guides.find((item) => item.id === guideId) ?? q.guides[0];
  const files = guideFiles[guideId];
  const file = files[Math.min(fileIndex, files.length - 1)];

  const chooseGuide = (id: GuideId) => {
    setGuideId(id);
    setFileIndex(0);
  };

  return (
    <section id="quickstart" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand-500/[0.06] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={q.eyebrow}
            title={q.title}
            lead={q.lead}
            action={
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2">
                <Clock size={13} className="text-brand-300/80" />
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                  {q.timeLabel}
                </span>
                <span className="font-mono text-[11px] text-white/75">{q.timeValue}</span>
              </span>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-4 xl:grid-cols-[1fr_1fr]">
          <Reveal delay={60}>
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="mono-label">{q.stepsLabel}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.steps.map((item, index) => {
                  const active = index === stepIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStepIndex(index)}
                      aria-pressed={active}
                      className={`focus-ring flex h-full flex-col rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-brand-400/40 bg-brand-500/[0.1]"
                          : "border-white/[0.07] bg-white/[0.018] hover:border-white/[0.15] hover:bg-white/[0.035]"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <code
                          className={`font-mono text-[11px] ${
                            active ? "text-brand-100" : "text-white/55"
                          }`}
                        >
                          {item.api}()
                        </code>
                        <span
                          className={`font-mono text-[9px] ${
                            active ? "text-brand-300" : "text-white/22"
                          }`}
                        >
                          0{index + 1}
                        </span>
                      </span>
                      <span className="mt-2 text-[13px] font-semibold text-white/82">{item.title}</span>
                      <span className="mt-1.5 text-[11px] leading-relaxed text-white/36">
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={110} className="min-w-0">
            <div className="flex h-full flex-col">
              <CodeBlock
                key={step.id}
                code={step.code}
                lang={step.lang}
                title={step.file}
                maxHeight="24rem"
                className="flex-1"
              />
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                <Info size={13} className="mt-0.5 shrink-0 text-brand-300/70" />
                <p className="text-[10.5px] leading-relaxed text-white/38">
                  {q.steps[Math.min(stepIndex, q.steps.length - 1)]?.note}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="mt-4 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
            <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h3 className="text-[16px] font-semibold tracking-tight text-white/92">{q.guidesTitle}</h3>
                <p className="mt-1 max-w-xl text-[11.5px] text-white/38">{q.guidesLead}</p>
              </div>
              <SegmentedControl
                size="sm"
                value={guideId}
                onValueChange={(value) =>
                  chooseGuide(value === "stm32cube" ? "stm32cube" : value === "cmake" ? "cmake" : "espidf")
                }
                items={q.guides.map((item) => ({ value: item.id, label: item.label }))}
              />
            </div>
            <div className="grid gap-0 lg:grid-cols-[0.66fr_1.34fr]">
              <div className="border-b border-white/[0.06] p-5 sm:p-6 lg:border-b-0 lg:border-r">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/[0.12] text-brand-200">
                  <Terminal size={17} />
                </span>
                <h4 className="mt-3 text-[18px] font-semibold tracking-tight text-white/90">
                  {guide.title}
                </h4>
                <p className="mt-2 text-[12px] leading-relaxed text-white/42">{guide.description}</p>
                <div className="mt-5 space-y-1.5 border-t border-white/[0.06] pt-4">
                  {files.map((entry, index) => (
                    <button
                      key={entry.name}
                      type="button"
                      onClick={() => setFileIndex(index)}
                      aria-pressed={index === fileIndex}
                      className={`focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-[10px] transition ${
                        index === fileIndex
                          ? "bg-brand-500/[0.11] text-brand-100"
                          : "text-white/40 hover:bg-white/[0.04] hover:text-white/70"
                      }`}
                    >
                      <FileCode size={12} className="shrink-0" />
                      <span className="truncate">{entry.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="min-w-0 p-5 sm:p-6">
                <CodeBlock
                  key={`${guideId}-${file.name}`}
                  code={file.code}
                  lang={file.lang}
                  title={file.name}
                  maxHeight="22rem"
                />
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-4">
            <ProvisioningDemo />
          </div>
        </Reveal>

        <p className="mt-6 text-[11px] leading-relaxed text-white/28">{q.footnote}</p>
      </div>
    </section>
  );
}
