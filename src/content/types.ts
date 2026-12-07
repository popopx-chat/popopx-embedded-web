export type Locale = "en" | "zh";

export type SectionId =
  | "overview"
  | "releases"
  | "how"
  | "usecases"
  | "scenarios"
  | "value"
  | "capabilities"
  | "pecs"
  | "trust"
  | "examples"
  | "quickstart"
  | "matrix"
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
  id: SectionId | "github";
  label: string;
  external?: boolean;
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
  versionBadge: string;
  versionNote: string;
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
  mobileProfile: {
    verification: string;
    openChapter: string;
  };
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

export type ModeId = "lan" | "relay" | "d2d";

export interface ModeCopy {
  id: ModeId;
  index: string;
  code: string;
  title: string;
  summary: string;
  bullets: string[];
  tag: string;
}

export interface HowCopy {
  eyebrow: string;
  title: string;
  lead: string;
  diagramLabel: string;
  diagram: {
    caption: string;
    chat: string;
    chatSub: string;
    device: string;
    deviceSub: string;
    relay: string;
    relaySub: string;
    sensor: string;
    sensorSub: string;
    controller: string;
    controllerSub: string;
    directLabel: string;
    directNote: string;
    relayLabel: string;
    relayNote: string;
    d2dLabel: string;
    d2dNote: string;
  };
  modes: ModeCopy[];
  transportEyebrow: string;
  transportTitle: string;
  transportLead: string;
  transportColumns: { transport: string; status: string; note: string };
  transportFootnote: string;
  footnote: string;
}

export type UseCaseIcon = "chat" | "alert" | "network" | "ota";

export interface UseCaseCopy {
  id: string;
  number: string;
  icon: UseCaseIcon;
  title: string;
  body: string;
  example: string;
}

