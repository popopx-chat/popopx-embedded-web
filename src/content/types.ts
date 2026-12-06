export type Locale = "en" | "zh";

export type SectionId =
  | "overview"
  | "capabilities"
  | "pecs"
  | "trust"
  | "examples"
  | "quickstart"
  | "docs";

export type CodeLang =
  | "c"
  | "yaml"
  | "cmake"
  | "json"
  | "bash"
  | "toml"
  | "rust"
  | "text"
  | "ini";

export type ExampleId = "esp32" | "stm32" | "nordic" | "rp2040" | "d2d";
export type GuideId = "espidf" | "stm32" | "zephyr";
export type TopologyNodeId =
  | "wallet"
  | "edge"
  | "esp32"
  | "stm32"
  | "nordic"
  | "rp2040";
export type FlowId = "d2d" | "relay" | "authorization";
export type CapabilityIcon =
  | "fingerprint"
  | "lock"
  | "key"
  | "network"
  | "queue"
  | "cloud-off";

export interface NavLinkCopy {
  id: SectionId;
  label: string;
}

export interface PortalItemCopy {
  name: string;
  url: string;
  description: string;
  tag: string;
}

export interface NavCopy {
  brand: string;
  suffix: string;
  links: NavLinkCopy[];
  ecosystem: {
    label: string;
    title: string;
    note: string;
    items: PortalItemCopy[];
  };
  github: string;
  openMenu: string;
  closeMenu: string;
  menuTitle: string;
  menuDescription: string;
  language: string;
  languageOptions: { en: string; zh: string };
  skipToContent: string;
}

export interface HeroCopy {
  badge: string;
  titleLine1: string;
  titleLine2: string;
  titleAccent: string;
  tagline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  tertiaryCta: string;
  trustLine: string;
  stats: { value: string; label: string; sub: string }[];
  passport: {
    label: string;
    chip: string;
    serialCaption: string;
    serial: string;
    status: string;
    statusNote: string;
    fields: { k: string; v: string }[];
    footer: string;
    governed: string;
    governedValue: string;
  };
  scrollHint: string;
}

export interface TopologyNodeCopy {
  id: TopologyNodeId;
  label: string;
  sublabel: string;
  short: string;
  detail: string;
  facts: { k: string; v: string }[];
}

export interface FlowStepCopy {
  actor: TopologyNodeId;
  code: string;
  title: string;
  detail: string;
}

export interface FlowCopy {
  id: FlowId;
  label: string;
  caption: string;
  steps: FlowStepCopy[];
}

export interface TopologyCopy {
  eyebrow: string;
  title: string;
  lead: string;
  diagramLabel: string;
  diagram: {
    walletSub: string;
    walletRoot: string;
    edgeSub: string;
    edgeSees: string;
    edgeNotAnchor: string;
    edgeBadge: string;
    edgeOffPath: string;
    directNoRelay: string;
    directPath: string;
    mobileCredential: string;
    mobileRelay: string;
    live: string;
  };
  layers: { identity: string; edge: string; nodes: string };
  legend: { identity: string; edge: string; node: string };
  hint: string;
  selectedLabel: string;
  protocolLabel: string;
  protocolValue: string;
  flows: FlowCopy[];
  runFlow: string;
  pauseFlow: string;
  stepLabel: string;
  flowDone: string;
  tryNode: string;
  nodes: Record<TopologyNodeId, TopologyNodeCopy>;
  footnote: string;
}

export interface CapabilityCopy {
  id: string;
  number: string;
  icon: CapabilityIcon;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  tag: string;
}

export interface CapabilitiesCopy {
  eyebrow: string;
  title: string;
  lead: string;
  cards: CapabilityCopy[];
  footnote: string;
}

export type CellKind = "yes" | "partial" | "no" | "text";

export interface ComparisonCell {
  kind: CellKind;
  text?: string;
  note?: string;
}

export interface ComparisonColumn {
  id: string;
  label: string;
  tag: string;
  accent?: boolean;
}

export interface ComparisonRow {
  id: string;
  label: string;
  values: Record<string, ComparisonCell>;
}

export interface ComparisonCopy {
  eyebrow: string;
  title: string;
  lead: string;
  featureColumn: string;
  columns: ComparisonColumn[];
  rows: ComparisonRow[];
  legend: { yes: string; partial: string; no: string };
  footnote: string;
  moreLabel: string;
}

export interface TierCopy {
  id: "core" | "router";
  name: string;
  tagline: string;
  description: string;
  flash: string;
  ram: string;
  badge: string;
  requirements: string[];
}

export interface LayerCopy {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  modules: { name: string; description: string }[];
}

export interface ChipEntryCopy {
  family: string;
  parts: string;
  os: string;
  pecs: string;
  secure: string;
  status: "reference" | "planned";
}

export interface PecsCopy {
  eyebrow: string;
  title: string;
  lead: string;
  tiersLabel: string;
  tiers: TierCopy[];
  budgetLabel: string;
  envelopeTitle: string;
  envelopeNote: string;
  layersTitle: string;
  layersLead: string;
  layersHint: string;
  layers: LayerCopy[];
  chipsTitle: string;
  chipsLead: string;
  chipColumns: {
    family: string;
    os: string;
    pecs: string;
    secure: string;
    status: string;
  };
  chips: ChipEntryCopy[];
  statusLabels: { reference: string; planned: string };
  certificationTitle: string;
  certificationLead: string;
  certificationSteps: { title: string; description: string }[];
  footnote: string;
  cta: string;
}

