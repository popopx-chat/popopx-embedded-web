import { useSite } from "../i18n";
import { SDK_MANIFEST as SDK } from "../content/generated/sdk-manifest";
import { AlertTriangle, CheckCircle, Clock, Cpu, Info } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

const HM = SDK.hardware_matrix;

const LANE_ORDER = [
  "offer",
  "session",
  "d2d",
  "credential",
  "crl_legacy",
  "crl_fragments",
  "receipts",
] as const;

type Tone = "verified" | "simulated" | "partial" | "pending" | "none";

const TONE_CLASS: Record<Tone, string> = {
  verified: "border-signal-400/30 bg-signal-500/[0.11] text-signal-300",
  simulated: "border-brand-400/30 bg-brand-500/[0.11] text-brand-200",
  partial: "border-amber-soft/25 bg-amber-soft/[0.07] text-amber-soft",
  pending: "border-amber-soft/40 bg-amber-soft/[0.11] text-amber-soft",
  none: "border-white/10 bg-white/[0.03] text-white/35",
};

function boardCombos(device: string) {
  return HM.combinations.filter((combo) => combo.device === device);
}

function hostSummary(device: string): { tone: Tone; detail: string; host: number; total: number } {
  const combos = boardCombos(device);
  if (!combos.length) return { tone: "none", detail: "", host: 0, total: 0 };
  let host = 0;
  let pending = 0;
  for (const combo of combos) {
    for (const lane of Object.values(combo.lanes)) {
      if (lane.level === "host_simulated") host += 1;
      else if (lane.level === "hardware_pending") pending += 1;
    }
  }
  return {
    tone: pending === 0 ? "simulated" : "partial",
    detail: `${host}/${host + pending}`,
    host,
    total: host + pending,
  };
}