export interface UseCasesCopy {
  eyebrow: string;
  title: string;
  lead: string;
  cards: UseCaseCopy[];
  cta: string;
  footnote: string;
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

export type ValueIcon = "billing" | "offline" | "privacy" | "silicon" | "app";

export interface ValueItemCopy {
  id: string;
  icon: ValueIcon;
  tag: string;
  title: string;
  problem: string;
  solution: string;
  metric: string;
  metricLabel: string;
}

export interface ValueCopy {
  eyebrow: string;
  title: string;
  lead: string;
  oldLabel: string;
  newLabel: string;
  items: ValueItemCopy[];
  cta: string;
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

export interface ReleasesCopy {
  eyebrow: string;
  title: string;
  lead: string;
  release: { label: string; note: string };
  source: { label: string; note: string };
  budget: { label: string; note: string };
  manifestLabel: string;
  manifestNote: string;
  coverageLabel: string;
  coverageNote: string;
  ciTitle: string;
  ciLead: string;
  ciJobs: { name: string; detail: string }[];
  runsTitle: string;
  runsNote: string;
  hostTitle: string;
  hostNote: string;
  budgetsTitle: string;
  gateTitle: string;
  gateNote: string;
  gateCommand: string;
  gateChecks: string[];
  viewRun: string;
  footnote: string;
}

export type MatrixStatusId =
  | "compile"
  | "host"
  | "hostPartial"
  | "none"
  | "pending"
  | "longRun";

export interface MatrixCopy {
  eyebrow: string;
  title: string;
  lead: string;
  columns: { board: string; compile: string; host: string; phone: string; longrun: string };
  statuses: Record<MatrixStatusId, string>;
  boardNoteLabel: string;
  combosTitle: string;
  combosLead: string;
  lanes: Record<string, string>;
  levelChip: Record<string, string>;
  levelsTitle: string;
  levelsLead: string;
  stressTitle: string;
  stressLead: string;
  hardwareRunsLabel: string;
  hardwareRunsValue: string;
  hostStressLabel: string;
  hostStressValue: string;
  footnote: string;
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
  releaseLabel: string;
  releaseTitle: string;
  releaseLead: string;
  releaseUnchanged: string;
  releaseVerifiedLabel: string;
  releaseSourceLabel: string;
  releaseHashLabel: string;
  releaseHighlightsLabel: string;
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

export type ConfigPresetId = "esp32s3" | "stm32h5" | "nrf52840" | "rp2040";

export interface ConfigPresetCopy {
  id: ConfigPresetId;
  label: string;
  meta: string;
}

export interface ConfiguratorCopy {
  title: string;
  lead: string;
  presetsLabel: string;
  presets: ConfigPresetCopy[];
  download: string;
  downloadNote: string;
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

export type AuthScopeId = "sensor.read" | "gpio.control" | "d2d.relay" | "ota.verify";
export type DemoChipId = "esp32s3" | "stm32h5" | "nrf52840" | "linux";
export type DemoStepId = "offer" | "scan" | "sign" | "deliver" | "session" | "enforce";
export type AuthStateId = "idle" | "received" | "verifying" | "stored" | "applied" | "failed";
export type DemoStepTagId = "web-crypto" | "pecs-bytes" | "simulated-transport" | "hardware-required";
export type ArtifactTabId = "auth" | "credential" | "crl";

export interface DemoScopeCopy {
  id: AuthScopeId;
  label: string;
  description: string;
  pecs: string;
}

export interface DemoChipCopy {
  id: DemoChipId;
  label: string;
  meta: string;
}

export type DisclosureGroupId = "crypto" | "wire" | "simulated" | "boundary";

export interface DisclosureGroupCopy {
  id: DisclosureGroupId;
  title: string;
  items: string[];
}

export interface ProvisioningCopy {
  badge: string;
  title: string;
  lead: string;
  steps: { id: DemoStepId; label: string; note: string; tags: DemoStepTagId[] }[];
  stepTags: Record<DemoStepTagId, string>;
  mcuTitle: string;
  chipLabel: string;
  chips: DemoChipCopy[];
  deviceLabel: string;
  devicePlaceholder: string;
  generate: string;
  regenerate: string;
  offerTitle: string;
  offerWaiting: string;
  offerHint: string;
  offerVerified: string;
  scanTitle: string;
  scan: string;
  scanHint: string;
  walletTitle: string;
  walletSubtitle: string;
  walletStatus: string;
  requestTitle: string;
  requestLine: string;
  permissionsTitle: string;
  permissionsHint: string;
  scopes: DemoScopeCopy[];
  validityLabel: string;
  validity: { label: string; seconds: number }[];
  confirm: string;
  confirmHint: string;
  sign: string;
  signed: string;
  signedHint: string;
  deliver: string;
  delivered: string;
  authLocked: string;
  authMailboxTitle: string;
  authMailboxHint: string;
  authReadLabel: string;
  authStates: Record<AuthStateId, string>;
  sessionTitle: string;
  sessionHint: string;
  startSession: string;
  sessionOpen: string;
  sessionLocked: string;
  revoke: string;
  revoked: string;
  revokeHint: string;
  enforcementTitle: string;
  enforcementHint: string;
  commandSend: string;
  commandTamper: string;
  reset: string;
  commandIdle: string;
  commandPass: string;
  commandTampered: string;
  commandRevoked: string;
  commandWaiting: string;
  checksTitle: string;
  checks: {
    grant: string;
    command: string;
    credential: string;
    binding: string;
    window: string;
    revocation: string;
  };
  checkState: { pending: string; pass: string; fail: string; expired: string; revoked: string };
  status: {
    idle: string;
    offer: string;
    scanned: string;
    signed: string;
    verified: string;
    tampered: string;
    expired: string;
    revoked: string;
    unsupported: string;
  };
  statusNote: string;
  terminalTitle: string;
  terminalIdle: string;
  artifactsTitle: string;
  artifactTabs: Record<ArtifactTabId, string>;
  artifactWaiting: Record<ArtifactTabId, string>;
  labels: {
    deviceId: string;
    publicKey: string;
    ownerKey: string;
    serial: string;
    expires: string;
    scopes: string;
    epoch: string;
    offer: string;
    credential: string;
    crl: string;
    signature: string;
  };
  copy: string;
  note: string;
  disclosureTitle: string;
  disclosureGroups: DisclosureGroupCopy[];
  unsupported: string;
}

export type QuickstartModeId = "bench" | "production";
export type VerificationTone = "verified" | "bench" | "hardware";

export type QuickstartPathId = "a" | "b" | "c";

export interface PathTroubleshootCopy {
  symptom: string;
  fix: string;
}

export interface QuickstartPathCopy {
  id: QuickstartPathId;
  tab: string;
  title: string;
  summary: string;
  verified: string;
  timeLabel: string;
  time: string;
  prereqLabel: string;
  prerequisites: string[];
  codeLabel: string;
  successLabel: string;
  successLog: string;
  troubleshootLabel: string;
  troubleshooting: PathTroubleshootCopy[];
  note: string;
}

export interface PalStepCopy {
  id: string;
  title: string;
  file: string;
  description: string;
}

export interface PortChecklistCopy {
  title: string;
  lead: string;
  progressLabel: string;
  steps: PalStepCopy[];
  reset: string;
  templateTitle: string;
  templateNote: string;
}

export interface PairingStepCopy {
  id: string;
  index: string;
  title: string;
  description: string;
  detail: string;
}

export interface ClientStatusCopy {
  name: string;
  status: string;
  tone: "ready" | "pending" | "stable";
}

export interface PairingLoopCopy {
  eyebrow: string;
  title: string;
  lead: string;
  stepsLabel: string;
  steps: PairingStepCopy[];
  securityTitle: string;
  securityNote: string;
  securityPoints: string[];
  clientsTitle: string;
  clientsNote: string;
  clients: ClientStatusCopy[];
}

export interface QuickstartCopy {
  eyebrow: string;
  title: string;
  lead: string;
  modeLabel: string;
  modes: { id: QuickstartModeId; label: string; hint: string }[];
  pathLabel: string;
  paths: QuickstartPathCopy[];
  checklist: PortChecklistCopy;
  production: {
    title: string;
    lead: string;
    steps: { title: string; file: string; description: string }[];
    note: string;
  };
  verification: {
    title: string;
    lead: string;
    columns: { rung: string; proves: string; status: string };
    rows: { rung: string; proves: string; status: string; tone: VerificationTone }[];
    note: string;
  };
  pairing: PairingLoopCopy;
  provisioning: ProvisioningCopy;
  footnote: string;
}

export interface ScenarioCopy {
  id: string;
  tag: string;
  title: string;
  body: string;
  points: string[];
  metric: string;
  metricLabel: string;
}

export interface ScenariosCopy {
  eyebrow: string;
  title: string;
  lead: string;
  cards: ScenarioCopy[];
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

export type DocGroupId =
  | "start"
  | "concepts"
  | "api"
  | "platforms"
  | "tools"
  | "conformance"
  | "security";

export interface DocGroupCopy {
  id: DocGroupId;
  label: string;
}

export interface DocChapter {
  id: string;
  number: string;
  group: DocGroupId;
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
  groups: DocGroupCopy[];
  groupLabels: Record<DocGroupId, string>;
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
  how: HowCopy;
  usecases: UseCasesCopy;
  scenarios: ScenariosCopy;
  topology: TopologyCopy;
  value: ValueCopy;
  capabilities: CapabilitiesCopy;
  comparison: ComparisonCopy;
  releases: ReleasesCopy;
  matrix: MatrixCopy;
  pecs: PecsCopy;
  trust: TrustCopy;
  examples: ExamplesCopy;
  quickstart: QuickstartCopy;
  docs: DocsCopy;
  footer: FooterCopy;
  common: CommonCopy;
}
