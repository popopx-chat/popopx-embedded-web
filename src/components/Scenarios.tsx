import { useSite } from "../i18n";
import type { ScenarioCopy } from "../content/types";
import { Check, CloudOff, Cpu, Network } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

function ScenarioGlyph({ id, size = 18 }: { id: string; size?: number }) {
  switch (id) {
    case "apartment":
      return <CloudOff size={size} />;
    case "factory":
      return <Network size={size} />;
    default:
      return <Cpu size={size} />;
  }
}

function Card({ card, index }: { card: ScenarioCopy; index: number }) {
  return (
    <Reveal delay={index * 55} className="h-full">
      <article className="glass-panel card-sheen group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/35 to-transparent opacity-60"
        />
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/[0.1] text-brand-200 transition group-hover:border-brand-400/40">
            <ScenarioGlyph id={card.id} />
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
            {card.tag}
          </span>
        </div>

        <h3 className="mt-5 text-[18px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
          {card.title}
        </h3>
        <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/50">{card.body}</p>

        <ul className="mt-4 space-y-2">
          {card.points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-white/42">
              <Check size={12} className="mt-0.5 shrink-0 text-brand-300/65" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/[0.06] pt-4">
          <span className="max-w-[12rem] text-[10px] leading-snug text-white/30">{card.metricLabel}</span>
          <span className="bg-gradient-to-br from-brand-200 to-signal-300 bg-clip-text font-mono text-[22px] font-semibold tracking-tight text-transparent">
            {card.metric}
          </span>
        </div>
      </article>
    </Reveal>
  );
}

export function Scenarios() {
  const { t } = useSite();
  const s = t.scenarios;

  return (
    <section id="scenarios" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-20 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-brand-500/[0.04] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={s.eyebrow} title={s.title} lead={s.lead} />
        </Reveal>
        <div className="mt-10 grid gap-3 lg:grid-cols-3">
          {s.cards.map((card, index) => (
            <Card key={card.id} card={card} index={index} />
          ))}
        </div>
        <p className="mt-6 max-w-4xl text-[11px] leading-relaxed text-white/28">{s.footnote}</p>
      </div>
    </section>
  );
}
