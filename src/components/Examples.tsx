import { useState } from "react";
import { useSite } from "../i18n";
import type { ExampleId } from "../content/types";
import { exampleFiles } from "../content/code";
import { CodeBlock } from "./Code";
import { Configurator } from "./Configurator";
import { Check, FileCode } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

const ORDER: ExampleId[] = ["esp32", "stm32", "nordic", "rp2040", "d2d"];

export function Examples() {
  const { t } = useSite();
  const e = t.examples;
  const [active, setActive] = useState<ExampleId>("esp32");
  const [fileIndex, setFileIndex] = useState(0);

  const item = e.items[active];
  const files = exampleFiles[active];
  const file = files[Math.min(fileIndex, files.length - 1)];

  const choose = (id: ExampleId) => {
    setActive(id);
    setFileIndex(0);
  };

  return (
    <section id="examples" className="relative py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={e.eyebrow} title={e.title} lead={e.lead} />
        </Reveal>

        <Reveal delay={70}>
          <div
            role="tablist"
            aria-label={e.tabLabel}
            className="scroll-fade mt-8 flex gap-1 overflow-x-auto rounded-2xl border border-white/[0.08] bg-white/[0.02] p-1.5"
          >
            {ORDER.map((id, index) => {
              const selected = id === active;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="example-panel"
                  onClick={() => choose(id)}
                  className={`focus-ring flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-left transition ${
                    selected
                      ? "bg-white/[0.085] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-white/45 hover:bg-white/[0.035] hover:text-white/75"
                  }`}
                >
                  <span
                    className={`font-mono text-[9px] ${selected ? "text-brand-300" : "text-white/25"}`}
                  >
                    0{index + 1}
                  </span>
                  <span className="text-[12.5px] font-medium">{e.items[id].tab}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <div
          id="example-panel"
          role="tabpanel"
          className="mt-4 grid gap-4 lg:grid-cols-[0.84fr_1.16fr]"
        >
          <Reveal delay={100}>
            <div className="flex h-full flex-col rounded-2xl border border-white/[0.07] bg-white/[0.018] p-5 sm:p-6">
              <div className="mono-label !text-[9px]">{item.subtitle}</div>
              <h3 className="mt-2 text-[21px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2fb]">
                {item.title}
              </h3>
              <p className="mt-3 text-[12.5px] leading-relaxed text-white/46">{item.description}</p>

              <dl className="mt-5 grid grid-cols-2 gap-2">
                {item.meta.map((meta) => (
                  <div
                    key={meta.k}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.022] px-3 py-2.5"
                  >
                    <dt className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/28">
                      {meta.k}
                    </dt>
                    <dd className="mt-1 font-mono text-[10px] leading-snug text-white/62">{meta.v}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-5 space-y-2">
                {item.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2 text-[11.5px] text-white/50">
                    <Check size={13} className="mt-0.5 shrink-0 text-signal-400/70" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={140} className="min-w-0">
            <div className="flex h-full flex-col">
              <div className="mb-2 flex items-center gap-2 overflow-x-auto pb-0.5">
                <span className="mono-label mr-1 shrink-0 !text-[8.5px]">{e.fileLabel}</span>
                {files.map((entry, index) => (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => setFileIndex(index)}
                    aria-pressed={index === fileIndex}
                    className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition ${
                      index === fileIndex
                        ? "border-brand-400/30 bg-brand-500/[0.1] text-brand-100"
                        : "border-white/[0.07] bg-white/[0.02] text-white/40 hover:border-white/15 hover:text-white/70"
                    }`}
                  >
                    <FileCode size={12} />
                    {entry.name}
                  </button>
                ))}
              </div>
              <CodeBlock
                key={`${active}-${file.name}`}
                code={file.code}
                lang={file.lang}
                title={file.name}
                maxHeight="31rem"
                className="flex-1"
              />
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="mt-4">
            <Configurator />
          </div>
        </Reveal>

        <p className="mt-6 text-[11px] leading-relaxed text-white/28">{e.footnote}</p>
      </div>
    </section>
  );
}
