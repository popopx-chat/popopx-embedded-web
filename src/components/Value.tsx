import { useSite } from "../i18n";
import type { ValueIcon } from "../content/types";
import { ArrowRight, CloudOff, Cpu, Lock, Phone, Zap } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

function ValueGlyph({ icon, size = 20 }: { icon: ValueIcon; size?: number }) {
  switch (icon) {
    case "billing":
      return <CloudOff size={size} />;
    case "offline":
      return <Zap size={size} />;
    case "privacy":
      return <Lock size={size} />;
    case "silicon":
      return <Cpu size={size} />;
    case "app":
      return <Phone size={size} />;
  }
}

export function Value() {
  const { t } = useSite();
  const v = t.value;

  return (
    <section id="value" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-brand-500/[0.06] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={v.eyebrow} title={v.title} lead={v.lead} />
        </Reveal>

        <div className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          {v.items.map((item, index) => (
            <Reveal
              key={item.id}
              delay={index * 55}
              className={index < 3 ? "h-full md:col-span-1 xl:col-span-2" : "h-full xl:col-span-3"}
            >
              <article className="glass-panel card-sheen group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/35 to-transparent opacity-60"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/[0.1] text-brand-200 transition group-hover:border-brand-400/40">
                      <ValueGlyph icon={item.icon} />
                    </span>
                    <span className="mono-label !text-[9px]">{item.tag}</span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-white/18">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-5 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                  {item.title}
                </h3>

                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl border border-[#ff7a8a]/[0.12] bg-[#ff7a8a]/[0.035] px-3.5 py-3">
                    <div className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#ff9aa6]/55">
                      {v.oldLabel}
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/38">
                      {item.problem}
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-400/[0.18] bg-brand-500/[0.055] px-3.5 py-3">
                    <div className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-brand-300/75">
                      {v.newLabel}
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/62">
                      {item.solution}
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-end justify-between gap-4 pt-5">
                  <div>
                    <div className="text-[30px] font-semibold leading-none tracking-tight text-gradient-soft">
                      {item.metric}
                    </div>
                    <div className="mono-label mt-1.5 !text-[8.5px]">{item.metricLabel}</div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="mb-1 text-white/15 transition duration-300 group-hover:translate-x-0.5 group-hover:text-brand-300"
                  />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-[11px] leading-relaxed text-white/28">{v.footnote}</p>
          <a
            href="#quickstart"
            className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-400/20 bg-brand-500/[0.08] px-3.5 py-2 font-mono text-[10px] text-brand-200/85 transition hover:border-brand-400/40 hover:text-brand-100"
          >
            {v.cta}
            <ArrowRight size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