function StatusPill({ tone, label, detail }: { tone: Tone; label: string; detail?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span
        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9.5px] font-medium leading-tight ${TONE_CLASS[tone]}`}
      >
        <span className="h-1 w-1 rounded-full bg-current" />
        {label}
      </span>
      {detail ? <span className="font-mono text-[9px] leading-tight text-white/28">{detail}</span> : null}
    </div>
  );
}

export function VerificationMatrix() {
  const { t, locale } = useSite();
  const c = t.matrix;
  const levels = ["compile_verified", "host_simulated", "hardware_pending"] as const;
  const levelTone: Record<(typeof levels)[number], Tone> = {
    compile_verified: "verified",
    host_simulated: "simulated",
    hardware_pending: "pending",
  };

  return (
    <section id="matrix" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 mx-auto h-[400px] max-w-3xl rounded-full bg-signal-500/[0.035] blur-[130px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={c.eyebrow} title={c.title} lead={c.lead} />
        </Reveal>

        <Reveal delay={80}>
          <div className="glass-panel mt-9 overflow-hidden rounded-[22px]">
            <div className="scroll-fade overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08]">
                    <th
                      scope="col"
                      className="sticky left-0 z-20 w-[190px] bg-[#0a0b15]/95 px-5 py-4 backdrop-blur-xl"
                    >
                      <span className="mono-label !text-[9px]">{c.columns.board}</span>
                    </th>
                    {[c.columns.compile, c.columns.host, c.columns.phone, c.columns.longrun].map(
                      (label) => (
                        <th key={label} scope="col" className="px-4 py-4">
                          <span className="mono-label !text-[9px]">{label}</span>
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {HM.boards.map((board) => {
                    const host = hostSummary(board.id);
                    const combos = boardCombos(board.id);
                    return (
                      <tr
                        key={board.id}
                        className="border-b border-white/[0.045] last:border-b-0 hover:bg-white/[0.018]"
                      >
                        <th
                          scope="row"
                          className="sticky left-0 z-10 bg-[#0a0b15]/95 px-5 py-4 text-left backdrop-blur-xl"
                        >
                          <span className="flex items-center gap-2 text-[13px] font-semibold text-white/82">
                            <Cpu size={13} className="text-brand-300/70" />
                            {board.label}
                          </span>
                          <span className="mt-1 block font-mono text-[9px] leading-relaxed text-white/28">
                            {c.boardNoteLabel}: {board.ci_step}
                          </span>
                        </th>
                        <td className="px-4 py-4 align-top">
                          <StatusPill
                            tone={board.level === "compile_verified" ? "verified" : "pending"}
                            label={c.statuses.compile}
                            detail={board.ci_job}
                          />
                        </td>
                        <td className="px-4 py-4 align-top">
                          <StatusPill
                            tone={host.tone}
                            label={
                              host.tone === "none"
                                ? c.statuses.none
                                : host.tone === "partial"
                                  ? c.statuses.hostPartial
                                  : c.statuses.host
                            }
                            detail={
                              host.tone === "none"
                                ? undefined
                                : `${host.host}/${host.total} lanes · ${combos.length} × phone`
                            }
                          />
                        </td>
                        <td className="px-4 py-4 align-top">
                          <StatusPill
                            tone={board.on_device === "hardware_pending" ? "pending" : "verified"}
                            label={c.statuses.pending}
                            detail={board.on_device}
                          />
                        </td>
                        <td className="px-4 py-4 align-top">
                          <StatusPill
                            tone="none"
                            label={c.statuses.longRun}
                            detail={`${HM.evidence.hardware_runs.length} runs`}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] bg-white/[0.015] px-5 py-3">
              {levels.map((level) => (
                <span key={level} className="flex items-center gap-1.5 text-[9.5px] text-white/38">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      levelTone[level] === "verified"
                        ? "bg-signal-400"
                        : levelTone[level] === "simulated"
                          ? "bg-brand-400"
                          : "bg-amber-soft"
                    }`}
                  />
                  {c.levelChip[level]} · {level}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0}>
          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <div className="glass-panel card-sheen rounded-[22px] p-5 sm:p-6 lg:col-span-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                  {c.combosTitle}
                </h3>
                <span className="font-mono text-[9px] text-white/28">
                  {HM.combinations.length} combinations × {LANE_ORDER.length} lanes
                </span>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-white/40">{c.combosLead}</p>
              <div className="scroll-fade mt-4 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse">
                  <thead>
                    <tr>
                      <th scope="col" className="pb-2 text-left" />
                      {LANE_ORDER.map((lane) => (
                        <th
                          key={lane}
                          scope="col"
                          className="pb-2 text-center font-mono text-[8.5px] uppercase tracking-[0.06em] text-white/30"
                        >
                          {c.lanes[lane]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {HM.combinations.map((combo) => (
                      <tr key={combo.id} className="border-t border-white/[0.05]">
                        <th scope="row" className="py-2.5 pr-3 text-left">
                          <span className="block whitespace-nowrap text-[11px] font-medium text-white/70">
                            {combo.label[locale]}
                          </span>
                          <span className="font-mono text-[8.5px] text-white/25">{combo.id}</span>
                        </th>
                        {LANE_ORDER.map((laneId) => {
                          const lane = combo.lanes[laneId];
                          const tone: Tone =
                            lane.level === "host_simulated" ? "simulated" : "pending";
                          return (
                            <td key={laneId} className="px-1 py-2.5 text-center">
                              <span
                                title={lane.note[locale]}
                                className={`inline-flex min-w-[52px] items-center justify-center rounded-md border px-1.5 py-1 font-mono text-[8.5px] leading-none ${TONE_CLASS[tone]}`}
                              >
                                {c.levelChip[lane.level]}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 flex items-center gap-1.5 font-mono text-[9px] text-white/25">
                <Info size={10} />
                hover a lane for the ledger note · tests/test_interop.c
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-2">
              <div className="glass-panel card-sheen flex-1 rounded-[22px] p-5 sm:p-6">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                  {c.levelsTitle}
                </h3>
                <p className="mt-2 text-[11.5px] leading-relaxed text-white/40">{c.levelsLead}</p>
                <ul className="mt-3 space-y-2.5">
                  {levels.map((level) => (
                    <li key={level} className="rounded-xl border border-white/[0.05] bg-white/[0.012] p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[9px] ${TONE_CLASS[levelTone[level]]}`}
                        >
                          {c.levelChip[level]}
                        </span>
                        <span className="font-mono text-[9px] text-white/28">{level}</span>
                      </div>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/40">
                        {HM.verification_levels[level][locale]}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel card-sheen rounded-[22px] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={13} className="text-amber-soft/80" />
                  <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-[#f1f1fb]">
                    {c.stressTitle}
                  </h3>
                </div>
                <p className="mt-2 text-[10.5px] leading-relaxed text-white/40">{c.stressLead}</p>
                <dl className="mt-3 grid gap-1.5">
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.05] px-3 py-1.5">
                    <dt className="flex items-center gap-1.5 text-[10px] text-white/40">
                      <Clock size={10} />
                      {c.hardwareRunsLabel}
                    </dt>
                    <dd className="font-mono text-[10px] text-amber-soft/80">
                      {c.hardwareRunsValue}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.05] px-3 py-1.5">
                    <dt className="flex items-center gap-1.5 text-[10px] text-white/40">
                      <CheckCircle size={10} />
                      {c.hostStressLabel}
                    </dt>
                    <dd className="text-right text-[9.5px] leading-tight text-white/45">
                      {c.hostStressValue}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="mt-5 max-w-4xl text-[11px] leading-relaxed text-white/28">{c.footnote}</p>
      </div>
    </section>
  );
}
