import type { DocsCopy, SiteContent } from "./types";

type SiteWithoutChapters = Omit<SiteContent, "docs"> & {
  docs: Omit<DocsCopy, "chapters">;
};

export const siteEn: SiteWithoutChapters = {
  meta: {
    title:
      "POPOPX Embedded — Cross-Platform Embedded Identity & Secure Networking SDK",
    description:
      "Free, local-first, zero-cloud embedded identity and secure networking SDK. Ed25519 device identity, Noise_XX_25519 + ChaCha20-Poly1305, phone-signed authorization and PECS v1.0.",
  },
  nav: {
    brand: "POPOPX",
    suffix: "Embedded",
    links: [
      { id: "overview", label: "Overview" },
      { id: "capabilities", label: "Capabilities" },
      { id: "pecs", label: "PECS Standard" },
      { id: "examples", label: "Hardware" },
      { id: "quickstart", label: "Quickstart" },
      { id: "docs", label: "Docs" },
    ],
    ecosystem: {
      label: "Ecosystem",
      title: "The POPOPX network",
      note: "One identity across every POPOPX surface.",
      items: [
        {
          name: "popopx.chat",
          url: "https://popopx.chat",
          description: "Private messenger & identity wallet",
          tag: "App",
        },
        {
          name: "node.popopx.chat",
          url: "https://node.popopx.chat",
          description: "Self-hosted SMP relay nodes",
          tag: "Relay",
        },
        {
          name: "mp.popopx.chat",
          url: "https://mp.popopx.chat",
          description: "Mini program console",
          tag: "Mini app",
        },
        {
          name: "bot.popopx.chat",
          url: "https://bot.popopx.chat",
          description: "Automation and bot runtime",
          tag: "Automation",
        },
        {
          name: "status.popopx.chat",
          url: "https://status.popopx.chat",
          description: "Live network health",
          tag: "Status",
        },
      ],
    },
    github: "GitHub",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuTitle: "Navigate",
    menuDescription: "Portal, standards, hardware and docs.",
    language: "Language",
    languageOptions: { en: "EN", zh: "中文" },
    skipToContent: "Skip to content",
  },
  hero: {
    badge: "PECS v1.0 · Open standard · Free forever",
    titleLine1: "Embedded identity.",
    titleLine2: "Zero-cloud",
    titleAccent: "secure networking.",
    tagline:
      "Cross-Platform Embedded Identity & Secure Networking SDK — Free. Local-First. Zero Cloud. User-Owned.",
    description:
      "PECS-conformant C11 software for MCUs and edge Linux: a private Ed25519 identity on every device, Noise-encrypted sessions, and authorization signed by the owner's phone. No broker, no account, no cloud round trip.",
    primaryCta: "Start in 15 minutes",
    secondaryCta: "Read the PECS standard",
    tertiaryCta: "Star on GitHub",
    trustLine:
      "Reference ports: ESP32-S3/P4 · STM32H5/H7 · nRF52/53/54 · RP2040/2350 · ARM64 Linux",
    stats: [
      {
        value: "0",
        label: "cloud dependencies",
        sub: "Every key and check stays local.",
      },
      {
        value: "4",
        label: "OS adapters",
        sub: "FreeRTOS · Zephyr · Bare-metal · Linux",
      },
      {
        value: "10+",
        label: "silicon families",
        sub: "ESP32, STM32, Nordic, NXP, TI, RISC-V…",
      },
      {
        value: "∞",
        label: "devices per owner",
        sub: "No seat fees, no fleet ceiling.",
      },
    ],
    passport: {
      label: "NODE PASSPORT · PECS v1.0",
      chip: "Ed25519",
      serialCaption: "DEVICE ID",
      serial: "POPX-7F2C-9A31-B4E8-D05C",
      status: "AUTHORIZED",
      statusNote: "local · offline · CRL epoch 41",
      fields: [
        { k: "Role", v: "Temperature sensor" },
        { k: "Public key", v: "ed25519:9tK…Qe4" },
        { k: "Session", v: "Noise_XX_25519" },
        { k: "Transport", v: "Wi-Fi · BLE" },
      ],
      footer: "Signed on-device · verified by the edge",
      governed: "GOVERNED BY",
      governedValue: "POPOPX_AUTHORIZATION",
    },
    scrollHint: "Scroll to explore the network",
  },
  topology: {
    eyebrow: "THE THREE-LAYER TRUST MODEL",
    title: "No broker in the middle. Trust at every hop.",
    lead: "The phone is the root of authority. The edge relays and verifies. Every node owns its keys. Click any point to inspect what it holds.",
    diagramLabel:
      "Interactive topology: identity wallet, edge gateway and six secure node families",
    layers: {
      identity: "01 · Identity wallet",
      edge: "02 · Edge verifier",
      nodes: "03 · Secure nodes",
    },
    legend: {
      identity: "Root of authority",
      edge: "Relay + verifier",
      node: "Identity holder",
    },
    hint: "Select a node, or run a flow to watch the wire.",
    selectedLabel: "INSPECTOR",
    protocolLabel: "PROTOCOL",
    protocolValue: "Noise_XX_25519 + ChaCha20-Poly1305",
    flows: [
      {
        id: "handshake",
        label: "Handshake",
        caption: "3 flights · 1.5 RTT · no cloud round trip",
        steps: [
          {
            actor: "esp32",
            code: "-> e",
            title: "Ephemeral hello",
            detail:
              "The device opens with a fresh X25519 ephemeral key. Nothing identifying is sent yet.",
          },
          {
            actor: "edge",
            code: "<- e, ee, s, es",
            title: "Edge answers",
            detail:
              "The edge returns its ephemeral and static keys. Both sides mix four Diffie–Hellman outputs into the handshake hash.",
          },
          {
            actor: "esp32",
            code: "-> s, se",
            title: "Identity proven",
            detail:
              "The device proves possession of the static key bound to its Ed25519 identity at provisioning. Session keys now bind both peers.",
          },
          {
            actor: "edge",
            code: "== ChaCha20-Poly1305",
            title: "Sealed session",
            detail:
              "The first AEAD frame carries the device's POPOPX_AUTHORIZATION. From here, every frame is encrypted and replay-checked.",
          },
        ],
      },
      {
        id: "authorization",
        label: "Authorization",
        caption: "signed locally · verified offline · revoked by CRL epoch",
        steps: [
          {
            actor: "wallet",
            code: "POPOPX_AUTHORIZATION",
            title: "Owner signs a grant",
            detail:
              "The phone signs the subject key, scopes, transports, expiry and current CRL epoch with the owner's Ed25519 key.",
          },
          {
            actor: "esp32",
            code: "ed25519.verify()",
            title: "Device verifies locally",
            detail:
              "The grant reaches the device over QR, BLE or the edge. Verification is a pure local computation — no account lookup.",
          },
          {
            actor: "edge",
            code: "scope · exp · epoch",
            title: "Edge cross-checks",
            detail:
              "During the handshake the edge checks the same grant: scope, expiry and CRL epoch. A mismatch ends the session.",
          },
          {
            actor: "wallet",
            code: "CRL epoch 42",
            title: "Revocation is a signature",
            detail:
              "A new signed CRL bumps the epoch. Revoked devices are refused at their next handshake, online or not.",
          },
        ],
      },
    ],
    runFlow: "Run the flow",
    pauseFlow: "Pause",
    stepLabel: "STEP",
    flowDone: "Flow complete",
    tryNode: "Try another node",
    nodes: {
      wallet: {
        id: "wallet",
        label: "POPOPX Chat",
        sublabel: "Phone wallet & local authorization center",
        short: "Wallet",
        detail:
          "The only root of authority. Owner keys live in Secure Enclave / Keystore and never leave the phone. Grants and CRLs are signed offline; a QR code is enough to enroll a node.",
        facts: [
          { k: "Role", v: "Root of authority" },
          { k: "Keys", v: "Ed25519 · Secure Enclave / Keystore" },
          { k: "Signs", v: "Grants · CRL epochs" },
          { k: "Offline", v: "QR · BLE · local handoff" },
        ],
      },
      edge: {
        id: "edge",
        label: "POPOPX Edge",
        sublabel: "LAN relay · CRL cache · store-and-forward",
        short: "Edge",
        detail:
          "A stateless-by-default relay that verifies grants, caches the CRL and holds the durable queue. It sees sealed frames, never plaintext payloads. Run it on ARM64 Linux or an ESP32-P4.",
        facts: [
          { k: "Deployment", v: "LAN-local · optional cluster" },
          { k: "Role", v: "Relay + verifier" },
          { k: "Sees", v: "Sealed frames only" },
          { k: "Footprint", v: "48 KiB flash · 12 KiB RAM" },
        ],
      },
      esp32: {
        id: "esp32",
        label: "ESP32-S3 / P4",
        sublabel: "Wi-Fi sensors · Matter-class bridges",
        short: "ESP32",
        detail:
          "Reference port with Secure Boot v2 and eFuse-protected keys. The P4 variant doubles as an edge gateway. Both profiles pass the conformance suite in CI.",
        facts: [
          { k: "Radio", v: "Wi-Fi 6 · BLE 5" },
          { k: "Profile", v: "PECS-Full" },
          { k: "Keystore", v: "eFuse + flash encryption" },
          { k: "Status", v: "Reference port" },
        ],
      },
      stm32: {
        id: "stm32",
        label: "STM32H5 / H7",
        sublabel: "Industrial control · motor drives",
        short: "STM32",
        detail:
          "TrustZone-isolated keys in OBKeys, a bare-metal or FreeRTOS adapter, and CAN-FD transport. Every actuation command is scope-checked against the owner's grant.",
        facts: [
          { k: "Core", v: "Cortex-M33 / M7" },
          { k: "Profile", v: "PECS-Full" },
          { k: "Keystore", v: "TrustZone · OBKeys" },
          { k: "Status", v: "Reference port" },
        ],
      },
      nordic: {
        id: "nordic",
        label: "nRF52 / 53 / 54",
        sublabel: "BLE wearables · battery sensors",
        short: "Nordic",
        detail:
          "CryptoCell-backed key storage and a Zephyr adapter. PECS-Lite on nRF52/53; nRF54 adds dual-core routing and the full profile.",
        facts: [
          { k: "Radio", v: "BLE · 802.15.4" },
          { k: "Profile", v: "PECS-Lite → Full" },
          { k: "Keystore", v: "CryptoCell-310" },
          { k: "Status", v: "Reference port" },
        ],
      },
      nxp: {
        id: "nxp",
        label: "NXP MCX",
        sublabel: "Automotive-adjacent · CAN-FD",
        short: "NXP",
        detail:
          "EdgeLock secure-enclave integration with a FreeRTOS port. Well suited to multi-bus controllers that need deterministic offline behavior.",
        facts: [
          { k: "Core", v: "Cortex-M33" },
          { k: "Profile", v: "PECS-Full" },
          { k: "Keystore", v: "EdgeLock enclave" },
          { k: "Status", v: "Porting guide" },
        ],
      },
      riscv: {
        id: "riscv",
        label: "RISC-V",
        sublabel: "Open ISA · ESP32-C6 · CH32V · GD32VF",
        short: "RISC-V",
        detail:
          "A small PECS-Lite target: Ed25519, Noise and replay protection within a 96 KiB flash budget. No vendor lock in the cryptographic core.",
        facts: [
          { k: "ISA", v: "RV32IMC / RV32IMAC" },
          { k: "Profile", v: "PECS-Lite" },
          { k: "Keystore", v: "Vendor-defined" },
          { k: "Status", v: "Porting guide" },
        ],
      },
      linux: {
        id: "linux",
        label: "ARM64 Linux",
        sublabel: "Industrial gateways · Pi 5 · i.MX",
        short: "Linux",
        detail:
          "The Embedded Linux adapter uses standard sockets, a durable file queue and an optional TPM 2.0 seal. Ideal as a local edge or protocol bridge.",
        facts: [
          { k: "Arch", v: "ARM64 / x86-64" },
          { k: "Profile", v: "PECS-Full" },
          { k: "Keystore", v: "TPM 2.0 optional" },
          { k: "Status", v: "Reference port" },
        ],
      },
    },
    footnote:
      "Node catalog is illustrative of supported families; key storage varies by exact part number. PECS conformance is declared per port, not per brand.",
  },
  capabilities: {
    eyebrow: "BUILT FOR ZERO-CLOUD FLEETS",
    title: "Six properties that change the threat model.",
    lead: "Not features bolted onto MQTT. Identity, encryption, authorization and recovery are one local design — each with a measurable guarantee.",
    cards: [
      {
        id: "identity",
        number: "01",
        icon: "fingerprint",
        title: "Every device owns an Ed25519 identity",
        description:
          "Keys are generated on the device at first boot. No fleet secret, no broker certificate, no shared PSK. Cloning flash clones a public key, not an identity.",
        metric: "1",
        metricLabel: "identity per device",
        tag: "Identity",
      },
      {
        id: "channel",
        number: "02",
        icon: "lock",
        title: "End-to-end encryption with replay defense",
        description:
          "Noise_XX_25519 authenticates both ends and gives forward secrecy; ChaCha20-Poly1305 seals every frame. A 1024-packet sliding window drops replays.",
        metric: "3",
        metricLabel: "flight handshake",
        tag: "Channel",
      },
      {
        id: "authority",
        number: "03",
        icon: "key",
        title: "Phones sign authorization — locally",
        description:
          "The owner's phone signs POPOPX_AUTHORIZATION grants and signed CRLs. Devices verify offline; revocation never becomes a server call.",
        metric: "0",
        metricLabel: "online checks",
        tag: "Authority",
      },
      {
        id: "topology",
        number: "04",
        icon: "network",
        title: "Device-to-device, no edge required",
        description:
          "Siblings open direct sessions over Wi-Fi, BLE, UART or CAN when the grant carries both keys. The LAN keeps working when the gateway doesn't.",
        metric: "4",
        metricLabel: "direct transports",
        tag: "Topology",
      },
      {
        id: "recovery",
        number: "05",
        icon: "queue",
        title: "Offline queues that survive power loss",
        description:
          "Store-and-forward with TTL, dedupe and power-loss-safe persistence. Frames resume exactly where the link died — no duplicate actuation.",
        metric: "16+",
        metricLabel: "frames buffered",
        tag: "Recovery",
      },
      {
        id: "economics",
        number: "06",
        icon: "cloud-off",
        title: "Zero cloud, zero per-device fees",
        description:
          "Free and open source. No account, no broker, no device limit. The SDK runs on the hardware you already have, under keys you hold.",
        metric: "∞",
        metricLabel: "devices per owner",
        tag: "Economics",
      },
    ],
    footnote:
      "Guarantees are defined by the PECS v1.0 conformance suite; measured footprints are published in the benchmarks chapter.",
  },
  comparison: {
    eyebrow: "HONEST COMPARISON",
    title: "Different tools, measured on the same axes.",
    lead: "Traditional IoT stacks centralize identity and payloads. POPOPX moves both to the edge of the network. The table compares documented capabilities, not marketing.",
    featureColumn: "Capability",
    columns: [
      {
        id: "popopx",
        label: "POPOPX Embedded",
        tag: "Local-first SDK",
        accent: true,
      },
      { id: "esp-mqtt", label: "ESP-MQTT", tag: "MQTT client" },
      { id: "aws", label: "AWS IoT Core", tag: "Managed cloud" },
      { id: "tb", label: "ThingsBoard", tag: "IoT platform" },
      { id: "zephyr", label: "Zephyr RTOS", tag: "RTOS" },
    ],
    rows: [
      {
        id: "identity",
        label: "Per-device cryptographic identity",
        values: {
          popopx: { kind: "yes", text: "Device-generated Ed25519" },
          "esp-mqtt": { kind: "no", text: "Broker credentials or PSK" },
          aws: { kind: "partial", text: "Cloud-issued X.509" },
          tb: { kind: "partial", text: "Platform-managed tokens" },
          zephyr: { kind: "no", text: "Not in scope" },
        },
      },
      {
        id: "e2e",
        label: "End-to-end payload encryption",
        values: {
          popopx: { kind: "yes", text: "Noise + ChaCha20-Poly1305" },
          "esp-mqtt": { kind: "no", text: "TLS ends at the broker" },
          aws: { kind: "no", text: "mTLS ends at the cloud" },
          tb: { kind: "no", text: "TLS ends at the server" },
          zephyr: { kind: "no", text: "App-supplied TLS" },
        },
      },
      {
        id: "authorization",
        label: "Owner-signed authorization",
        values: {
          popopx: { kind: "yes", text: "Phone-signed grants + CRLs" },
          "esp-mqtt": { kind: "no" },
          aws: { kind: "no", text: "IAM policies in cloud" },
          tb: { kind: "no", text: "Server-side RBAC" },
          zephyr: { kind: "no" },
        },
      },
      {
        id: "serverless",
        label: "Operates with zero servers",
        values: {
          popopx: { kind: "yes", text: "LAN-first, no endpoint" },
          "esp-mqtt": { kind: "no", text: "Broker required" },
          aws: { kind: "no", text: "Cloud required" },
          tb: { kind: "no", text: "Server required" },
          zephyr: { kind: "partial", text: "Runs, no connectivity layer" },
        },
      },
      {
        id: "d2d",
        label: "Device-to-device sessions",
        values: {
          popopx: { kind: "yes", text: "Wi-Fi · BLE · UART · CAN" },
          "esp-mqtt": { kind: "no", text: "Broker-mediated" },
          aws: { kind: "no", text: "Cloud-mediated" },
          tb: { kind: "no", text: "Server-mediated" },
          zephyr: { kind: "partial", text: "Radio stacks only" },
        },
      },
      {
        id: "offline",
        label: "Offline queue & recovery",
        values: {
          popopx: { kind: "yes", text: "Durable, deduped, TTL" },
          "esp-mqtt": { kind: "partial", text: "Client-side buffer" },
          aws: { kind: "partial", text: "SDK queue" },
          tb: { kind: "partial", text: "Client-side" },
          zephyr: { kind: "partial", text: "App-defined" },
        },
      },
      {
        id: "fee",
        label: "Fixed per-device fee",
        values: {
          popopx: { kind: "text", text: "$0" },
          "esp-mqtt": { kind: "text", text: "$0" },
          aws: { kind: "text", text: "Tiered" },
          tb: { kind: "text", text: "Community + paid" },
          zephyr: { kind: "text", text: "$0" },
        },
      },
      {
        id: "footprint",
        label: "Typical flash footprint",
        values: {
          popopx: { kind: "text", text: "45–96 KiB" },
          "esp-mqtt": { kind: "text", text: "~600 KiB" },
          aws: { kind: "text", text: "1.5 MiB+ (FreeRTOS SDK)" },
          tb: { kind: "text", text: "Client varies" },
          zephyr: { kind: "text", text: "App-defined" },
        },
      },
      {
        id: "conformance",
        label: "PECS conformance",
        values: {
          popopx: { kind: "yes", text: "Lite / Full profiles" },
          "esp-mqtt": { kind: "no" },
          aws: { kind: "no" },
          tb: { kind: "no" },
          zephyr: { kind: "text", text: "Host RTOS for PECS" },
        },
      },
    ],
    legend: {
      yes: "Built in, local",
      partial: "Possible, but server- or vendor-dependent",
      no: "Not provided",
    },
    footnote:
      "Based on publicly documented capabilities of the named projects as of December 2026. Zephyr is an RTOS, not a connectivity stack; PECS core runs on it, so it is complementary. Footprints are indicative and configuration-dependent.",
    moreLabel: "PECS defines the measurable part.",
  },
  pecs: {
    eyebrow: "POPOPX EMBEDDED COMPATIBILITY STANDARD · v1.0",
    title: "One standard. Two tiers. Every class of silicon.",
    lead: "PECS makes “POPOPX-compatible” falsifiable: identity, handshake, authorization, transport and resource rules a port must pass — not a logo license.",
    tiersLabel: "COMPLIANCE LEVELS",
    tiers: [
      {
        id: "lite",
        name: "PECS-Lite",
        tagline: "MCU-class, single link, minimal.",
        description:
          "The floor for parts that still deserve a real identity. One transport, no D2D, hardware-agnostic key storage — and the same handshake as the full profile.",
        flash: "≤ 96 KiB",
        ram: "≤ 24 KiB",
        badge: "Self-certifiable",
        requirements: [
          "Pure C11 core, no dynamic allocation by default",
          "Ed25519 identity + Noise_XX_25519 + ChaCha20-Poly1305",
          "One link transport: BLE, UART, Wi-Fi or CAN",
          "Signed authorization and CRL verification",
          "1024-packet sliding replay window",
          "Power-loss-safe queue, ≥ 16 frames",
          "Bare-metal or RTOS: FreeRTOS / Zephyr",
        ],
      },
      {
        id: "full",
        name: "PECS-Full",
        tagline: "All transports, D2D, hardware-backed keys.",
        description:
          "The reference profile for connected products: every transport, direct sibling sessions, secure-boot-bound keys and the full durable queue.",
        flash: "≤ 256 KiB",
        ram: "≤ 96 KiB",
        badge: "Full conformance report",
        requirements: [
          "Everything in PECS-Lite",
          "D2D sessions across two or more transports",
          "Store-and-forward with TTL and dedupe",
          "Secure Boot / TrustZone / secure element binding",
          "Persistent grant + CRL caches",
          "QR / BLE / USB provisioning",
          "Embedded Linux adapter, ARM64",
        ],
      },
    ],
    budgetLabel: "RESOURCE ENVELOPE",
    envelopeTitle: "What the envelope includes",
    envelopeNote:
      "Budgets cover the PECS core, crypto and one link adapter, compiled with -Os and newlib-nano. They exclude the radio driver, RTOS kernel and application logic. Full-profile ports may trade flash for hardware crypto acceleration.",
    layersTitle: "Four layers, one ABI.",
    layersLead:
      "The application sees only the unified C API. Below it, the core is pure C11 with no libc; port adapters are thin and auditable.",
    layersHint: "Select a layer to inspect its modules.",
    layers: [
      {
        id: "api",
        index: "L1",
        name: "Unified C API",
        subtitle: "One header, one handle, caller-owned buffers.",
        modules: [
          {
            name: "Lifecycle",
            description: "init · connect · deinit · poll",
          },
          {
            name: "Messaging",
            description: "publish · subscribe · listen",
          },
          {
            name: "Identity",
            description: "grant_load · authorize · provision",
          },
          {
            name: "Observability",
            description: "CRL events · counters · log levels",
          },
        ],
      },
      {
        id: "core",
        index: "L2",
        name: "Pure C11 embedded core",
        subtitle: "Zero dependencies. No malloc by default.",
        modules: [
          { name: "Noise XX", description: "X25519 handshake state machine" },
          { name: "Ed25519", description: "Verify on device; sign at the owner" },
          { name: "AEAD", description: "ChaCha20-Poly1305 framing" },
          { name: "Replay window", description: "1024-packet sliding bitmap" },
          { name: "Store-and-forward", description: "TTL · dedupe · atomic queue" },
          { name: "Grant + CRL engine", description: "Scope, expiry, epoch checks" },
        ],
      },
      {
        id: "os",
        index: "L3",
        name: "OS adapters",
        subtitle: "Four official ports, one porting contract.",
        modules: [
          { name: "FreeRTOS", description: "tasks · queues · NVS" },
          { name: "Zephyr", description: "k_thread · k_heap · settings" },
          { name: "Bare-metal", description: "polling loop · flash KV" },
          { name: "Embedded Linux", description: "sockets · files · TPM" },
        ],
      },
      {
        id: "silicon",
        index: "L4",
        name: "Silicon & boards",
        subtitle: "Reference ports and porting guides.",
        modules: [
          { name: "Espressif", description: "ESP32-S3 · ESP32-P4" },
          { name: "ST", description: "STM32H5 · STM32H7" },
          { name: "Nordic", description: "nRF52 · nRF53 · nRF54" },
          { name: "Raspberry Pi", description: "RP2040 · RP2350" },
          { name: "NXP", description: "MCX A / N / W" },
          { name: "Renesas", description: "RA4 · RA6 · RA8" },
          { name: "TI", description: "CC26xx · MSPM0" },
          { name: "Silicon Labs", description: "EFR32 MG / BG" },
          { name: "RISC-V", description: "ESP32-C6 · CH32V · GD32VF" },
          { name: "ARM64 Linux", description: "Pi 5 · i.MX · Rockchip" },
        ],
      },
    ],
    chipsTitle: "Silicon matrix",
    chipsLead:
      "Ports are declared per part, per profile. This is the reference matrix published with v1.0.",
    chipColumns: {
      family: "Family",
      os: "OS adapter",
      pecs: "PECS",
      secure: "Key storage",
      status: "Status",
    },
    chips: [
      {
        family: "Espressif",
        parts: "ESP32-S3 · ESP32-P4",
        os: "FreeRTOS / ESP-IDF",
        pecs: "Full",
        secure: "Secure Boot v2 · eFuse",
        status: "reference",
      },
      {
        family: "STMicroelectronics",
        parts: "STM32H5 · STM32H7",
        os: "Bare-metal / FreeRTOS",
        pecs: "Full",
        secure: "TrustZone · OBKeys",
        status: "reference",
      },
      {
        family: "Nordic Semiconductor",
        parts: "nRF52 · nRF53 · nRF54",
        os: "Zephyr / nRF Connect",
        pecs: "Lite · Full on nRF54",
        secure: "CryptoCell-310",
        status: "reference",
      },
      {
        family: "Raspberry Pi",
        parts: "RP2040 · RP2350",
        os: "Bare-metal / FreeRTOS",
        pecs: "Lite",
        secure: "OTP · secure boot (RP2350)",
        status: "reference",
      },
      {
        family: "NXP",
        parts: "MCX A / N / W",
        os: "FreeRTOS / Zephyr",
        pecs: "Full",
        secure: "EdgeLock enclave",
        status: "guide",
      },
      {
        family: "Renesas",
        parts: "RA4 · RA6 · RA8",
        os: "FreeRTOS",
        pecs: "Lite",
        secure: "TSIP (RA8)",
        status: "guide",
      },
      {
        family: "Texas Instruments",
        parts: "CC26xx · CC27xx · MSPM0",
        os: "FreeRTOS / NoRTOS",
        pecs: "Lite",
        secure: "Crypto engines",
        status: "planned",
      },
      {
        family: "Silicon Labs",
        parts: "EFR32 MG / BG",
        os: "FreeRTOS / Zephyr",
        pecs: "Lite",
        secure: "Secure Vault",
        status: "planned",
      },
      {
        family: "RISC-V",
        parts: "ESP32-C6 · CH32V · GD32VF",
        os: "Bare-metal / FreeRTOS",
        pecs: "Lite",
        secure: "Vendor-defined",
        status: "guide",
      },
      {
        family: "ARM64 Linux",
        parts: "Pi 4/5 · i.MX · Rockchip",
        os: "Embedded Linux",
        pecs: "Full",
        secure: "TPM 2.0 optional",
        status: "reference",
      },
    ],
    statusLabels: {
      reference: "Reference port",
      guide: "Porting guide",
      planned: "Planned",
    },
    certificationTitle: "How a port becomes PECS-conformant",
    certificationLead:
      "Self-certification is allowed; the report is public and reproducible.",
    certificationSteps: [
      {
        title: "Start from the conformance suite",
        description:
          "Clone the T1–T7 test vectors and the CI matrix for your part.",
      },
      {
        title: "Build the profile",
        description:
          "Select PECS-Lite or Full, pin the resource envelope and record compiler flags.",
      },
      {
        title: "Run T1–T7",
        description:
          "Identity, handshake interop, replay, CRL, persistence, envelope and provisioning.",
      },
      {
        title: "Publish the report",
        description:
          "Ship the measured footprint and test log with the port; use the PECS badge only for the tested profile.",
      },
    ],
    footnote:
      "PECS v1.0 is a specification, not a certification body. The status column reflects ports published in the SDK repository at release time.",
    cta: "Read the conformance specification",
  },
  examples: {
    eyebrow: "HARDWARE, NOT SLIDES",
    title: "From sensor to gateway, in real SDK calls.",
    lead: "Four reference builds you can lift into a product. Every snippet compiles against the v1.0 C API; every budget is measured with -Os.",
    tabLabel: "Choose a build",
    fileLabel: "Files",
    items: {
      esp32: {
        tab: "ESP32-S3",
        title: "Smart thermostat, provisioned by QR",
        subtitle: "ESP-IDF · ESP32-S3 · Wi-Fi + BLE",
        description:
          "A temperature node with its own Ed25519 identity. It boots, joins the local edge, publishes telemetry and accepts an owner-signed setpoint change — no account, no broker.",
        meta: [
          { k: "OS", v: "ESP-IDF 5.4 / FreeRTOS" },
          { k: "Transport", v: "Wi-Fi + BLE" },
          { k: "Budget", v: "61 KiB flash · 19 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "Component-manager install",
          "Private key sealed by eFuse + flash encryption",
          "32-frame offline queue",
        ],
      },
      stm32: {
        tab: "STM32H5",
        title: "Industrial motor controller, authorized per command",
        subtitle: "STM32Cube · STM32H5 · CAN + UART",
        description:
          "TrustZone keeps the identity key out of the application core. Every command is scope-checked against the owner's grant and logged with the CRL epoch that was current at execution.",
        meta: [
          { k: "OS", v: "STM32Cube / FreeRTOS" },
          { k: "Transport", v: "CAN-FD + UART" },
          { k: "Budget", v: "58 KiB flash · 18 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "OBKey-backed identity",
          "STOP path independent of the queue",
          "Audit ring survives reset",
        ],
      },
      d2d: {
        tab: "D2D pair",
        title: "Direct link when the LAN is down",
        subtitle: "ESP32-S3 ↔ STM32H5 · BLE + UART",
        description:
          "A temperature sensor talks straight to a fan controller. The owner's grant carries both static keys, so the edge isn't in the loop. When it returns, both nodes reconcile their queues.",
        meta: [
          { k: "Topology", v: "Device ↔ device" },
          { k: "Transport", v: "BLE + UART" },
          { k: "Latency", v: "< 8 ms local" },
          { k: "Profile", v: "PECS-Lite" },
        ],
        highlights: [
          "No broker, no edge",
          "Session survives WAN loss",
          "Grant-scoped pairing only",
        ],
      },
      gateway: {
        tab: "ARM64 gateway",
        title: "Factory gateway with a durable queue",
        subtitle: "Raspberry Pi 5 · Embedded Linux · Ethernet",
        description:
          "An ARM64 gateway relays sealed traffic, caches signed CRLs and back-fills its queue after a power cut. There is no cloud endpoint in the configuration — there is no cloud.",
        meta: [
          { k: "OS", v: "Debian 13 / Embedded Linux" },
          { k: "Transport", v: "Ethernet + CAN" },
          { k: "Budget", v: "48 KiB flash · 12 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "File-backed queue, fsync-safe",
          "CRL epoch persisted",
          "Optional TPM 2.0 seal",
        ],
      },
    },
    configurator: {
      title: "Resource budget tuner",
      lead: "Flip features and watch the envelope move. Defaults fit PECS-Lite; enabling D2D pushes the build into PECS-Full.",
      toggles: {
        d2d: {
          label: "POPOPX_ENABLE_D2D",
          hint: "Direct sibling sessions over the selected link.",
        },
        crl: {
          label: "POPOPX_ENABLE_CRL",
          hint: "Signed revocation-list cache and epoch checks.",
        },
        persist: {
          label: "POPOPX_ENABLE_PERSIST_QUEUE",
          hint: "Durable store-and-forward across power loss.",
        },
        metrics: {
          label: "POPOPX_ENABLE_METRICS",
          hint: "Counters for queue depth, replays and handshake time.",
        },
      },
      packetSize: {
        label: "POPOPX_MAX_PACKET_SIZE",
        hint: "Largest sealed frame, in bytes.",
      },
      queueDepth: {
        label: "POPOPX_QUEUE_DEPTH",
        hint: "Frames retained while the link is down.",
      },
      link: {
        label: "Link profile",
        hint: "Radio or bus driver included in the estimate.",
      },
      flash: "Flash",
      ram: "Static RAM",
      envelopeLite: "PECS-Lite envelope",
      envelopeFull: "PECS-Full envelope",
      fitsLite: "Fits PECS-Lite",
      needsFull: "Requires PECS-Full",
      exceedsFull: "Exceeds the PECS-Full envelope",
      reset: "Reset to defaults",
      headerTitle: "popopx_config.h",
      note: "Estimates: arm-none-eabi-gcc 14, -Os, newlib-nano, software ChaCha20-Poly1305. Radio stacks excluded.",
      totalLabel: "Estimated total",
    },
    footnote:
      "Code is illustrative but API-accurate. Each example's full source ships in the SDK under examples/.",
  },
  quickstart: {
    eyebrow: "15-MINUTE QUICKSTART",
    title: "Four calls to a signed packet.",
    lead: "No account, no dashboard, no certificate authority. Create a context, open a Noise session, publish a sealed frame, register a handler.",
    stepsLabel: "THE C API",
    steps: [
      {
        id: "init",
        api: "popopx_init",
        title: "Create the context",
        description:
          "You provide every buffer. The core never allocates by default and starts no threads.",
        note: "Returns POPX_E_NOMEM if the buffers are smaller than the configured envelope.",
      },
      {
        id: "connect",
        api: "popopx_connect",
        title: "Authorize and connect",
        description:
          "Load the provisioned grant, verify it locally, then run the 3-flight Noise handshake with the edge or a sibling.",
        note: "A revoked device fails here with POPX_E_REVOKED — before any payload moves.",
      },
      {
        id: "publish",
        api: "popopx_publish",
        title: "Publish a sealed frame",
        description:
          "The core encrypts with ChaCha20-Poly1305, assigns a sequence number and queues the frame if the link is down.",
        note: "Flags select store-and-forward or direct D2D delivery.",
      },
      {
        id: "subscribe",
        api: "popopx_subscribe",
        title: "Subscribe and poll",
        description:
          "Callbacks run only after scope, expiry and CRL checks. One poll loop drives retries, sessions and queue drain.",
        note: "Single-threaded poll by default; adapters may run a dedicated task.",
      },
    ],
    guidesTitle: "Three ways to integrate",
    guidesLead:
      "The same core, three build systems. Every guide ends with the conformance smoke test.",
    guides: [
      {
        id: "espidf",
        label: "ESP-IDF",
        title: "ESP-IDF",
        description:
          "Component-manager dependency plus one CMake registration. Secure Boot v2 recommended before production provisioning.",
      },
      {
        id: "stm32cube",
        label: "STM32Cube",
        title: "STM32Cube",
        description:
          "Add the port to the generated project, enable RNG and one link peripheral, then provision the OBKey seed.",
      },
      {
        id: "cmake",
        label: "CMake",
        title: "Plain CMake",
        description:
          "For Zephyr modules, bare-metal Makefile projects or custom build systems — link popopx::embedded.",
      },
    ],
    timeLabel: "Typical time",
    timeValue: "9–15 min",
    provisioning: {
      badge: "LOCAL-FIRST PROVISIONING · LIVE DEMO",
      title: "Pair a node without a cloud.",
      lead: "This panel runs entirely in your browser with the Web Crypto API: it generates a real Ed25519 device keypair, a real owner key, signs a real POPOPX_AUTHORIZATION and verifies every check on this page. Nothing is uploaded.",
      deviceLabel: "Device label",
      devicePlaceholder: "STM32H5 · motor controller",
      generate: "Generate device key",
      regenerate: "New device",
      runAll: "Run full demo",
      sign: "Sign authorization",
      verify: "Verify",
      tamper: "Tamper with payload",
      revoke: "Revoke via CRL",
      reset: "Reset",
      working: "Working…",
      terminalTitle: "popopx-provision · local session",
      terminalIdle:
        "Ready. Generate a device keypair to begin — no network calls will be made.",
      qrTitle: "Pairing QR",
      qrHint:
        "In production, POPOPX Chat scans this code and signs the grant with the owner key in Secure Enclave / Keystore.",
      qrWaiting: "The QR appears once the device keypair exists.",
      tokenTitle: "POPOPX_AUTHORIZATION",
      tokenWaiting: "The signed token appears after the owner signs.",
      checksTitle: "Verification",
      checks: {
        signature: "Owner signature (Ed25519)",
        binding: "Subject key binding",
        possession: "Device possession proof",
        crl: "CRL epoch · not revoked",
      },
      checkState: {
        pending: "Pending",
        pass: "Pass",
        fail: "Fail",
        revoked: "Revoked",
      },
      status: {
        idle: "Not provisioned",
        generated: "Key generated",
        authorized: "Grant signed",
        verified: "Authorized · verified",
        tampered: "Rejected · signature mismatch",
        revoked: "Revoked · CRL hit",
        unsupported: "Web Crypto Ed25519 unavailable in this browser",
      },
      statusNote: "Demo keys live only in this tab. Reloading discards them.",
      scopesLabel: "Scopes",
      tableLabel: "CRL",
      tableWaiting: "No CRL entries yet.",
      note: "The production flow keeps the device private key on the device and the owner private key in the phone's secure element. Only public keys and signatures ever travel.",
      unsupported:
        "This browser does not expose Ed25519 through Web Crypto. Try a current Chrome, Edge, Firefox or Safari to run the live demo.",
      copyToken: "Copy token",
      viewRaw: "Signed body",
    },
    footnote:
      "The provisioning demo uses real Web Crypto primitives, but it simulates the phone wallet — it is not a production key store.",
  },
  docs: {
    eyebrow: "DOCUMENTATION",
    title: "The whole design, with the knobs exposed.",
    lead: "Architecture, the PECS specification, API reference, key-storage guidance and measured benchmarks. Bilingual, offline-readable and versioned with the SDK.",
    sidebarLabel: "Chapters",
    searchPlaceholder: "Search chapters…",
    noResults: "No chapter matches that search.",
    chaptersLabel: "CH",
    onThisPage: "On this page",
    prev: "Previous",
    next: "Next",
    backToTop: "Back to top",
    updatedLabel: "Updated",
    readTimeLabel: "read",
    introLabel: "DOCUMENT",
    chapterLabel: "CHAPTER",
    tocEmpty: "This chapter has no sections.",
    mobileSelect: "Choose a chapter",
    note: "Docs describe PECS v1.0 / SDK 1.0.x. Every code sample compiles in CI.",
  },
  footer: {
    tagline:
      "Cross-platform embedded identity and secure networking — free, local-first, zero cloud, user-owned.",
    statusLabel: "Network status",
    statusValue: "All systems normal",
    statusNote: "popopx.chat ecosystem",
    columns: [
      {
        title: "Product",
        links: [
          { label: "Overview", href: "#overview" },
          { label: "PECS Standard", href: "#pecs" },
          { label: "Hardware examples", href: "#examples" },
          { label: "Quickstart", href: "#quickstart" },
          { label: "Documentation", href: "#docs" },
        ],
      },
      {
        title: "Ecosystem",
        links: [
          { label: "popopx.chat", href: "https://popopx.chat", external: true },
          {
            label: "node.popopx.chat",
            href: "https://node.popopx.chat",
            external: true,
          },
          {
            label: "mp.popopx.chat",
            href: "https://mp.popopx.chat",
            external: true,
          },
          {
            label: "bot.popopx.chat",
            href: "https://bot.popopx.chat",
            external: true,
          },
          {
            label: "status.popopx.chat",
            href: "https://status.popopx.chat",
            external: true,
          },
        ],
      },
      {
        title: "Developers",
        links: [
          {
            label: "GitHub repository",
            href: "https://github.com/popopx-chat/popopx-embedded-web",
            external: true,
          },
          { label: "PECS specification", href: "#docs/pecs" },
          { label: "API reference", href: "#docs/api" },
          { label: "Security guide", href: "#docs/security" },
          { label: "Benchmarks", href: "#docs/benchmarks" },
        ],
      },
    ],
    builtWith: "Built with Vite, React, Tailwind CSS and Glisse.",
    license: "Site source licensed AGPL-3.0-only.",
    copyright: "© 2026 POPOPX. All rights reserved.",
    motto: "No broker. No account. No cloud.",
  },
  common: {
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    external: "External link",
    close: "Close",
    open: "Open",
    loading: "Loading",
    backToTop: "Back to top",
    newTab: "opens in a new tab",
    demo: "Interactive demo",
    comingSoon: "Coming soon",
  },
};
