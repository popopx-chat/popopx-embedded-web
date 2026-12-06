import { useSite } from "../i18n";
import type { UseCaseIcon } from "../content/types";
import { AlertTriangle, ArrowRight, Network, Phone, Shield } from "./Icons";
import { scrollToSection } from "../lib/site";
import { Reveal, SectionHeading } from "./ui";

function UseCaseGlyph({ icon, size = 20 }: { icon: UseCaseIcon; size?: number }) {
  switch (icon) {
    case "chat":
      return <Phone size={size} />;
    case "alert":
      return <AlertTriangle size={size} />;
    case "network":
      return <Network size={size} />;
    case "ota":
      return <Shield size={size} />;
  }
}

export function UseCases() {
  const { t } = useSite();
  const u = t.usecases;

  return (
    <section id="usecases" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-signal-500/[0.04] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={u.eyebrow} title={u.title} lead={u.lead} />
        </Reveal>

        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {u.cards.map((card, index) => (
            <Reveal key={card.id} delay={index * 55} className="h-full">
              <article className="glass-panel card-sheen group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/35 to-transparent opacity-60"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/[0.1] text-brand-200 transition group-hover:border-brand-400/40">
                      <UseCaseGlyph icon={card.icon} />
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-white/18">
                    {card.number}
                  </span>
                </div>

                <h3 className="mt-5 text-[18px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/52">{card.body}</p>

                <div className="mt-auto pt-5">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-3 font-mono text-[10.5px] leading-relaxed text-white/45">
                    {card.example}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-[11px] leading-relaxed text-white/28">{u.footnote}</p>
          <button
            type="button"
            onClick={() => scrollToSection("quickstart")}
            className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-400/20 bg-brand-500/[0.08] px-3.5 py-2 font-mono text-[10px] text-brand-200/85 transition hover:border-brand-400/40 hover:text-brand-100"
          >
            {u.cta}
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </section>
  );
}
