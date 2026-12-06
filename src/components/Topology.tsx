import { useEffect, useState } from "react";
import { Button, SegmentedControl } from "glisse";
import { useSite } from "../i18n";
import type { FlowId, TopologyNodeId } from "../content/types";
import { ArrowRight, Check, Cpu, Network, Pause, Phone, Play, Shield } from "./Icons";
import { RichText, Reveal, SectionHeading } from "./ui";

type LeafNodeId = Exclude<TopologyNodeId, "wallet" | "edge">;

const NODE_ORDER: LeafNodeId[] = ["esp32", "stm32", "nordic", "rp2040"];

const NODE_CODES: Record<TopologyNodeId, string> = {
  wallet: "W",
  edge: "E",
  esp32: "S3",
  stm32: "H5",
  nordic: "54",
  rp2040: "RP",
};

const WALLET_EDGE_PATH = "M 258 225 C 300 200 330 250 370 225";
const WALLET_TO_DEVICE = "M 258 150 C 420 60 600 36 760 78";
const DIRECT_PATH = "M 824 120 C 852 138 852 138 824 156";

const NODE_PATHS: Record<LeafNodeId, string> = {
  esp32: "M 598 225 C 650 225 690 78 760 78",
  stm32: "M 598 225 C 650 225 690 198 760 198",
  nordic: "M 598 225 C 650 225 690 318 760 318",
  rp2040: "M 598 225 C 660 225 700 438 760 438",
};

const NODE_POSITIONS: Record<LeafNodeId, { x: number; y: number }> = {
  esp32: { x: 760, y: 36 },
  stm32: { x: 760, y: 156 },
  nordic: { x: 760, y: 276 },
  rp2040: { x: 760, y: 396 },
};

function clip(value: string, max = 21): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function NodeGlyph({ id }: { id: TopologyNodeId }) {
  if (id === "wallet") return <Phone size={16} />;
  if (id === "edge") return <Network size={16} />;
  return id === "rp2040" ? <Cpu size={16} /> : <Shield size={16} />;
}

