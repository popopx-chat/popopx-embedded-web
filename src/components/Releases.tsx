import { useSite } from "../i18n";
import {
  SDK_MANIFEST as SDK,
  formatKiB,
  type BudgetBoardId,
} from "../content/generated/sdk-manifest";
import ECOSYSTEM_STATUS from "../content/ecosystem-status.json";
import { ArrowUpRight, CheckCircle, ChevronRight, Info } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

const BOARD_ORDER: BudgetBoardId[] = ["esp32s3", "stm32f407", "stm32h563", "nrf52840", "rp2040"];

export function Releases() {
  const { t, locale } = useSite();
  const c = t.releases;
  const status = ECOSYSTEM_STATUS.sdk;
  const source7 = status.source_commit.slice(0, 7);
  const runUrl = (id: number) =>
    `https://github.com/popopx-chat/popopx-embedded/actions/runs/${id}`;

  return (
    <section id="releases" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-brand-500/[0.05] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={c.eyebrow}
            title={c.title}
            lead={c.lead}
            action={
              <a
                href="#matrix"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[10px] text-brand-200/80 transition hover:border-brand-400/30 hover:text-brand-100"
              >
                {t.matrix.eyebrow}
                <ChevronRight size={12} />
              </a>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal delay={0}>
            <article className="glass-panel card-sheen flex h-full flex-col rounded-2xl p-5 sm:p-6">
              <span className="mono-label !text-[9px]">{c.release.label}</span>
              <div className="mt-3 font-mono text-[30px] font-semibold leading-none tracking-tight text-gradient-soft">
                v{SDK.sdk.version}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="chip !py-0.5 !text-[9px] !text-brand-200/80">
                  {SDK.release.kind}
                </span>
                <span className="chip !py-0.5 !text-[9px] !text-white/40">
                  {SDK.release.from} → {SDK.release.to}
                </span>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-white/45">{c.release.note}</p>
            </article>
          </Reveal>

          <Reveal delay={60}>
            <article className="glass-panel card-sheen flex h-full flex-col rounded-2xl p-5 sm:p-6">
              <span className="mono-label !text-[9px]">{c.source.label}</span>
              <div
                className="mt-3 break-all font-mono text-[30px] font-semibold leading-none tracking-tight text-gradient-soft"
                title={status.source_commit}
              >
                {source7}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="chip !py-0.5 !text-[9px] !text-signal-300/80">HEAD</span>
                <span className="chip !py-0.5 !text-[9px] !text-white/40">
                  {t.docs.updatedLabel} {status.verified}
                </span>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-white/45">{c.source.note}</p>
            </article>
          </Reveal>

          <Reveal delay={120}>
            <article className="glass-panel card-sheen flex h-full flex-col rounded-2xl p-5 sm:p-6">
              <span className="mono-label !text-[9px]">{c.budget.label}</span>
              <div className="mt-3 font-mono text-[30px] font-semibold leading-none tracking-tight text-gradient-soft">
                {SDK.ci.measured_sdk_commit}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="chip !py-0.5 !text-[9px] !text-amber-soft/80">run</span>
                <a
                  href={runUrl(SDK.ci.budget_run)}
                  target="_blank"
                  rel="noreferrer"
                  className="chip !py-0.5 !text-[9px] !text-white/50 transition hover:!text-brand-100"
                >
                  {SDK.ci.budget_run}
                </a>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-white/45">{c.budget.note}</p>
            </article>
          </Reveal>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <Reveal delay={0} className="lg:col-span-3">
            <article className="glass-panel card-sheen h-full rounded-2xl p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                  {c.ciTitle}
                </h3>
                <span className="mono-label !text-[9px] text-signal-300/70">ALL GREEN</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-white/42">{c.ciLead}</p>
              <ul className="mt-4 divide-y divide-white/[0.05]">
                {c.ciJobs.map((job) => (
                  <li key={job.name} className="flex items-start gap-3 py-2.5">
                    <CheckCircle size={14} className="mt-0.5 shrink-0 text-signal-400/85" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-medium text-white/75">{job.name}</div>
                      <div className="mt-0.5 font-mono text-[10px] leading-relaxed text-white/32">
                        {job.detail}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <Reveal delay={70} className="lg:col-span-2">
            <div className="flex h-full flex-col gap-4">
              <article className="glass-panel card-sheen rounded-2xl p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="mono-label !text-[9px]">{c.manifestLabel}</span>
                  <span className="font-mono text-[10px] text-white/30">{status.verified}</span>
                </div>
                <div className="mt-2 break-all font-mono text-[11px] leading-relaxed text-brand-200/85">
                  {status.manifest_sha256}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-white/35">{c.manifestNote}</p>
              </article>

              <article className="glass-panel card-sheen flex-1 rounded-2xl p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="mono-label !text-[9px]">{c.coverageLabel}</span>
                    <div className="mt-2 font-mono text-[26px] font-semibold leading-none text-gradient-soft">
                      ≥ {SDK.ci.coverage_floor_pct}%
                    </div>
                    <p className="mt-2 text-[10.5px] leading-relaxed text-white/35">
                      {c.coverageNote}
                    </p>
                  </div>
                  <div>
                    <span className="mono-label !text-[9px]">{c.hostTitle}</span>
                    <ul className="mt-2 space-y-1.5">
                      {SDK.hardware_matrix.evidence.host_tests.map((suite) => (
                        <li key={suite.suite} className="font-mono text-[10.5px] text-white/55">
                          {suite.suite} · {suite.checks} / {suite.failures}
                          <span className="block text-[9px] text-white/28">
                            checks / failures
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[10.5px] leading-relaxed text-white/35">
                      {c.hostNote}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </Reveal>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Reveal delay={0}>
            <article className="glass-panel card-sheen h-full rounded-2xl p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                  {c.runsTitle}
                </h3>
                <span className="font-mono text-[9.5px] text-white/30">{c.runsNote}</span>
              </div>
              <ul className="mt-4 space-y-3">
                {SDK.hardware_matrix.evidence.ci_runs.map((run) => (
                  <li key={run.id} className="rounded-xl border border-white/[0.06] bg-white/[0.015] p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-brand-200/90">{run.commit}</span>
                      <a
                        href={runUrl(run.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9.5px] text-white/50 transition hover:border-brand-400/30 hover:text-brand-100"
                      >
                        {c.viewRun} #{run.id}
                        <ArrowUpRight size={10} />
                      </a>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/48">
                      {run.proves[locale]}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <Reveal delay={70}>
            <article className="glass-panel card-sheen h-full rounded-2xl p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                  {c.budgetsTitle}
                </h3>
                <a
                  href="#pecs"
                  className="inline-flex items-center gap-1 font-mono text-[9.5px] text-white/35 transition hover:text-brand-100"
                >
                  run {SDK.ci.budget_run}
                  <ChevronRight size={10} />
                </a>
              </div>
              <table className="mt-4 w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.07]">
                    <th scope="col" className="pb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                      Board
                    </th>
                    <th scope="col" className="pb-2 text-right font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                      Flash
                    </th>
                    <th scope="col" className="pb-2 text-right font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                      RAM
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {BOARD_ORDER.map((id) => {
                    const board = SDK.budgets.boards[id];
                    return (
                      <tr key={id} className="border-b border-white/[0.04] last:border-b-0">
                        <th scope="row" className="py-2 text-left text-[11.5px] font-medium text-white/65">
                          {board.label}
                          <span className="ml-2 font-mono text-[9px] text-white/25">
                            {board.toolchain}
                          </span>
                        </th>
                        <td className="py-2 text-right font-mono text-[11px] text-white/50">
                          {formatKiB(board.recommended.flash)} KiB
                        </td>
                        <td className="py-2 text-right font-mono text-[11px] text-white/50">
                          {formatKiB(board.recommended.ram)} KiB
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-2 font-mono text-[9px] text-white/25">
                recommended tier · measured at {SDK.ci.measured_sdk_commit}
              </p>
            </article>
          </Reveal>
        </div>

        <Reveal delay={0}>
          <article className="glass-panel card-sheen mt-4 rounded-2xl p-5 sm:p-6">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
              <div>
                <div className="flex items-center gap-2">
                  <Info size={14} className="text-brand-300/80" />
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                    {c.gateTitle}
                  </h3>
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-white/42">{c.gateNote}</p>
                <code className="mt-3 block w-fit rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-brand-200">
                  {c.gateCommand}
                </code>
              </div>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {c.gateChecks.map((check) => (
                  <li
                    key={check}
                    className="flex items-start gap-2 rounded-lg border border-white/[0.05] bg-white/[0.012] px-3 py-2 text-[10.5px] leading-relaxed text-white/45"
                  >
                    <CheckCircle size={11} className="mt-0.5 shrink-0 text-signal-400/70" />
                    {check}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </Reveal>

        <p className="mt-5 max-w-4xl text-[11px] leading-relaxed text-white/28">{c.footnote}</p>
      </div>
    </section>
  );
}