export interface ExampleMeta {
  k: string;
  v: string;
}

export interface ExampleItemCopy {
  tab: string;
  title: string;
  subtitle: string;
  description: string;
  meta: ExampleMeta[];
  highlights: string[];
}

export interface ConfiguratorCopy {
  title: string;
  lead: string;
  knobsLabel: string;
  frameSize: { label: string; hint: string };
  rxQueue: { label: string; hint: string };
  routes: { label: string; hint: string };
  links: { label: string; hint: string };
  ttl: { label: string; hint: string };
  handshake: { label: string; hint: string };
  payloadLabel: string;
  encryptedLabel: string;
  staticRamLabel: string;
  highLevelLabel: string;
  sessionRam: string;
  crlRam: string;
  credentialRam: string;
  routerFixed: string;
  identityLabel: string;
  scratchLabel: string;
  statusFits: string;
  statusTight: string;
  statusOver: string;
  reset: string;
  headerTitle: string;
  note: string;
  totalLabel: string;
}

export interface ExamplesCopy {
  eyebrow: string;
  title: string;
  lead: string;
  tabLabel: string;
  fileLabel: string;
  items: Record<ExampleId, ExampleItemCopy>;
  configurator: ConfiguratorCopy;
  footnote: string;
}

export interface ApiStepCopy {
  id: string;
  api: string;
  title: string;
  description: string;
  note: string;
}

export interface GuideCopy {
  id: GuideId;
  label: string;
  title: string;
  description: string;
}

export interface ProvisioningCopy {
  badge: string;
  title: string;
  lead: string;
  deviceLabel: string;
  devicePlaceholder: string;
  generate: string;
  regenerate: string;
  runAll: string;
  sign: string;
  verify: string;
  tamper: string;
  expire: string;
  reset: string;
  working: string;
  terminalTitle: string;
  terminalIdle: string;
  qrTitle: string;
  qrHint: string;
  qrWaiting: string;
  tokenTitle: string;
  tokenWaiting: string;
  checksTitle: string;
  checks: { signature: string; subject: string; possession: string; window: string };
  checkState: { pending: string; pass: string; fail: string; expired: string };
  status: {
    idle: string;
    generated: string;
    authorized: string;
    verified: string;
    tampered: string;
    expired: string;
    unsupported: string;
  };
  statusNote: string;
  scopesLabel: string;
  tableLabel: string;
  tableWaiting: string;
  note: string;
  unsupported: string;
  copyToken: string;
  viewRaw: string;
}

export interface QuickstartCopy {
  eyebrow: string;
  title: string;
  lead: string;
  stepsLabel: string;
  steps: ApiStepCopy[];
  guidesTitle: string;
  guidesLead: string;
  guides: GuideCopy[];
  timeLabel: string;
  timeValue: string;
  provisioning: ProvisioningCopy;
  footnote: string;
}

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "code"; lang: CodeLang; title?: string; code: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | {
      type: "callout";
      tone: "info" | "warn" | "success";
      title: string;
      text: string;
    }
  | { type: "rule" };

export interface DocChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  readTime: string;
  updated: string;
  blocks: DocBlock[];
}

export interface DocsCopy {
  eyebrow: string;
  title: string;
  lead: string;
  sidebarLabel: string;
  searchPlaceholder: string;
  noResults: string;
  chaptersLabel: string;
  onThisPage: string;
  prev: string;
  next: string;
  backToTop: string;
  updatedLabel: string;
  readTimeLabel: string;
  introLabel: string;
  chapterLabel: string;
  tocEmpty: string;
  mobileSelect: string;
  note: string;
  chapters: DocChapter[];
}

export interface FooterCopy {
  tagline: string;
  statusLabel: string;
  statusValue: string;
  statusNote: string;
  columns: {
    title: string;
    links: { label: string; href: string; external?: boolean }[];
  }[];
  builtWith: string;
  license: string;
  copyright: string;
  motto: string;
}

export interface CommonCopy {
  copy: string;
  copied: string;
  copyFailed: string;
  external: string;
  close: string;
  open: string;
  loading: string;
  backToTop: string;
  newTab: string;
  demo: string;
  comingSoon: string;
}

export interface TrustCopy {
  eyebrow: string;
  title: string;
  lead: string;
  license: {
    title: string;
    tag: string;
    body: string;
    points: string[];
    cta: string;
    href: string;
  };
  storage: {
    title: string;
    tag: string;
    body: string;
    points: string[];
    codeTitle: string;
    code: string;
  };
  revocation: {
    title: string;
    tag: string;
    body: string;
    points: string[];
    layout: { field: string; bytes: string; note: string }[];
    note: string;
  };
  benchmarks: {
    title: string;
    tag: string;
    body: string;
    columns: string[];
    rows: { platform: string; cpu: string; build: string; handshake: string; aead: string; code: string; ram: string }[];
    note: string;
  };
  footnote: string;
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  nav: NavCopy;
  hero: HeroCopy;
  topology: TopologyCopy;
  capabilities: CapabilitiesCopy;
  comparison: ComparisonCopy;
  pecs: PecsCopy;
  trust: TrustCopy;
  examples: ExamplesCopy;
  quickstart: QuickstartCopy;
  docs: DocsCopy;
  footer: FooterCopy;
  common: CommonCopy;
}
