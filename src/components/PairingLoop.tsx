import { useSite } from "../i18n";
import { CheckCircle, Key, Lock, Phone, Shield } from "./Icons";

const toneStyle = {
  ready: "border-signal-400/30 bg-signal-500/[0.08] text-signal-300",
  pending: "border-amber-400/30 bg-amber-500/[0.08] text-amber-200",
  stable: "border-brand-400/30 bg-brand-500/[0.08] text-brand-200",
} as const;

export function PairingLoop() {
  const { t } = useSite();
  const p = t.quickstart.pairing;

  return (
    <div className="overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]">
      <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-300/80">
          {p.eyebrow}
        </span>
        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.015em] text-[#f2f2fc] sm:text-[26px]">
          {p.title}
        </h2>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-white/45">{p.lead}</p>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <div className="mb-3 flex items-center gap-3">
          <span className="mono-label">{p.stepsLabel}</span>
          <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
        </div>
        <ol className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
          {p.steps.map((step, index) => (
            <li key={step.id} className="relative">
              {index < p.steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-[13px] top-8 hidden h-px w-4 bg-gradient-to-r from-brand-400/40 to-transparent xl:block"
                />
              ) : null}
              <div className="flex h-full flex-col rounded-2xl border border-white/[0.07] bg-[#080910]/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-lg border border-brand-400/25 bg-brand-500/[0.1] text-brand-200">
                    {step.id === "key" ? (
                      <Key size={14} />
                    ) : step.id === "offer" ? (
                      <Phone size={14} />
                    ) : step.id === "sign" ? (
                      <Lock size={14} />
                    ) : (
                      <CheckCircle size={14} />
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-white/20">{step.index}</span>
                </div>
                <h3 className="mt-3.5 text-[13.5px] font-semibold leading-snug text-white/85">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-white/40">{step.description}</p>
                <code className="mt-auto pt-3 font-mono text-[10px] leading-relaxed text-brand-300/75">
                  {step.detail}
                </code>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-0 border-t border-white/[0.07] lg:grid-cols-2">
        <div className="border-b border-white/[0.06] p-5 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-brand-300/80" />
            <h3 className="text-[14px] font-semibold text-white/88">{p.securityTitle}</h3>
          </div>
          <p className="mt-1.5 text-[11px] text-white/38">{p.securityNote}</p>
          <ul className="mt-4 space-y-2.5">
            {p.securityPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-400/60" />
                <span className="text-[11px] leading-relaxed text-white/45">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="text-[14px] font-semibold text-white/88">{p.clientsTitle}</h3>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/38">{p.clientsNote}</p>
          <ul className="mt-4 space-y-2">
            {p.clients.map((client) => (
              <li
                key={client.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.022] px-3 py-2.5"
              >
                <span className="text-[11.5px] font-medium text-white/70">{client.name}</span>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[9px] tracking-wide ${toneStyle[client.tone]}`}
                >
                  {client.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
