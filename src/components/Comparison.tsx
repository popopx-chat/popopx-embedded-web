import { useSite } from "../i18n";
import type { CellKind, ComparisonCell } from "../content/types";
import { ArrowUpRight, CapabilityGlyph, CheckCircle, ChevronRight, Info } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

export function Capabilities() {
  const { t } = useSite();
  return (
    <section id="capabilities" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 mx-auto h-[460px] max-w-3xl rounded-full bg-brand-500/[0.055] blur-[120px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={t.capabilities.eyebrow}
            title={t.capabilities.title}
            lead={t.capabilities.lead}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {t.capabilities.cards.map((card, index) => (
            <Reveal key={card.id} delay={index * 55}>
              <article className="glass-panel card-sheen group flex h-full flex-col rounded-2xl p-5 transition-colors duration-300 hover:border-brand-400/25 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-brand-300/60">
                      {card.number}
                    </span>
                    <span className="chip !py-0.5 !text-[9px] !text-white/40">{card.tag}</span>
                  </div>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/[0.11] text-brand-200 transition group-hover:border-brand-400/40">
                    <CapabilityGlyph icon={card.icon} size={21} />
                  </span>
                </div>
                <h3 className="mt-5 text-[16.5px] font-semibold leading-snug tracking-[-0.01em] text-[#f1f1fb]">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/46">{card.description}</p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                  <div>
                    <div className="text-[30px] font-semibold leading-none tracking-tight text-gradient-soft">
                      {card.metric}
                    </div>
                    <div className="mono-label mt-1.5 !text-[9px]">{card.metricLabel}</div>
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="mb-1 text-white/15 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-300"
                  />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-white/28">{t.capabilities.footnote}</p>
      </div>
    </section>
  );
}

function CellGlyph({ kind }: { kind: CellKind }) {
  if (kind === "yes") {
    return <CheckCircle size={15} className="shrink-0 text-signal-400/85" />;
  }
  if (kind === "partial") {
    return (
      <span className="relative mt-[3px] flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        <span className="h-3 w-3 rounded-full border border-amber-soft/60" />
        <span className="absolute h-1.5 w-1.5 rounded-full bg-amber-soft/80" />
      </span>
    );
  }
  if (kind === "no") {
    return <span className="mt-[7px] h-px w-3 shrink-0 bg-white/20" />;
  }
  return <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-white/25" />;
}

function Cell({ cell, accent }: { cell: ComparisonCell; accent?: boolean }) {
  return (
    <div
      className={`flex items-start gap-2 ${
        accent ? "text-white/80" : cell.kind === "no" ? "text-white/30" : "text-white/55"
      }`}
    >
      <CellGlyph kind={cell.kind} />
      <span className="text-[11.5px] leading-snug">
        {cell.text}
        {cell.note ? (
          <span className="mt-0.5 block text-[9.5px] text-white/25">{cell.note}</span>
        ) : null}
      </span>
    </div>
  );
}

export function Comparison() {
  const { t } = useSite();
  const c = t.comparison;

  return (
    <section className="relative py-8 lg:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={c.eyebrow} title={c.title} lead={c.lead} />
        </Reveal>

        <Reveal delay={100}>
          <div className="glass-panel mt-9 overflow-hidden rounded-[24px]">
            <div className="scroll-fade overflow-x-auto">
              <table className="w-full min-w-[1040px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08]">
                    <th
                      scope="col"
                      className="sticky left-0 z-20 w-[228px] bg-[#0a0b15]/95 px-5 py-4 text-left backdrop-blur-xl"
                    >
                      <span className="mono-label !text-[9px]">{c.featureColumn}</span>
                    </th>
                    {c.columns.map((column) => (
                      <th
                        key={column.id}
                        scope="col"
                        className={`px-4 py-4 align-bottom ${
                          column.accent
                            ? "border-x border-brand-400/20 bg-brand-500/[0.075]"
                            : ""
                        }`}
                      >
                        <span
                          className={`block text-[12.5px] font-semibold leading-tight ${
                            column.accent ? "text-brand-100" : "text-white/72"
                          }`}
                        >
                          {column.label}
                        </span>
                        <span
                          className={`mt-1 block font-mono text-[8.5px] uppercase tracking-[0.1em] ${
                            column.accent ? "text-brand-300/70" : "text-white/28"
                          }`}
                        >
                          {column.tag}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-white/[0.045] last:border-b-0 hover:bg-white/[0.018]"
                    >
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-[#0a0b15]/95 px-5 py-3.5 text-left text-[11.5px] font-medium text-white/62 backdrop-blur-xl"
                      >
                        {row.label}
                      </th>
                      {c.columns.map((column) => {
                        const cell = row.values[column.id];
                        return (
                          <td
                            key={column.id}
                            className={`px-4 py-3.5 align-top ${
                              column.accent
                                ? "border-x border-brand-400/15 bg-brand-500/[0.05]"
                                : ""
                            }`}
                          >
                            {cell ? <Cell cell={cell} accent={column.accent} /> : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-white/[0.07] bg-white/[0.015] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {c.columns.map((column) => (
                  <span key={column.id} className="flex items-center gap-2 text-[10px] text-white/35">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        column.accent ? "bg-brand-400" : "bg-white/25"
                      }`}
                    />
                    {column.label}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {(
                  [
                    ["yes", c.legend.yes],
                    ["partial", c.legend.partial],
                    ["no", c.legend.no],
                  ] as const
                ).map(([kind, label]) => (
                  <span key={kind} className="flex items-center gap-1.5 text-[10px] text-white/38">
                    <CellGlyph kind={kind} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-5 flex flex-col gap-2 px-1 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-3xl text-[11px] leading-relaxed text-white/28">{c.footnote}</p>
          <a
            href="#docs/pecs"
            className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-brand-200/80 transition hover:border-brand-400/30 hover:text-brand-100"
          >
            <Info size={12} />
            {c.moreLabel}
            <ChevronRight size={12} />
          </a>
        </div>
      </div>
    </section>
  );
}
