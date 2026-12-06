import type { DocsCopy, SiteContent } from "./types";

type SiteWithoutChapters = Omit<SiteContent, "docs"> & {
  docs: Omit<DocsCopy, "chapters">;
};

export const siteEn: SiteWithoutChapters = {
  meta: {
    title: "POPOPX Embedded — PECS v1.2 identity & direct D2D networking SDK",
    description:
      "MIT-licensed C11 SDK that turns ESP32, STM32, nRF52 and RP2040 boards into independent nodes of the POPOPX encrypted network: chat with devices, control them remotely, receive encrypted alerts and link devices directly — no cloud backend required.",
  },
  nav: {
    brand: "POPOPX",
    suffix: "Embedded",
    links: [
      { id: "overview", label: "Overview" },
      { id: "value", label: "Why POPOPX" },
      { id: "capabilities", label: "Capabilities" },
      { id: "pecs", label: "PECS Standard" },
      { id: "trust", label: "Trust" },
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
    menuDescription: "Portal, standard, hardware and docs.",
    language: "Language",
    languageOptions: { en: "EN", zh: "中文" },
    skipToContent: "Skip to content",
  },
  hero: {
    badge: "PECS v1.2 · MIT licensed · Free forever",
    titleLine1: "Make every device",
    titleLine2: "an independent node in the",
    titleAccent: "POPOPX encrypted network.",
    tagline:
      "No cloud backend to build. From POPOPX Chat on your phone or computer: send end-to-end encrypted messages, control devices remotely, receive live alerts — and let devices talk to each other directly.",
    description:
      "Flash one C11 SDK onto an ESP32, STM32, nRF52, RP2040 or Linux device. The board gets its own Ed25519 identity, pairs with your phone by QR once, then exchanges encrypted messages with POPOPX Chat or other boards over BLE, UART, CAN or IP — no cloud account, no monthly fee.",
    primaryCta: "Start in 10 minutes",
    secondaryCta: "Read the PECS standard",
    tertiaryCta: "Star on GitHub",
    trustLine:
      "Reference builds: ESP32-S3 (ESP-IDF) · STM32F407 / H563 (CMSIS) · nRF52840 (Zephyr) · RP2040 (Pico SDK) · POSIX. In-tree PALs: FreeRTOS · Zephyr · bare-metal.",
    stats: [
      {
        value: "34 B",
        label: "D2D frame header",
        sub: "Frozen wire format, AAD-bound.",
      },
      {
        value: "0",
        label: "cloud dependencies",
        sub: "Keys, grants and CRLs stay local.",
      },
      {
        value: "3",
        label: "flights + 1 bind",
        sub: "Noise XX: 32 / 80 / 48-byte messages.",
      },
      {
        value: "MIT",
        label: "OSI license",
        sub: "No seat fee, no per-device fee.",
      },
    ],
    passport: {
      label: "NODE PASSPORT · PECS v1.2",
      chip: "Ed25519",
      serialCaption: "DEVICE ID",
      serial: "POPX-7F2C-9A31-B4E8-D05C",
      status: "AUTHORIZED",
      statusNote: "credential verified · CRL checked locally",
      fields: [
        { k: "Role", v: "Temperature sensor" },
        { k: "Public key", v: "ed25519:9tK…Qe4" },
        { k: "Session", v: "Noise_XX_25519_ChaChaPoly_SHA256" },
        { k: "Transport", v: "BLE 5 · UART" },
      ],
      footer: "Signed on-device · verified by the peer",
      governed: "GOVERNED BY",
      governedValue: "PC credential · cap MESSAGE",
    },
    scrollHint: "See how hardware communicates",
  },
  how: {
    eyebrow: "HOW HARDWARE COMMUNICATES",
    title: "Three ways your hardware talks over POPOPX",
    lead: "Pair the board once, then reach it however you like: on the local network, across the internet through the POPOPX encrypted message network, or device-to-device with no phone and no server in the middle.",
    diagramLabel:
      "Animated diagram of the three message paths: direct LAN and BLE, relayed across the POPOPX encrypted network, and direct device-to-device",
    diagram: {
      caption: "THREE MESSAGE PATHS · ONE SDK",
      chat: "POPOPX Chat",
      chatSub: "iPhone · Android · Mac · Desktop",
      device: "Your device",
      deviceSub: "ESP32 · STM32 · nRF52 · RP2040",
      relay: "POPOPX relay",
      relaySub: "forwards ciphertext only",
      sensor: "ESP32 sensor",
      sensorSub: "thermostat · door · water",
      controller: "STM32 actuator",
      controllerSub: "relay · valve · motor",
      directLabel: "Wi-Fi LAN · BLE · UART · CAN",
      directNote: "same network or in range — no internet required",
      relayLabel: "end-to-end encrypted queue",
      relayNote: "works from anywhere; the relay never sees plaintext",
      d2dLabel: "D2D · direct",
      d2dNote: "no phone relay · no cloud server",
    },
    modes: [
      {
        id: "lan",
        index: "01",
        code: "Wi-Fi LAN · BLE · UART · CAN",
        title: "Near-field & LAN direct",
        summary:
          "Phone and device on the same Wi-Fi network or within Bluetooth range talk straight to each other — no internet required.",
        bullets: [
          "Point-to-point session between the phone and the board; if the site's uplink is down, control still works.",
          "BLE for pairing and short range, UART or CAN on the bench, Wi-Fi LAN for the rest of the house.",
        ],
        tag: "No internet needed",
      },
      {
        id: "relay",
        index: "02",
        code: "POPOPX encrypted message network",
        title: "Across the internet, like a chat message",
        summary:
          "Once the device is online, POPOPX Chat reaches it from anywhere — the way you message a friend, over an end-to-end encrypted queue.",
        bullets: [
          "Commands and sensor readings travel as encrypted PECS frames; relays only see ciphertext and routing metadata.",
          "Works from another city or on cellular, even behind NAT — the device dials out, no port forwarding.",
        ],
        tag: "Zero-knowledge relay",
      },
      {
        id: "d2d",
        index: "03",
        code: "D2D · direct device-to-device",
        title: "Devices talk to each other directly",
        summary:
          "A sensor can command an actuator with no phone and no cloud in the loop: the ESP32 thermostat sends an encrypted instruction straight to the STM32 controller.",
        bullets: [
          "Autonomous local automation keeps running when the phone is away and the internet is down.",
          "Multi-hop forwarding between boards; every relay forwards ciphertext it cannot read.",
        ],
        tag: "No phone, no server",
      },
    ],
    footnote:
      "All three paths carry the same end-to-end encrypted PECS frames. The link only decides how bytes travel — never who is trusted.",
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
    cta: "Start in 10 minutes",
    footnote:
      "Every scenario uses the same Ed25519 identity, the same PC credential and the same 34-byte frames; the phone app is POPOPX Chat and the relay is optional.",
  },
  topology: {
    eyebrow: "THREE LAYERS, TWO PATHS",
    title: "The phone authorizes. Devices connect directly.",
    lead: "The wallet is the root of authority. POPOPX Edge is an optional local relay, not a trust anchor. Any two devices whose credentials carry each other's keys can open a Noise session with no relay in the path.",
    diagramLabel:
      "Interactive topology: identity wallet, optional edge relay and four device classes, with direct and relayed flows",
    diagram: {
      walletSub: "Ed25519 · Secure Enclave",
      walletRoot: "ROOT OF AUTHORITY",
      edgeSub: "optional · relay · app-level CRL cache",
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
        label: "POPOPX Edge",
        sublabel: "Optional local relay",
        short: "Edge (optional)",
        detail:
          "A local relay that forwards PECS frames toward a known route. It is not a certificate authority and not a trust anchor. The router calls the next link immediately; store-and-forward and CRL caching for a down link are application policies. With a direct path available, it can be removed entirely.",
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
      "The SDK ships four board examples (ESP32, STM32, nRF52840, RP2040), a pairing example and host tests. Every board uses the same public headers plus a PAL, a whole-frame link adapter and an application-owned storage/signer; all four firmware targets are built in CI.",
  },
  value: {
    eyebrow: "WHY POPOPX",
    title: "A connected product, without renting a cloud.",
    lead: "The usual IoT stack meters every device, stops when the WAN drops and keeps a copy of your users' data. POPOPX puts identity, authorization and messaging on the device and the phone that owns it.",
    oldLabel: "The cloud default",
    newLabel: "With POPOPX",
    cta: "Run the 4-step pairing demo",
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
          "One C11 API and one credential format across ESP32, STM32, Nordic, RP2040 and Embedded Linux. NXP and RISC-V targets reuse the same PAL contract instead of a new security stack.",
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
      "Scope: the SDK's local-first identity and messaging path. Optional POPOPX Edge/SMP relays can be self-hosted for remote reach. NXP and RISC-V targets reuse the PAL; the in-tree CI targets are ESP32-S3, STM32, nRF52840/Zephyr, RP2040 and POSIX.",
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
        title: "Device-to-device, Edge optional",
        description:
          "If a link carries whole frames — BLE GATT, UART, CAN-FD or IP — two devices can run Noise directly. POPOPX Edge is an optional local relay, not a mandatory hop.",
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
          popopx: { kind: "yes", text: "Wi-Fi · BLE · UART · CAN" },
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
          popopx: { kind: "yes", text: "PECS v1.2 · frozen sizes" },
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
  pecs: {
    eyebrow: "POPOPX EMBEDDED COMPATIBILITY STANDARD · v1.2",
    title: "One wire contract. Two build shapes.",
    lead: "PECS v1.2 keeps the frame, handshake, credential, CRL and pairing formats frozen in headers and adds deadline, rekey, multi-publisher OTA and route-advert control flows on top. “Compatible” means the same bytes on the wire — not a logo program.",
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
          "PR CRL decode, verify, store and load",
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
          "Adds route selection, TTL handling and whole-frame link callbacks. This is what an Edge or a multi-link device links; a leaf sensor may need only the core.",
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
          "Suitable for an optional local Edge",
        ],
      },
    ],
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
      reference: "Reference build",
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
      "PECS is a wire specification in headers, not a certification body. *Flash figures are the v1.0 Cortex-M4 -Os core (19,131 B) and core+router (≈ 28 KiB) measurements; v1.1 added credential, CRL, pairing and storage modules and v1.2 adds session deadlines, rekey, multi-publisher OTA and route adverts, so re-measure on your target.",
    cta: "Open the PECS reference",
  },
  trust: {
    eyebrow: "LICENSE · STORAGE · REVOCATION · BENCHMARKS",
    title: "The parts production teams ask about.",
    lead: "MIT licensing, a hardware-storage boundary that is honest about Noise, a signed CRL with no hidden distribution service, and measured numbers with the recipe attached.",
    license: {
      title: "MIT, permanently",
      tag: "SDK LICENSE",
      body: "The POPOPX Embedded SDK is licensed under the MIT License. You can ship it in closed firmware, modify it, and redistribute it without a per-device fee or a commercial gate.",
      points: [
        "No open-core split: revocation, pairing and secure-storage adapters are in the MIT tree.",
        "Commercial integration support is available separately; it does not change the license.",
        "The website itself is AGPL-3.0-only; the SDK and the site have different licenses.",
      ],
      cta: "Read the MIT license",
      href: "https://github.com/popopx-chat/popopx-embedded/blob/main/LICENSE",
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
        "Epoch must strictly increase; a stale list is rejected rather than silently reused.",
        "Serial 0 revokes every serial issued by that issuer.",
        "The SDK ships no HTTP, BLE or QR distribution channel. Choose one and enforce crl_max_age_s / fail_closed locally.",
      ],
      layout: [
        { field: "magic + version + flags", bytes: "4", note: "“PR”, version 1" },
        { field: "epoch + issued_at + ttl + count", bytes: "20", note: "u32, i64, u32, u32" },
        { field: "issuer key", bytes: "32", note: "Ed25519 public key" },
        { field: "entries", bytes: "40 × N", note: "subject(32) + serial u64 LE" },
        { field: "signature", bytes: "64", note: "over header + entries" },
      ],
      note: "Default PECS_CRL_MAX_ENTRIES is 16, so the struct is 760 bytes (56-byte header + 640 bytes of entries + 64-byte signature).",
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
      note: "Host handshake = 3 Noise messages + both 97-byte binds. AEAD = seal + open of a 966-byte plaintext. The core code figures are v1.0 arm-none-eabi-gcc -Os, before the v1.1 credential/CRL/pairing/storage modules and the v1.2 deadline, rekey, OTA and router additions; the router with its default 8 KiB RX ring measured 8,504 B on Cortex-M4. Re-run the recipe in the benchmarks chapter after integrating.",
    },
    footnote:
      "No benchmark number on this page is a target guarantee. The repository's tests and the benchmark recipe are the source of truth; rerun both with your compiler, optimization level and crypto backend.",
  },
  examples: {
    eyebrow: "HARDWARE, NOT SLIDES",
    title: "From sensor to gateway, in real SDK calls.",
    lead: "Four CI-built firmware examples and one low-level D2D walkthrough, all using the v1.2 headers. The four board tabs reproduce checked-in files; the walkthrough is an illustrative excerpt.",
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
    eyebrow: "10-MINUTE QUICKSTART",
    title: "Five calls to a signed packet.",
    lead: "No account, no dashboard, no certificate authority. Initialize a node, pair it once, connect to a peer, publish a sealed message and drive the event loop.",
    stepsLabel: "THE HIGH-LEVEL C API",
    steps: [
      {
        id: "init",
        api: "popopx_init",
        title: "Create the node",
        description:
          "You own the identity, transport, storage and time callbacks. The context is caller-allocated; the SDK starts no threads.",
        note: "policy_caps is a second-layer mask on top of the credential. fail_closed refuses to start without a valid, fresh CRL.",
      },
      {
        id: "pair",
        api: "popopx_pair",
        title: "Pair with the owner's phone",
        description:
          "The device publishes a signed 0xB8 offer as popopx://pair; the phone returns popopx://cred with a PC credential. The SDK verifies the signature, subject binding and validity window.",
        note: "Pairing is a first-boot step. The learned credential is stored under PECS_STORE_KEY_PAIR when a storage adapter is configured.",
      },
      {
        id: "connect",
        api: "popopx_connect",
        title: "Connect to a peer",
        description:
          "Runs Noise_XX_25519_ChaChaPoly_SHA256, the 97-byte identity bind, then exchanges and verifies PC credentials in both directions.",
        note: "Pass NULL as the credential to reuse the one learned during pairing. A direct peer needs no Edge.",
      },
      {
        id: "publish",
        api: "popopx_publish",
        title: "Publish a sealed message",
        description:
          "The topic header (1-byte length + 1–32 bytes) is placed inside the ciphertext, so relays and the 34-byte frame format are unchanged.",
        note: "popopx_subscribe registers a topic locally; a message is delivered only after the session and credential checks pass.",
      },
      {
        id: "poll",
        api: "popopx_poll",
        title: "Drive the event loop",
        description:
          "One loop handles handshakes, credential exchange, sessions and pending events. Events cover PEER_UP, PEER_DOWN and MESSAGE.",
        note: "The payload pointer is valid until the next poll. Copy it if you hand it to another task.",
      },
    ],
    guidesTitle: "Three ways to integrate",
    guidesLead:
      "The same headers, three build systems. All three correspond to examples in the tree; the Zephyr tab targets nrf52840dk.",
    guides: [
      {
        id: "espidf",
        label: "ESP-IDF",
        title: "ESP-IDF",
        description:
          "Add the repository as a component, select the PECS Kconfig values, and provide a whole-frame link. Secure Boot and flash encryption are board decisions.",
      },
      {
        id: "stm32",
        label: "STM32 / CMSIS",
        title: "STM32 / CMSIS",
        description:
          "Fetch the pinned CMSIS package, pick f407 or h563, and build with CMake. No STM32Cube or vendor HAL is required.",
      },
      {
        id: "zephyr",
        label: "Zephyr",
        title: "Zephyr",
        description:
          "Start from examples/zephyr_nrf52 or link pecs and pecs_pal_zephyr as a Zephyr module. The in-tree target builds for nrf52840dk with a UART1 whole-frame link and a RAM credential store.",
      },
    ],
    timeLabel: "Typical time",
    timeValue: "8–15 min",
    provisioning: {
      badge: "PAIRING + SIGNED AUTHORIZATION · LIVE DEMO",
      title: "Pair, authorize and revoke — without a cloud.",
      lead: "A split-screen walkthrough of the production flow: the MCU issues a self-signed 0xB8 pairing offer, the phone wallet grants scoped permissions, signs a canonical POPOPX_AUTHORIZATION with Ed25519, and the device verifies offline. Every key and signature is generated in this tab.",
      steps: [
        { id: "offer", label: "Hardware issues QR", note: "Real 121-byte 0xB8 offer" },
        { id: "scan", label: "Phone scans & selects", note: "Scopes + validity" },
        { id: "sign", label: "Private-key signature", note: "RFC 8785 canonical JSON" },
        { id: "enforce", label: "Offline verify & revoke", note: "Command, tamper, CRL" },
      ],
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
      revoke: "Revoke & deliver POPOPX_CRL",
      revoked: "Revoked · CRL delivered",
      revokeHint:
        "The device stores the signed PR list and rejects the next command offline.",
      enforcementTitle: "Offline enforcement on the MCU",
      enforcementHint:
        "The device checks the grant, the binary PC credential, the 0xB8 binding, the validity window, the issuer-signed CRL and the command signature before acting.",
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
      note: "POPOPX_AUTHORIZATION is the wallet-side canonical JSON record used in this demo. On the PECS v1.2 wire the same owner key also signs the binary PC credential and the PR CRL. Ed25519 operations are real Web Crypto; the camera, BLE/UART link and OTA delivery are simulated.",
      unsupported:
        "This browser does not expose Ed25519 through Web Crypto. Try a current Chrome, Edge, Firefox or Safari.",
    },
    footnote:
      "The demo uses real Web Crypto primitives but simulates the phone wallet. It is not a production key store, and it does not claim to move bytes through a real BLE stack.",
  },
  docs: {
    eyebrow: "DOCUMENTATION",
    title: "The whole design, with the knobs exposed.",
    lead: "Architecture, the PECS v1.2 wire contract, the C API, storage/revocation guidance and measured benchmarks. Bilingual and versioned with the SDK.",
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
    note: "Docs describe PECS v1.2 / SDK 1.2.0. Wire sizes are enforced by static_assert; example targets are built in CI.",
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
          { label: "Why POPOPX", href: "#value" },
          { label: "PECS Standard", href: "#pecs" },
          { label: "Trust & benchmarks", href: "#trust" },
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