function NodeCard({
  id,
  x,
  y,
  selected,
  active,
  onSelect,
}: {
  id: LeafNodeId;
  x: number;
  y: number;
  selected: boolean;
  active: boolean;
  onSelect: (id: TopologyNodeId) => void;
}) {
  const { t } = useSite();
  const node = t.topology.nodes[id];
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${node.label}. ${node.sublabel}`}
      aria-pressed={selected}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(id);
        }
      }}
      className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-brand-300"
      style={{ transition: "opacity 200ms" }}
    >
      <rect
        x={x}
        y={y}
        width={128}
        height={84}
        rx={14}
        fill={selected ? "#1b1a3f" : active ? "#14152a" : "#0b0d18"}
        stroke={selected ? "#8f8cff" : active ? "#5d5bcf" : "rgba(255,255,255,0.11)"}
        strokeWidth={selected ? 1.6 : 1}
      />
      <rect
        x={x + 10}
        y={y + 10}
        width={28}
        height={20}
        rx={6}
        fill="rgba(125,122,255,0.12)"
        stroke="rgba(125,122,255,0.24)"
      />
      <text
        x={x + 24}
        y={y + 24}
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fontSize="8.5"
        fill="#c9c7ff"
        letterSpacing="0.04em"
      >
        {NODE_CODES[id]}
      </text>
      <text
        x={x + 46}
        y={y + 24}
        fontFamily="var(--font-sans)"
        fontSize="11.5"
        fontWeight={600}
        fill="#ececf8"
      >
        {node.short}
      </text>
      <text
        x={x + 12}
        y={y + 48}
        fontFamily="var(--font-mono)"
        fontSize="7.6"
        fill="rgba(255,255,255,0.38)"
        letterSpacing="0.02em"
      >
        {clip(node.sublabel, 23)}
      </text>
      <circle cx={x + 12} cy={y + 66} r={2} fill={selected ? "#7ef0bd" : "#5856d6"} />
      <text
        x={x + 19}
        y={y + 69}
        fontFamily="var(--font-mono)"
        fontSize="7.4"
        fill={selected ? "#7ef0bd" : "rgba(255,255,255,0.42)"}
      >
        {clip(node.facts[1]?.v ?? "PECS", 22)}
      </text>
    </g>
  );
}

function DesktopTopology({
  selected,
  activeActor,
  flowId,
  playing,
  step,
  onSelect,
}: {
  selected: TopologyNodeId;
  activeActor: TopologyNodeId;
  flowId: FlowId;
  playing: boolean;
  step: number;
  onSelect: (id: TopologyNodeId) => void;
}) {
  const { t } = useSite();
  const directActive = flowId === "d2d" && activeActor !== "wallet";
  const edgeDimmed = flowId === "d2d";

  const activePath =
    flowId === "d2d"
      ? activeActor === "wallet"
        ? WALLET_TO_DEVICE
        : activeActor === "esp32" || activeActor === "stm32"
          ? DIRECT_PATH
          : NODE_PATHS[activeActor as LeafNodeId] ?? DIRECT_PATH
      : flowId === "authorization"
        ? activeActor === "wallet"
          ? WALLET_TO_DEVICE
          : activeActor === "esp32"
            ? NODE_PATHS.esp32
            : WALLET_EDGE_PATH
        : activeActor === "edge"
          ? NODE_PATHS.nordic
          : NODE_PATHS[activeActor as LeafNodeId] ?? WALLET_EDGE_PATH;

  const strokeColor = flowId === "authorization" ? "#45e0a0" : "#8f8cff";

  return (
    <svg
      viewBox="0 0 960 500"
      className="hidden w-full md:block"
      role="group"
      aria-label={t.topology.diagramLabel}
    >
      <defs>
        <pattern id="topo-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.055)" />
        </pattern>
        <linearGradient id="topo-phone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#24224f" />
          <stop offset="1" stopColor="#121324" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="960" height="500" rx="20" fill="url(#topo-dots)" />

      <text x="28" y="108" fontFamily="var(--font-mono)" fontSize="9" fill="rgba(255,255,255,0.32)" letterSpacing="0.16em">
        {t.topology.layers.identity.toUpperCase()}
      </text>
      <text x="370" y="108" fontFamily="var(--font-mono)" fontSize="9" fill="rgba(255,255,255,0.32)" letterSpacing="0.16em">
        {t.topology.layers.edge.toUpperCase()}
      </text>
      <text x="760" y="22" fontFamily="var(--font-mono)" fontSize="9" fill="rgba(255,255,255,0.32)" letterSpacing="0.16em">
        {t.topology.layers.nodes.toUpperCase()}
      </text>

      {NODE_ORDER.map((id) => {
        const d = NODE_PATHS[id];
        const isActive = activeActor === id;
        return (
          <path
            key={id}
            d={d}
            fill="none"
            stroke={selected === id || isActive ? strokeColor : "rgba(255,255,255,0.12)"}
            strokeWidth={selected === id || isActive ? 1.7 : 1.1}
            strokeDasharray={isActive ? "4 6" : undefined}
            opacity={edgeDimmed ? 0.4 : 1}
            className={isActive ? "flow-dash" : undefined}
          />
        );
      })}

      <path
        d={WALLET_EDGE_PATH}
        fill="none"
        stroke={
          !edgeDimmed && (selected === "wallet" || selected === "edge" || activeActor === "wallet")
            ? strokeColor
            : "rgba(255,255,255,0.14)"
        }
        strokeWidth={!edgeDimmed && (selected === "wallet" || selected === "edge") ? 1.7 : 1.2}
        strokeDasharray="2 7"
        opacity={edgeDimmed ? 0.3 : 1}
      />

      <path
        d={DIRECT_PATH}
        fill="none"
        stroke={directActive || selected === "esp32" || selected === "stm32" ? "#45e0a0" : "rgba(255,255,255,0.14)"}
        strokeWidth={directActive ? 1.8 : 1.1}
        strokeDasharray="4 5"
        className={directActive ? "flow-dash" : undefined}
      />
      <text x="716" y="142" fontFamily="var(--font-mono)" fontSize="7.4" fill="rgba(69,224,160,0.65)" letterSpacing="0.08em">
        {flowId === "d2d" ? t.topology.diagram.directNoRelay : t.topology.diagram.directPath}
      </text>

      <path
        d={WALLET_TO_DEVICE}
        fill="none"
        stroke={
          activeActor === "wallet" && flowId !== "relay" ? strokeColor : "rgba(255,255,255,0.08)"
        }
        strokeWidth={activeActor === "wallet" && flowId !== "relay" ? 1.5 : 1}
        strokeDasharray="3 6"
        opacity={flowId === "authorization" ? 0.9 : 0.55}
      />

      {playing ? (
        <circle key={`${flowId}-${step}-${activePath}`} r="3.2" fill={strokeColor}>
          <animateMotion dur="2.1s" repeatCount="indefinite" path={activePath} />
        </circle>
      ) : null}

      <g
        role="button"
        tabIndex={0}
        aria-label={`${t.topology.nodes.wallet.label}. ${t.topology.nodes.wallet.sublabel}`}
        aria-pressed={selected === "wallet"}
        onClick={() => onSelect("wallet")}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect("wallet");
          }
        }}
        className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-brand-300"
      >
        <rect
          x="28"
          y="150"
          width="230"
          height="150"
          rx="18"
          fill={selected === "wallet" ? "#1b1a3f" : "#0b0d18"}
          stroke={selected === "wallet" ? "#8f8cff" : "rgba(255,255,255,0.13)"}
          strokeWidth={selected === "wallet" ? 1.7 : 1}
        />
        <rect x="44" y="170" width="48" height="86" rx="12" fill="url(#topo-phone)" stroke="rgba(255,255,255,0.18)" />
        <rect x="50" y="178" width="36" height="64" rx="7" fill="rgba(88,86,214,0.28)" />
        <circle cx="68" cy="248" r="2.6" fill="rgba(255,255,255,0.4)" />
        <text x="110" y="184" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight={600} fill="#ececf8">
          {t.topology.nodes.wallet.label}
        </text>
        <text x="110" y="201" fontFamily="var(--font-mono)" fontSize="7.8" fill="rgba(255,255,255,0.4)">
          {t.topology.diagram.walletSub}
        </text>
        <text x="110" y="226" fontFamily="var(--font-mono)" fontSize="8" fill="rgba(255,255,255,0.45)">
          {t.topology.nodes.wallet.facts[2]?.v}
        </text>
        <circle cx="46" cy="282" r="2.2" fill="#7ef0bd" />
        <text x="54" y="285" fontFamily="var(--font-mono)" fontSize="8" fill="rgba(126,240,189,0.8)">
          {t.topology.diagram.walletRoot}
        </text>
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label={`${t.topology.nodes.edge.label}. ${t.topology.nodes.edge.sublabel}`}
        aria-pressed={selected === "edge"}
        onClick={() => onSelect("edge")}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect("edge");
          }
        }}
        className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-brand-300"
        opacity={edgeDimmed ? 0.55 : 1}
      >
        <rect
          x="370"
          y="150"
          width="228"
          height="150"
          rx="18"
          fill={selected === "edge" ? "#1b1a3f" : "#0b0d18"}
          stroke={selected === "edge" ? "#8f8cff" : "rgba(255,255,255,0.13)"}
          strokeWidth={selected === "edge" ? 1.7 : 1}
          strokeDasharray="6 5"
        />
        <rect x="386" y="170" width="48" height="48" rx="12" fill="rgba(88,86,214,0.16)" stroke="rgba(125,122,255,0.3)" />
        <g transform="translate(398 182)" stroke="#c9c7ff" strokeWidth="1.4" fill="none">
          <circle cx="12" cy="4" r="2" />
          <circle cx="4" cy="20" r="2" />
          <circle cx="20" cy="20" r="2" />
          <path d="M11 6 6 18M13 6l5 12M6 20h12" />
        </g>
        <text x="446" y="184" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight={600} fill="#ececf8">
          {t.topology.nodes.edge.label}
        </text>
        <text x="446" y="201" fontFamily="var(--font-mono)" fontSize="7.8" fill="rgba(255,255,255,0.4)">
          {t.topology.diagram.edgeSub}
        </text>
        <text x="386" y="240" fontFamily="var(--font-mono)" fontSize="8" fill="rgba(255,255,255,0.45)">
          {t.topology.diagram.edgeSees}
        </text>
        <text x="386" y="258" fontFamily="var(--font-mono)" fontSize="8" fill="rgba(255,255,255,0.45)">
          {t.topology.diagram.edgeNotAnchor}
        </text>
        <circle cx="388" cy="282" r="2.2" fill={edgeDimmed ? "#f5c97a" : "#7ef0bd"} />
        <text x="396" y="285" fontFamily="var(--font-mono)" fontSize="8" fill={edgeDimmed ? "rgba(245,201,122,0.8)" : "rgba(126,240,189,0.8)"}>
          {edgeDimmed ? t.topology.diagram.edgeOffPath : t.topology.diagram.edgeBadge}
        </text>
      </g>

      {NODE_ORDER.map((id) => {
        const pos = NODE_POSITIONS[id];
        return (
          <NodeCard
            key={id}
            id={id}
            x={pos.x}
            y={pos.y}
            selected={selected === id}
            active={activeActor === id}
            onSelect={onSelect}
          />
        );
      })}
    </svg>
  );
}

function MobileTopology({
  selected,
  activeActor,
  onSelect,
}: {
  selected: TopologyNodeId;
  activeActor: TopologyNodeId;
  onSelect: (id: TopologyNodeId) => void;
}) {
  const { t } = useSite();
  const card = (id: TopologyNodeId, wide = false) => {
    const node = t.topology.nodes[id];
    const isSelected = selected === id;
    const isActive = activeActor === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onSelect(id)}
        aria-pressed={isSelected}
        className={`focus-ring flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition ${
          wide ? "w-full" : ""
        } ${
          isSelected
            ? "border-brand-400/60 bg-brand-500/[0.16]"
            : isActive
              ? "border-brand-500/30 bg-brand-500/[0.07]"
              : "border-white/[0.09] bg-white/[0.025]"
        } ${id === "edge" ? "border-dashed" : ""}`}
      >
        <span className="flex w-full items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-brand-200">
            <NodeGlyph id={id} />
          </span>
          <span className="text-[12px] font-semibold text-white/85">{node.short}</span>
          <span className="ml-auto font-mono text-[8px] text-white/30">{NODE_CODES[id]}</span>
        </span>
        <span className="line-clamp-2 text-[10px] leading-snug text-white/40">{node.sublabel}</span>
      </button>
    );
  };

  return (
    <div className="md:hidden">
      {card("wallet", true)}
      <div className="flex items-center justify-center gap-2 py-2 text-[8.5px] uppercase tracking-[0.14em] text-white/25">
        <span className="h-6 w-px bg-gradient-to-b from-brand-400/60 to-transparent" />
        {t.topology.diagram.mobileCredential}
        <span className="h-6 w-px bg-gradient-to-b from-transparent to-brand-400/60" />
      </div>
      {card("edge", true)}
      <div className="flex items-center justify-center gap-2 py-2 text-[8.5px] uppercase tracking-[0.14em] text-white/25">
        <span className="h-6 w-px bg-gradient-to-b from-brand-400/60 to-transparent" />
        {t.topology.diagram.mobileRelay}
        <span className="h-6 w-px bg-gradient-to-b from-transparent to-brand-400/60" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {NODE_ORDER.map((id) => card(id))}
      </div>
    </div>
  );
}

export function Topology() {
  const { t } = useSite();
  const [selected, setSelected] = useState<TopologyNodeId>("esp32");
  const [flowId, setFlowId] = useState<FlowId>("d2d");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const flow = t.topology.flows.find((item) => item.id === flowId) ?? t.topology.flows[0];
  const current = flow.steps[Math.min(step, flow.steps.length - 1)];
  const complete = step >= flow.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= flow.steps.length - 1) {
      const end = window.setTimeout(() => setPlaying(false), 1600);
      return () => window.clearTimeout(end);
    }
    const timer = window.setTimeout(() => setStep((value) => value + 1), 2100);
    return () => window.clearTimeout(timer);
  }, [playing, step, flow.steps.length]);

  const selectFlow = (next: FlowId) => {
    setFlowId(next);
    setStep(0);
    setPlaying(false);
  };

  const run = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (complete) setStep(0);
    setPlaying(true);
  };

  const selectStep = (index: number) => {
    setStep(index);
    setPlaying(false);
    const actor = flow.steps[index]?.actor;
    if (actor) setSelected(actor);
  };

  const selectNode = (id: TopologyNodeId) => {
    setSelected(id);
  };

  const node = t.topology.nodes[selected];

  return (
    <section id="topology" className="relative py-14 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={t.topology.eyebrow} title={t.topology.title} lead={t.topology.lead} />
        </Reveal>

        <Reveal delay={80}>
          <div className="glass-panel mt-9 rounded-[26px] p-3 sm:p-5">
            <div className="flex flex-wrap items-center gap-2.5 px-1 pb-3 pt-1">
              <SegmentedControl
                size="sm"
                value={flowId}
                onValueChange={(value) => selectFlow(value as FlowId)}
                items={t.topology.flows.map((item) => ({ value: item.id, label: item.label }))}
              />
              <span className="hidden font-mono text-[10px] text-white/35 sm:inline">
                {flow.caption}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <span
                  className={`hidden items-center gap-1.5 font-mono text-[10px] sm:flex ${
                    complete ? "text-signal-300/80" : "text-white/30"
                  }`}
                >
                  {complete ? <Check size={12} /> : null}
                  {complete
                    ? t.topology.flowDone
                    : `${t.topology.stepLabel} 0${step + 1} / 0${flow.steps.length}`}
                </span>
                <Button
                  variant="glass"
                  size="sm"
                  icon={playing ? <Pause size={13} /> : <Play size={13} />}
                  onClick={run}
                >
                  {playing ? t.topology.pauseFlow : t.topology.runFlow}
                </Button>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="rounded-2xl border border-white/[0.06] bg-[#070810]/60 p-2 sm:p-3">
                <DesktopTopology
                  selected={selected}
                  activeActor={current.actor}
                  flowId={flowId}
                  playing={playing}
                  step={step}
                  onSelect={selectNode}
                />
                <MobileTopology selected={selected} activeActor={current.actor} onSelect={selectNode} />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 pb-1 pt-2">
                  {(
                    [
                      ["identity", t.topology.legend.identity, "#7d7aff"],
                      ["edge", t.topology.legend.edge, "#c9c7ff"],
                      ["node", t.topology.legend.node, "#45e0a0"],
                    ] as const
                  ).map(([id, label, color]) => (
                    <span key={id} className="flex items-center gap-1.5 text-[10px] text-white/35">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                      {label}
                    </span>
                  ))}
                  <span className="ml-auto hidden font-mono text-[9px] text-white/22 lg:inline">
                    {t.topology.hint}
                  </span>
                </div>
              </div>

              <aside className="flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.018] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono-label !text-[9.5px]">{t.topology.selectedLabel}</span>
                  <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[8.5px] text-white/40">
                    <span className="h-1 w-1 rounded-full bg-signal-400" />
                    {t.topology.diagram.live}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/15 text-brand-200">
                    <NodeGlyph id={selected} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-semibold leading-tight tracking-tight text-white">
                      {node.label}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/40">{node.sublabel}</p>
                  </div>
                </div>
                <p className="mt-3.5 text-[12px] leading-relaxed text-white/55">
                  <RichText text={node.detail} />
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-2">
                  {node.facts.map((fact) => (
                    <div
                      key={fact.k}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2"
                    >
                      <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/28">
                        {fact.k}
                      </dt>
                      <dd className="mt-0.5 break-words font-mono text-[9.5px] leading-snug text-white/65">
                        {fact.v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto pt-4">
                  <div className="rounded-xl border border-brand-400/15 bg-brand-500/[0.07] px-3 py-2.5">
                    <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-brand-300/70">
                      {t.topology.protocolLabel}
                    </div>
                    <div className="mt-1 font-mono text-[10px] leading-snug text-brand-100/90">
                      {t.topology.protocolValue}
                    </div>
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-[9.5px] text-white/25">
                    <ArrowRight size={11} />
                    {t.topology.tryNode}
                  </p>
                </div>
              </aside>
            </div>

            <ol className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
              {flow.steps.map((item, index) => {
                const isActive = index === step;
                return (
                  <li key={`${flow.id}-${index}`}>
                    <button
                      type="button"
                      onClick={() => selectStep(index)}
                      aria-current={isActive ? "step" : undefined}
                      className={`focus-ring group flex h-full w-full flex-col rounded-xl border p-3 text-left transition ${
                        isActive
                          ? "border-brand-400/35 bg-brand-500/[0.09]"
                          : "border-white/[0.06] bg-white/[0.018] hover:border-white/[0.14] hover:bg-white/[0.035]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[9px] tracking-[0.1em] ${
                            isActive ? "text-brand-300" : "text-white/25"
                          }`}
                        >
                          {t.topology.stepLabel} 0{index + 1}
                        </span>
                        <span className="ml-auto rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[8px] text-white/35">
                          {t.topology.nodes[item.actor].short}
                        </span>
                      </span>
                      <code
                        className={`mt-1.5 block truncate font-mono text-[10.5px] ${
                          isActive ? "text-brand-100" : "text-white/50"
                        }`}
                      >
                        {item.code}
                      </code>
                      <span className="mt-1 text-[11px] font-medium text-white/72">{item.title}</span>
                      <span className="mt-1 line-clamp-2 text-[10px] leading-snug text-white/32">
                        {item.detail}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>

        <p className="mt-5 px-1 text-[11px] leading-relaxed text-white/28">{t.topology.footnote}</p>
      </div>
    </section>
  );
}
