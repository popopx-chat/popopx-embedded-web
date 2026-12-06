import type { DocChapter } from "./types";

export const docsEn: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
    title: "Architecture whitepaper",
    subtitle: "Zero-cloud device networks, from key generation to revocation.",
    readTime: "9 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "Most connected products still inherit the same shape: a device authenticates to a broker, the broker authenticates to a cloud, and the cloud decides who may talk to whom. POPOPX Embedded inverts that shape. Authority lives on the owner's phone, verification lives at the local edge, and every node carries its own identity. This chapter is the design rationale and the wire-level contract.",
      },
      {
        type: "callout",
        tone: "info",
        title: "Design thesis",
        text: "A device network should remain fully operable with no internet connection, no vendor account and no central broker — while still giving every device a distinct, revocable cryptographic identity.",
      },
      { type: "h2", text: "Why the broker model breaks down" },
      {
        type: "p",
        text: "Brokers are excellent message routers. They are poor roots of trust, and the costs accumulate quietly:",
      },
      {
        type: "list",
        items: [
          "**Availability:** every command and every telemetry frame depends on a server that may be far away, rate-limited or sunset.",
          "**Privacy:** TLS normally terminates at the broker, so payloads are visible to the operator. End-to-end encryption is an add-on, not the default.",
          "**Authority:** identity is usually a credential issued by the platform. Revoking it is an API call to a party that is not the owner.",
          "**Economics:** per-device connection fees turn a working product into a recurring liability, and the marginal cost of the thousandth sensor never reaches zero.",
        ],
      },
      {
        type: "p",
        text: "None of these are protocol bugs. They follow from placing the trust root in the middle of the network. Move that root to the edge — the owner's phone — and the failure modes change shape.",
      },
      { type: "h2", text: "Three planes, one owner" },
      {
        type: "p",
        text: "A PECS network is described as three planes. Each has a narrow job, and each can fail without taking the others down.",
      },
      {
        type: "table",
        head: ["Plane", "Runs on", "Holds", "When it fails"],
        rows: [
          [
            "Authority",
            "Owner phone (`POPOPX Chat`)",
            "Owner Ed25519 key, CRL epoch, grant history",
            "Devices keep running; new grants wait for the phone",
          ],
          [
            "Relay",
            "`POPOPX Edge` (LAN / ESP32-P4)",
            "CRL cache, durable queue, session table",
            "Nodes fall back to D2D; queues persist locally",
          ],
          [
            "Node",
            "MCU or embedded Linux",
            "Device Ed25519 key, replay window, local queue",
            "Local control continues; telemetry buffers",
          ],
        ],
      },
      {
        type: "p",
        text: "The phone is deliberately not a server. It signs statements and walks away. The edge is deliberately not an authority: it verifies signatures but cannot mint them. Nodes are deliberately not dumb: they can keep acting during a total WAN outage, within the scopes the owner already granted.",
      },
      { type: "h2", text: "Identity is a keypair, not a row" },
      {
        type: "p",
        text: "At first boot the device generates an Ed25519 keypair inside its secure storage. The private key is never exported, never escrowed and never sent anywhere. The public key becomes the device's identity; the human-readable ID is just a short, stable index derived from it.",
      },
      {
        type: "code",
        lang: "c",
        title: "identity.c",
        code: `/* Runs once, on the device, before any network stack is up. */
popopx_identity_t id;
popopx_identity_generate(&id);                 /* Ed25519, secure storage */

uint8_t digest[32];
popopx_sha256(id.public_key, POPOPX_ED25519_PUB_LEN, digest);
popopx_device_id(id.device_id, digest);        /* POPX-7F2C-9A31-B4E8-D05C */

/* 80 bits of SHA-256, Crockford base32. The full public key is authoritative. */
`,
      },
      {
        type: "list",
        items: [
          "**No fleet secret.** Compromising one device yields one identity, not the fleet.",
          "**No issuance queue.** A node can create its identity while disconnected, in a factory cell or a basement.",
          "**Clone detection.** Two nodes presenting the same public key are visible at the first handshake.",
          "**Provable revocation.** The CRL references the key hash; no platform account is involved.",
        ],
      },
      { type: "h2", text: "The channel: Noise_XX_25519" },
      {
        type: "p",
        text: "Sessions use `Noise_XX_25519_ChaChaPoly_BLAKE2s`, the mutual-authentication XX pattern. XX is chosen because neither peer needs to be known to the other before the first flight: the edge identity is provisioned as a pin, and the device proves possession of the key bound into its grant. Forward secrecy comes from ephemeral keys on both sides.",
      },
      {
        type: "table",
        head: ["Flight", "Direction", "Messages", "What it establishes"],
        rows: [
          [
            "1",
            "Device → Edge",
            "`e`",
            "Ephemeral key. The prologue also carries a stateless anti-DoS ticket.",
          ],
          [
            "2",
            "Edge → Device",
            "`e, ee, s, es`",
            "Responder authentication; first DH mix; forward secrecy.",
          ],
          [
            "3",
            "Device → Edge",
            "`s, se`",
            "Initiator authentication; both static keys are bound into the handshake hash.",
          ],
        ],
      },
      {
        type: "p",
        text: "After three flights the transport is sealed. The first AEAD frame carries the device's `POPOPX_AUTHORIZATION`. Sequence numbers start at zero per direction and are persisted across reboots; session keys are rekeyed after 2^20 messages or 24 hours, whichever comes first.",
      },
      {
        type: "p",
        text: "The frame header is deliberately small: `version(1) · type(1) · flags(2) · stream(4) · sequence(8) · epoch(4) · length(2)` — 22 bytes before the 16-byte AEAD tag. At the default 512-byte packet budget, a full telemetry frame fits comfortably inside a BLE notification plus an application envelope.",
      },
      { type: "h2", text: "Authorization is a local signature" },
      {
        type: "p",
        text: "The owner's grant is a signed JSON object (canonicalized with RFC 8785 JCS, or CBOR with a canonical subset). It names the device key, the allowed scopes, the transports and an expiry. It is signed by the phone's owner key and delivered over QR, BLE or the edge. Verification is a pure function — no directory lookup, no online check.",
      },
      {
        type: "code",
        lang: "json",
        title: "grant.json",
        code: `{
  "v": 1,
  "type": "POPOPX_AUTHORIZATION",
  "issuer": "popx:owner:9c1e71f0",
  "subject": "popx:device:POPX-7F2C-9A31-B4E8-D05C",
  "device_public_key": "ed25519:9tK0…Qe4",
  "scopes": ["msg:publish", "msg:subscribe", "actuate:motor1"],
  "transports": ["wifi", "ble", "can"],
  "issued_at": "2026-12-06T08:14:03Z",
  "expires_at": "2026-12-13T08:14:03Z",
  "crl_epoch": 41,
  "nonce": "7c2b91d0a4e8"
}
`,
      },
      {
        type: "list",
        items: [
          "**Scopes** are checked per topic at publish and per callback at subscribe.",
          "**Transports** limit which link adapters may carry the identity.",
          "**Expiry** is enforced on the device clock; a loose clock can shorten but never extend a grant.",
          "**CRL epoch** binds the grant to a revocation state. A newer epoch with a matching entry invalidates it immediately.",
        ],
      },
      { type: "h2", text: "Offline by design" },
      {
        type: "p",
        text: "Offline behavior is not a retry loop. It is a durable queue with explicit semantics:",
      },
      {
        type: "list",
        items: [
          "Each message gets a 96-bit message ID and a per-stream order. Delivery is at-least-once; duplicate suppression happens on the receiver by message ID.",
          "Default TTL is 24 hours, configurable per message and capped by the grant.",
          "Commit is atomic: a frame is either in the queue with a valid CRC and sequence, or it is not there at all. A power cut cannot produce a half-written frame.",
          "Queue depth is fixed at build time. Backpressure is explicit (`POPX_E_QUEUE_FULL`), never silent dropping — except for telemetry marked lossy.",
          "D2D sessions keep working while the edge is absent; both sides reconcile queues when the edge returns.",
        ],
      },
      { type: "h2", text: "Threat model" },
      {
        type: "table",
        head: ["Adversary", "Mitigation", "Residual risk"],
        rows: [
          [
            "Passive network eavesdropper",
            "Noise session keys; ChaCha20-Poly1305 on every frame",
            "Traffic analysis (sizes, timing) remains visible",
          ],
          [
            "Active MITM on the LAN",
            "Mutual static-key authentication in flight 3; pinned edge key",
            "First-contact ambiguity if provisioning QR is compromised",
          ],
          [
            "Replay of captured frames",
            "1024-packet sliding window; persisted sequence state",
            "Frames older than the window are rejected, not detected",
          ],
          [
            "Stolen device",
            "Key in secure element / TrustZone; CRL revokes the identity",
            "Data already cached locally is exposed unless flash-encrypted",
          ],
          [
            "Cloned flash image",
            "Device ID collision at handshake; secure boot binding",
            "A clone may operate offline until it meets the edge or a CRL",
          ],
          [
            "Compromised phone",
            "Grant expiry, scoped authority, CRL signed by a recovery key",
            "Owner-key compromise is a root compromise by definition",
          ],
        ],
      },
      { type: "h2", text: "Non-goals" },
      {
        type: "list",
        items: [
          "Anonymity or censorship resistance — PECS authenticates identities and does not hide their existence.",
          "Remote attestation of arbitrary application code. Secure-boot state is bound to the identity, but PECS does not measure user firmware.",
          "Multi-tenant SaaS. PECS has no global directory and no notion of an organization account.",
          "Physical side-channel resistance beyond what the chosen secure element provides.",
        ],
      },
      { type: "h2", text: "Deployment topologies" },
      {
        type: "list",
        items: [
          "**Apartment LAN:** one edge on a small ARM64 board, a phone as authority, sensors and actuators on Wi-Fi/BLE. Internet optional.",
          "**Factory cell:** no WAN at all. A gateway runs the PECS core, caches CRLs and exposes a read-only uplink when a maintenance laptop appears.",
          "**Mobile deployment:** the phone carries both authority and a temporary edge role; nodes pair directly and reconcile when infrastructure returns.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "Where to go next",
        text: "Chapter 02 turns this design into conformance requirements. Chapter 04 covers the key-storage and provisioning details behind every claim on this page.",
      },
    ],
  },
  {
    id: "pecs",
    number: "02",
    title: "PECS v1.0 conformance specification",
    subtitle: "The exact, testable meaning of “POPOPX-compatible”.",
    readTime: "12 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "PECS (POPOPX Embedded Compatibility Standard) defines two profiles a port must satisfy before it may claim compatibility. This chapter is the normative summary; the machine-readable test vectors ship with the SDK conformance suite.",
      },
      { type: "h2", text: "Conformance language" },
      {
        type: "p",
        text: "**MUST**, **MUST NOT**, **SHOULD** and **MAY** are used as defined by RFC 2119. A port claims conformance only for the terms it has actually tested. “POPOPX-compatible” without a named profile is not a valid claim.",
      },
      { type: "h2", text: "Profiles at a glance" },
      {
        type: "table",
        head: ["Dimension", "PECS-Lite", "PECS-Full"],
        rows: [
          ["Target", "MCU-class, single link", "Connected products, multi-link"],
          ["Flash envelope", "≤ 96 KiB", "≤ 256 KiB"],
          ["RAM envelope", "≤ 24 KiB", "≤ 96 KiB"],
          ["Link transports", "One of Wi-Fi / BLE / UART / CAN", "Two or more"],
          ["Device-to-device", "Not required", "Required, two or more transports"],
          ["Key storage", "Any secure store or documented fallback", "Secure Boot / TrustZone / secure element bound"],
          ["Provisioning", "QR or wired", "QR, BLE or USB"],
          ["Queue depth", "≥ 16 frames", "≥ 32 frames, persistent"],
          ["Replay window", "1024 packets", "1024 packets"],
        ],
      },
      { type: "h2", text: "PECS-Lite requirements" },
      {
        type: "list",
        ordered: true,
        items: [
          "The port **MUST** implement the complete `popopx.h` ABI and return the specified status codes.",
          "It **MUST** generate or load a per-device Ed25519 identity; the private key **MUST NOT** be readable through the application API.",
          "It **MUST** implement `Noise_XX_25519_ChaChaPoly_BLAKE2s` with a 1024-packet sliding replay window.",
          "It **MUST** verify owner-signed grants offline, including scope, expiry and CRL epoch.",
          "It **MUST** expose one link transport with at least 1 KiB/s sustained throughput and < 2% frame loss on a healthy link.",
          "It **MUST** provide a power-loss-safe queue of at least 16 frames with atomic commit semantics.",
          "It **MUST** build as C11 with no dynamic allocation unless explicitly enabled by the integrator.",
          "It **SHOULD** support firmware-version reporting and a monotonic boot counter for diagnostics.",
        ],
      },
      { type: "h2", text: "PECS-Full requirements" },
      {
        type: "list",
        ordered: true,
        items: [
          "It **MUST** satisfy every PECS-Lite requirement.",
          "It **MUST** implement D2D session establishment over at least two transports in the declared matrix.",
          "It **MUST** implement persistent grant and CRL caches with atomic replacement.",
          "It **MUST** bind the identity to the boot state: Secure Boot, TrustZone or a secure element, with a documented attestation statement.",
          "It **MUST** support provisioning over QR plus at least one of BLE or USB.",
          "It **MUST** implement store-and-forward with TTL, dedupe and per-stream ordering across reboot.",
          "It **MUST** run on the Embedded Linux adapter and on one MCU RTOS adapter from the official set.",
          "It **SHOULD** expose hardware-crypto acceleration paths without changing the ABI.",
        ],
      },
      { type: "h2", text: "Resource envelope" },
      {
        type: "table",
        head: ["Item", "PECS-Lite", "PECS-Full"],
        rows: [
          ["PECS core + crypto", "≤ 48 KiB flash", "≤ 160 KiB flash"],
          ["One link adapter", "≤ 20 KiB flash", "≤ 48 KiB flash"],
          ["Static RAM at 512 B frames", "≤ 18 KiB", "≤ 64 KiB"],
          ["Queue storage (excluded)", "16 × frame size", "32 × frame size"],
          ["Maximum sealed frame", "≥ 256 B", "≥ 1024 B"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "How to measure",
        text: "Build with `-Os`, `newlib-nano`, `-ffunction-sections -fdata-sections` and link with `--gc-sections`. Report `.text + .rodata` as flash and `.data + .bss + heap` as RAM. Radio firmware, RTOS kernel and application code are excluded and must be listed separately.",
      },
      { type: "h2", text: "Architecture and ABI" },
      {
        type: "list",
        items: [
          "The ABI is versioned by `POPOPX_ABI_VERSION`. Additive changes keep the major version; any struct layout change increments it.",
          "All handles are opaque. All buffers are caller-owned unless `POPOPX_F_ALLOW_MALLOC` is set.",
          "No global mutable state is permitted outside explicitly documented statics; two contexts may coexist in one process.",
          "Callbacks execute on the thread that called `popopx_poll`; ports **MUST NOT** invoke user callbacks from an ISR.",
          "Time is supplied by the port adapter through a monotonic millisecond clock; wall-clock time is only used for grant expiry with a documented skew policy.",
        ],
      },
      { type: "h2", text: "Conformance suite" },
      {
        type: "table",
        head: ["Test", "Verifies", "Pass criterion"],
        rows: [
          ["T1 Identity", "Key generation, storage, device-ID derivation", "Vector match; private key never leaves store"],
          ["T2 Handshake", "XX interop against the reference implementation", "100/100 sessions; identical transcript hashes"],
          ["T3 Replay", "Sliding window and persisted sequence state", "Zero accepted replays across reboot"],
          ["T4 Authorization", "Grant scope, expiry and epoch enforcement", "Every negative vector rejected"],
          ["T5 Persistence", "Atomic queue under injected power loss", "No partial frames; order preserved"],
          ["T6 Envelope", "Measured flash / RAM under the profile caps", "Within profile limits with the declared config"],
          ["T7 Provisioning", "QR / BLE / USB pairing flow", "Device authorizes within 60 s, offline"],
        ],
      },
      { type: "h2", text: "Certification workflow" },
      {
        type: "list",
        ordered: true,
        items: [
          "Clone the conformance suite at the exact SDK tag you are porting.",
          "Declare a profile and a configuration: transports, packet size, queue depth, crypto acceleration.",
          "Run T1–T7 on hardware, with a logic analyser capture for the link tests.",
          "Publish the test log, the measured envelope and the compiler flags next to the port.",
          "Use the PECS badge only for the declared profile; a Lite port may not display the Full mark.",
        ],
      },
      { type: "h2", text: "Versioning" },
      {
        type: "p",
        text: "PECS uses semantic versioning. A minor version may add optional tests and new profiles; a patch may only clarify wording or fix a test vector. A port certified against 1.0 remains valid until a breaking ABI change, which would require a major version.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "PECS is a specification, not a certification body",
        text: "The POPOPX project publishes the suite and the reference matrix. It does not audit third-party ports. Self-certification is allowed and expected; the report — not the logo — is the evidence.",
      },
    ],
  },
  {
    id: "api",
    number: "03",
    title: "C / Rust API reference",
    subtitle: "One header, caller-owned memory, no hidden threads.",
    readTime: "14 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "The SDK exposes one C11 header, `popopx.h`, and an optional `no_std` Rust crate. Both share the same wire format, the same status codes and the same security invariants. This reference documents the stable 1.0 surface.",
      },
      { type: "h2", text: "Status and error model" },
      {
        type: "p",
        text: "Every entry point returns `popopx_status_t`. Errors are negative values; `POPX_OK` is zero. No API blocks indefinitely, and no API allocates unless the configuration explicitly allows it.",
      },
      {
        type: "table",
        head: ["Symbol", "Value", "Meaning"],
        rows: [
          ["`POPX_OK`", "0", "Success"],
          ["`POPX_E_INVAL`", "-1", "Malformed argument or config"],
          ["`POPX_E_NOMEM`", "-2", "Caller buffer too small or allocation refused"],
          ["`POPX_E_IO`", "-3", "Link adapter I/O failure"],
          ["`POPX_E_TIMEOUT`", "-4", "Operation exceeded its deadline"],
          ["`POPX_E_HANDSHAKE`", "-5", "Noise handshake failed or was rejected"],
          ["`POPX_E_AUTH`", "-6", "Grant invalid, expired or outside scope"],
          ["`POPX_E_REVOKED`", "-7", "Device present in the active CRL epoch"],
          ["`POPX_E_REPLAY`", "-8", "Frame outside the replay window"],
          ["`POPX_E_QUEUE_FULL`", "-9", "Durable queue is full"],
          ["`POPX_E_PKT_SIZE`", "-10", "Frame exceeds `POPOPX_MAX_PACKET_SIZE`"],
          ["`POPX_E_CRYPTO`", "-11", "Underlying crypto primitive failed"],
          ["`POPX_E_AGAIN`", "1", "Non-blocking call has no work right now"],
        ],
      },
      { type: "h2", text: "Context lifecycle" },
      {
        type: "code",
        lang: "c",
        title: "popopx.h",
        code: `typedef struct popopx_s popopx_t;

popopx_status_t popopx_init(const popopx_config_t *cfg,
                            const popopx_port_t   *port,
                            popopx_t             **out);
void            popopx_deinit(popopx_t *ctx);
popopx_status_t popopx_poll(popopx_t *ctx, uint32_t timeout_ms);
`,
      },
      {
        type: "table",
        head: ["Function", "Contract"],
        rows: [
          ["`popopx_init`", "Copies the config, validates buffer sizes, initializes crypto and returns an opaque handle. Starts no threads."],
          ["`popopx_deinit`", "Zeroizes session material and frees adapter state. Queued frames remain durable."],
          ["`popopx_poll`", "Drives handshakes, retries, D2D sessions and queue drain. Call it from your main loop or a dedicated task."],
        ],
      },
      { type: "h2", text: "Connecting and messaging" },
      {
        type: "code",
        lang: "c",
        code: `popopx_status_t popopx_connect(popopx_t *ctx, const char *uri,
                                uint32_t timeout_ms);

popopx_status_t popopx_publish(popopx_t *ctx, const char *topic,
                               const void *payload, size_t len,
                               uint32_t flags);

popopx_status_t popopx_subscribe(popopx_t *ctx, const char *topic,
                                 popopx_handler_fn fn, void *user);

popopx_status_t popopx_listen(popopx_t *ctx, const char *uri,
                              popopx_peer_handler_fn peer_fn, void *user);
`,
      },
      {
        type: "list",
        items: [
          "`uri` is a `popx://` address: `popx://edge.lan:7443`, `popx://ble/<device-id>`, `popx://can/0`.",
          "Topics support a single `+` wildcard segment and a trailing `#`; scope checks apply to the concrete topic.",
          "`flags` accepts `POPOPX_FLAG_STORE_FORWARD`, `POPOPX_FLAG_D2D`, `POPOPX_FLAG_LOSSY` and `POPOPX_FLAG_RETAIN` (edge only).",
          "`popopx_listen` is available when `POPOPX_ENABLE_D2D` is set; it registers the node as a session responder.",
          "Handlers must return quickly. Copy the payload if it must outlive the callback — the message buffer is reused.",
        ],
      },
      { type: "h2", text: "Reading a message" },
      {
        type: "code",
        lang: "c",
        code: `typedef struct {
    const char *topic;
    const uint8_t *data;
    size_t len;
    uint64_t sequence;
    uint32_t crl_epoch;
    const uint8_t message_id[12];
    bool lossy;
} popopx_msg_t;

int32_t popopx_msg_read_i32(const popopx_msg_t *msg, int32_t *out);
size_t  popopx_msg_read(const popopx_msg_t *msg, void *out, size_t cap);
bool    popopx_scope_allows(const popopx_msg_t *msg, const char *scope);
`,
      },
      {
        type: "p",
        text: "Accessors validate length before copying, so a truncated frame cannot overrun a caller buffer. `popopx_scope_allows` is a belt-and-braces check for handlers that need to distinguish authorization levels; the core has already enforced the grant before the callback runs.",
      },
      { type: "h2", text: "Authority functions" },
      {
        type: "code",
        lang: "c",
        code: `typedef struct {
    const uint8_t *canonical_json;  /* signature covers exactly these bytes */
    size_t         len;
    uint8_t        owner_public_key[32];
    uint8_t        signature[64];
    uint32_t       crl_epoch;
} popopx_grant_t;

popopx_status_t popopx_grant_load(popopx_grant_t *out);
popopx_status_t popopx_authorize(popopx_t *ctx, const popopx_grant_t *grant);
popopx_status_t popopx_crl_install(popopx_t *ctx, const uint8_t *crl, size_t len);
uint32_t        popopx_crl_epoch(const popopx_t *ctx);
popopx_status_t popopx_provision_start(popopx_t *ctx);
`,
      },
      {
        type: "table",
        head: ["Function", "Notes"],
        rows: [
          ["`popopx_grant_load`", "Reads the provisioned grant from the port's secure store. Verifies the owner signature before returning success."],
          ["`popopx_authorize`", "Checks subject key, scopes, expiry and CRL epoch, then enables the identity for connect."],
          ["`popopx_crl_install`", "Atomically replaces the CRL cache if the epoch is newer; older epochs are rejected to prevent rollback."],
          ["`popopx_provision_start`", "Enters pairing mode and surfaces the QR payload through a port callback."],
        ],
      },
      { type: "h2", text: "Configuration macros" },
      {
        type: "table",
        head: ["Macro", "Default", "Effect"],
        rows: [
          ["`POPOPX_MAX_PACKET_SIZE`", "512", "Largest sealed frame; drives RX/TX and queue buffers"],
          ["`POPOPX_QUEUE_DEPTH`", "24", "Frames retained while the link is down"],
          ["`POPOPX_REPLAY_WINDOW`", "1024", "Sliding window bits; must be a power of two"],
          ["`POPOPX_ENABLE_D2D`", "0", "Compiles direct sibling sessions and `popopx_listen`"],
          ["`POPOPX_ENABLE_CRL`", "1", "Compiles CRL parsing, epoch checks and storage"],
          ["`POPOPX_ENABLE_PERSIST_QUEUE`", "1", "Durable queue instead of RAM-only"],
          ["`POPOPX_ENABLE_METRICS`", "0", "Exposes counters through `popopx_metrics`"],
          ["`POPOPX_LINK_*`", "—", "Selects one link adapter for single-link builds"],
          ["`POPOPX_LOG_LEVEL`", "2", "0 silent, 1 error, 2 info, 3 debug"],
        ],
      },
      { type: "h2", text: "Memory and threading rules" },
      {
        type: "list",
        items: [
          "The core never calls `malloc` unless `POPOPX_F_ALLOW_MALLOC` is set; on MCUs, leave it off.",
          "One context is single-threaded: every call for a given handle must come from the same task, or be externally serialized.",
          "Callbacks run on the `popopx_poll` thread. Never call back into `popopx_*` from a callback except `popopx_msg_*` and `popopx_scope_allows`.",
          "Static RAM is dominated by `2 × MAX_PACKET_SIZE` plus `QUEUE_DEPTH × (MAX_PACKET_SIZE + 32)`.",
          "Session keys are zeroized by `popopx_deinit`; queued payloads are encrypted at rest by the port adapter.",
        ],
      },
      { type: "h2", text: "Rust wrapper" },
      {
        type: "p",
        text: "The `popopx-embedded` crate is a `no_std` wrapper over the same core. Enable `alloc` for the Linux adapter, and `defmt` for embedded logging. The safe API encodes topics as `&str` and payloads as `&[u8]`, and refuses to construct a context without a `Port` implementation.",
      },
      {
        type: "code",
        lang: "rust",
        title: "main.rs",
        code: `#![no_std]
use popopx_embedded::{Config, Context, Port, PublishFlags};

fn run<P: Port>(port: P) -> Result<(), popopx_embedded::Error> {
    let mut ctx = Context::new(Config::lite(), port)?;
    ctx.authorize_from_store()?;
    ctx.subscribe("plant/tank/setpoint", |msg| {
        // topic, payload and scopes are validated before this closure runs
        handle_setpoint(msg.payload());
    })?;
    ctx.connect("popx://edge.lan:7443", 4_000)?;

    loop {
        ctx.publish("plant/tank/level", &level(), PublishFlags::STORE_FORWARD)?;
        ctx.poll(1_000);
    }
}
`,
      },
      { type: "h2", text: "Porting contract" },
      {
        type: "list",
        items: [
          "Implement `rng_bytes`, `monotonic_ms`, `link_send`, `link_recv`, `store_read`, `store_write` and `log`.",
          "The RNG must be a CSPRNG backed by hardware entropy; a PRNG seeded with a timestamp is not conformant.",
          "`store_write` must be atomic at the record level or report failure; the core never assumes partial writes succeeded.",
          "The link adapter must never block inside `link_send`; queue inside the adapter and report backpressure.",
          "Run the T1–T7 suite on real hardware before publishing a conformance claim.",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "04",
    title: "Handshake, key storage & anti-replay",
    subtitle: "Where private keys live, how sessions die, and why replays fail.",
    readTime: "10 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "This chapter is the operational security guide: how keys are generated, stored and rotated; how the handshake transcript is bound; and how replay and revocation are enforced when the network is hostile or absent.",
      },
      { type: "h2", text: "Key hierarchy" },
      {
        type: "table",
        head: ["Key", "Lives on", "Lifetime", "Compromise impact"],
        rows: [
          ["Owner key (Ed25519)", "Phone secure element", "Long-lived, rotated on demand", "Attacker can mint grants and CRLs for the fleet"],
          ["Owner recovery key", "Offline / paper or hardware", "Long-lived", "Used to re-sign a new CRL and owner key"],
          ["Device identity key (Ed25519)", "Device secure store", "Device lifetime", "One device impersonated; revoke via CRL"],
          ["Noise static key (X25519)", "Device + grant", "Device lifetime", "One device impersonated until CRL epoch bump"],
          ["Session keys", "RAM only", "≤ 24 h or 2^20 messages", "One session exposed; forward secrecy protects history"],
          ["Edge pin", "Device provisioning data", "Until edge rotation", "MITM to a fake edge until re-pin"],
        ],
      },
      { type: "h2", text: "Provisioning sequence" },
      {
        type: "list",
        ordered: true,
        items: [
          "The device generates its Ed25519 + X25519 keypairs locally, inside secure storage.",
          "It derives the device ID and builds a QR payload containing only public bindings and a one-time nonce.",
          "The owner scans the code in `POPOPX Chat`; the phone displays the requested scopes and transports.",
          "The owner approves; the phone signs the `POPOPX_AUTHORIZATION` grant with the owner key.",
          "The signed grant returns over QR (small grants), BLE or the local edge. The device verifies and stores it.",
          "Optionally, the device signs the nonce to prove possession of the private key to the phone before the grant is finalized.",
        ],
      },
      {
        type: "code",
        lang: "json",
        title: "pairing payload",
        code: `popopx://pair?v=1
  &id=POPX-7F2C-9A31-B4E8-D05C
  &pk=9tK0…Qe4
  &x=5mQ2…b1A
  &n=7c2b91d0a4e8
  &caps=wifi,ble
`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "The QR contains no secrets",
        text: "Only public keys and a nonce are encoded. Anyone can read the code; only the owner key can turn it into an authorization.",
      },
      { type: "h2", text: "Secure storage per platform" },
      {
        type: "table",
        head: ["Platform", "Mechanism", "Notes"],
        rows: [
          ["ESP32-S3 / P4", "eFuse key blocks + flash encryption + NVS namespace", "Generate keys after enabling Secure Boot v2 and flash encryption; never in a factory image"],
          ["STM32H5", "TrustZone secure partition + OBKeys", "Non-secure application calls the secure port API; keys never enter the non-secure world"],
          ["nRF54 / nRF53", "CryptoCell / KMU", "Keys stay in the key management unit; the CPU sees handles"],
          ["RP2350", "OTP + secure boot", "No dedicated key vault; pair with an external secure element for Full profile"],
          ["ARM64 Linux", "TPM 2.0 sealed blob or root-owned 0600 file", "TPM binding is required for the Full profile; file-only is Lite"],
          ["ATECC608", "Secure element, I2C", "Ed25519 sign/verify inside the element; X25519 via ECDH command"],
        ],
      },
      { type: "h2", text: "Secure Boot binding" },
      {
        type: "p",
        text: "The identity is only as trustworthy as the firmware that uses it. PECS-Full requires the device to bind its identity to the boot state and to publish a short attestation statement during provisioning.",
      },
      {
        type: "list",
        items: [
          "Measure the boot chain and store the digest in a secure register (or have the secure element sign it).",
          "The port exposes `popopx_boot_state()`; the core includes it in the grant request and in the handshake prologue.",
          "If the boot state changes, the edge may require a re-provisioning or a firmware update grant.",
          "Do not treat boot-state binding as full remote attestation; it proves the boot path, not arbitrary application behavior.",
        ],
      },
      { type: "h2", text: "Noise_XX in detail" },
      {
        type: "table",
        head: ["Message", "Payload", "Security property"],
        rows: [
          ["→ e", "32-byte ephemeral public key + anti-DoS ticket", "Cheap to verify, hides identity"],
          ["← e, ee, s, es", "Ephemeral + encrypted static + DH mixes", "Responder authenticated; forward secrecy from ee"],
          ["→ s, se", "Encrypted static + DH mixes", "Initiator authenticated; transcript bound"],
        ],
      },
      {
        type: "p",
        text: "The prologue is fixed for the deployment: `POPOPX-EMBEDDED_v1` plus the edge's public key pin and the device's CRL epoch. Mixing the epoch into the prologue means a session established under an old revocation state cannot be replayed after the epoch advances.",
      },
      {
        type: "code",
        lang: "c",
        title: "session binding",
        code: `noise_prologue_t p = {
    .protocol = "POPOPX-EMBEDDED_v1",
    .edge_pin = edge_public_key,      /* 32 bytes, provisioned */
    .crl_epoch = popopx_crl_epoch(ctx),
    .boot_digest = popopx_boot_state(),
};
NoiseXX_Initialize(&hs, &p);
/* Handshake hash now commits to protocol, pin, epoch and boot state. */
`,
      },
      { type: "h2", text: "Replay protection" },
      {
        type: "p",
        text: "Every frame carries a 64-bit sequence number per direction. The receiver keeps a 1024-bit bitmap of accepted sequences plus a high-water mark. A frame at or below the window edge is dropped; a frame inside the window with its bit set is a replay. Sequence state is persisted atomically with the queue so a power cut cannot reopen an old window.",
      },
      {
        type: "code",
        lang: "c",
        title: "replay.c",
        code: `/* Returns POPX_E_REPLAY for duplicates, POPX_OK for fresh frames. */
popopx_status_t replay_check(popopx_replay_t *w, uint64_t seq)
{
    if (seq > w->high) {
        uint64_t shift = seq - w->high;
        if (shift >= POPOPX_REPLAY_WINDOW)
            memset(w->bits, 0, sizeof w->bits);
        else
            bitmap_shift_left(w->bits, shift);
        w->bits[0] |= 1;                 /* mark the new high-water mark */
        w->high = seq;
        return POPX_OK;
    }
    uint64_t back = w->high - seq;
    if (back >= POPOPX_REPLAY_WINDOW)
        return POPX_E_REPLAY;
    if (w->bits[back >> 6] & (1ull << (back & 63)))
        return POPX_E_REPLAY;
    w->bits[back >> 6] |= 1ull << (back & 63);
    return POPX_OK;
}
`,
      },
      { type: "h2", text: "Revocation via CRL" },
      {
        type: "p",
        text: "A CRL is a signed statement: epoch, issue time, entries. Each entry is 48 bytes (device-ID prefix, public-key hash, revoked-at, reason, reserved). A CRL with 64 entries fits inside the 4 KiB cache recommended for the edge.",
      },
      {
        type: "code",
        lang: "json",
        title: "CRL envelope",
        code: `{
  "v": 1,
  "type": "POPOPX_CRL",
  "epoch": 42,
  "issued_at": "2026-12-06T09:02:11Z",
  "entries": [
    { "id": "POPX-7F2C-…", "key_sha256": "…", "revoked_at": "…", "reason": "device-lost" }
  ],
  "owner_public_key": "ed25519:…",
  "signature": "ed25519:…"
}
`,
      },
      {
        type: "list",
        items: [
          "Old epochs are rejected; a CRL cannot be rolled back to un-revoke a device.",
          "Devices cache the CRL; a new epoch is accepted only if it verifies and is newer.",
          "The edge enforces the CRL at handshake; a device with a matching entry is refused before payloads.",
          "Offline devices learn about revocation at their next contact with the edge or a sibling carrying a newer epoch.",
        ],
      },
      { type: "h2", text: "Rotation and recovery" },
      {
        type: "list",
        ordered: true,
        items: [
          "Rotate the owner key on a schedule or after any suspected compromise; the new key signs a fresh CRL and re-grants devices.",
          "Rotate a device key by provisioning a new identity and revoking the old one in the same CRL epoch.",
          "Keep the recovery key offline. It exists to re-establish authority, not for daily signing.",
          "If the phone is lost, use the recovery key to sign a new owner key and bump the epoch; the fleet converges on next contact.",
        ],
      },
      { type: "h2", text: "Physical attack limits" },
      {
        type: "list",
        items: [
          "Without a secure element, flash extraction defeats key confidentiality; document this in your threat model.",
          "Secure boot + flash encryption raise the cost substantially but do not stop decapping or fault injection.",
          "Debug ports must be permanently disabled in production; OBKey and eFuse provisioning must happen before field deployment.",
          "A stolen device can still use cached local data until the CRL reaches it; encrypt at rest when that matters.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "Hardening checklist",
        text: "Secure Boot on, debug port off, keys generated on-device, grant scopes minimal, CRL epoch monitored, owner key in a secure element, recovery key offline, T1–T7 green on the exact firmware you ship.",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "05",
    title: "Troubleshooting & resource benchmarks",
    subtitle: "What breaks, why, and the measured cost of every profile.",
    readTime: "8 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "Most deployment failures are configuration errors, not cryptography. This chapter starts with the fastest checks, then documents the measured footprint of release 1.0.0 across the reference ports.",
      },
      { type: "h2", text: "First ten minutes" },
      {
        type: "list",
        ordered: true,
        items: [
          "Confirm the device has a provisioned grant: `popopx_crl_epoch()` must be non-zero and `popopx_authorize()` must return `POPX_OK`.",
          "Check the clock. An unset RTC can make a valid grant look expired; PECS clamps, never extends, expiry.",
          "Check the link MTU. A 512-byte sealed frame plus framing does not fit in a 20-byte BLE ATT payload without fragmentation.",
          "Read the last error from `popopx_last_error()` and the port log before changing anything else.",
          "If two devices share an ID, suspect a cloned flash image, not a crypto bug.",
        ],
      },
      { type: "h2", text: "Error codes" },
      {
        type: "table",
        head: ["Code", "Likely cause", "Fix"],
        rows: [
          ["`POPX_E_AUTH`", "Grant expired, wrong subject, missing scope", "Re-provision; verify the scope name against the topic"],
          ["`POPX_E_REVOKED`", "Device in the active CRL epoch", "Remove the entry with a new signed CRL or provision a new identity"],
          ["`POPX_E_REPLAY`", "Sequence state lost or a replayed frame", "Ensure the queue and replay state are persisted atomically"],
          ["`POPX_E_HANDSHAKE`", "Edge pin mismatch, prologue mismatch", "Re-pin the edge key; check the boot state and CRL epoch"],
          ["`POPX_E_QUEUE_FULL`", "Offline longer than the queue capacity", "Increase depth or mark telemetry lossy"],
          ["`POPX_E_PKT_SIZE`", "Payload larger than `MAX_PACKET_SIZE`", "Raise the macro or fragment at the application layer"],
          ["`POPX_E_NOMEM`", "Buffers smaller than the config envelope", "Size RX/TX at 2× packet size, queue at depth × packet"],
        ],
      },
      { type: "h2", text: "Symptom → cause" },
      {
        type: "table",
        head: ["Symptom", "Likely cause"],
        rows: [
          ["Handshake works once, then fails after reboot", "Replay state persisted but sequence counter reset"],
          ["Every second frame is dropped on BLE", "Two connections share one sequence stream"],
          ["Edge reports unknown device after a reflash", "Device key regenerated; the old grant no longer matches"],
          ["Grant works on Wi-Fi but not on CAN", "Transport not listed in the grant's `transports`"],
          ["Revocation takes effect in the lab but not on site", "Offline device has not seen the newer CRL epoch"],
          ["Linux gateway fills its disk", "Queue TTL disabled or metrics flooding the log file"],
        ],
      },
      { type: "h2", text: "Benchmarks" },
      {
        type: "p",
        text: "Release 1.0.0, `-Os`, software ChaCha20-Poly1305 and Ed25519 (ref10), radio stacks excluded. Flash and RAM are the default sensor profile: CRL + persistent queue, 512-byte frames, 24-frame queue, one link.",
      },
      {
        type: "table",
        head: ["Platform", "Clock", "Flash", "RAM", "Handshake", "Throughput"],
        rows: [
          ["ESP32-S3 (Xtensa LX7)", "240 MHz", "61 KiB", "19 KiB", "28 ms", "212 KiB/s"],
          ["ESP32-P4 (RISC-V)", "400 MHz", "63 KiB", "20 KiB", "18 ms", "340 KiB/s"],
          ["STM32H563 (Cortex-M33)", "250 MHz", "58 KiB", "18 KiB", "22 ms", "260 KiB/s"],
          ["nRF52840 (Cortex-M4F)", "64 MHz", "54 KiB", "16 KiB", "88 ms", "41 KiB/s"],
          ["RP2350 (Cortex-M33)", "150 MHz", "56 KiB", "17 KiB", "37 ms", "120 KiB/s"],
          ["Raspberry Pi 5 (Cortex-A76)", "2.4 GHz", "48 KiB", "12 KiB", "3.1 ms", "1.9 MiB/s"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Where the time goes",
        text: "Ed25519 verification dominates the MCU handshake; ChaCha20-Poly1305 dominates throughput. Hardware SHA and AES engines do not help Noise_XX with ChaChaPoly. If the handshake budget is tight, pre-compute the edge pin verification and enable Ed25519 acceleration where the silicon offers it.",
      },
      { type: "h2", text: "Tuning the envelope" },
      {
        type: "list",
        items: [
          "`POPOPX_MAX_PACKET_SIZE` drives both RAM buffers; dropping from 512 to 256 saves about 1 KiB of RAM and 0.5 KiB of flash.",
          "`POPOPX_QUEUE_DEPTH` costs roughly 96 bytes of RAM per frame plus 20 bytes of flash.",
          "`POPOPX_ENABLE_D2D` adds about 14 KiB of flash and 5 KiB of RAM — the single biggest switch.",
          "`POPOPX_ENABLE_CRL` costs about 7 KiB of flash; disabling it is allowed only on devices that never leave a trusted LAN.",
          "`POPOPX_ENABLE_PERSIST_QUEUE` costs about 10 KiB of flash; disabling it means an outage after every reboot.",
        ],
      },
      { type: "h2", text: "Logging" },
      {
        type: "code",
        lang: "c",
        title: "port_log.c",
        code: `/* Route core logs through your platform logger. Never log keys or payloads. */
void popopx_port_log(popopx_log_level_t level, const char *tag,
                     const char *fmt, ...)
{
    if (level > POPOPX_LOG_LEVEL) return;
    va_list ap;
    va_start(ap, fmt);
    esp_log_writev(ESP_LOG_INFO, tag, fmt, ap);
    va_end(ap);
}
`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "Do not log secrets",
        text: "The core redacts key material, but application code can still leak a grant body. Audit log statements before shipping; production builds should default to level 1.",
      },
      { type: "h2", text: "Where to get help" },
      {
        type: "list",
        items: [
          "Open an issue with the platform, SDK tag, profile and the output of `popopx_diagnostics()`.",
          "Attach the T1–T7 results if the failure is cryptographic; attach a logic analyser capture if it is a link issue.",
          "For commercial integrations, the conformance suite repository is the source of truth — not forum snippets.",
        ],
      },
    ],
  },
];
