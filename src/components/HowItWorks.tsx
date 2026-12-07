import { useSite } from "../i18n";
import type { ModeId } from "../content/types";
import { SDK_MANIFEST, type TransportStatus } from "../content/generated/sdk-manifest";
import { mobileProfileBadge } from "../lib/site";
import { Check } from "./Icons";
import { Reveal, SectionHeading } from "./ui";

const TONES: Record<ModeId, { line: string; text: string; soft: string }> = {
  lan: { line: "#7ef0bd", text: "#7ef0bd", soft: "rgba(126,240,189,0.10)" },
  relay: { line: "#7d7aff", text: "#b6b3ff", soft: "rgba(125,122,255,0.12)" },
  d2d: { line: "#f5c97a", text: "#f5c97a", soft: "rgba(245,201,122,0.09)" },
};

const TRANSPORT_STATUS_ORDER: TransportStatus[] = ["reference", "contract", "custom"];

const TRANSPORT_TONES: Record<TransportStatus, { color: string; borderColor: string; background: string }> = {
  reference: {
    color: "#7ef0bd",
    borderColor: "rgba(126,240,189,0.35)",
    background: "rgba(126,240,189,0.08)",
  },
  contract: {
    color: "#f5c97a",
    borderColor: "rgba(245,201,122,0.35)",
    background: "rgba(245,201,122,0.08)",
  },
  custom: {
    color: "rgba(255,255,255,0.55)",
    borderColor: "rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.04)",
  },
};

type GlyphKind = "phone" | "chip" | "relay";

function NodeGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect
        x={x + 12}
        y={y + 12}
        width={40}
        height={40}
        rx={11}
        fill="rgba(255,255,255,0.03)"
        stroke={color}
        strokeOpacity={0.28}
      />
    </g>
  );
}

function phonePath(x: number, y: number): string {
  const cx = x + 32;
  return `M ${cx - 7} ${y + 22} h14 a3 3 0 0 1 3 3 v22 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 v-22 a3 3 0 0 1 3 -3 Z M ${cx - 2.5} ${y + 26} h5`;
}

function chipPath(x: number, y: number): string {
  const cx = x + 32;
  const cy = y + 32;
  return `M ${cx - 7} ${cy - 7} h14 v14 h-14 Z M ${cx - 7} ${cy - 3} h-4 M ${cx - 7} ${cy + 3} h-4 M ${cx + 7} ${cy - 3} h4 M ${cx + 7} ${cy + 3} h4 M ${cx - 3} ${cy - 7} v-4 M ${cx + 3} ${cy - 7} v-4 M ${cx - 3} ${cy + 7} v4 M ${cx + 3} ${cy + 7} v4`;
}

function DiagramNode({
  x,
  y,
  w,
  tone,
  glyph,
  title,
  sub,
}: {
  x: number;
  y: number;
  w: number;
  tone: string;
  glyph: GlyphKind;
  title: string;
  sub: string;
}) {
  const subMax = w - 74;
  const subWeight = [...sub].reduce((n, ch) => n + (ch.codePointAt(0)! > 0x2e80 ? 7.6 : 4.5), 0);
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={64}
        rx={14}
        fill="#0b0d18"
        stroke="rgba(255,255,255,0.12)"
      />
      <NodeGlyph x={x} y={y} color={tone} />
      {glyph === "phone" ? (
        <path d={phonePath(x, y)} fill="none" stroke={tone} strokeWidth={1.3} strokeLinecap="round" />
      ) : glyph === "relay" ? (
        <g fill="none" stroke={tone} strokeWidth={1.3} strokeLinecap="round">
          <rect x={x + 25} y={y + 22} width={14} height={7} rx={2} />
          <rect x={x + 25} y={y + 33} width={14} height={7} rx={2} />
        </g>
      ) : (
        <path
          d={chipPath(x, y)}
          fill="none"
          stroke={tone}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <text
        x={x + 60}
        y={y + 27}
        fontFamily="var(--font-sans)"
        fontSize={w > 172 ? 12.5 : 11.5}
        fontWeight={600}
        fill="#ececf8"
      >
        {title}
      </text>
      <text
        x={x + 60}
        y={y + 44}
        fontFamily="var(--font-mono)"
        fontSize={7.6}
        fill="rgba(255,255,255,0.42)"
        {...(subWeight > subMax
          ? { textLength: subMax, lengthAdjust: "spacingAndGlyphs" as const }
          : {})}
      >
        {sub}
      </text>
    </g>
  );
}

function Packet({ path, color, dur, begin = "0s" }: { path: string; color: string; dur: string; begin?: string }) {
  return (
    <circle r={3} fill={color} opacity={0}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} />
    </circle>
  );
}

