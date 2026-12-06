import { useSite } from "../i18n";
import { CodeBlock } from "./Code";
import { ArrowUpRight, Check, Info, Key, Shield } from "./Icons";
import { Reveal, RichText, SectionHeading } from "./ui";

function Point({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2.5 text-[12px] leading-relaxed text-white/52">
      <Check size={13} className="mt-0.5 shrink-0 text-signal-400/75" />
      <span>
        <RichText text={text} />
      </span>
    </li>
  );
}

export function Trust() {
  const { t, locale } = useSite();
  const tr = t.trust;
  const zh = locale === "zh";

  return (
    <section id="trust" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-32 -z-10 h-[360px] w-[680px] -translate-x-1/2 rounded-full bg-signal-500/[0.045] blur-[140px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={tr.eyebrow} title={tr.title} lead={tr.lead} />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
          <Reveal delay={60}>
            <article className="glass-panel card-sheen relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-signal-500/[0.12] blur-3xl"
              />
              <div className="relative flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-signal-500/25 bg-signal-500/[0.1] text-signal-300">
                  <Shield size={19} />
                </span>
                <span className="chip !text-[9px] !text-signal-300/80">{tr.license.tag}</span>
              </div>
              <h3 className="relative mt-4 text-[24px] font-semibold tracking-tight text-white">
                {tr.license.title}
              </h3>
              <p className="relative mt-2.5 text-[13px] leading-relaxed text-white/50">
                <RichText text={tr.license.body} />
              </p>
              <ul className="relative mt-5 space-y-2.5">
                {tr.license.points.map((point) => (
                  <Point key={point} text={point} />
                ))}
              </ul>
              <a
                href={tr.license.href}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring relative mt-auto inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-[12px] text-white/70 transition hover:border-signal-400/35 hover:text-white"
              >
                {tr.license.cta}
                <ArrowUpRight size={14} />
              </a>
            </article>
          </Reveal>

          <Reveal delay={110} className="min-w-0">
            <article className="flex h-full flex-col rounded-3xl border border-white/[0.07] bg-white/[0.018] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/[0.12] text-brand-200">
                    <Key size={18} />
                  </span>
                  <div>
                    <h3 className="text-[19px] font-semibold tracking-tight text-white/92">
                      {tr.storage.title}
                    </h3>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-brand-300/60">
                      {tr.storage.tag}
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-white/46">
                <RichText text={tr.storage.body} />
              </p>
              <ul className="mt-4 space-y-2">
                {tr.storage.points.map((point) => (
                  <Point key={point} text={point} />
                ))}
              </ul>
              <div className="mt-4 min-w-0">
                <CodeBlock
                  code={tr.storage.code}
                  lang="c"
                  title={tr.storage.codeTitle}
                  maxHeight="19rem"
                />
              </div>
            </article>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <article className="mt-4 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
            <div className="grid gap-0 lg:grid-cols-[1fr_0.9fr]">
              <div className="border-b border-white/[0.06] p-6 sm:p-7 lg:border-b-0 lg:border-r">
                <span className="chip !text-[9px] !text-amber-soft/85">{tr.revocation.tag}</span>
                <h3 className="mt-3 text-[22px] font-semibold tracking-tight text-white/92">
                  {tr.revocation.title}
                </h3>
                <p className="mt-2.5 max-w-xl text-[12.5px] leading-relaxed text-white/46">
                  <RichText text={tr.revocation.body} />
                </p>
                <ul className="mt-5 space-y-2.5">
                  {tr.revocation.points.map((point) => (
                    <Point key={point} text={point} />
                  ))}
                </ul>
              </div>
              <div className="p-5 sm:p-6">
                <div className="mono-label !text-[9px]">{zh ? "PR 布局" : "PR LAYOUT"}</div>
                <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.07]">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                        {(zh ? ["字段", "字节", "说明"] : ["FIELD", "BYTES", "NOTE"]).map((heading) => (
                          <th
                            key={heading}
                            scope="col"
                            className="px-3 py-2 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-white/30"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tr.revocation.layout.map((row) => (
                        <tr key={row.field} className="border-b border-white/[0.045] last:border-b-0">
                          <td className="px-3 py-2 text-[10.5px] text-white/65">{row.field}</td>
                          <td className="px-3 py-2 font-mono text-[10px] text-brand-200/85">{row.bytes}</td>
                          <td className="px-3 py-2 font-mono text-[9.5px] text-white/35">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-relaxed text-white/35">
                  <Info size={13} className="mt-0.5 shrink-0 text-amber-soft/60" />
                  {tr.revocation.note}
                </p>
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal delay={120}>
          <article className="mt-4 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
            <div className="flex flex-col gap-2 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
              <div>
                <span className="chip !text-[9px] !text-brand-200/80">{tr.benchmarks.tag}</span>
                <h3 className="mt-3 text-[22px] font-semibold tracking-tight text-white/92">
                  {tr.benchmarks.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-[12px] leading-relaxed text-white/42">
                  {tr.benchmarks.body}
                </p>
              </div>
            </div>
            <div className="scroll-fade overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08]">
                    {tr.benchmarks.columns.map((heading) => (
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
                  {tr.benchmarks.rows.map((row, index) => (
                    <tr
                      key={`${row.platform}-${row.build}-${index}`}
                      className="border-b border-white/[0.045] transition last:border-b-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 text-[12px] font-medium text-white/80">{row.platform}</td>
                      <td className="px-4 py-3 text-[11px] text-white/45">{row.cpu}</td>
                      <td className="px-4 py-3 font-mono text-[10px] text-white/55">{row.build}</td>
                      <td className="px-4 py-3 font-mono text-[10.5px] text-brand-200/85">{row.handshake}</td>
                      <td className="px-4 py-3 font-mono text-[10.5px] text-brand-200/85">{row.aead}</td>
                      <td className="px-4 py-3 font-mono text-[10.5px] text-white/60">{row.code}</td>
                      <td className="px-4 py-3 font-mono text-[10.5px] text-white/60">{row.ram}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-white/[0.06] px-5 py-3 text-[10.5px] leading-relaxed text-white/32 sm:px-6">
              {tr.benchmarks.note}
            </p>
          </article>
        </Reveal>

        <p className="mt-5 text-[11px] leading-relaxed text-white/28">{tr.footnote}</p>
      </div>
    </section>
  );
}
