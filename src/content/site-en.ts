import type { DocsCopy, SiteContent } from "./types";
import { SDK_MANIFEST as SDK, formatKiB } from "./generated/sdk-manifest";
import ECOSYSTEM_STATUS from "./ecosystem-status.json";

type SiteWithoutChapters = Omit<SiteContent, "docs"> & {
  docs: Omit<DocsCopy, "chapters">;
};

const V = SDK.sdk.version;
const boards = SDK.budgets.boards;

export const siteEn: SiteWithoutChapters = {
  meta: {
    title: `POPOPX Embedded — PECS v${V} identity and direct D2D networking SDK`,
    description: `MIT-licensed C11 SDK that turns ESP32-S3, STM32, nRF52840, RP2040 and POSIX boards into independent nodes of the POPOPX encrypted network: local-first device identity, Noise sessions, owner-signed authorization and direct device-to-device links — no cloud backend required.`,
  },
  nav: {
    brand: "POPOPX",
    suffix: "Embedded",
    links: [
      { id: "overview", label: "Overview" },
      { id: "releases", label: "Releases" },
      { id: "quickstart", label: "Quickstart" },
      { id: "docs", label: "Docs" },
      { id: "examples", label: "Ports" },
      { id: "pecs", label: "Spec" },
      {
        id: "github",
        label: "GitHub",
        external: true,
      },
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
    menuDescription: "Portal, standard, hardware and docs.",
    language: "Language",
    languageOptions: { en: "EN", zh: "中文" },
    skipToContent: "Skip to content",
    versionBadge: `PECS v${V}`,
    versionNote: "security closure",
  },
  hero: {
    badge: `PECS v${V} · MIT licensed · Free forever`,
    titleLine1: "Make every device",
    titleLine2: "an independent node in the",
    titleAccent: "POPOPX encrypted network.",
    tagline:
      "No cloud backend to build. From POPOPX Chat on your phone or computer: send end-to-end encrypted messages, receive live alerts, and let devices talk to each other directly — locally, or through a relay you host yourself.",
    description:
      "Flash one C11 SDK onto an ESP32-S3, STM32, nRF52840, RP2040 or Linux device. The board gets its own Ed25519 identity, pairs with your phone by QR once, then exchanges encrypted messages with POPOPX Chat or other boards — over the reference UART link, the BLE GATT Mobile Profile v0.3 bridges (ESP32-S3 NimBLE, nRF52840 Zephyr; CRL chunking and a five-state Auth read), or a Wi-Fi adapter you integrate. No cloud account, no monthly fee.",
    primaryCta: "15-minute quickstart",
    secondaryCta: "2-minute pairing walkthrough",
    tertiaryCta: "Star on GitHub",
    trustLine:
      "Reference builds: ESP32-S3 (ESP-IDF) · STM32F407 / H563 (CMSIS) · nRF52840 (Zephyr) · RP2040 (Pico SDK) · POSIX. In-tree PALs: FreeRTOS · Zephyr · bare-metal.",
    mobileProfile: {
      verification: "Verification",
      openChapter: "Open the Mobile Integration chapter",
    },
    stats: [
      {
        value: "0",
        label: "cloud dependencies",
        sub: "Keys, grants and CRLs stay on device.",
      },
      {
        value: "5",
        label: "CI-built board targets",
        sub: "ESP32-S3, STM32 F407/H563, nRF52840, RP2040, POSIX.",
      },
      {
        value: "3",
        label: "transport layers",
        sub: "Local direct · device-to-device · optional self-hosted relay.",
      },
      {
        value: "PECS_*",
        label: "fleet scale by macro",
        sub: "No per-device fee; peers, routes and links are compile-time caps.",
      },
    ],
    passport: {
      label: `NODE PASSPORT · PECS v${V}`,
      chip: "Ed25519",
      serialCaption: "DEVICE ID",
      serial: "POPX-7F2C-9A31-B4E8-D05C",
      status: "AUTHORIZED",
      statusNote: "credential verified · CRL checked locally",
      fields: [
        { k: "Role", v: "Temperature sensor" },
        { k: "Public key", v: "ed25519:9tK…Qe4" },
        { k: "Session", v: "Noise_XX_25519_ChaChaPoly_SHA256" },
        { k: "Transport", v: "UART · BLE GATT (Mobile Profile v0.3)" },
      ],
      footer: "Signed on-device · verified by the peer",
      governed: "GOVERNED BY",
      governedValue: "PC credential · cap MESSAGE",
    },
    scrollHint: "See how hardware communicates",
  },
  how: {
    eyebrow: "HOW HARDWARE COMMUNICATES",
    title: "Three transport layers, one SDK",
    lead: "Local direct (near-field and LAN), device-to-device, and an optional self-hosted relay. Each layer states exactly what carries the bytes — and the SDK never pretends to traverse NAT or to run a global broker.",
    diagramLabel:
      "Animated diagram of the three transport layers: local direct UART/BLE/Wi-Fi LAN, direct device-to-device, and an optional self-hosted relay that forwards ciphertext",
    diagram: {
      caption: "THREE TRANSPORT LAYERS · ONE SDK",
      chat: "POPOPX Chat",
      chatSub: "iPhone · Android · Mac · Desktop",
      device: "Your device",
      deviceSub: "ESP32-S3 · STM32 · nRF52840 · RP2040",
      relay: "Self-hosted relay",
      relaySub: "optional · forwards ciphertext",
      sensor: "ESP32 sensor",
      sensorSub: "thermostat · door · water",
      controller: "STM32 actuator",
      controllerSub: "relay · valve · motor",
      directLabel: "Local direct · near-field / LAN",
      directNote: "same network or in range — no internet required",
      d2dLabel: "Device-to-device",
      d2dNote: "no phone, no relay in the path",
      relayLabel: "Optional self-hosted relay",
      relayNote: "forwards ciphertext only · no NAT traversal claim",
    },
    modes: [
      {
        id: "lan",
        index: "01",
        code: "UART · BLE GATT · Wi-Fi LAN",
        title: "Local direct — near-field and LAN",
        summary:
          "Phone and device on the same network or within radio range talk straight to each other: UART on the bench, BLE GATT in range, a Wi-Fi UDP link on the LAN. No internet required.",
        bullets: [
          "UART, POSIX and the BLE GATT Mobile Profile v0.3 bridges (ESP32-S3 NimBLE, nRF52840 Zephyr — CRL fragments at any MTU) are reference implementations in the repo; Wi-Fi LAN remains an adapter contract you integrate.",
          "Point-to-point session between the phone and the board; if the uplink is down, local control still works.",
        ],
        tag: "No internet needed",
      },
      {
        id: "d2d",
        index: "02",
        code: "D2D · direct device-to-device",
        title: "Devices talk to each other directly",
        summary:
          "A sensor can command an actuator with no phone and no cloud in the loop: the ESP32 thermostat sends an encrypted instruction straight to the STM32 controller over any link whose adapter carries whole frames.",
        bullets: [
          "Autonomous local automation keeps running when the phone is away and the internet is down.",
          "Multi-hop forwarding between boards; every forwarding node relays ciphertext it cannot read.",
        ],
        tag: "No phone, no server",
      },
      {
        id: "relay",
        index: "03",
        code: "Optional self-hosted relay · SMP",
        title: "Optional self-hosted relay for remote reach",
        summary:
          "Need reach beyond the local link? Run your own relay — a POPOPX SMP node — that forwards sealed frames. It is optional, self-hosted and never a trust anchor. The SDK makes no NAT-traversal guarantee; plan your network accordingly.",
        bullets: [
          "Relays see the 34-byte header and ciphertext; they cannot read or forge payloads.",
          "Missing or blocked remote reach degrades to local direct and D2D — never to a weaker security mode.",
        ],
        tag: "Self-hosted · optional",
      },
    ],
    transportEyebrow: "TRANSPORT STATUS",
    transportTitle: "What ships as code, what is a contract.",
    transportLead:
      "The SDK's transport matrix defines what ships as code and what stays an adapter contract. Every row carries its upstream evidence paths; the status legend quotes the SDK's own vocabulary.",
    transportColumns: { transport: "Transport", status: "Status", note: "What actually ships" },
    transportFootnote:
      "A transport is one whole-frame send() hook; ingress returns through popopx_transport_receive(). The SDK never opens a socket or a radio itself, and no layer promises NAT traversal.",
    footnote:
      "All three layers carry the same end-to-end encrypted PECS frames. The link only decides how bytes travel — never who is trusted.",
  },
  usecases: {
    eyebrow: "WHAT YOU CAN BUILD",
    title: "Four things you can ship with the same SDK",
    lead: "One pairing flow powers all four. Start with one board and add more when you need them — none of it needs a cloud account.",
    cards: [
      {
        id: "chat-control",
        number: "01",
        icon: "chat",
        title: "Chat-style remote control",
        body: "In POPOPX Chat on iPhone, Android, Mac or Desktop, send a message the way you would to a friend: flip a switch, set the target temperature, ask for the latest reading.",
        example: "\"lamp on\" → the board replies \"lamp is on · 21.4 °C\"",
      },
      {
        id: "alerts",
        number: "02",
        icon: "alert",
        title: "End-to-end encrypted alerts",
        body: "When a lock opens unexpectedly, a pipe leaks, the temperature spikes or a machine faults, the device pushes an encrypted alert card straight to your chat — no monitoring cloud sees it first.",
        example: "\"ALERT · water sensor · basement\" arrives seconds after the leak",
      },
      {
        id: "automation",
        number: "03",
        icon: "network",
        title: "Zero-cloud multi-device automation",
        body: "Several boards form their own local encrypted network and run rules on the devices themselves. When the internet drops, the house keeps running.",
        example: "ESP32 thermostat → STM32 actuator, with the phone only watching",
      },
      {
        id: "ota",
        number: "04",
        icon: "ota",
        title: "Signed OTA updates",
        body: "Deliver new firmware through the encrypted channel; the board flashes only images signed by your publisher key and refuses anything tampered, truncated or older.",
        example: "\"PXFW v1.4.2 · signature verified · slot A → B\"",
      },
    ],
    cta: "Open the 15-minute quickstart",
    footnote:
      "Every scenario uses the same Ed25519 identity, the same PC credential and the same 34-byte frames; the phone app is POPOPX Chat and the relay is optional.",
  },
  scenarios: {
    eyebrow: "REAL DEPLOYMENTS",
    title: "Three places this SDK is built for.",
    lead: `Same protocol, three very different constraints. The size figures are the v${V} CI budgets for the checked-in example firmware — measured, plus 3% headroom — not marketing numbers.`,
    cards: [
      {
        id: "apartment",
        tag: "SMART APARTMENT",
        title: "Local control that survives an outage",
        body: "ESP32-S3 thermostats, door and water sensors talk to POPOPX Chat over a Wi-Fi LAN adapter or BLE GATT. When the uplink drops, schedules and direct control keep running; alerts queue and deliver when the phone returns.",
        points: [
          "Phone ↔ device over the LAN or BLE adapter, no broker in the path",
          `ESP32-S3 example image ≤ ${formatKiB(boards.esp32s3.recommended.flash)} KiB flash / ${formatKiB(boards.esp32s3.recommended.ram)} KiB DIRAM`,
          "Signed OTA over the same encrypted session",
        ],
        metric: `≤ ${formatKiB(boards.esp32s3.recommended.flash)} KiB`,
        metricLabel: "ESP32-S3 image flash ceiling (CI budget)",
      },
      {
        id: "factory",
        tag: "FACTORY CELL",
        title: "No internet: CRL cache plus D2D on the line",
        body: "An STM32H5 controller and its sensors form a direct D2D cell. A gateway carries the signed CRL and the devices run fail_closed, so a stale or tampered list stops the cell instead of silently weakening it.",
        points: [
          "ESP32-S3 → STM32 D2D with no gateway in the data path",
          "CRL is signed, epoch-checked and stored in A/B slots locally",
          `STM32H563 example image ≤ ${formatKiB(boards.stm32h563.recommended.flash)} KiB flash / ${formatKiB(boards.stm32h563.recommended.ram)} KiB RAM`,
        ],
        metric: `≤ ${formatKiB(boards.stm32h563.recommended.flash)} KiB`,
        metricLabel: "STM32H563 image flash ceiling (CMSIS, CI)",
      },
      {
        id: "lab",
        tag: "PERSONAL LAB",
        title: "QR pairing on a desk, no console required",
        body: "RP2040 and nRF52840 boards pair from a phone QR code, then publish sensor readings under 32-byte topics. Bench builds use the RAM credential store; production swaps in flash or a secure element.",
        points: [
          `RP2040 example image ≤ ${formatKiB(boards.rp2040.recommended.flash)} KiB flash / ${formatKiB(boards.rp2040.recommended.ram)} KiB RAM`,
          `nRF52840 (Zephyr) example image ≤ ${formatKiB(boards.nrf52840.recommended.flash)} KiB flash / ${formatKiB(boards.nrf52840.recommended.ram)} KiB RAM`,
          "The same popopx_pair flow on both boards",
        ],
        metric: `≤ ${formatKiB(boards.nrf52840.recommended.flash)} KiB`,
        metricLabel: "nRF52840 image flash ceiling (Zephyr, CI)",
      },
    ],
    footnote:
      `Image sizes are the SDK CI size-tier budgets (schema 2, run ${SDK.ci.budget_run} measurement + 3% ceiling, coverage floor ${SDK.ci.coverage_floor_pct}%) for the complete checked-in examples, including the OS/runtime; they bound the example firmware, not a per-feature guarantee. Core + router static code measured 19,131 B + 8,504 B on Cortex-M4 -Os (v1.0).`,
  },
  topology: {
    eyebrow: "THREE LAYERS, TWO PATHS",
    title: "The phone authorizes. Devices connect directly.",
    lead: "The wallet is the root of authority. POPOPX Edge is an optional, self-hosted relay — not a trust anchor and not required for D2D. Any two devices whose credentials carry each other's keys can open a Noise session with no relay in the path.",
    diagramLabel:
      "Interactive topology: identity wallet, optional self-hosted relay and four device classes, with direct and relayed flows",
    diagram: {
      walletSub: "Ed25519 · Secure Enclave",
      walletRoot: "ROOT OF AUTHORITY",
      edgeSub: "optional · self-hosted · app-level CRL cache",
      edgeSees: "sees 34-byte header + ciphertext",
      edgeNotAnchor: "not a trust anchor",
      edgeBadge: "OPTIONAL RELAY",
      edgeOffPath: "NOT IN D2D PATH",
      directNoRelay: "D2D · NO RELAY",
      directPath: "D2D PATH",
      mobileCredential: "PC credential",
      mobileRelay: "optional relay · direct D2D available",
      live: "LIVE",
    },
    layers: {
      identity: "01 · Identity wallet",
      edge: "02 · Optional local relay",
      nodes: "03 · Devices",
    },
    legend: {
      identity: "Root of authority",
      edge: "Optional relay",
      node: "Identity holder",
    },
    hint: "Select a node, or run a flow to watch the frames.",
    selectedLabel: "INSPECTOR",
    protocolLabel: "PROTOCOL",
    protocolValue: "Noise_XX_25519_ChaChaPoly_SHA256 · 34-byte PECS frame",
    flows: [
      {
        id: "d2d",
        label: "Direct D2D",
        caption: "2 devices · 0 relays · 1.5 RTT",
        steps: [
          {
            actor: "wallet",
            code: "PC credential",
            title: "Owner signs both keys",
            detail:
              "The phone issues a 161–193-byte PC credential carrying each device's Ed25519 key and capability bits. No relay needs to exist for this step.",
          },
          {
            actor: "esp32",
            code: "-> e",
            title: "m1 crosses the link",
            detail:
              "The sensor sends a 32-byte Noise XX message as a 34-byte PECS frame over BLE or UART. The destination is the peer's node id, not a broker topic.",
          },
          {
            actor: "stm32",
            code: "<- e, ee, s, es",
            title: "Peer answers",
            detail:
              "The actuator returns an 80-byte message. Both sides mix ephemeral and static Diffie–Hellman outputs; the static key is derived from the Ed25519 identity.",
          },
          {
            actor: "esp32",
            code: "-> s, se + bind",
            title: "Keys split, identity proven",
            detail:
              "A 48-byte m3 completes the handshake. Each side then sends a 97-byte bind packet (0xB7 | Ed25519 key | signature) before payloads are accepted.",
          },
          {
            actor: "stm32",
            code: "== ChaCha20-Poly1305",
            title: "Sealed payload, edge absent",
            detail:
              "The plaintext is 966 bytes at most. The 34-byte header is the AEAD associated data with the TTL byte zeroed, so a relay can decrement TTL without breaking authentication.",
          },
        ],
      },
      {
        id: "relay",
        label: "Relayed",
        caption: "Optional Edge · TTL · sealed frames only",
        steps: [
          {
            actor: "esp32",
            code: "frame · ttl 16",
            title: "Device addresses a peer",
            detail:
              "The frame carries src, dst, sequence and a TTL. The first hop is simply the next link on the route — the Edge is chosen because it is reachable, not because it is trusted.",
          },
          {
            actor: "edge",
            code: "ttl 16 -> 15",
            title: "Edge forwards ciphertext",
            detail:
              "The router looks up the route, decrements TTL on relayed frames and calls the next link. If the link is not registered or refuses the frame, it returns an error instead of buffering. It sees the 34-byte header and ciphertext, never plaintext.",
          },
          {
            actor: "nordic",
            code: "ttl 15 -> 14",
            title: "A second hop",
            detail:
              "Any node with the ROUTE capability can forward toward a known destination. TTL bounds the hop count and the ingress-link rule blocks reflecting a frame straight back; the 64-frame replay window belongs to the encrypted session endpoints, not to relays.",
          },
          {
            actor: "rp2040",
            code: "open(seq, aad)",
            title: "Destination decrypts",
            detail:
              "Only the destination holds the session key. The Edge can drop or delay the frame, but it cannot read or forge it.",
          },
        ],
      },
      {
        id: "authorization",
        label: "Authorization",
        caption: "owner-signed · offline verify · CRL epoch",
        steps: [
          {
            actor: "wallet",
            code: "0xB8 offer",
            title: "Pair a new device",
            detail:
              "The device publishes a 121-byte signed offer as popopx://pair?v=1&d=...; the phone scans it, verifies the self-signature and returns popopx://cred?v=1&c=...",
          },
          {
            actor: "esp32",
            code: "PC verify",
            title: "Credential checked locally",
            detail:
              "The device verifies the 64-byte Ed25519 signature over bytes 0..97+N, checks issuer equals the pinned trust anchor, subject equals its own key and the validity window.",
          },
          {
            actor: "wallet",
            code: "PR · epoch 42",
            title: "Revocation is a signed list",
            detail:
              "A CRL is a 56-byte header, up to 16 entries of 40 bytes and a 64-byte signature. Epoch must increase; serial 0 revokes every serial of that issuer.",
          },
          {
            actor: "edge",
            code: "CRL max-age",
            title: "Local freshness policy",
            detail:
              "The Edge may cache and forward the CRL, but distribution is application-defined. Each verifier enforces its own crl_max_age_s and fail_closed policy.",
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
        sublabel: "Phone identity wallet & authorization root",
        short: "Wallet",
        detail:
          "The only root of authority. It signs PC credentials and PR CRLs with the owner key held in Secure Enclave / Android Keystore. Pairing moves two URIs; no account and no server are involved.",
        facts: [
          { k: "Role", v: "Root of authority" },
          { k: "Signs", v: "PC credentials · PR CRLs" },
          { k: "Pairing", v: "0xB8 offer · popopx:// URI" },
          { k: "Edge needed", v: "No" },
        ],
      },
      edge: {
        id: "edge",
        label: "Self-hosted relay",
        sublabel: "Optional POPOPX Edge · SMP node",
        short: "Relay (optional)",
        detail:
          "A relay you host yourself that forwards PECS frames toward a known route. It is not a certificate authority and not a trust anchor, and it makes no NAT-traversal promise. The router calls the next link immediately; store-and-forward and CRL caching for a down link are application policies. With a direct path available, it can be removed entirely.",
        facts: [
          { k: "Role", v: "Optional relay" },
          { k: "Sees", v: "34-byte header + ciphertext" },
          { k: "State", v: "Route table · app-owned cache" },
          { k: "Required for D2D", v: "No" },
        ],
      },
      esp32: {
        id: "esp32",
        label: "ESP32-S3",
        sublabel: "Wi-Fi sensors · ESP-IDF reference",
        short: "ESP32-S3",
        detail:
          "The in-tree reference application. The seed is stored in NVS under the pecs namespace and the UART link frames each PECS packet with a 2-byte little-endian length. Core and router are compiled by the ESP-IDF component.",
        facts: [
          { k: "Build", v: "ESP-IDF component" },
          { k: "Seed", v: "NVS pecs/seed" },
          { k: "Link", v: "UART length-prefixed" },
          { k: "Status", v: "Reference example" },
        ],
      },
      stm32: {
        id: "stm32",
        label: "STM32F407 / H563",
        sublabel: "Motor control · CMSIS reference",
        short: "STM32",
        detail:
          "The second in-tree reference: arm-none-eabi-gcc plus a pinned CMSIS package, no vendor HAL. Board glue supplies clocks, UART, RNG and SysTick; identity and credential demos run on top of the same PECS headers.",
        facts: [
          { k: "Build", v: "CMake + CMSIS" },
          { k: "Boards", v: "F407 · H563" },
          { k: "Core", v: "Cortex-M4F / M33" },
          { k: "Status", v: "Reference example" },
        ],
      },
      nordic: {
        id: "nordic",
        label: "nRF52840",
        sublabel: "BLE wearables · Zephyr example",
        short: "nRF52840",
        detail:
          "A complete Zephyr example for the nRF52840 DK. It runs the high-level popopx API over UART1 with a 2-byte little-endian length prefix, sys_rand_get entropy and a RAM credential store; the console stays on UART0.",
        facts: [
          { k: "Build", v: "Zephyr + west" },
          { k: "PAL", v: "pal/zephyr" },
          { k: "Transport", v: "UART1 · u16 length" },
          { k: "Status", v: "Reference example" },
        ],
      },
      rp2040: {
        id: "rp2040",
        label: "RP2040",
        sublabel: "Pico SDK · bare-metal example",
        short: "RP2040",
        detail:
          "A Pico SDK example on the bare-metal PAL: pico_rand for entropy, time_us_64 for ticks and a UART1 transport, with console output on UART0. RP2040 has no secure element, so at-rest protection stays a board-level decision.",
        facts: [
          { k: "Build", v: "Pico SDK + CMake" },
          { k: "PAL", v: "pal/baremetal" },
          { k: "Entropy", v: "get_rand_32" },
          { k: "Status", v: "Reference example" },
        ],
      },
    },
    footnote:
      "The SDK ships four board examples (ESP32-S3, STM32, nRF52840, RP2040), a pairing example and host tests. Every board uses the same public headers plus a PAL, a whole-frame link adapter and an application-owned storage/signer; all four firmware targets and the POSIX build run in CI.",
  },
  value: {
    eyebrow: "WHY POPOPX",
    title: "A connected product, without renting a cloud.",
    lead: "The usual IoT stack meters every device, stops when the WAN drops and keeps a copy of your users' data. POPOPX puts identity, authorization and messaging on the device and the phone that owns it.",
    oldLabel: "The cloud default",
    newLabel: "With POPOPX",
    cta: "Open the interactive walkthrough",
    items: [
      {
        id: "billing",
        icon: "billing",
        tag: "UNIT ECONOMICS",
        title: "No per-device cloud bill",
        problem:
          "Brokers and IoT platforms charge by connection, message or seat. Every unit you ship adds a recurring line to the invoice.",
        solution:
          "The SDK is MIT-licensed with no account, no broker and no device cap. Identity, authorization and D2D messaging run on hardware you already ship.",
        metric: "0",
        metricLabel: "recurring identity / messaging fee",
      },
      {
        id: "offline",
        icon: "offline",
        tag: "AVAILABILITY",
        title: "Keep working when the internet does not",
        problem:
          "A cloud-tethered device becomes a brick when the uplink, broker or vendor service goes down.",
        solution:
          "Direct D2D over LAN, UART, CAN or BLE, with application-owned queues for store-and-forward. Local control no longer waits for a round trip.",
        metric: "D2D",
        metricLabel: "no WAN in the local path",
      },
      {
        id: "privacy",
        icon: "privacy",
        tag: "DATA SOVEREIGNTY",
        title: "The vendor never sees the plaintext",
        problem:
          "A hosted backend sees device traffic, holds the root of trust and turns every deployment into a data-residency review.",
        solution:
          "The owner key stays in the user's phone and signs the authorization locally. Payloads are end-to-end encrypted with Noise XX; the vendor runs no plaintext broker.",
        metric: "E2E",
        metricLabel: "owner-signed, zero vendor plaintext",
      },
      {
        id: "silicon",
        icon: "silicon",
        tag: "SUPPLY CHAIN",
        title: "Change the chip, not the security layer",
        problem:
          "A shortage or cost-down forces a new MCU, and the secure identity, credential and networking code has to be rebuilt.",
        solution:
          "One C11 API and one credential format across ESP32-S3, STM32 F407/H563, nRF52840, RP2040 and POSIX. New silicon reuses the same PAL contract instead of a new security stack; the CI-built targets are exactly those five.",
        metric: "1",
        metricLabel: "C API across targets",
      },
      {
        id: "app",
        icon: "app",
        tag: "TIME TO MARKET",
        title: "No phone app or account backend to build",
        problem:
          "Provisioning screens, accounts, permissions and OTA plumbing pull a hardware team into mobile and cloud work.",
        solution:
          "Pair with the existing POPOPX Chat identity wallet: scan the QR, choose permissions, sign the grant and authorize OTA. Your team ships hardware, not another app.",
        metric: "0",
        metricLabel: "mobile or back-office stacks to operate",
      },
    ],
    footnote:
      "Scope: the SDK's local-first identity and messaging path. Optional self-hosted POPOPX Edge/SMP relays can extend reach for users who run them; the SDK itself provides no NAT traversal and no global broker. The in-tree CI targets are ESP32-S3, STM32 F407/H563, nRF52840/Zephyr, RP2040 and POSIX.",
  },
  capabilities: {
    eyebrow: "BUILT FOR ZERO-CLOUD FLEETS",
    title: "Six properties that change the threat model.",
    lead: "Identity, encryption, authorization and routing are one local design. Wire sizes are frozen by compile-time assertions; tunables use the documented defaults below.",
    cards: [
      {
        id: "identity",
        number: "01",
        icon: "fingerprint",
        title: "Every device owns an Ed25519 identity",
        description:
          "A 32-byte seed is generated on the device at first boot. The Ed25519 key signs the 97-byte identity bind; the X25519 static key for Noise is derived from the same seed through the birational map. No fleet secret, no shared PSK.",
        metric: "32 B",
        metricLabel: "device seed",
        tag: "Identity",
      },
      {
        id: "channel",
        number: "02",
        icon: "lock",
        title: "A frozen Noise suite, not a profile guess",
        description:
          "Noise_XX_25519_ChaChaPoly_SHA256 with an empty prologue. Handshake messages are 32, 80 and 48 bytes; every data frame is sealed with ChaCha20-Poly1305 and checked against a 64-frame sliding replay window.",
        metric: "34 B",
        metricLabel: "frame header",
        tag: "Channel",
      },
      {
        id: "authority",
        number: "03",
        icon: "key",
        title: "Phones sign credentials — locally",
        description:
          "PC credentials carry subject key, issuer, capabilities, serial and validity window, signed by the owner. Devices verify against a pinned 32-byte trust anchor, offline. No account lookup and no OCSP call.",
        metric: "161–193 B",
        metricLabel: "PC credential",
        tag: "Authority",
      },
      {
        id: "topology",
        number: "04",
        icon: "network",
        title: "Device-to-device, relay optional",
        description:
          "Any link whose adapter carries whole frames can run Noise directly between two devices: the reference UART or the BLE GATT Mobile Profile bridges, or a CAN-FD / Wi-Fi adapter you integrate. The self-hosted relay is optional and never a mandatory hop.",
        metric: "0",
        metricLabel: "relays required",
        tag: "Topology",
      },
      {
        id: "recovery",
        number: "05",
        icon: "queue",
        title: "Bounded queues, explicit persistence",
        description:
          "The router owns an 8 KiB RX ring by default and returns negative error codes when a frame cannot be queued, a TTL is exhausted or no route exists; the application decides how to count or log them. Nothing is written to disk unless the application supplies a popopx_storage adapter.",
        metric: "8 KiB",
        metricLabel: "default RX ring",
        tag: "Buffering",
      },
      {
        id: "economics",
        number: "06",
        icon: "cloud-off",
        title: "MIT licensed, no per-device fee",
        description:
          "The SDK is MIT, permanently. There is no open-core gate on revocation, pairing or secure-element support. Commercial integration support is available without changing the license.",
        metric: "MIT",
        metricLabel: "OSI license",
        tag: "Economics",
      },
    ],
    footnote:
      "Wire sizes are frozen by compile-time assertions. Throughput and latency depend on the target, compiler and crypto backend; measured host numbers and the re-measurement recipe live in the benchmarks chapter.",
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
          popopx: { kind: "yes", text: "Noise XX + ChaCha20-Poly1305" },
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
          popopx: { kind: "yes", text: "PC credentials + PR CRLs" },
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
          popopx: { kind: "yes", text: "UART + BLE GATT reference bridges · Wi-Fi/CAN adapters" },
          "esp-mqtt": { kind: "no", text: "Broker-mediated" },
          aws: { kind: "no", text: "Cloud-mediated" },
          tb: { kind: "no", text: "Server-mediated" },
          zephyr: { kind: "partial", text: "Radio stacks only" },
        },
      },
      {
        id: "offline",
        label: "Offline buffering",
        values: {
          popopx: { kind: "partial", text: "Bounded RAM ring; app-owned persistence" },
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
          popopx: { kind: "text", text: "$0 · MIT" },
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
          popopx: { kind: "text", text: "Tens of KiB (see benchmarks)" },
          "esp-mqtt": { kind: "text", text: "~600 KiB" },
          aws: { kind: "text", text: "1.5 MiB+ (FreeRTOS SDK)" },
          tb: { kind: "text", text: "Client varies" },
          zephyr: { kind: "text", text: "App-defined" },
        },
      },
      {
        id: "conformance",
        label: "Published wire contract",
        values: {
          popopx: { kind: "yes", text: `PECS v${V} · frozen sizes` },
          "esp-mqtt": { kind: "text", text: "MQTT 3.1.1 / 5.0" },
          aws: { kind: "text", text: "AWS protocol" },
          tb: { kind: "text", text: "Platform API" },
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
      "Based on publicly documented capabilities of the named projects as of December 2026. Zephyr is an RTOS, not a connectivity stack; PECS runs on it, so it is complementary. Footprints are configuration-dependent and measured on target.",
    moreLabel: "PECS defines the measurable part.",
  },
  releases: {
    eyebrow: "RELEASES & CI EVIDENCE",
    title: "Three independent identifiers — never conflated.",
    lead: "The published release, the latest imported source and the commit the budgets were measured on are three different proofs. Each one is pinned separately, and the deploy gate fails the moment upstream moves.",
    release: {
      label: "SDK Release",
      note: "Security-closure release 1.2.0 → 1.2.1. Every wire format is unchanged from v1.2.",
    },
    source: {
      label: "Latest Source",
      note: "Upstream HEAD imported into this site; the manifest and every generated artifact are byte-locked to it.",
    },
    budget: {
      label: "Budget Baseline",
      note: "The commit the CI size tiers and the coverage floor were measured on.",
    },
    manifestLabel: "Web manifest SHA-256",
    manifestNote: "Verbatim copy of the SDK's generated/web-manifest.json, imported at the source commit above.",
    coverageLabel: "Coverage floor",
    coverageNote: "gcovr line coverage on core/; the host job fails below the floor.",
    ciTitle: "Six architectures, one green CI",
    ciLead: "Host POSIX plus five board firmware jobs. The ledger below quotes the runs the SDK records.",
    ciJobs: [
      { name: "Host POSIX", detail: "Release + ASan/UBSan · ctest suites · coverage floor" },
      { name: "ESP32-S3", detail: "ESP-IDF firmware build · Mobile profile compile proof" },
      { name: "STM32F407", detail: "CMSIS cross-build · interop compile proof (role A)" },
      { name: "STM32H563", detail: "CMSIS cross-build · interop compile proof (role A)" },
      { name: "nRF52840", detail: "Zephyr build · Mobile profile compile proof" },
      { name: "RP2040", detail: "Pico SDK configure and build" },
    ],
    runsTitle: "CI runs quoted by the ledger",
    runsNote: "Each entry opens the real upstream GitHub Actions run.",
    hostTitle: "Host interop evidence",
    hostNote: "Release and ASan/UBSan; check and failure counts come straight from the ledger.",
    budgetsTitle: "Budget baseline",
    gateTitle: "Upstream freshness gate",
    gateNote:
      "Runs against the sibling SDK checkout. It fails when HEAD moves past the imported source, the release is no longer an ancestor of HEAD, or the committed manifest bytes drift.",
    gateCommand: "npm run sync:sdk:verify",
    gateChecks: [
      "public/web-manifest.json matches the committed generated module byte for byte.",
      "The imported source commit equals the sibling SDK checkout's HEAD.",
      "The release commit is still an ancestor of HEAD.",
      "The hardware matrix baseline equals the CI-measured commit.",
      "On failure it names the fix: re-run sync:sdk:from-sdk and redeploy.",
    ],
    viewRun: "view run",
    footnote:
      "Every value here renders at build time from public/web-manifest.json and src/content/ecosystem-status.json — none is hand-typed, and scripts/sync-from-sdk.mjs refuses to ship a stale bundle.",
  },
  matrix: {
    eyebrow: "DEVICE VERIFICATION MATRIX",
    title: "Five boards, four honest rungs.",
    lead: "Compile proof, host simulation, phone interop and long-run are four separate claims. The matrix renders the SDK's own evidence ledger — including what is still pending.",
    columns: { board: "Board", compile: "Compile", host: "Host simulated", phone: "Phone interop", longrun: "Long-run" },
    statuses: {
      compile: "Compile verified",
      host: "Host simulated",
      hostPartial: "Partial · iOS lanes pending",
      none: "No phone combination",
      pending: "Hardware pending",
      longRun: "No hardware soak",
    },
    boardNoteLabel: "CI proof",
    combosTitle: "Phone combinations, lane by lane",
    combosLead: "Four device ↔ phone combinations × seven lanes, exactly as tests/test_interop.c proves them today.",
    lanes: {
      offer: "Offer",
      session: "Session",
      d2d: "D2D",
      credential: "Credential",
      crl_legacy: "Legacy CRL",
      crl_fragments: "CRL fragments",
      receipts: "Receipts",
    },
    levelChip: {
      compile_verified: "compile",
      host_simulated: "simulated",
      hardware_pending: "pending",
    },
    levelsTitle: "What each level means",
    levelsLead: "Straight from the manifest — the site may not quote a level the ledger does not define.",
    stressTitle: "Stress and long-run, stated plainly",
    stressLead:
      "Host suites run concurrency stress (pthread TX/RX/reset races) in Release and ASan/UBSan. No hardware soak run exists yet; evidence.hardware_runs is empty on purpose. Recording a run is the only way a board or lane leaves hardware_pending.",
    hardwareRunsLabel: "Hardware runs recorded",
    hardwareRunsValue: "0 — empty on purpose",
    hostStressLabel: "Host stress",
    hostStressValue: "Concurrency and fault-injection suites run in host CI; no radio or board soak exists yet.",
    footnote:
      "Rendered from hardware_matrix in the web manifest, which mirrors docs/en/interop-evidence.md and scripts/hardware-matrix.json. Hover a lane for the ledger's own note.",
  },
  pecs: {
    eyebrow: `POPOPX EMBEDDED COMPATIBILITY STANDARD · v${V}`,
    title: "One wire contract. Two build shapes.",
    lead: `PECS v${V} keeps every v1.2 frame, handshake, credential, CRL and pairing format frozen and closes the adversarial-review items: pairing replay persistence, identity-provider ABI 2, CRL two-slot atomicity, an authorization chain gate and signed v2 route adverts. “Compatible” means the same bytes on the wire — not a logo program.`,
    tiersLabel: "WHAT YOU LINK",
    tiers: [
      {
        id: "core",
        name: "Core",
        tagline: "Identity, credentials, Noise, D2D, CRL.",
        description:
          "The static library every port links: Ed25519 identity, PC credentials, Noise XX sessions, the 34-byte D2D frame, replay protection and CRL verification. The application owns scheduling, transport and persistence.",
        flash: "≈ 19 KiB*",
        ram: "520 B/session",
        badge: "Static library",
        requirements: [
          "Ed25519 identity + X25519 birational map",
          "Noise_XX_25519_ChaChaPoly_SHA256",
          "PC credential issue, verify and delegation",
          "PR CRL decode, verify, A/B store and load",
          "34-byte D2D header with AAD-bound TTL",
          "64-frame sliding replay window",
          "Overridable PECS_* tunables",
        ],
      },
      {
        id: "router",
        name: "Router",
        tagline: "Core plus forwarding and link fan-out.",
        description:
          "Adds route selection, TTL handling and whole-frame link callbacks. This is what a self-hosted relay or a multi-link device links; a leaf sensor may need only the core.",
        flash: "≈ 28 KiB*",
        ram: "8,504 B incl. 8 KiB ring",
        badge: "Core + router",
        requirements: [
          "Everything in Core",
          "Route table (PECS_MAX_ROUTES, default 16)",
          "Up to PECS_MAX_LINKS whole-frame links (default 4)",
          "TTL decrement and loop suppression",
          "RX ring buffer, default 8 KiB",
          "Broadcast destination 0xFFFF…FF",
          "Suitable for an optional self-hosted relay",
        ],
      },
    ],
    releaseLabel: "SECURITY CLOSURE",
    releaseTitle: `From v${SDK.sdk.previous_version} to v${V}`,
    releaseLead:
      "An adversarial review of v1.2.0 produced six closures. Every wire format is unchanged; only state, storage and verification got stricter.",
    releaseUnchanged: "Wire format unchanged · v1.2 bytes still decode",
    releaseVerifiedLabel: "Manifest verified",
    releaseSourceLabel: "SDK source",
    releaseHashLabel: "SHA-256",
    releaseHighlightsLabel: "What changed",
    budgetLabel: "WIRE ENVELOPE",
    envelopeTitle: "Default frame and handshake sizes",
    envelopeNote:
      "The header is 34 bytes: magic PX (2), version (1), type (1), flags (1), TTL (1), reserved (2), src (8), dst (8), seq (8), payload length (2). The AEAD AAD is the full header with the TTL byte zeroed, so a router can decrement TTL without invalidating the tag.",
    layersTitle: "Four layers, one public ABI.",
    layersLead:
      "The application sees stable C headers. Below them the core is C11 with caller-owned buffers; ports supply entropy, time, storage, a signer and a whole-frame link.",
    layersHint: "Select a layer to inspect its modules.",
    layers: [
      {
        id: "api",
        index: "L1",
        name: "Public API",
        subtitle: "High-level popopx.h plus low-level PECS headers.",
        modules: [
          { name: "popopx_init", description: "identity · transport · storage · policy" },
          { name: "popopx_pair", description: "0xB8 offer → PC credential" },
          { name: "popopx_connect", description: "Noise + credential exchange" },
          { name: "popopx_publish", description: "topic header inside ciphertext" },
          { name: "popopx_poll", description: "peer / message events" },
        ],
      },
      {
        id: "core",
        index: "L2",
        name: "PECS core",
        subtitle: "No libc dependency, no hidden allocation.",
        modules: [
          { name: "Noise XX", description: "32 / 80 / 48-byte messages" },
          { name: "Identity bind", description: "97-byte Ed25519 proof" },
          { name: "D2D", description: "34-byte header · 1024-byte frame" },
          { name: "Replay", description: "64-frame sliding bitmap" },
          { name: "Credential", description: "PC · 97 + N + 64 bytes" },
          { name: "Revocation", description: "PR · 56-byte header" },
        ],
      },
      {
        id: "adapters",
        index: "L3",
        name: "Storage & signer",
        subtitle: "Keys never have to be a global array.",
        modules: [
          { name: "popopx_storage", description: "read · write · erase" },
          { name: "popopx_memstore", description: "RAM reference adapter" },
          { name: "popopx_signer", description: "public key + signature" },
          { name: "popopx_signer_software", description: "seed-backed signer" },
          { name: "Secure storage", description: "app-owned hardware adapter" },
        ],
      },
      {
        id: "ports",
        index: "L4",
        name: "PAL & ports",
        subtitle: "Four PALs, four board examples.",
        modules: [
          { name: "POSIX", description: "host · tests · edge Linux" },
          { name: "FreeRTOS", description: "ESP-IDF reference" },
          { name: "Zephyr", description: "nRF52840 example" },
          { name: "Bare-metal", description: "RP2040 example" },
          { name: "ESP32-S3", description: "examples/esp32" },
          { name: "STM32", description: "examples/stm32" },
        ],
      },
    ],
    chipsTitle: "Silicon matrix",
    chipsLead:
      "Status reflects what this repository actually ships. Every listed target except the generic Cortex-M row has an in-tree example built in CI.",
    chipColumns: {
      family: "Family",
      os: "OS adapter",
      pecs: "Build",
      secure: "Key storage",
      status: "Status",
    },
    chips: [
      {
        family: "Espressif",
        parts: "ESP32-S3",
        os: "ESP-IDF / FreeRTOS",
        pecs: "Core + router",
        secure: "NVS seed · eFuse optional",
        status: "reference",
      },
      {
        family: "STMicroelectronics",
        parts: "STM32F407 · STM32H563",
        os: "CMSIS / bare-metal",
        pecs: "Core + router",
        secure: "MCU flash / RNG",
        status: "reference",
      },
      {
        family: "POSIX",
        parts: "x86_64 · arm64",
        os: "Linux / macOS",
        pecs: "Core + router",
        secure: "File / Keychain adapter",
        status: "reference",
      },
      {
        family: "Nordic Semiconductor",
        parts: "nRF52840",
        os: "Zephyr",
        pecs: "Zephyr PAL",
        secure: "RAM store (demo) · CryptoCell app-defined",
        status: "reference",
      },
      {
        family: "Raspberry Pi",
        parts: "RP2040",
        os: "Pico SDK / bare-metal",
        pecs: "Bare-metal PAL",
        secure: "RAM store (demo) · board-level",
        status: "reference",
      },
      {
        family: "Other Cortex-M",
        parts: "M0+ / M3 / M4 / M33",
        os: "Your RTOS or superloop",
        pecs: "Core",
        secure: "Vendor-defined",
        status: "planned",
      },
    ],
    statusLabels: {
      reference: "Reference implementation",
      planned: "Bring your own port",
    },
    certificationTitle: "How to integrate a new board",
    certificationLead:
      "There is no certification authority to pay. The checklist is the wire contract plus your own measurements.",
    certificationSteps: [
      {
        title: "Pick the build shape",
        description:
          "Link core only for a leaf node. Add the router if the device forwards frames or terminates multiple links.",
      },
      {
        title: "Implement the PAL",
        description:
          "Supply entropy, a millisecond clock and, if needed, a mutex. The POSIX, FreeRTOS, Zephyr and bare-metal PALs are the reference.",
      },
      {
        title: "Choose storage and signer",
        description:
          "Implement popopx_storage for CRL/pair persistence. Keep the owner-issued credential in your secure store; use popopx_signer to keep a signing key off the main core.",
      },
      {
        title: "Run the tests and measure",
        description:
          "Run the host test suite, then port the handshake/credential tests to the target and record flash, static RAM, handshake time and AEAD throughput with your compiler flags.",
      },
    ],
    footnote:
      `PECS is a wire specification in headers, not a certification body. *Flash figures are the v1.0 Cortex-M4 -Os core (19,131 B) and core+router (≈ 28 KiB) measurements; credential, CRL, pairing and storage modules plus the v1.2 session/OTA/router additions come on top. v${V} example images are bounded by the CI size tiers (run ${SDK.ci.budget_run}); re-measure on your target.`,
    cta: "Open the PECS reference",
  },
  trust: {
    eyebrow: "LICENSE · STORAGE · REVOCATION · BENCHMARKS",
    title: "The parts production teams ask about.",
    lead: "MIT licensing, a hardware-storage boundary that is honest about Noise, a signed CRL with no hidden distribution service, and measured numbers with the recipe attached.",
    license: {
      title: "MIT, permanently",
      tag: "SDK LICENSE",
      body: "The POPOPX Embedded SDK is licensed under the MIT License. You can ship it in closed firmware, modify it, and redistribute it without a per-device fee or a commercial gate. Fleet scale is a compile-time macro decision — PECS_MAX_PEERS, PECS_MAX_ROUTES and PECS_MAX_LINKS — not a vendor meter.",
      points: [
        "No open-core split: revocation, pairing and secure-storage adapters are in the MIT tree.",
        "No artificial fleet limit: peers, routes and links are compile-time caps, not licenses.",
        "Commercial integration support is available separately; it does not change the license.",
        "The website itself is AGPL-3.0-only; the SDK and the site have different licenses.",
      ],
      cta: "Read the MIT license",
      href: SDK.sdk.license_url,
    },
    storage: {
      title: "Hardware storage without a false promise",
      tag: "IDENTITY AT REST",
      body: "The SDK exposes popopx_storage for blobs and popopx_signer for signatures. Identity persistence is an application-owned adapter — there is no hidden secure-element driver, because every board differs.",
      points: [
        "popopx_identity_storage_t is the adapter contract shown here: load, persist, wipe.",
        "A secure element can hold the Ed25519 signing key behind popopx_signer, so credential and CRL signatures never expose it.",
        "Noise needs the 32-byte seed in RAM to derive the X25519 static key. Hardware protects it at rest and can gate access, but cannot keep it entirely off-chip for the handshake.",
      ],
      codeTitle: "popopx_identity_storage_t",
      code: `/* Application-owned. Bind it to NVS, a file, or a secure element. */
typedef struct popopx_identity_storage_t {
    int (*load)(void *ctx, popopx_identity *id);
    int (*persist)(void *ctx, const popopx_identity *id);
    int (*wipe)(void *ctx);
    void *ctx;
} popopx_identity_storage_t;

/* A pin entry can gate load(); the seed still enters RAM for Noise. */
static int board_identity_load(void *ctx, popopx_identity *id)
{
    uint8_t seed[32];
    if (secure_store_read(ctx, seed, sizeof(seed)) != 0)
        return -1;
    int rc = popopx_identity_from_seed(id, seed);
    popopx_wipe(seed, sizeof(seed));
    return rc;
}`,
    },
    revocation: {
      title: "Signed CRLs, application-defined transport",
      tag: "REVOCATION",
      body: "A CRL is a signed list, not a server call. The SDK decodes, verifies, stores and loads it; how it travels to a device is deliberately left to the product.",
      points: [
        "Storage commits through crl_a / crl_b plus the crl_commit marker: erase the inactive slot, write the new list, then the marker. A torn slot or marker is POPOPX_ERR_CORRUPT.",
        "Epoch must strictly increase; a stale list or an epoch rollback is rejected rather than silently reused.",
        "Serial 0 revokes every serial issued by that issuer.",
        "The SDK defines no automatic distribution channel beyond the Mobile Profile's CRL characteristic. Choose QR, HTTP, USB or your companion app, and enforce crl_max_age_s / fail_closed locally.",
      ],
      layout: [
        { field: "magic + version + flags", bytes: "4", note: "“PR”, version 1" },
        { field: "epoch + issued_at + ttl + count", bytes: "20", note: "u32, i64, u32, u32" },
        { field: "issuer key", bytes: "32", note: "Ed25519 public key" },
        { field: "entries", bytes: "40 × N", note: "subject(32) + serial u64 LE" },
        { field: "signature", bytes: "64", note: "over header + entries" },
      ],
      note: "Default PECS_CRL_MAX_ENTRIES is 16, so the struct is 760 bytes (56-byte header + 640 bytes of entries + 64-byte signature); persisted slots are CRC-protected and capped at 776 bytes each.",
    },
    benchmarks: {
      title: "Measured, with the gaps named",
      tag: "BENCHMARKS",
      body: "Host numbers come from the same crypto core used in the SDK. MCU code sizes are the measured v1.0 core; the v1.1 and v1.2 modules come on top. MCU latency is not fabricated — measure it on your board.",
      columns: ["Platform", "CPU", "Build", "Noise + bind", "AEAD 966 B", "Core code", "Session RAM"],
      rows: [
        {
          platform: "Apple arm64",
          cpu: "M-series",
          build: "-Os",
          handshake: "11.99–12.05 ms",
          aead: "4.80 µs",
          code: "—",
          ram: "—",
        },
        {
          platform: "Apple arm64",
          cpu: "M-series",
          build: "-O2",
          handshake: "6.29 ms",
          aead: "4.80 µs",
          code: "—",
          ram: "—",
        },
        {
          platform: "x86_64",
          cpu: "Rosetta",
          build: "-Os",
          handshake: "18.7–19.0 ms",
          aead: "7.01 µs",
          code: "—",
          ram: "—",
        },
        {
          platform: "Cortex-M4",
          cpu: "STM32F4-class",
          build: "-Os",
          handshake: "measure on target",
          aead: "measure on target",
          code: "19,131 B",
          ram: "520 B/session",
        },
        {
          platform: "Cortex-M33",
          cpu: "STM32H5-class",
          build: "-Os",
          handshake: "measure on target",
          aead: "measure on target",
          code: "19,145 B",
          ram: "520 B/session",
        },
        {
          platform: "Cortex-M0+",
          cpu: "entry MCU",
          build: "-Os",
          handshake: "measure on target",
          aead: "measure on target",
          code: "20,211 B",
          ram: "520 B/session",
        },
      ],
      note: `Host handshake = 3 Noise messages + both 97-byte binds. AEAD = seal + open of a 966-byte plaintext. The core code figures are v1.0 arm-none-eabi-gcc -Os, before the v1.1 credential/CRL/pairing/storage modules and the v1.2/v1.2.1 deadline, rekey, OTA, router and security-closure additions; the router with its default 8 KiB RX ring measured 8,504 B on Cortex-M4. The current example budgets are in the docs benchmarks chapter (CI run ${SDK.ci.budget_run}). Re-run the recipe in that chapter after integrating.`,
    },
    footnote:
      "No benchmark number on this page is a target guarantee. The repository's tests and the benchmark recipe are the source of truth; rerun both with your compiler, optimization level and crypto backend.",
  },
  examples: {
    eyebrow: "HARDWARE, NOT SLIDES",
    title: "From sensor to gateway, in real SDK calls.",
    lead: `Four CI-built firmware examples and one low-level D2D walkthrough, all using the v${V} headers. The four board tabs reproduce checked-in files; the walkthrough is an illustrative excerpt.`,
    tabLabel: "Choose a build",
    fileLabel: "Files",
    items: {
      esp32: {
        tab: "ESP32-S3",
        title: "ESP-IDF node with an NVS-backed identity",
        subtitle: "ESP-IDF · FreeRTOS · UART link",
        description:
          "The in-tree ESP32 example generates or reloads a seed from NVS, installs a length-prefixed UART link, and feeds whole PECS frames into the router from a receive task.",
        meta: [
          { k: "Build", v: "ESP-IDF component" },
          { k: "Link", v: "UART 115200 · u16 length" },
          { k: "Frame", v: "≤ 1024 B · header 34 B" },
          { k: "Status", v: "Reference example" },
        ],
        highlights: [
          "Seed at NVS pecs/seed",
          "esp_fill_random entropy",
          "Router task isolates frame I/O",
        ],
      },
      stm32: {
        tab: "STM32H563",
        title: "CMSIS reference with credentials",
        subtitle: "STM32F407 / H563 · arm-none-eabi-gcc",
        description:
          "A vendor-HAL-free CMake build. The example initializes the board PAL, generates an identity, issues a demo PC credential and verifies it — the same five-argument signature the v1.2 header exposes.",
        meta: [
          { k: "Build", v: "CMake + pinned CMSIS" },
          { k: "Boards", v: "F407 · H563" },
          { k: "Credential", v: "issue + verify" },
          { k: "Status", v: "Reference example" },
        ],
        highlights: [
          "No STM32Cube dependency",
          "Hardware RNG + SysTick PAL",
          "Demo credential is self-issued",
        ],
      },
      nordic: {
        tab: "nRF52840",
        title: "Zephyr example on the nRF52840 DK",
        subtitle: "nRF52840 · Zephyr",
        description:
          "The in-tree Zephyr example runs the high-level popopx API over UART1: 2-byte little-endian length prefix, one complete D2D frame per packet, sys_rand_get entropy and a RAM credential store. UART0 stays free for logging.",
        meta: [
          { k: "Build", v: "Zephyr + west" },
          { k: "PAL", v: "sys_rand_get · k_uptime_get" },
          { k: "Link", v: "UART1 · u16 length" },
          { k: "Status", v: "Reference example" },
        ],
        highlights: [
          "nrf52840dk/nrf52840 target",
          "RAM credential store · 8 KiB main stack",
          "Built in CI on every push",
        ],
      },
      rp2040: {
        tab: "RP2040",
        title: "Pico SDK example with the bare-metal PAL",
        subtitle: "RP2040 · Pico SDK",
        description:
          "The in-tree Pico SDK example wires pico_rand to the bare-metal entropy hook and time_us_64 to the tick hook, then runs the high-level API over UART1. RP2040 has no secure element, so at-rest protection is a board decision.",
        meta: [
          { k: "Build", v: "Pico SDK + CMake" },
          { k: "PAL", v: "pal/baremetal" },
          { k: "Entropy", v: "get_rand_32" },
          { k: "Status", v: "Reference example" },
        ],
        highlights: [
          "Pico target with UART1 link",
          "Console on UART0 · link on GP4/GP5",
          "Built in CI on every push",
        ],
      },
      d2d: {
        tab: "Direct D2D",
        title: "Seal and open a frame without a relay",
        subtitle: "Low-level API · 34-byte header",
        description:
          "The canonical D2D path: assign the next session sequence, write the 34-byte header, zero TTL for the AAD, seal the plaintext, then inject the frame locally. The receive side parses, rebuilds the AAD and opens.",
        meta: [
          { k: "Header", v: "34 B · TTL at byte 5" },
          { k: "Plaintext", v: "≤ 966 B default" },
          { k: "Replay", v: "64-frame window" },
          { k: "Relay", v: "Not required" },
        ],
        highlights: [
          "AAD binds routing fields",
          "Router may decrement TTL safely",
          "Both peers must share a session",
        ],
      },
    },
    configurator: {
      title: "Compile-time envelope builder",
      lead: "Adjust the real PECS_* tunables. The header updates live; the low-level estimate covers the router, session, credential, CRL and scratch buffers, and the high-level figure covers the complete popopx context.",
      presetsLabel: "Chip presets",
      presets: [
        { id: "esp32s3", label: "ESP32-S3", meta: "Wi-Fi · 512 KiB SRAM" },
        { id: "stm32h5", label: "STM32H5", meta: "Cortex-M33 · 640 KiB" },
        { id: "nrf52840", label: "nRF52840", meta: "BLE · 256 KiB" },
        { id: "rp2040", label: "RP2040", meta: "Dual M0+ · 264 KiB" },
      ],
      download: "Download pecs_config.h",
      downloadNote:
        "The download is the exact header shown above — drop it into include/popopx/ or pass its directory as an include path.",
      knobsLabel: "PECS_TUNABLES",
      frameSize: {
        label: "PECS_MAX_FRAME_SIZE",
        hint: "Whole frame on the wire, header included. Default 1024.",
      },
      rxQueue: {
        label: "PECS_RX_QUEUE_BYTES",
        hint: "Router ring buffer. Default 8192 bytes.",
      },
      routes: {
        label: "PECS_MAX_ROUTES",
        hint: "Route-table slots. Default 16.",
      },
      links: {
        label: "PECS_MAX_LINKS",
        hint: "Whole-frame links per router. Default 4.",
      },
      ttl: {
        label: "PECS_MAX_TTL",
        hint: "Largest accepted TTL. Default 16.",
      },
      handshake: {
        label: "PECS_NOISE_MAX_HS_PAYLOAD",
        hint: "Handshake payload bound. Default 256.",
      },
      payloadLabel: "Max payload",
      encryptedLabel: "Max encrypted plaintext",
      staticRamLabel: "Low-level breakdown",
      highLevelLabel: "High-level popopx context (est.)",
      sessionRam: "Session",
      crlRam: "CRL (16 entries)",
      credentialRam: "Credential",
      routerFixed: "Router + tables",
      identityLabel: "Identity",
      scratchLabel: "2 × frame scratch (app)",
      statusFits: "High-level fits 16 KiB class",
      statusTight: "High-level needs 32 KiB class",
      statusOver: "High-level above 32 KiB — trim the ring",
      reset: "Reset to defaults",
      headerTitle: "pecs_config.h",
      note: "The low-level total adds the router (fixed part + tables + ring), one session 520 B, one credential 200 B, CRL 760 B, identity 64 B and two caller-owned frame buffers. The high-level number is a separate estimate of the complete popopx context: router and ring, four peer slots (968 B each, two 193 B credentials each), four frame buffers, pairing, eight subscriptions, own credential and CRL, using 32-bit Cortex-M4 sizes. Flash is not estimated.",
      totalLabel: "Low-level static RAM",
    },
    footnote:
      "ESP32, STM32, nRF52840 and RP2040 sources are in examples/ and all four firmware targets are compiled in CI. MCU credential demos use self-issued credentials and must be replaced with owner-issued ones in production.",
  },
  quickstart: {
    eyebrow: "THREE PATHS · ONE SDK",
    title: "Pick your path to a paired device.",
    lead: "Path A flashes a complete ESP32-S3 node. Path B drives the high-level API with seven calls. Path C ports the SDK to new silicon with a seven-step PAL checklist. Switch to Hardware integration when you are ready to leave the bench.",
    modeLabel: "Mode",
    modes: [
      {
        id: "bench",
        label: "Bench demo",
        hint: "Self-contained · no second board, no phone, no durable storage",
      },
      {
        id: "production",
        label: "Hardware integration",
        hint: "Owner-issued credentials · two nodes · power-cycle proof",
      },
    ],
    pathLabel: "Choose your path",
    paths: [
      {
        id: "a",
        tab: "Path A · ESP32-S3 firmware",
        title: "Flash a complete node in 8–12 minutes",
        summary:
          "One ESP-IDF application, two PECS contexts on one chip: identities from NVS, self-issued bootstrap credentials, a Noise session and a pub/sub round trip. Swap the loopback transport for UART or BLE when real hardware is on the desk.",
        verified: "Verified: compiled in CI · single-chip self-test",
        timeLabel: "Typical time",
        time: "8–12 min",
        prereqLabel: "Prerequisites",
        prerequisites: [
          "ESP-IDF v5.4+ (`idf.py` on PATH)",
          "ESP32-S3 DevKitC or equivalent",
          "USB cable and a 115200-baud monitor",
        ],
        codeLabel: "Complete firmware",
        successLabel: "Expected serial output",
        successLog: `I (312) PECS: [PECS] identity ready on 0f3c1d9a77b0c245
I (355) PECS: [PECS] session established
I (356) PECS: [PECS] message on lamp: on`,
        troubleshootLabel: "Common fixes",
        troubleshooting: [
          {
            symptom: "`idf.py: command not found`",
            fix: "Run `. $IDF_PATH/export.sh` in the same shell, then retry `idf.py set-target esp32s3`.",
          },
          {
            symptom: "NVS reports no free pages",
            fix: "Flash once with `idf.py erase-flash`, then run `idf.py flash monitor` again.",
          },
          {
            symptom: "No `[PECS] session established`",
            fix: "The handshake timed out. Print the return codes from `popopx_connect` and confirm both credentials were issued.",
          },
          {
            symptom: "Monitor shows the wrong chip",
            fix: "`idf.py set-target esp32s3` writes `sdkconfig`; re-run it or delete the file after switching boards.",
          },
        ],
        note: "`examples/esp32` is the CI-built thermostat reference; this file is the smallest complete path from set-target to a verified session.",
      },
      {
        id: "b",
        tab: "Path B · high-level API",
        title: "Seven calls from reset to pub/sub",
        summary:
          "The exact call order in `include/popopx/popopx.h`: init → pair → connect → subscribe → publish → poll → deinit. Copy the file, fill in the owner key and your link adapter, and it runs on any target with a PAL.",
        verified: "Verified: compiled in CI · seven-call host flow",
        timeLabel: "Typical time",
        time: "12–18 min",
        prereqLabel: "Prerequisites",
        prerequisites: [
          "C11 compiler + CMake (or any build system)",
          "One PAL linked (POSIX, FreeRTOS, Zephyr or bare-metal)",
          "The 32-byte owner key printed by POPOPX Chat",
        ],
        codeLabel: "Minimal runnable node",
        successLabel: "Expected output",
        successLog: `[PECS] scan: popopx://pair?v=1&d=...
[PECS] scan: popopx://cred?v=1&c=...   (paste the URI from the phone)
[PECS] peer up: 9a31b4e8d05c7f2c
[PECS] message on lamp: on`,
        troubleshootLabel: "Common fixes",
        troubleshooting: [
          {
            symptom: "`-12 POPOPX_ERR_CREDENTIAL`",
            fix: "The credential was not signed by the pinned owner key, or its subject is a different device. Re-pair and check `owner_pub`.",
          },
          {
            symptom: "`-8 POPOPX_ERR_NOTFOUND`",
            fix: "No stored credential or route. Pair before connect, and keep the storage adapter alive for the whole process.",
          },
          {
            symptom: "`-14 POPOPX_ERR_WAIT`",
            fix: "Expected while the peer has not replied. Keep calling `popopx_poll` until an event or a real error arrives.",
          },
          {
            symptom: "`-7 POPOPX_ERR_TIME`",
            fix: "A validity-windowed credential met a board without a wall clock. Provide `cfg.time` or issue `not_before = not_after = 0`.",
          },
        ],
        note: "`popopx_pair` blocks on the QR bearer; everything else is driven by `popopx_poll`. `popopx_deinit` wipes the context, including session keys.",
      },
      {
        id: "c",
        tab: "Path C · new platform port",
        title: "Port to new silicon in 1–2 hours",
        summary:
          "Seven hooks and one whole-frame transport. No RTOS, heap or dynamic allocation is required; the same core sources run on 32-bit MCUs and POSIX.",
        verified: "Guide: self-test runs on your board",
        timeLabel: "Typical time",
        time: "1–2 h",
        prereqLabel: "Prerequisites",
        prerequisites: [
          "Cross toolchain for the target MCU",
          "Hardware RNG (or a CSPRNG seeded from one)",
          "A UART, BLE or CAN link that can carry complete frames",
        ],
        codeLabel: "PAL skeleton and layout",
        successLabel: "Expected self-test output",
        successLog: `[PECS] pal: random 32/32 bytes · time_ms monotonic
[PECS] selftest: header=34 offer=121 credential<=193 crl=760
[PECS] selftest: Noise_XX + bind + seal/open ok
[PECS] port ready`,
        troubleshootLabel: "Common fixes",
        troubleshooting: [
          {
            symptom: "Crypto returns `-6 POPOPX_ERR_CRYPTO`",
            fix: "Entropy is missing or not filling the whole buffer. Return non-zero on any short read and never fall back to `rand()`.",
          },
          {
            symptom: "Deadlines never fire, or `-7 POPOPX_ERR_TIME`",
            fix: "`time_ms` is not monotonic or wraps at 32 bits. Return a 64-bit millisecond counter.",
          },
          {
            symptom: "Frames are dropped at the router",
            fix: "The link is delivering fragments. Reassemble exactly one D2D frame before `popopx_transport_receive`; the reference links use a 2-byte little-endian length prefix.",
          },
          {
            symptom: "`-18 POPOPX_ERR_CORRUPT` after reboot",
            fix: "The storage backend returned a truncated blob. Check `read` sets `*len`, and that writes are durable before returning `POPOPX_OK`.",
          },
        ],
        note: "Checklist progress is local to this tab; the seven steps mirror the PAL bring-up order in the docs.",
      },
    ],
    checklist: {
      title: "PAL porting checklist",
      lead: "Tick each hook as you implement it. The conformance self-test in step seven is the gate.",
      progressLabel: "complete",
      steps: [
        {
          id: "entropy",
          title: "Entropy",
          file: "pal.random",
          description:
            "Wire a hardware RNG that fills the whole buffer and returns 0. Crypto fails closed without it.",
        },
        {
          id: "time",
          title: "Monotonic time",
          file: "pal.time_ms",
          description:
            "Return 64-bit monotonic milliseconds. Required for `session_timeout_ms` and handshake deadlines.",
        },
        {
          id: "transport",
          title: "Whole-frame transport",
          file: "transport.send",
          description:
            "One send() per complete D2D frame. Feed ingress back with `popopx_transport_receive()`.",
        },
        {
          id: "storage",
          title: "Persistent storage",
          file: "storage.read/write/erase",
          description:
            "Implement the three calls for `pair`, `pair_used` and the CRL keys. `popopx_memstore` is fine for bench bring-up.",
        },
        {
          id: "install",
          title: "Install the PAL",
          file: "popopx_pal_set()",
          description:
            "Call it before the first crypto call and link exactly one PAL implementation.",
        },
        {
          id: "loop",
          title: "Frame loop and poll",
          file: "popopx_poll()",
          description:
            "Assemble whole frames on ingress, run the poll loop, and copy payloads before the next call.",
        },
        {
          id: "conformance",
          title: "Conformance self-test",
          file: "tests/ · check-size.py",
          description:
            "Assert the frozen sizes (34 B header, 121 B offer, ≤193 B credential, 760 B CRL) and one sealed round trip.",
        },
      ],
      reset: "Clear checklist",
      templateTitle: "Directory template",
      templateNote:
        "The build systems only need `include/` and the `core/` sources; keep board code under `ports/`.",
    },
    production: {
      title: "From bench demo to shipping hardware",
      lead: "The bench paths prove the protocol and the API. Production adds six integration obligations — none of them optional.",
      steps: [
        {
          title: "Owner-issued credentials",
          file: "trust anchor + PC credential",
          description:
            "Replace self-issued bootstrap credentials with owner-signed ones and pin the owner key at provisioning time.",
        },
        {
          title: "Durable storage",
          file: "pair · pair_used · crl_a / crl_b / crl_commit",
          description:
            "Persist the credential, the pairing replay ring and the CRL A/B slots. Acknowledge only after the write is durable, and survive power loss.",
        },
        {
          title: "Second physical node",
          file: "link_uart.c · app_ble_mobile.c",
          description:
            "Complete the 0xB8 pairing and credential exchange between two boards over the reference UART link or the BLE GATT Mobile Profile bridges.",
        },
        {
          title: "CRL delivery",
          file: "app-owned channel",
          description:
            "Choose QR, BLE, HTTP or USB; enforce crl_max_age_s and fail_closed on every verifier, and keep the epoch strictly increasing.",
        },
        {
          title: "Concurrency contract",
          file: "owner thread · SPSC ring",
          description:
            "Call the handle from one owner thread, feed the RX ring from the transport, and keep ISRs out of the API. DROP_OLDEST is single-threaded only.",
        },
        {
          title: "Reboot and revocation drill",
          file: "power cycle · serial 0",
          description:
            "Prove the session fails closed after reboot, a revoked serial is rejected offline, and a torn CRL slot is reported as POPOPX_ERR_CORRUPT.",
        },
      ],
      note: "This is the same ladder the verified-result table uses. A bench demo is not a production integration.",
    },
    verification: {
      title: "Verified-result ladder",
      lead: "What each rung actually proves — and what it does not.",
      columns: { rung: "Rung", proves: "What it proves", status: "Status" },
      rows: [
        {
          rung: "Compiled in CI",
          proves: "Core and examples build with the target toolchains on every push.",
          status: "5 boards + POSIX · CI run",
          tone: "verified",
        },
        {
          rung: "Single-machine self-test",
          proves: "Two PECS contexts on one chip complete Noise XX, both binds and a sealed round trip.",
          status: "Bench demo · Path A",
          tone: "bench",
        },
        {
          rung: "Dual-node interop",
          proves: "Two physical boards pair, authorize and exchange encrypted frames over a real link.",
          status: "Your hardware · integration",
          tone: "hardware",
        },
        {
          rung: "Reboot recovery",
          proves: "Credential, pairing replay ring and CRL slots survive power loss and stay fail-closed.",
          status: "Your storage · integration",
          tone: "hardware",
        },
      ],
      note: "We do not claim the last two rungs on this site; they are integration steps you verify on your hardware.",
    },
    pairing: {
      eyebrow: "PAIRING LOOP · DEVICE ↔ POPOPX CHAT",
      title: "One QR scan, then no cloud in the path.",
      lead: "The device proves possession of its key, the phone signs the credential locally, and the device verifies it offline. The owner key never leaves the phone.",
      stepsLabel: "FOUR STEPS",
      steps: [
        {
          id: "key",
          index: "01",
          title: "Device generates its identity",
          description:
            "On first boot the board creates an Ed25519 seed from hardware entropy and persists it in NVS, flash or a secure element.",
          detail: "popopx_identity_generate()",
        },
        {
          id: "offer",
          index: "02",
          title: "Device shows popopx://pair",
          description:
            "A signed 121-byte offer binds the device key and a fresh nonce. POPOPX Chat verifies the 0xB8 self-signature before showing any permission.",
          detail: "popopx_pair_offer_create()",
        },
        {
          id: "sign",
          index: "03",
          title: "Phone signs locally, returns popopx://cred",
          description:
            "You choose scopes and validity. The wallet signs the binary PC credential with the owner key; nothing is uploaded.",
          detail: "popopx_pair_respond()",
        },
        {
          id: "verify",
          index: "04",
          title: "Device verifies, stores, comes online",
          description:
            "Issuer equals the pinned anchor, subject equals its own key, the window holds and the nonce is not replayed. The credential is persisted under `pair`.",
          detail: "popopx_pairing_complete() → ACTIVE",
        },
      ],
      securityTitle: "Production hardware boundary",
      securityNote: "The SDK is honest about where the key can live.",
      securityPoints: [
        "The Ed25519 seed enters RAM for the Noise handshake. A secure element can keep the long-term signing key off-chip behind `popopx_signer`, but it cannot compute X25519 for you.",
        "Flash encryption, Secure Boot and debug-lock are board decisions; the SDK neither enables nor weakens them.",
        "Pairing is trust-on-first-use against a pinned owner key. Provision the trust anchor in production or verify it out of band.",
        "There is no broker, account or vendor service that can mint a credential for your device.",
      ],
      clientsTitle: "Client status, stated plainly",
      clientsNote:
        "The protocol and SDK are stable. The iOS app v1.2.0 is in review; pairing and revocation work today on Android and macOS.",
      clients: [
        { name: "POPOPX Chat · iOS", status: "v1.2.0 — in App Store review", tone: "pending" },
        { name: "POPOPX Chat · Android", status: "v1.2 — ready", tone: "ready" },
        { name: "POPOPX Chat · macOS", status: "v1.2 — ready", tone: "ready" },
        { name: "PECS protocol", status: `v${V} — wire format stable`, tone: "stable" },
      ],
    },
    provisioning: {
      badge: "INTERACTIVE CRYPTOGRAPHIC WALKTHROUGH · LIVE DEMO",
      title: "Watch the cryptographic pairing loop, step by step.",
      lead: "A six-step split-screen walkthrough of the production link: the MCU issues a self-signed 0xB8 offer, the wallet signs a canonical POPOPX_AUTHORIZATION, the credential is delivered to the Auth characteristic with its five-state read status, a Noise session opens, and the device verifies offline. Cryptography and PECS bytes are real; the phone camera, GATT link, session and MCU shell are simulated and labeled per step.",
      steps: [
        { id: "offer", label: "Hardware issues QR", note: "Real 121-byte 0xB8 offer", tags: ["pecs-bytes", "hardware-required"] },
        { id: "scan", label: "Phone scans & selects", note: "Scopes + validity", tags: ["simulated-transport"] },
        { id: "sign", label: "Private-key signature", note: "RFC 8785 canonical JSON", tags: ["web-crypto"] },
        { id: "deliver", label: "Deliver to Auth", note: "IDLE → APPLIED · 5-state", tags: ["web-crypto", "simulated-transport"] },
        { id: "session", label: "Open Noise session", note: "32 / 80 / 48-byte units", tags: ["simulated-transport", "hardware-required"] },
        { id: "enforce", label: "Offline verify & revoke", note: "Command, tamper, CRL", tags: ["web-crypto", "pecs-bytes", "hardware-required"] },
      ],
      stepTags: {
        "web-crypto": "Real Web Crypto",
        "pecs-bytes": "Real PECS Bytes",
        "simulated-transport": "Simulated Transport",
        "hardware-required": "Hardware Required",
      },
      mcuTitle: "MCU hardware simulator",
      chipLabel: "Target silicon",
      chips: [
        { id: "esp32s3", label: "ESP32-S3", meta: "ESP-IDF 5.4 · Wi-Fi + UART" },
        { id: "stm32h5", label: "STM32H5", meta: "Cortex-M33 · CMSIS + UART" },
        { id: "nrf52840", label: "nRF52840", meta: "Zephyr 3.7 · BLE + UART" },
        { id: "linux", label: "ARM64 Linux", meta: "POSIX PAL · socket link" },
      ],
      deviceLabel: "Device label",
      devicePlaceholder: "motor controller · line 3",
      generate: "Generate identity & offer",
      regenerate: "New identity",
      offerTitle: "Device pairing offer",
      offerWaiting: "Generate the device identity to render a real popopx://pair QR.",
      offerHint:
        "POPOPX Chat verifies the offer's 0xB8 self-signature before showing permissions.",
      offerVerified: "0xB8 self-signature verified",
      scanTitle: "Scan the QR",
      scan: "Simulate phone scan",
      scanHint: "The camera is simulated; the QR payload is the real 121-byte offer.",
      walletTitle: "POPOPX Chat · Identity wallet",
      walletSubtitle: "Owner key stays on this phone",
      walletStatus: "LOCAL · NO NETWORK",
      requestTitle: "Pairing request",
      requestLine: "wants to pair with this wallet",
      permissionsTitle: "Permissions to grant",
      permissionsHint:
        "Application scopes live in the signed JSON grant. PECS capability bits stay coarse on the wire.",
      scopes: [
        {
          id: "sensor.read",
          label: "Read sensors",
          description: "Stream temperature, motion and status telemetry.",
          pecs: "PECS MESSAGE",
        },
        {
          id: "gpio.control",
          label: "Control GPIO",
          description: "Drive relays, actuators and local setpoints.",
          pecs: "PECS MESSAGE",
        },
        {
          id: "d2d.relay",
          label: "Relay D2D traffic",
          description: "Forward frames for peers on the local link.",
          pecs: "PECS RELAY",
        },
        {
          id: "ota.verify",
          label: "Authorize signed OTA",
          description: "Approve firmware hashes before an update.",
          pecs: "PECS MESSAGE + ROUTE",
        },
      ],
      validityLabel: "Grant validity",
      validity: [
        { label: "1 hour", seconds: 3600 },
        { label: "24 hours", seconds: 86400 },
        { label: "7 days", seconds: 604800 },
        { label: "30 days", seconds: 2592000 },
      ],
      confirm: "Confirm permissions",
      confirmHint: "Review the scopes before the wallet signs.",
      sign: "Sign POPOPX_AUTHORIZATION",
      signed: "Signed on this phone",
      signedHint: "Canonical JSON → Ed25519. The private key never leaves the wallet.",
      deliver: "Write credential to Auth",
      delivered: "Credential applied",
      authLocked: "Deliver the credential to Auth to continue.",
      authMailboxTitle: "Auth characteristic · five-state read",
      authMailboxHint:
        "Mobile Profile v0.3 writes the binary PC credential to Auth 0005 and reads back state, reason and status text. The GATT link is simulated; the byte checks are real.",
      authReadLabel: "Auth status",
      authStates: {
        idle: "IDLE · awaiting credential",
        received: "RECEIVED · push queued",
        verifying: "VERIFYING · signature + subject",
        stored: "STORED · persisted under the pair",
        applied: "APPLIED · handle reinitialised",
        failed: "FAILED · credential rejected",
      },
      sessionTitle: "Noise XX session",
      sessionHint:
        "The tab reproduces the profile's handshake unit sizes (32 / 80 / 48 B) and the session state; the handshake itself is documented, not computed here.",
      startSession: "Open session (simulated)",
      sessionOpen: "Session ACTIVE",
      sessionLocked: "Deliver the credential first",
      revoke: "Revoke & deliver POPOPX_CRL",
      revoked: "Revoked · CRL delivered",
      revokeHint:
        "The device stores the signed PR list and rejects the next command offline.",
      enforcementTitle: "Offline enforcement on the MCU",
      enforcementHint:
        "With the credential APPLIED and the session ACTIVE, the device checks the grant, the binary PC credential, the 0xB8 binding, the validity window, the issuer-signed CRL and the command signature before acting.",
      commandSend: "Send signed control command",
      commandTamper: "Tamper with grant",
      reset: "Reset demo",
      commandIdle: "Authorization signed. Send a control command.",
      commandPass: "All checks passed · setpoint written to 21.5 °C",
      commandTampered: "Rejected · authorization signature mismatch",
      commandRevoked: "Rejected · subject present in POPOPX_CRL",
      commandWaiting: "Waiting for a signed authorization.",
      checksTitle: "Device verification",
      checks: {
        grant: "POPOPX_AUTHORIZATION signature (JCS)",
        command: "Control-command signature (Ed25519)",
        credential: "Binary PC credential + capability bits",
        binding: "0xB8 offer proves device possession",
        window: "iat ≤ now < exp on both records",
        revocation: "Not present in trusted POPOPX_CRL",
      },
      checkState: {
        pending: "Pending",
        pass: "Pass",
        fail: "Fail",
        expired: "Expired",
        revoked: "Revoked",
      },
      status: {
        idle: "Waiting for a device identity",
        offer: "Offer ready · scan with the wallet",
        scanned: "Permissions under review",
        signed: "Grant signed · ready for offline checks",
        verified: "Authorized · command executed",
        tampered: "Rejected · grant signature invalid",
        expired: "Rejected · outside validity window",
        revoked: "Rejected · credential revoked",
        unsupported: "Web Crypto Ed25519 unavailable",
      },
      statusNote: "Keys and grants exist only in this tab. Reloading discards them.",
      terminalTitle: "popopx-provision · MCU session",
      terminalIdle: "Ready. Generate a device identity; no network calls are made.",
      artifactsTitle: "Wire artifacts",
      artifactTabs: {
        auth: "POPOPX_AUTHORIZATION",
        credential: "PC credential",
        crl: "POPOPX_CRL",
      },
      artifactWaiting: {
        auth: "The canonical JSON grant appears after the wallet signs.",
        credential: "The binary PC credential appears after the wallet signs.",
        crl: "The signed revocation list appears after the phone revokes.",
      },
      labels: {
        deviceId: "Device ID",
        publicKey: "Device public key",
        ownerKey: "Owner public key",
        serial: "Serial",
        expires: "Expires",
        scopes: "Scopes",
        epoch: "Epoch",
        offer: "Offer",
        credential: "Credential",
        crl: "CRL",
        signature: "Signature",
      },
      copy: "Copy",
      disclosureTitle: "What is real in this tab",
      disclosureGroups: [
        {
          id: "crypto",
          title: "Real · cryptography",
          items: [
            "Ed25519 key generation, signing and verification through Web Crypto",
            "RFC 8785 canonical JSON for POPOPX_AUTHORIZATION, plus a signed PR CRL with strict epoch checks",
            "Tamper, expiry and revoked-credential decisions computed from the signed records",
          ],
        },
        {
          id: "wire",
          title: "Real · PECS wire bytes",
          items: [
            "The 121-byte 0xB8 offer and its self-signature",
            "PC credential layout: 97-byte header + label + 64-byte signature (161–193 bytes)",
            "Capability bits and validity window encoded exactly as the SDK decodes them",
          ],
        },
        {
          id: "simulated",
          title: "Simulated environment",
          items: [
            "The phone camera, the GATT/UART link, the five-state Auth timing and OTA delivery",
            "The Noise handshake is simulated at the profile's unit sizes (32 / 80 / 48 B); no session keys are derived in this tab",
            "MCU timing, storage durability, reboot behavior and the runtime that would enforce the decisions",
          ],
        },
        {
          id: "boundary",
          title: "Not exercised in this tab",
          items: [
            "Noise key derivation and the encrypted D2D frame path",
            "Secure-element key isolation (signer vtable / identity-provider ABI 2)",
            "CRL fragmentation over GATT and the two-slot persistence / power-loss recovery",
          ],
        },
      ],
      note: "POPOPX_AUTHORIZATION is the wallet-side canonical JSON record used in this walkthrough. On the PECS wire the same owner key also signs the binary PC credential and the PR CRL; the docs explain both artifact layers. Ed25519 operations are real Web Crypto; the camera, GATT/UART link, five-state Auth timing, session simulation, MCU storage and reboot behavior are simulated. Noise key derivation, secure-element isolation and CRL fragmentation persistence are documented but not exercised in this tab.",
      unsupported:
        "This browser does not expose Ed25519 through Web Crypto. Try a current Chrome, Edge, Firefox or Safari.",
    },
    footnote:
      "Paths A and C are self-contained bench setups: Path A keeps both PECS contexts on one chip, and Path C's self-test checks frozen sizes before any radio work. The interactive walkthrough below uses real Web Crypto primitives and simulates the phone wallet, link and MCU shell.",
  },
  docs: {
    eyebrow: "DOCUMENTATION",
    title: "The whole design, with the knobs exposed.",
    lead: `Architecture, the PECS v${V} wire contract, the C API, porting guides, conformance tables and measured benchmarks. Bilingual and versioned with the SDK.`,
    sidebarLabel: "Chapters",
    groups: [
      { id: "start", label: "Getting Started" },
      { id: "concepts", label: "Concepts" },
      { id: "api", label: "API Reference" },
      { id: "platforms", label: "Platforms" },
      { id: "tools", label: "Tools" },
      { id: "conformance", label: "Conformance" },
      { id: "security", label: "Security" },
    ],
    groupLabels: {
      start: "Getting Started",
      concepts: "Concepts",
      api: "API Reference",
      platforms: "Platforms",
      tools: "Tools",
      conformance: "Conformance",
      security: "Security",
    },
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
    note: `Docs describe PECS v${V} / SDK ${V} (commit ${SDK.sdk.commit}; source ${ECOSYSTEM_STATUS.sdk.source_commit.slice(0, 7)}, manifest ${ECOSYSTEM_STATUS.sdk.manifest_sha256.slice(0, 12)}…, verified ${ECOSYSTEM_STATUS.sdk.verified}). Mobile Profile ${SDK.mobile_profile.profile_version} documents CRL fragmentation and the five-state Auth read; the hardware matrix is pinned at ${SDK.hardware_matrix.sdk_commit}. Wire sizes are enforced by static_assert; five board targets and POSIX are built in CI (size tiers: run ${SDK.ci.budget_run}, coverage floor ${SDK.ci.coverage_floor_pct}%).`,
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
          { label: "Releases & CI", href: "#releases" },
          { label: "Why POPOPX", href: "#value" },
          { label: "PECS Standard", href: "#pecs" },
          { label: "Trust & benchmarks", href: "#trust" },
          { label: "Hardware examples", href: "#examples" },
          { label: "Quickstart", href: "#quickstart" },
          { label: "Verification matrix", href: "#matrix" },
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
            label: "SDK repository",
            href: "https://github.com/popopx-chat/popopx-embedded",
            external: true,
          },
          {
            label: "Website repository",
            href: "https://github.com/popopx-chat/popopx-embedded-web",
            external: true,
          },
          { label: "PECS reference", href: "#docs/pecs" },
          { label: "API reference", href: "#docs/api" },
          { label: "Security & CRL", href: "#docs/security" },
          { label: "Self-hosted relay", href: "#docs/edge-relay" },
          { label: "Benchmarks", href: "#docs/benchmarks" },
        ],
      },
    ],
    builtWith: "Built with Vite, React, Tailwind CSS and Glisse.",
    license: "SDK MIT · website AGPL-3.0-only.",
    copyright: "© 2026 POPOPX. All rights reserved.",
    motto: "No broker. No account. No cloud required.",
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