export function HowItWorks() {
  const { t, locale } = useSite();
  const h = t.how;
  const d = h.diagram;
  const mp = mobileProfileBadge(locale);
  const lan = TONES.lan;
  const relay = TONES.relay;
  const d2d = TONES.d2d;
  const lane1Y = 16;
  const lane2Y = 146;
  const lane3Y = 276;
  const cy1 = lane1Y + 32;
  const cy2 = lane2Y + 32;
  const cy3 = lane3Y + 32;
  const leftX = 28;
  const leftW = 180;
  const rightX = 752;
  const rightW = 180;
  const relayX = 396;
  const relayW = 168;

  return (
    <section id="how" className="relative py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 -z-10 mx-auto h-[420px] max-w-5xl rounded-full bg-brand-500/[0.05] blur-[140px]"
      />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={h.eyebrow} title={h.title} lead={h.lead} />
        </Reveal>

        <Reveal delay={90}>
          <div className="glass-panel-deep card-sheen relative mt-10 overflow-hidden rounded-3xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="mono-label !text-[9px]">{d.caption}</span>
              <span className="flex items-center gap-3">
                {(["lan", "d2d", "relay"] as ModeId[]).map((id) => (
                  <span key={id} className="flex items-center gap-1.5 font-mono text-[9px] text-white/40">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: TONES[id].line }}
                    />
                    {h.modes.find((mode) => mode.id === id)?.index}
                  </span>
                ))}
              </span>
            </div>

            <div className="code-scroll mt-3 overflow-x-auto">
              <svg
                role="img"
                aria-label={h.diagramLabel}
                viewBox="0 0 960 400"
                className="h-auto w-full min-w-[720px]"
              >
                <defs>
                  <linearGradient id="how-fade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.06" />
                  </linearGradient>
                </defs>

                <line x1="208" y1={cy1} x2={rightX} y2={cy1} stroke={lan.line} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="5 7" className="flow-dash" />
                <Packet path={`M 208 ${cy1} H ${rightX}`} color={lan.line} dur="3.4s" />
                <Packet path={`M ${rightX} ${cy1} H 208`} color={lan.line} dur="3.4s" begin="1.7s" />

                <line x1="208" y1={cy2} x2={rightX} y2={cy2} stroke={d2d.line} strokeOpacity={0.45} strokeWidth={1.4} strokeDasharray="5 7" className="flow-dash" />
                <Packet path={`M 208 ${cy2} H ${rightX}`} color={d2d.line} dur="3.4s" />
                <Packet path={`M ${rightX} ${cy2} H 208`} color={d2d.line} dur="3.4s" begin="1.7s" />

                <line x1="208" y1={cy3} x2={relayX} y2={cy3} stroke={relay.line} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="5 7" className="flow-dash" />
                <line x1={relayX + relayW} y1={cy3} x2={rightX} y2={cy3} stroke={relay.line} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="5 7" className="flow-dash" />
                <Packet path={`M 208 ${cy3} H ${relayX}`} color={relay.line} dur="2.4s" />
                <Packet path={`M ${relayX + relayW} ${cy3} H ${rightX}`} color={relay.line} dur="2.4s" begin="1.2s" />
                <Packet path={`M ${rightX} ${cy3} H ${relayX + relayW}`} color={relay.line} dur="2.4s" begin="0.6s" />
                <Packet path={`M ${relayX} ${cy3} H 208`} color={relay.line} dur="2.4s" begin="1.8s" />

                <DiagramNode x={leftX} y={lane1Y} w={leftW} tone={lan.line} glyph="phone" title={d.chat} sub={d.chatSub} />
                <DiagramNode x={rightX} y={lane1Y} w={rightW} tone={lan.line} glyph="chip" title={d.device} sub={d.deviceSub} />

                <DiagramNode x={leftX} y={lane2Y} w={leftW} tone={d2d.line} glyph="chip" title={d.sensor} sub={d.sensorSub} />
                <DiagramNode x={rightX} y={lane2Y} w={rightW} tone={d2d.line} glyph="chip" title={d.controller} sub={d.controllerSub} />

                <DiagramNode x={leftX} y={lane3Y} w={leftW} tone={relay.line} glyph="phone" title={d.chat} sub={d.chatSub} />
                <DiagramNode x={relayX} y={lane3Y} w={relayW} tone={relay.line} glyph="relay" title={d.relay} sub={d.relaySub} />
                <DiagramNode x={rightX} y={lane3Y} w={rightW} tone={relay.line} glyph="chip" title={d.device} sub={d.deviceSub} />

                <text x={480} y={104} textAnchor="middle" fontFamily="var(--font-sans)" fontSize={11.5} fontWeight={600} fill={lan.text}>
                  {d.directLabel}
                </text>
                <text x={480} y={120} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={8.6} fill="rgba(255,255,255,0.40)">
                  {d.directNote}
                </text>

                <text x={480} y={234} textAnchor="middle" fontFamily="var(--font-sans)" fontSize={11.5} fontWeight={600} fill={d2d.text}>
                  {d.d2dLabel}
                </text>
                <text x={480} y={250} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={8.6} fill="rgba(255,255,255,0.40)">
                  {d.d2dNote}
                </text>

                <text x={480} y={364} textAnchor="middle" fontFamily="var(--font-sans)" fontSize={11.5} fontWeight={600} fill={relay.text}>
                  {d.relayLabel}
                </text>
                <text x={480} y={380} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={8.6} fill="rgba(255,255,255,0.40)">
                  {d.relayNote}
                </text>
              </svg>
            </div>
          </div>
        </Reveal>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {h.modes.map((mode, index) => {
            const tone = TONES[mode.id];
            return (
              <Reveal key={mode.id} delay={index * 60} className="h-full">
                <article className="glass-panel card-sheen group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${tone.line}66, transparent)`,
                    }}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-white/22">
                      {mode.index}
                    </span>
                    <span
                      className="chip !text-[9px]"
                      style={{
                        color: tone.text,
                        borderColor: `${tone.line}44`,
                        background: tone.soft,
                      }}
                    >
                      {mode.tag}
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: tone.text }}>
                    {mode.code}
                  </div>
                  <h3 className="mt-2 text-[16.5px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                    {mode.title}
                  </h3>
                  <p className="mt-2.5 text-[12px] leading-relaxed text-white/48">{mode.summary}</p>
                  <ul className="mt-4 space-y-2">
                    {mode.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-white/55">
                        <Check size={12} className="mt-0.5 shrink-0" style={{ color: tone.line }} />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={130}>
          <div className="mt-12">
            <div className="px-1">
              <span className="mono-label !text-[9px]">{h.transportEyebrow}</span>
              <h3 className="mt-2 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-[#f2f2fc]">
                {h.transportTitle}
              </h3>
              <p className="mt-2 max-w-3xl text-[12px] leading-relaxed text-white/48">{h.transportLead}</p>
            </div>
            <div className="glass-panel mt-5 overflow-hidden rounded-2xl">
              <div className="hidden grid-cols-[1fr_1.5fr_2.6fr] gap-4 border-b border-white/[0.06] px-5 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/32 md:grid">
                <span>{h.transportColumns.transport}</span>
                <span>{h.transportColumns.status}</span>
                <span>{h.transportColumns.note}</span>
              </div>
              <ul>
                {SDK_MANIFEST.transports.entries.map((entry) => {
                  const tone = TRANSPORT_TONES[entry.status];
                  return (
                    <li
                      key={entry.id}
                      className="grid gap-1.5 border-b border-white/[0.04] px-5 py-3.5 last:border-b-0 md:grid-cols-[1fr_1.5fr_2.6fr] md:items-center md:gap-4"
                    >
                      <span className="font-mono text-[12px] font-semibold text-[#f2f2fc]">
                        {entry.label[locale]}
                      </span>
                      <span
                        className="w-fit rounded-full border px-2 py-0.5 font-mono text-[9.5px] leading-relaxed"
                        style={{ color: tone.color, borderColor: tone.borderColor, background: tone.background }}
                      >
                        {SDK_MANIFEST.transports.status_labels[entry.status][locale]}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11.5px] leading-relaxed text-white/48">{entry.note[locale]}</span>
                        {entry.id === "ble-gatt" && (
                          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-signal-500/25 bg-signal-500/[0.06] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-signal-300/80">
                              Mobile Profile {mp.version}
                            </span>
                            <span className="rounded-full border border-white/[0.12] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/45">
                              {mp.verification}
                            </span>
                          </span>
                        )}
                        <span
                          lang="en"
                          className="mt-1 block truncate font-mono text-[9px] leading-relaxed text-white/25"
                          title={entry.evidence.join(" · ")}
                        >
                          {entry.evidence.join(" · ")}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-4 grid gap-2 md:grid-cols-3">
              {TRANSPORT_STATUS_ORDER.map((status) => {
                const tone = TRANSPORT_TONES[status];
                return (
                  <div
                    key={status}
                    className="rounded-xl border px-3.5 py-3"
                    style={{ borderColor: tone.borderColor, background: tone.background }}
                  >
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.12em]" style={{ color: tone.color }}>
                      {SDK_MANIFEST.transports.status_labels[status][locale]}
                    </div>
                    <p lang="en" className="mt-1.5 text-[10.5px] leading-relaxed text-white/45">
                      {SDK_MANIFEST.transports.status_vocabulary[status]}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/28">{h.transportFootnote}</p>
          </div>
        </Reveal>

        <p className="mt-6 max-w-3xl px-1 text-[11px] leading-relaxed text-white/28">{h.footnote}</p>
      </div>
    </section>
  );
}
