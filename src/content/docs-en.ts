import type { DocChapter } from "./types";
import { SDK_MANIFEST, formatKiB } from "./generated/sdk-manifest";

const V = SDK_MANIFEST.sdk.version;
const P = SDK_MANIFEST.protocol;
const MP = SDK_MANIFEST.mobile_profile;
const HM = SDK_MANIFEST.hardware_matrix;
const HOST_INTEROP = HM.evidence.host_tests.find((suite) => suite.suite === "test_interop");
const HOST_PROFILE = HM.evidence.host_tests.find((suite) => suite.suite === "test_ble_profile");

export const docsEn: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
    group: "concepts",
    title: "Architecture whitepaper",
    subtitle: "Identity on the phone, verification on the device, the Edge optional.",
    readTime: "9 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "POPOPX Embedded is a C11 SDK for giving small devices their own Ed25519 identity and letting them talk directly, with no broker and no cloud account. This chapter describes the roles, the bytes they exchange, and what the optional Edge can and cannot do.",
      },
      {
        type: "callout",
        tone: "info",
        title: "Design thesis",
        text: "A device network should keep working with no internet connection and no vendor service, while every device still has a distinct, revocable identity. Authority belongs to the owner, not to a relay.",
      },
      { type: "h2", text: "Three roles, not three tiers" },
      {
        type: "p",
        text: "The topology is often drawn as three tiers, but operationally it is three roles. Only the first is a root of trust.",
      },
      {
        type: "table",
        head: ["Role", "Runs on", "Holds", "Required at runtime?"],
        rows: [
          [
            "Identity wallet",
            "Owner phone (`POPOPX Chat`)",
            "Owner Ed25519 key, policy, revocation epoch",
            "No — needed to issue or revoke credentials",
          ],
          [
            "Optional Edge",
            "LAN host or ESP32-class board",
            "Route table, RX ring, any app-level CRL cache",
            "No — an optional local relay if your application needs range or store-and-forward",
          ],
          [
            "Device",
            "MCU or edge Linux",
            "Device Ed25519 seed, pinned trust anchor, own credential",
            "Yes — it verifies peers and payloads locally",
          ],
        ],
      },
      {
        type: "p",
        text: "The phone signs a **PC credential** for a device. The credential names the device public key as `subject`, carries capability bits and a validity window, and is signed by the owner key. The device persists it and presents it during connection setup. No online lookup is involved.",
      },
      { type: "h2", text: "What Direct D2D changes" },
      {
        type: "p",
        text: "Two devices that hold valid credentials can connect with no Edge in the path. They run Noise XX over any link that carries whole frames — UART, BLE, CAN, IP — exchange their credentials, and then seal payloads in the 34-byte PECS frame. Direct D2D is the default path in the examples; the Edge is an optimization, not a dependency.",
      },
      {
        type: "list",
        items: [
          "**Range and store-and-forward (app-level):** an Edge application can hold frames for a sleeping node and bridge two link types. The SDK router calls the next link immediately and does not buffer for a down link.",
          "**CRL cache (app-level):** an Edge application can carry a signed revocation list to devices that are rarely online. The SDK defines the CRL format and verification, not a distribution channel.",
          "**No new authority:** the Edge has no key that can issue credentials or forge device signatures.",
          "**Graceful absence:** if the Edge disappears, already-paired devices continue to talk directly.",
        ],
      },
      { type: "h2", text: "What the Edge can see" },
      {
        type: "p",
        text: "A relay must read the routing header. That header exposes source and destination node IDs, frame type, TTL and sequence number. The payload stays sealed end to end: with `PECS_FRAME_FLAG_ENCRYPTED`, the relay sees ciphertext and the Poly1305 tag, not plaintext.",
      },
      {
        type: "table",
        head: ["Visible to Edge", "Not visible to Edge"],
        rows: [
          ["34-byte header fields needed for forwarding", "Plaintext topic and payload"],
          ["Frame timing, sizes and link metadata", "Noise session keys"],
          ["The signed CRL blob it caches", "Owner or device private keys"],
        ],
      },
      {
        type: "p",
        text: "The Edge is therefore a metadata observer and an availability dependency, not a trust anchor. A compromised Edge can drop or delay traffic; it cannot mint an identity or decrypt an end-to-end payload.",
      },
      { type: "h2", text: "Identity derivation" },
      {
        type: "p",
        text: "A device identity is an Ed25519 key pair. The same 32-byte seed derives the X25519 static key used by Noise through the birational map, so there is one secret to persist, not two. The node ID in the D2D header is a stable 64-bit value derived from the public key, not a secret.",
      },
      {
        type: "code",
        lang: "c",
        title: "identity and credential",
        code: `popopx_identity id;
popopx_credential cred;
uint8_t cred_buf[PECS_CRED_MAX_SIZE];
size_t cred_len = 0;

popopx_identity_generate(&id);

memset(&cred, 0, sizeof(cred));
memcpy(cred.subject, id.pub, 32);
cred.capabilities = PECS_CAP_MESSAGE | PECS_CAP_ROUTE;
cred.serial = 1;
cred.not_after = 0;                 /* 0 = no expiry */
popopx_credential_issue(&owner, &cred, cred_buf, sizeof(cred_buf),
                        &cred_len);`,
      },
      { type: "h2", text: "Failure modes" },
      {
        type: "table",
        head: ["Failure", "Effect", "Recovery"],
        rows: [
          ["Phone offline", "No new pairings or revocations", "Existing credentials keep working until expiry"],
          ["Edge offline", "No relay path; D2D still works", "Reconnect directly or restore the relay"],
          ["Stale CRL", "Policy decides: reject or fail open", "Set `crl_max_age_s` and `fail_closed` deliberately"],
          ["Wrong device clock", "Validity and CRL freshness checks misbehave", "Set time before connecting, or use `now_s = 0` only where the header allows it"],
          ["Lost device", "Its credential remains valid until revoked", "Issue a CRL entry for subject + serial and deliver it"],
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "It is not a cloud replacement",
        text: "The SDK does not provide NAT traversal, a global message broker, over-the-air updates or remote attestation. It provides identity, authenticated sessions, authorization and revocation primitives. Product-level availability is still your design.",
      },
      { type: "h2", text: "Deliberately out of scope" },
      {
        type: "list",
        items: [
          "No hidden secure-element driver: `popopx_storage` and `popopx_signer` are interfaces you bind to your board.",
          "No CRL distribution service: the SDK verifies and stores a signed list, but the transport is application-defined.",
          "No anonymity network: node IDs are stable and visible to relays.",
          "No provisioning cloud: pairing is a local URI exchange between phone and device.",
        ],
      },
      { type: "rule" },
      {
        type: "p",
        text: "Read the next chapter for the byte layout, then the API chapter for the exact C entry points. The security chapter states the boundaries without marketing language.",
      },
    ],
  },
  {
    id: "pecs",
    number: "02",
    group: "concepts",
    title: `PECS v${V} wire format`,
    subtitle: "Frames, Noise messages, control payloads, credentials, CRLs and pairing URIs — unchanged from v1.2 on the wire.",
    readTime: "13 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "PECS is a header-defined wire contract. “Compatible” means the same bytes on the wire and the same verification rules, not membership in a logo program. All multi-byte fields below are little-endian unless stated otherwise.",
      },
      { type: "h2", text: "D2D frame header" },
      {
        type: "table",
        head: ["Offset", "Size", "Field", "Notes"],
        rows: [
          ["0", "1", "magic 'P'", "ASCII 0x50"],
          ["1", "1", "magic 'X'", "ASCII 0x58"],
          ["2", "1", "version", "1"],
          ["3", "1", "type", "1 = DATA, 2 = CONTROL"],
          ["4", "1", "flags", "bit0 = ENCRYPTED; bit1 = REKEY (v1.2)"],
          ["5", "1", "ttl", "decremented by relays"],
          ["6", "2", "reserved", "must be zero"],
          ["8", "8", "src", "source node ID"],
          ["16", "8", "dst", "destination; all-ones = broadcast"],
          ["24", "8", "seq", "session transport sequence when encrypted"],
          ["32", "2", "plen", "payload length; must equal frame length - 34"],
          ["34", "N", "payload", "ciphertext || 16-byte tag when encrypted"],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_d2d.h",
        code: `typedef struct popopx_d2d_frame {
    uint8_t type;
    uint8_t flags;
    uint8_t ttl;
    uint64_t src;
    uint64_t dst;
    uint64_t seq;
    uint16_t payload_len;
    const uint8_t *payload;
} popopx_d2d_frame;

size_t popopx_d2d_header_write(uint8_t hdr[PECS_D2D_HEADER_SIZE],
                               const popopx_d2d_frame *frame);
int popopx_d2d_parse(popopx_d2d_frame *frame,
                     const uint8_t *buf, size_t len);`,
      },
      {
        type: "callout",
        tone: "info",
        title: "The TTL byte is not authenticated",
        text: "The AEAD associated data is the full 34-byte header with the TTL byte at offset 5 zeroed on both ends. Relays may decrement TTL without invalidating the tag. Every other header byte is bound to the ciphertext.",
      },
      {
        type: "table",
        head: ["Constant", "Default", "Meaning"],
        rows: [
          ["`PECS_D2D_HEADER_SIZE`", `${P.frame_header_bytes}`, "frozen header size"],
          ["`PECS_MAX_FRAME_SIZE`", `${P.frame_max_bytes}`, "whole frame, header included"],
          ["`PECS_MAX_PAYLOAD`", `${P.payload_max_bytes}`, `${P.frame_max_bytes} - ${P.frame_header_bytes}`],
          ["`PECS_MAX_ENCRYPTED_PAYLOAD`", `${P.plaintext_max_bytes}`, `${P.payload_max_bytes} - ${P.session_seq_len}-byte seq - ${P.aead_tag_len}-byte tag`],
          ["`PECS_REPLAY_WINDOW`", `${P.replay_window}`, "sliding replay bitmap"],
          ["`PECS_MAX_ROUTES`", `${P.max_routes}`, "router route table"],
          ["`PECS_MAX_LINKS`", `${P.max_links}`, "router link callbacks"],
          ["`PECS_RX_QUEUE_BYTES`", `${P.rx_queue_bytes}`, "router RX ring"],
          ["`PECS_MAX_TTL`", `${P.max_ttl}`, "initial hop budget"],
          ["`PECS_BCAST_DEDUP_SLOTS`", `${P.bcast_dedup_slots}`, "broadcast dedup slots"],
          ["`PECS_ROUTE_ADVERTISE_MS`", `${P.advertise_interval_ms}`, "route-advert cadence; 0 disables"],
          ["`PECS_OTA_MAX_PUBLISHERS`", `${P.ota_max_publishers}`, "pinned publisher keys per OTA begin"],
          ["`PECS_REKEY_TOMBSTONE_FRAMES`", `${P.rekey_tombstone_frames}`, "old-key frames tolerated after a switch"],
          ["`PECS_QUEUE_OVERFLOW_POLICY`", P.queue_overflow_policy, "router RX ring; DROP_OLDEST is single-threaded only"],
        ],
      },
      { type: "h2", text: "v1.2 control payloads" },
      {
        type: "p",
        text: "v1.2 extends the CONTROL frame without touching the 34-byte header or the DATA path. The payload starts with a kind byte:",
      },
      {
        type: "list",
        items: [
          "`POPOPX_CTRL_HANDSHAKE` (0x01) and `POPOPX_CTRL_CREDENTIAL` (0x02) carry the high-level handle's handshake and credential exchange.",
          "`POPOPX_CTRL_REKEY` (0x03) opens and closes a rekey round; the frames themselves set `PECS_FRAME_FLAG_REKEY` (0x02).",
          "`PECS_CTRL_ROUTE_ADVERTISE` (82, ASCII “R”) is a router advertisement: version 1, a count byte, then 9-byte entries of destination node ID (u64 LE) and metric (u8). Entry 0 is always the sender's own node ID with metric 0, so neighbours learn the first hop without an extra lookup.",
        ],
      },
      {
        type: "p",
        text: "Adverts go out as broadcast CONTROL frames on every link, at most once per `PECS_ROUTE_ADVERTISE_MS`, and rebroadcasts are deduplicated over `PECS_BCAST_DEDUP_SLOTS` entries. A rekey round switches keys immediately; frames sealed under the old key are accepted for at most `PECS_REKEY_TOMBSTONE_FRAMES` per direction before the session fails closed.",
      },
      { type: "h2", text: "Noise handshake" },
      {
        type: "p",
        text: "The suite is `Noise_XX_25519_ChaChaPoly_SHA256` with an empty prologue. Handshake message sizes are fixed:",
      },
      {
        type: "table",
        head: ["Message", "Size", "Contents"],
        rows: [
          ["m1 ->", `${P.handshake_m1_bytes} B`, "initiator ephemeral key"],
          ["m2 <-", `${P.handshake_m2_bytes} B`, "responder ephemeral + encrypted static"],
          ["m3 ->", `${P.handshake_m3_bytes} B`, "encrypted initiator static + payload"],
          ["bind", `${P.bind_bytes} B`, `0xB7 || Ed25519 public key (32) || signature (${P.sig_len})`],
        ],
      },
      {
        type: "p",
        text: "After the three Noise messages, each side sends a 97-byte bind packet signed with its Ed25519 identity key. The bind ties the Noise static key to the long-term identity that appears in the credential. Payloads are accepted only after both binds verify.",
      },
      { type: "h2", text: "PC credential" },
      {
        type: "p",
        text: `A PC credential is a compact, issuer-signed grant. The fixed header is ${P.credential_header_bytes} bytes; the label adds 0–${P.credential_max_label} bytes; the Ed25519 signature adds ${P.sig_len}. Total size is ${P.credential_min_bytes}–${P.credential_max_bytes} bytes.`,
      },
      {
        type: "table",
        head: ["Field", "Size", "Notes"],
        rows: [
          ["magic", "2", "“PC”"],
          ["version + flags", "2", "version 1; bit0 = SELF_ISSUED"],
          ["capabilities", "2", "u16 mask"],
          ["reserved", "2", "zero"],
          ["serial", "8", "u64"],
          ["not_before / not_after", "16", "i64 unix seconds; 0 = no expiry"],
          ["issuer key", "32", "Ed25519"],
          ["subject key", "32", "Ed25519"],
          ["label_len + label", "1 + N", `UTF-8, N ≤ ${P.credential_max_label}`],
          ["signature", `${P.sig_len}`, `over bytes [0, ${P.credential_header_bytes}+N)`],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "verify against a pinned anchor",
        code: `popopx_credential cred;
int rc = popopx_credential_verify(&cred, buf, len,
                                  trust_anchor,   /* required, non-NULL */
                                  now_s);
if (rc == POPOPX_OK) {
    uint16_t caps = popopx_credential_effective_caps(&cred, local_policy);
    if (popopx_credential_permits(&cred, PECS_CAP_MESSAGE,
                                  local_policy))
        accept_peer();
}`,
      },
      {
        type: "list",
        items: [
          "The trust anchor is mandatory. Passing NULL is rejected; enforcement is not optional.",
          "A self-issued credential is accepted only when issuer, subject and anchor are the same key.",
          "Effective capabilities are credential bits filtered through the local policy mask.",
          "Delegation is attenuated: the child must be signed by the parent subject, use a subset of capabilities and stay inside the parent window.",
        ],
      },
      { type: "h2", text: "PR revocation list" },
      {
        type: "p",
        text: `A CRL is a signed list, not a server call. It is ${P.crl_header_bytes} bytes of header, ${P.crl_entry_bytes} bytes per entry and a ${P.sig_len}-byte signature. At the default ${P.crl_max_entries} entries the in-memory struct is ${P.crl_struct_bytes} bytes.`,
      },
      {
        type: "table",
        head: ["Offset", "Field", "Notes"],
        rows: [
          ["0", "magic “PR” + version + flags", "4 bytes"],
          ["4", "epoch", "u32, strictly increasing"],
          ["8", "issued_at", "i64 unix seconds"],
          ["16", "ttl_s", "u32, 0 = no issuer expiry"],
          ["20", "count", `u32, ≤ ${P.crl_max_entries} by default`],
          ["24", "issuer key", "32 bytes"],
          [`${P.crl_header_bytes}`, "entries", `subject(32) || serial(u64), ${P.crl_entry_bytes} bytes each`],
          [`${P.crl_header_bytes}+${P.crl_entry_bytes}n`, "signature", `${P.sig_len} bytes over header + entries`],
        ],
      },
      {
        type: "list",
        items: [
          "An entry with serial 0 revokes every serial of that subject.",
          "`popopx_crl_store` rejects an update unless the new epoch is strictly greater than the stored one.",
          "`popopx_crl_load` returns `valid = 0` on a missing or stale list when fail-open is chosen.",
          "`now_s = 0` disables the time policy for targets without an RTC; signature and anchor checks still run.",
        ],
      },
      { type: "h2", text: "Pairing offer" },
      {
        type: "p",
        text: "Pairing moves three short URIs over any text bearer: a QR code, a BLE characteristic or a chat message. The offer is 121 bytes:",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_pairing.h",
        code: `/* off  size  field
 * 0    1     magic 0xB8
 * 1    32    device Ed25519 public key
 * 33   16    nonce
 * 49   8     not_after (i64 LE, 0 = no expiry)
 * 57   64    signature over label32 || bytes [0, 57)
 */
#define PECS_PAIR_OFFER_LEN 121
#define PECS_PAIR_URI_PREFIX "popopx://pair?v=1&d="
#define PECS_PAIR_CRED_PREFIX "popopx://cred?v=1&c="`,
      },
      {
        type: "p",
        text: "The offer signature covers the 32-byte label `POPOPX-PECS-PAIR-v1` zero-padded, followed by the signed prefix. The phone responds with a credential URI signed by the owner key. The device accepts it only when the issuer equals its pinned anchor.",
      },
      {
        type: "callout",
        tone: "success",
        title: "One contract, overridable budgets",
        text: "The sizes above are defaults guarded by `#ifndef` in `pecs_config.h`. You may lower frame, queue and route budgets at compile time, but the 34-byte header layout and the verification rules do not change.",
      },
    ],
  },
  {
    id: "api",
    number: "03",
    group: "api",
    title: "C API and integration",
    subtitle: "The high-level popopx.h flow and the low-level PECS entry points.",
    readTime: "16 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "The SDK has two layers. `popopx.h` drives identity, pairing, sessions and topics with a small event loop. The `pecs_*.h` headers expose frames, credentials, revocation and pairing directly when you need to own the scheduling.",
      },
      { type: "h2", text: "Headers" },
      {
        type: "table",
        head: ["Header", "Purpose"],
        rows: [
          ["`popopx/popopx.h`", "High-level context, config, authorization gate, connect, publish, subscribe, poll, stats"],
          ["`popopx/pecs.h`", "Umbrella for the low-level PECS modules"],
          ["`popopx/pecs_d2d.h`", "34-byte frame codec and multi-hop router"],
          ["`popopx/pecs_session.h`", "Noise XX session and AEAD seal/open"],
          ["`popopx/pecs_credential.h`", "Issue, verify and delegate PC credentials"],
          ["`popopx/pecs_revocation.h`", "Sign, verify, store and load PR lists"],
          ["`popopx/pecs_pairing.h`", "0xB8 offer and URI exchange"],
          ["`popopx/pecs_ota.h`", "PXFW envelope, streaming verifier, publisher pinning"],
          ["`popopx/pecs_ringbuf.h`", "Lock-free SPSC rings and the overflow policy"],
          ["`popopx/transport.h`", "One-function transport seam; the BLE GATT Mobile Profile bridges ship as reference"],
          ["`popopx/secure_storage.h`", "`popopx_storage`, `popopx_signer` and `popopx_identity_provider` interfaces"],
        ],
      },
      { type: "h2", text: "High-level lifecycle" },
      {
        type: "code",
        lang: "c",
        title: "node.c",
        code: `#include "popopx/popopx.h"

static popopx_identity id;
static popopx h;

int node_start(const popopx_transport *transport,
               popopx_storage *storage,
               const uint8_t issuer_pub[32])
{
    popopx_pal_set(popopx_pal_posix());
    if (popopx_identity_generate(&id) != POPOPX_OK)
        return -1;

    popopx_config cfg = {
        .identity = &id,
        .transport = transport,
        .storage = storage,
        .trust_anchor = issuer_pub,
        .policy_caps = PECS_CAP_MESSAGE,
        .crl_max_age_s = 7 * 24 * 3600,
        .fail_closed = 1,
        .link = 0,
    };
    return popopx_init(&h, &cfg);
}`,
      },
      {
        type: "list",
        ordered: true,
        items: [
          "`popopx_init` validates the config and binds identity, transport, storage and policy.",
          "`popopx_pair` publishes an offer and consumes the credential URI through a `popopx_pair_bearer`.",
          "`popopx_connect` runs Noise XX, both 97-byte binds and credential verification for a peer.",
          "`popopx_publish` writes the topic header inside the ciphertext and sends one sealed frame.",
          "`popopx_subscribe` records a topic filter for incoming events.",
          "`popopx_poll` returns `PEER_UP`, `MESSAGE` or `PEER_DOWN`; the payload pointer is valid until the next poll.",
        ],
      },
      {
        type: "p",
        text: "Across v1.1.1 and v1.2, `popopx_config` carries three time hooks: the legacy wall clock `time()` (unix seconds), the preferred `time_info()` callback that also declares clock trust, and the monotonic `time_ms()` used for deadlines. Set `session_timeout_ms` only together with `time_ms()`; `popopx_init` rejects a deadline without the clock it needs (`POPOPX_ERR_TIME`) and rejects `fail_closed` without storage or an anchor (`POPOPX_ERR_NOTFOUND`).",
      },
      {
        type: "p",
        text: "v1.1.1 makes the wall clock's trust level explicit. Only `POPOPX_TIME_RTC` and `POPOPX_TIME_TRUSTED` feed wall time into credential and CRL checks; `POPOPX_TIME_NONE`, `POPOPX_TIME_UPTIME` and a failing callback yield `now_s = 0`, so credential windows are still applied literally rather than checked against a made-up date.",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/popopx.h",
        code: `typedef enum popopx_time_source {
    POPOPX_TIME_NONE = 0,    /* no clock                                   */
    POPOPX_TIME_UPTIME = 1,  /* monotonic since boot, not a wall clock     */
    POPOPX_TIME_RTC = 2,     /* unauthenticated wall clock                 */
    POPOPX_TIME_TRUSTED = 3  /* authenticated or externally anchored clock */
} popopx_time_source;

typedef struct popopx_time_info {
    int64_t unix_s;         /* unix seconds; 0 = unknown                   */
    uint32_t source;        /* popopx_time_source                          */
    uint32_t uncertainty_s; /* advisory error bound, 0 = unspecified       */
} popopx_time_info;

/* popopx_config gains: */
int (*time_info)(void *ctx, popopx_time_info *info); /* preferred clock */
void *time_info_ctx;`,
      },
      {
        type: "code",
        lang: "c",
        title: "pair and connect",
        code: `static int qr_publish(void *ctx, const char *uri);
static int qr_receive(void *ctx, char *uri, size_t cap,
                      uint32_t timeout_ms);

static const popopx_pair_bearer qr = {
    .publish = qr_publish,
    .receive = qr_receive,
};

int node_pair(void)
{
    return popopx_pair(&h, &qr, 120000);
}

int node_connect(const uint8_t peer_pub[32])
{
    /* NULL reuses the credential learned during pairing. */
    return popopx_connect(&h, peer_pub, NULL, 0);
}`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "Do not invent a secure-storage type",
        text: "The SDK exposes `popopx_storage` for blobs and `popopx_signer` for signatures. `popopx_identity_storage_t` is the application-owned adapter shape shown on this site, not a symbol exported by the SDK. Implement load/persist/wipe in your board layer.",
      },
      { type: "h2", text: "v1.1.1 authorization gate and diagnostics" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/popopx.h",
        code: `int popopx_authorization_check(popopx *h, const uint8_t *cred_buf,
                               size_t cred_len,
                               const uint8_t peer_pub[PECS_ED25519_PUB_LEN],
                               uint16_t required_caps,
                               popopx_credential *out);

typedef struct popopx_stats_info {
    uint32_t pending_dropped; /* events dropped because the queue was full */
    uint32_t pending_depth;   /* events currently queued                   */
    uint32_t peers_active;    /* peer slots in the ACTIVE state            */
} popopx_stats_info;

int popopx_stats(const popopx *h, popopx_stats_info *out);`,
      },
      {
        type: "list",
        items: [
          "One call runs the full gate: `popopx_credential_verify` against the pinned anchor and the handle's clock, a constant-time `subject == peer_pub` binding (`POPOPX_ERR_CREDENTIAL`), `popopx_credential_permits(required_caps, policy_caps)` (`POPOPX_ERR_AUTH`) and CRL containment.",
          "A verified list rejects a matching `(subject, serial)` entry — serial 0 revokes every serial — with `POPOPX_ERR_AUTH`. When no verified list is available, `fail_closed = 1` returns `POPOPX_ERR_NOTFOUND` instead of authorizing unchecked; fail-open keeps the other checks.",
          "The peer handshake calls the same gate with `PECS_CAP_MESSAGE`, so a revoked device cannot reach `PEER_UP`. `out` receives the decoded credential when non-NULL.",
          "`popopx_stats` reports the pending ring (`POPOPX_MAX_PEERS + 2` entries, 6 with the default four peer slots): a full queue drops its oldest event and increments `pending_dropped`. Treat a rising counter as data loss, not backpressure — frames are pumped into events at receive time so a burst cannot hide in the router ring.",
        ],
      },
      { type: "h2", text: "Low-level D2D path" },
      {
        type: "p",
        text: "When you already own the session and the link, write and parse frames directly. The router can forward frames between links, but it does not create sessions or credentials.",
      },
      {
        type: "code",
        lang: "c",
        title: "seal and inject",
        code: `popopx_d2d_frame f = {
    .type = PECS_FRAME_DATA,
    .flags = PECS_FRAME_FLAG_ENCRYPTED,
    .ttl = PECS_MAX_TTL,
    .src = self_id,
    .dst = peer_id,
    .seq = next_seq,
    .payload_len = (uint16_t)ct_len,
    .payload = ct,
};
uint8_t frame[PECS_MAX_FRAME_SIZE];
popopx_d2d_header_write(frame, &f);
memcpy(frame + PECS_D2D_HEADER_SIZE, ct, ct_len);

/* Local injection uses -1 as the ingress link. */
popopx_router_handle(&router, -1, frame, PECS_D2D_HEADER_SIZE + ct_len);`,
      },
      {
        type: "list",
        items: [
          "`popopx_router_init` must be called on storage that outlives the router; the 8 KiB RX ring is inside the struct.",
          "Register links with `popopx_router_link_set`; a link callback sends one complete frame and returns 0 on success.",
          "`popopx_router_handle` forwards frames not addressed to this node, decrements TTL and never sends a frame back out of its ingress link.",
          "`popopx_router_poll` returns one whole frame addressed to this node or broadcast.",
        ],
      },
      { type: "h2", text: "v1.2 session deadlines and statistics" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_session.h",
        code: `void popopx_session_set_timeout(popopx_session *s, uint32_t timeout_ms,
                                uint64_t now_ms);
int  popopx_session_tick(popopx_session *s, uint64_t now_ms);
void popopx_session_poison(popopx_session *s);
int  popopx_session_poisoned(const popopx_session *s);

typedef struct popopx_session_stats {
    uint32_t tx_frames;
    uint32_t rx_frames;
    uint32_t replay_rejects;
    uint32_t auth_rejects;
    uint32_t timeouts;
    uint32_t poisons;
    uint32_t rekeys;
    uint32_t rekey_stragglers;
} popopx_session_stats;

void popopx_session_get_stats(const popopx_session *s,
                              popopx_session_stats *out);`,
      },
      {
        type: "list",
        items: [
          "Arm the deadline after `popopx_session_init`; every successful handshake step before the peer bind verifies refreshes it. Call `popopx_session_tick` from your periodic context: an expired deadline poisons the session and returns `POPOPX_ERR_TIMEOUT`.",
          "`popopx_session_poison` zeroizes all key material, leaves the phase `FAILED` and is idempotent; `popopx_session_poisoned` reports the state, and later seal/open/read/write calls return `POPOPX_ERR_STATE`.",
          "The counters are cumulative for the session lifetime and are copied out with `popopx_session_get_stats`; `rekey_stragglers` counts frames still accepted under the old key after a switch.",
        ],
      },
      { type: "h2", text: "v1.2 rekeying" },
      {
        type: "p",
        text: "A rekey round keeps the session up while both sides move to fresh keys. Only the Noise initiator starts it.",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_session.h and popopx.h",
        code: `int popopx_session_rekey_seal_start(popopx_session *s, const uint8_t *aad,
                                    size_t aad_len, uint8_t *out,
                                    size_t cap, size_t *out_len,
                                    uint64_t *seq);
int popopx_session_rekey_respond(popopx_session *s, uint64_t seq,
                                 const uint8_t *start_aad, size_t start_aad_len,
                                 const uint8_t *reply_aad, size_t reply_aad_len,
                                 const uint8_t *in, size_t in_len,
                                 uint8_t *out, size_t cap, size_t *out_len,
                                 uint64_t *reply_seq);
int popopx_session_rekey_commit(popopx_session *s);
int popopx_session_rekey_finish(popopx_session *s, uint64_t seq,
                                const uint8_t *aad, size_t aad_len,
                                const uint8_t *in, size_t in_len);
int popopx_session_rekey_abort(popopx_session *s);

int popopx_rekey(popopx *h);   /* one round on every ACTIVE initiator slot */`,
      },
      {
        type: "list",
        items: [
          "The initiator seals a fresh 32-byte salt under the old tx key. The responder replies with its own salt followed by `SHA-256(initiator salt)` and commits only after the reply is sent.",
          "The initiator opens the reply, compares the echo in constant time (`popopx_ct_compare`) and installs the new keys with `popopx_session_rekey_finish`; `popopx_session_rekey_abort` discards the round and keeps the old keys without poisoning.",
          "The round rides the normal replay window: the AEAD sequence is the outer header's `seq`, and the AAD is the 34-byte header with the TTL byte zeroed, exactly like a data frame.",
          "After the switch, old-key frames are accepted for at most `PECS_REKEY_TOMBSTONE_FRAMES` (16) per direction and then fail closed. `popopx_rekey` starts the round for every ACTIVE initiator slot and returns `POPOPX_ERR_NOTFOUND` when none is active.",
        ],
      },
      { type: "h2", text: "v1.2 OTA: multiple publishers and progress" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_ota.h",
        code: `typedef void (*popopx_ota_progress_cb)(void *ctx, uint32_t done,
                                       uint32_t total);

void popopx_ota_set_progress(popopx_ota_verifier *v,
                             popopx_ota_progress_cb cb, void *ctx);

int popopx_ota_begin_multi(popopx_ota_verifier *v, const void *header_bytes,
                           size_t header_len, uint32_t current_version,
                           const uint8_t (*publishers)[32], uint8_t count);
int popopx_ota_verify_multi(const void *header_bytes, size_t header_len,
                            const void *image, size_t image_len,
                            uint32_t current_version,
                            const uint8_t (*publishers)[32], uint8_t count);`,
      },
      {
        type: "list",
        items: [
          "The multi-entry variants accept an envelope whose embedded publisher key matches any of `count` pinned keys (`1..PECS_OTA_MAX_PUBLISHERS`, default 4). Rotate by provisioning {new, old}, publishing under the new key, then dropping the old one.",
          "The progress callback fires after every accepted `popopx_ota_update` with running and total byte counts, and once with `(image_len, image_len)` when the final check passes.",
          "`popopx_ota_finish` returns `POPOPX_ERR_ERASED` on a short stream or an integrity/signature failure: the verifier is destroyed and the transfer restarts from the envelope header. The verifier is wiped on every exit path.",
        ],
      },
      { type: "h2", text: "v1.1.1 delegation chains" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_credential.h",
        code: `typedef struct popopx_credential_ref {
    const uint8_t *buf;
    size_t len;
} popopx_credential_ref;

int popopx_credential_verify_chain(popopx_credential *leaf,
                                   const popopx_credential_ref *chain,
                                   size_t chain_len,
                                   const uint8_t trust_anchor[32],
                                   int64_t now_s);`,
      },
      {
        type: "list",
        items: [
          "`chain[0]` is verified against the anchor with the same rules as `popopx_credential_verify`: mandatory anchor, self-issued consistency and a literal time window.",
          "Every hop must be signed by the previous credential's subject (constant-time, else `POPOPX_ERR_CREDENTIAL`), may only narrow capabilities (escalation is `POPOPX_ERR_CREDENTIAL`) and may only narrow validity (a child window escaping its parent is `POPOPX_ERR_TIME`).",
          "`chain[chain_len - 1]` is the leaf and is written to `*leaf` on success. Skipped, reordered or replayed hops fail, and attenuation is re-checked at verification time, so a delegated signer cannot widen the root grant by signing directly.",
        ],
      },
      { type: "h2", text: "v1.2 peer lifecycle and router counters" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/popopx.h and pecs_d2d.h",
        code: `typedef enum popopx_peer_lifecycle {
    POPOPX_PEER_FREE = 0,
    POPOPX_PEER_HANDSHAKE = 1,
    POPOPX_PEER_WAIT_CRED = 2,
    POPOPX_PEER_ACTIVE = 3,
    POPOPX_PEER_FAILED = 4
} popopx_peer_lifecycle;

int popopx_peer_state(popopx *h, const uint8_t peer_pub[32]);

int  popopx_router_advertise(popopx_router *r, uint64_t now_ms);
void popopx_router_set_overflow(popopx_router *r, uint8_t policy);
void popopx_router_get_stats(const popopx_router *r,
                             popopx_router_stats *out);`,
      },
      {
        type: "list",
        items: [
          "`popopx_peer_state` reports the slot lifecycle without exposing the slot itself; a peer the handle has never seen reports `POPOPX_PEER_FREE`.",
          "`popopx_router_advertise` broadcasts the sender plus every used route, rate-limited by `PECS_ROUTE_ADVERTISE_MS`; it returns `POPOPX_ERR_WAIT` when the interval has not elapsed or adverts are disabled.",
          "`popopx_router_stats` counts routes in use, frames received and forwarded, TTL/no-route/full/duplicate/malformed drops, and adverts sent, received and relayed.",
          "`popopx_router_set_overflow` chooses `PECS_QUEUE_DROP_NEWEST` (default, lock-free SPSC) or `PECS_QUEUE_DROP_OLDEST` (single-threaded router only).",
        ],
      },
      { type: "h2", text: "Platform adapters" },
      {
        type: "table",
        head: ["Target", "Status", "What the repository provides"],
        rows: [
          ["ESP32-S3 / ESP-IDF", "Reference example", "FreeRTOS PAL, NVS seed, UART link task"],
          ["STM32F407 / H563", "Reference example", "CMSIS init, hardware RNG, SysTick, UART"],
          ["POSIX host", "Reference build", "POSIX PAL; storage and transport already provided"],
          ["nRF52840 / Zephyr", "Reference example", "`examples/zephyr_nrf52`: Zephyr PAL, UART1 link, RAM store"],
          ["RP2040 / Pico SDK", "Reference example", "`examples/rp2040`: bare-metal PAL, UART1 link, pico_rand"],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "ESP-IDF setup",
        code: `nvs_flash_init();
popopx_pal_baremetal_set_entropy(pal_entropy, NULL);
popopx_pal_baremetal_set_time(pal_time_ms, NULL);
popopx_pal_set(popopx_pal_baremetal());

app_identity_init(&id);                 /* NVS key "seed" */
popopx_router_init(&router, popopx_node_id(id.pub));
link_uart_start(&router);               /* u16-LE length + frame */`,
      },
      {
        type: "p",
        text: "The Zephyr side links `pecs` and `pecs_pal_zephyr`, then implements a whole-frame link. BLE MTU fragmentation is the application’s job: the router expects exactly one frame per `popopx_router_handle` call.",
      },
      { type: "h2", text: "Errors and ownership" },
      {
        type: "list",
        items: [
          "Return values are `POPOPX_OK` or a negative `POPOPX_ERR_*` code. `POPOPX_ERR_ARG` means the caller passed an impossible buffer or length.",
          "`POPOPX_ERR_ERASED` (-16) means a verifier or context was destroyed after an integrity failure — restart the transfer. `POPOPX_ERR_TIMEOUT` (-17) means a handshake or bind deadline expired and the session was poisoned.",
          "`POPOPX_ERR_CORRUPT` (-18) means persisted state failed an integrity or length check; `POPOPX_ERR_IO` (-19) means the storage backend itself failed (bus, flash, permission). CRL loading treats I/O as fatal in both fail modes and degrades on NOTFOUND/CORRUPT per policy.",
          "The SDK does not allocate. Buffers are caller-owned and sizes are compile-time constants.",
          "A payload pointer from `popopx_poll` is valid only until the next poll; copy it before yielding.",
          "The router struct contains its RX ring; keep it static or in a long-lived allocation, never on a small task stack.",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "09",
    group: "security",
    title: "Security model and storage",
    subtitle: "Trust anchors, startup gates, revocation, entropy, the v1.2.1 closures and the honest hardware boundary.",
    readTime: "14 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "PECS composes standard primitives rather than inventing a new cipher. The security argument is about where keys live, what is signed, and which failure is chosen when a check cannot be completed.",
      },
      { type: "h2", text: "Trust decisions" },
      {
        type: "table",
        head: ["Decision", "Made by", "Evidence"],
        rows: [
          ["Is this peer authenticated?", "Noise XX + 97-byte bind", "Possession of the static key and an Ed25519 signature"],
          ["Is this peer authorized?", "PC credential verification", "Issuer signature, subject binding, capability bits, window"],
          ["Is the credential still valid?", "High-level authorization gate (`popopx_authorization_check`) + local time policy", "Issuer signature, subject binding, capabilities, CRL containment, increasing epoch"],
          ["Is this frame fresh?", "Replay window + session sequence", "64-frame sliding bitmap"],
          ["Is this session still alive?", "Monotonic deadline + poison", "Key material wiped on expiry; later calls fail closed"],
        ],
      },
      {
        type: "p",
        text: "The trust anchor is pinned at provisioning time. Credential verification requires it; a credential whose issuer differs from the anchor is rejected even if its signature is valid. A self-issued credential is the narrow bootstrap exception: issuer, subject and anchor must all be the same key.",
      },
      { type: "h2", text: "Startup gates" },
      {
        type: "p",
        text: "Since v1.1.1 and v1.2 the high-level handle refuses configurations that would run without the evidence it is supposed to check:",
      },
      {
        type: "list",
        items: [
          "`popopx_init` returns `POPOPX_ERR_TIME` when `session_timeout_ms` is set without a monotonic `time_ms()`; a deadline cannot be armed on a clock the caller did not provide.",
          "With `fail_closed = 1` and no storage or no trust anchor, `popopx_init` returns `POPOPX_ERR_NOTFOUND` instead of starting a node that can never load a CRL.",
          "`popopx_init` binds a configured `popopx_signer`'s public key to the device identity in constant time and refuses to start on a mismatch (`POPOPX_ERR_BINDING`), so a swapped or stale adapter cannot impersonate the node.",
          "`popopx_identity_provider_load` runs the same binding on every load and wipes its temporaries; missing callbacks return `POPOPX_ERR_ARG`, load errors propagate unchanged, and a signer whose key differs from the loaded identity returns `POPOPX_ERR_BINDING`.",
          "`popopx_connect` binds the presented credential to this device: the subject must equal the local identity key, compared in constant time (`popopx_ct_compare`), or the call fails with `POPOPX_ERR_CREDENTIAL`. Pairing enforces the same subject check.",
          "A deadline expiry runs `popopx_session_poison`: keys are wiped, the session reports `POPOPX_ERR_TIMEOUT`, and later seal/open/read/write calls fail with `POPOPX_ERR_STATE`.",
        ],
      },
      { type: "h2", text: "Two clocks, two trust levels" },
      {
        type: "p",
        text: "The wall clock and the monotonic clock answer different questions and are configured separately. `time()` (unix seconds) decides credential windows and CRL freshness; it is untrusted input and only as good as the board's RTC. `time_ms()` measures elapsed time for handshake deadlines and never feeds validity checks. The preferred wall-clock hook is `time_info()`, which also declares where the reading comes from.",
      },
      {
        type: "list",
        items: [
          "Only `POPOPX_TIME_RTC` and `POPOPX_TIME_TRUSTED` feed wall time into credential and CRL checks. `POPOPX_TIME_NONE`, `POPOPX_TIME_UPTIME` and a failing callback all yield `now_s = 0`: the time policy degrades to anchored signature checks instead of accepting a made-up date.",
          "No RTC: leave the clock unset or report `POPOPX_TIME_NONE` / `POPOPX_TIME_UPTIME`; signature, anchor and subject checks still run, and time windows apply literally rather than being skipped.",
          "Never declare uptime as `POPOPX_TIME_TRUSTED` to get windows moving: a monotonic counter restarts at boot, so a stale device would present an ancient date and a compromised one could present any date it likes.",
          "Deadlines: set `session_timeout_ms` and provide `time_ms()`; each successful handshake step refreshes the deadline until the peer bind verifies, so a slow but live handshake is not killed.",
          "Never derive one from the other: feeding the wall clock into `time_ms()` lets a clock jump expire a live handshake or extend a dead one.",
        ],
      },
      { type: "h2", text: "Entropy fails closed" },
      {
        type: "p",
        text: "Every key, nonce and handshake ephemeral comes from the PAL entropy hook. `popopx_random` fails closed on three conditions: no PAL or no random function, a non-zero return, and an all-zero output — the last one is wiped and reported as `POPOPX_ERR_CRYPTO`, because an all-zero “success” is never a usable key.",
      },
      {
        type: "list",
        items: [
          "Identity generation, handshake ephemerals, pairing nonces and rekey salts all surface the same error instead of proceeding.",
          "A dead source stops bring-up or the handshake; it never degrades to a weaker random source.",
          "The examples wire hardware RNGs (ESP32 `esp_fill_random`, STM32 RNG, RP2040 `pico_rand`); on a board without one, block bring-up rather than ship.",
        ],
      },
      { type: "h2", text: "Key storage boundary" },
      {
        type: "p",
        text: "The SDK defines three interfaces. `popopx_storage` reads, writes and erases blobs (for the CRL and pairing state). `popopx_signer` exposes a public key and a sign operation, so credential and CRL signatures can stay behind a secure element. `popopx_identity_provider` loads the identity and, optionally, the signer in one call — and enforces the signer/identity binding on the way out.",
      },
      {
        type: "code",
        lang: "c",
        title: "application-owned identity adapter",
        code: `/* Not an SDK type: implement this shape in your board layer. */
typedef struct popopx_identity_storage_t {
    int (*load)(void *ctx, popopx_identity *id);
    int (*persist)(void *ctx, const popopx_identity *id);
    int (*wipe)(void *ctx);
    void *ctx;
} popopx_identity_storage_t;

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
      {
        type: "callout",
        tone: "warn",
        title: "The Noise static-key boundary",
        text: "With the software identity provider, Noise derives the X25519 static key from the Ed25519 seed, so the 32-byte seed is present in RAM during a handshake. With identity-provider ABI 2, the element exposes `public_key`, `sign` and a `dh` hook instead: the `es`/`se` steps call `dh(peer_pub)`, the base point `{9}` yields the Montgomery public key that matches the static scalar, and the scalar never leaves the element. The provider proof is self-verified and bound with `POPOPX_ERR_BINDING`; an all-zero DH output is `POPOPX_ERR_CRYPTO`. A software-provider handle still copies the identity into RAM on load, so protect that RAM with read-out protection or an MPU.",
      },
      {
        type: "list",
        items: [
          "Use `popopx_signer` for owner-side credential and CRL signing when the key lives in hardware; the SDK checks its public key against the identity in constant time before signing.",
          "Use `popopx_identity_provider` ABI 2 when the element owns the whole identity: `public_key`, `sign` and `dh` keep the static scalar off the host, and `popopx_init()` validates `abi_version == 2` and the binding.",
          "Use `popopx_wipe` on seed copies after derivation.",
          "Do not log seeds, private keys or full credential buffers.",
          "On MCUs without a secure element, at-rest protection is a board decision; flash read-out protection is not a substitute for a secure element.",
        ],
      },
      { type: "h2", text: "Revocation semantics" },
      {
        type: "p",
        text: "A CRL is a signed, epoch-stamped list of `(subject, serial)` pairs. Persistence uses two slots and a commit marker: `popopx_crl_store` erases the inactive slot among `crl_a` / `crl_b`, writes the new list there, then writes `crl_commit`. The update is rejected unless the new epoch is strictly greater (`POPOPX_ERR_VERSION`). A torn slot or marker is reported as `POPOPX_ERR_CORRUPT` and never half-installed. On first boot after upgrading, the one-time migration imports the v1.1 `crl` / `crl_epoch` keys and `popopx_crl_store_clear()` removes every slot and the marker.",
      },
      {
        type: "table",
        head: ["Policy", "Behavior"],
        rows: [
          ["`fail_closed = 1`", "Missing or stale CRL rejects the credential"],
          ["`fail_closed = 0`", "Missing or stale CRL returns `valid = 0`; application decides"],
          ["`crl_max_age_s = 0`", "Local staleness gate disabled; signature and anchor still enforced"],
          ["`now_s = 0`", "Time policy disabled for targets without a trusted clock; signature and anchor still enforced"],
          ["Corrupt persisted list (`POPOPX_ERR_CORRUPT`)", "A torn `crl_a` / `crl_b` slot or `crl_commit` marker is treated as absent: fail-open degrades, fail-closed refuses"],
          ["Storage backend failure (`POPOPX_ERR_IO`)", "Fatal in both modes — a broken bus is not a policy question"],
          ["Persisted list older than the committed epoch (rollback)", "`popopx_crl_store` rejects with `POPOPX_ERR_VERSION`; at load, fail-closed refuses to start and fail-open leaves `valid = 0`"],
        ],
      },
      {
        type: "p",
        text: "There is no CRL distribution channel in the SDK. You choose QR, BLE, HTTP, USB or a companion app, and you choose how often to retry. The SDK only guarantees that a list it accepts is signed, anchored, fresh enough for your policy, and newer than the last one.",
      },
      {
        type: "p",
        text: "`popopx_init` loads the persisted list and exposes it as `h.crl` / `h.crl_valid`. Revocation is enforced inside `popopx_authorization_check()`: the same gate the peer handshake uses verifies signature, anchor, subject binding, capabilities and CRL containment, and returns `POPOPX_ERR_AUTH` for a matching `(subject, serial)` entry — serial 0 revokes every serial of that subject. With no verified list, `fail_closed = 1` returns `POPOPX_ERR_NOTFOUND` instead of authorizing unchecked. Applications can still call `popopx_crl_contains()` directly for their own display logic, but they no longer have to remember a separate lookup step.",
      },
      { type: "h2", text: "CRC-32 is a corruption detector, not a MAC" },
      {
        type: "p",
        text: "Persisted protocol records — the CRL slots and commit marker, the `pair_used` replay ring — carry a CRC-32. That check detects torn or accidental writes across a power cut or flash fault, so a half-written slot fails closed as `POPOPX_ERR_CORRUPT` instead of being trusted. It is unkeyed: anyone who can rewrite storage can recompute it, and a valid CRC proves nothing about authenticity. Do not use a passing CRC as a tamper check anywhere above the storage adapter.",
      },
      { type: "p", text: "The trust split is deliberate:" },
      {
        type: "list",
        items: [
          "**Authenticity and tamper-evidence** — Ed25519 signatures: CRL lists are re-verified against the pinned anchor on every load, pairing offers are self-signed, credentials and OTA envelopes are issuer-signed. On the wire the same role is played by the Noise/AEAD layer.",
          "**Anti-rollback** — the strictly monotonic, persisted `epoch` compared against the commit marker, never the CRC.",
          "**Trusted storage boundary** — both mechanisms assume the storage backend itself is not attacker-writable. An adversary who can replace the commit marker *and* both slots with an older consistent set defeats the epoch check; there is no secure counter in this design. Read-protect the partition, or keep the state in a secure element, when that class matters.",
        ],
      },
      { type: "h2", text: "Offline operation and revocation" },
      {
        type: "p",
        text: "PECS is built for devices that may never be online, so revocation has explicit boundaries:",
      },
      {
        type: "list",
        items: [
          "**No live revocation feed.** A device learns about a revocation only when it receives a newer signed CRL. Producing, scheduling and delivering that list — over the air, at provisioning time, or in a management frame — is application work; no distribution protocol ships in this tree.",
          "**Until the next list arrives**, enforcement is bounded by what the device holds: the last verified list, the local `max_age_s` staleness gate, and the validity windows inside credentials.",
          "**No-RTC devices** have no freshness enforcement: `now_s == 0` disables the `issued_at`/`ttl_s`/`max_age_s` checks, while the anchor and the Ed25519 signature remain mandatory. A windowed credential presented to a handle without a wall clock is denied `POPOPX_ERR_TIME` rather than trusted indefinitely.",
          "**Fleet policy**: `fail_closed = 1` refuses to start without a valid list (a fleet-lockdown posture); `fail_closed = 0` keeps working offline with the last-known state. Revoking a fully offline device is therefore not immediate — pair time-critical bans with operational controls, and remember that a serial-0 CRL entry revokes every credential of that subject as soon as the device sees the list.",
        ],
      },
      { type: "h2", text: "v1.2.1 closures" },
      {
        type: "p",
        text: "An adversarial review of v1.2.0 produced six closures. No wire format changed — v1.2 bytes still decode — but state, storage and verification became stricter. Chapter 09 walks each closure; the summary is:",
      },
      {
        type: "list",
        items: [
          "**Pairing replay persistence:** accepted offers land in a 4-slot CRC-protected ring under `PECS_STORE_KEY_PAIR_USED` before pairing reports success; a failed write fails the pairing, and `popopx_pair_used_reset()` clears the ring.",
          "**Identity-provider ABI 2:** `public_key`, `sign` and an X25519 `dh` hook let a secure element run the Noise static step; the provider proof is self-verified and bound with `POPOPX_ERR_BINDING`, and all-zero DH output is rejected.",
          "**CRL two-slot atomicity:** `crl_a` / `crl_b` plus `crl_commit`, strictly newer epochs, torn data as `POPOPX_ERR_CORRUPT`, and a one-time migration of the v1.1 keys.",
          "**Authorization chain gate:** `popopx_authorization_check_chain()` re-verifies every delegation link against the anchor and checks the CRL per link at decision time; refusals count in `authz_denied`. The depth-1 `popopx_authorization_check()` remains the fast path.",
          "**Signed v2 route adverts:** `POPOPX-PECS-ADVERT-v2` with issuer pinning, 8 adverts per 1000 ms per link, 90 s route aging and the `adverts_rate_limited` / `sig_rejected` / `trusted` / `routes_expired` counters.",
          "**Concurrency contract and size tiers:** one owner thread per handle, SPSC RX ring fed by the transport, ISRs kept out of the API, schema-2 size tiers and fault-injection tests.",
        ],
      },
      {
        type: "p",
        text: "Upgrading from v1.2.0 is a drop-in source change: recompile and run the storage migration once. Downgrading afterwards leaves `pair_used` and the CRL slots unread by v1.2.0, so re-provision rather than roll back.",
      },
      { type: "h2", text: "Replay and relay behavior" },
      {
        type: "p",
        text: "Encrypted frames carry an 8-byte session transport sequence. The receiver keeps a 64-frame sliding bitmap; duplicates and frames older than the window are rejected. Relays decrement TTL but cannot alter the authenticated header fields without breaking the AEAD tag, except for the TTL byte that is deliberately zeroed in the AAD.",
      },
      {
        type: "table",
        head: ["Threat", "Mitigation", "Residual risk"],
        rows: [
          ["Passive eavesdropping", "ChaCha20-Poly1305 end to end", "Traffic analysis of header metadata"],
          ["Active MITM", "Noise XX + Ed25519 bind", "Compromised endpoint"],
          ["Stolen device", "CRL entry for subject + serial", "Window before revocation is delivered"],
          ["Compromised Edge", "No trust authority; payloads sealed", "Drop, delay or metadata observation"],
          ["Replayed frame", "64-frame replay window + sequence", "Lost frames are not recovered by the core"],
          ["Rollback to old CRL", "Persisted epoch must strictly increase", "Device must have seen a newer epoch once"],
          ["Dead entropy source", "`popopx_random` rejects failure and all-zero output", "Device refuses to start or connect"],
          ["Stalled handshake or bind", "Deadline tick poisons the session", "Key material does not stay open for a peer that went quiet"],
          ["Rekey straggler", "Old-key frames capped at 16 per direction", "Frames beyond the tombstone window are dropped"],
          ["Forged signer identity", "`popopx_init` constant-time signer/identity binding (`POPOPX_ERR_BINDING`)", "A swapped adapter is rejected before it can sign anything"],
          ["Replayed pairing offer across reboot", "4-slot CRC-protected `pair_used` ring written before success; `popopx_pair_used_reset()` clears it", "An offer accepted once cannot be re-consumed; the app controls the reset"],
          ["Forged route advert", "`POPOPX-PECS-ADVERT-v2` issuer pinning + signature; rate-limited and aged out", "A relay can still choose not to advertise"],
          ["Delegation chain downgrade", "`popopx_authorization_check_chain()` re-verifies each link and the CRL per link", "Depth beyond `PECS_MAX_CHAIN` is rejected, not truncated"],
          ["Cross-thread API use", "Documented single-owner contract; SPSC RX ring; ISRs keep out of the API", "The contract is not machine-enforced; keep it in review"],
          ["Uptime presented as wall clock", "Only `POPOPX_TIME_RTC` / `POPOPX_TIME_TRUSTED` feed validity checks", "A lying RTC still lies; treat wall time as untrusted input"],
        ],
      },
      { type: "h2", text: "Out of scope" },
      {
        type: "list",
        items: [
          "No remote attestation: the protocol authenticates keys, not firmware measurements.",
          "No over-the-air update channel: `pecs_ota.h` verifies signed PXFW envelopes, but moving bytes and switching boot slots is product work.",
          "No anonymity: source and destination IDs are visible to relays.",
          "No traffic padding or shaping: a network observer sees node ids, frame types, sizes and timing.",
          "No denial-of-service protection at the radio or IP layer.",
          "Endpoint compromise is out of scope: if the seed is extracted, the identity is compromised; use read-protected storage or a secure element.",
          "Physical Wi-Fi provisioning: signed bundles do not hide secrets; Wi-Fi PSKs are delivered inside an encrypted session instead.",
          "No forward secrecy across device compromise: session keys are ephemeral per handshake, but a stolen long-term seed allows impersonation in new sessions.",
          "No side-channel-hardened crypto beyond the chosen primitives and compiler output; evaluate your threat model.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "The honest summary",
        text: "PECS gives you strong end-to-end authentication and authorization with a small, auditable surface. It does not hide metadata, it does not deliver firmware (it verifies signed images when your channel hands them over), and it does not turn a general-purpose MCU into a secure element.",
      },
    ],
  },
  {
    id: "mobile",
    number: "05",
    group: "platforms",
    title: "Mobile profile: BLE GATT and UART",
    subtitle: "Whole-frame transports, the Mobile Profile v0.3 bridges, and the POPOPX Chat pairing and revocation loop.",
    readTime: "8 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "This chapter is the integration profile for phones and the devices they own: how whole PECS frames cross BLE GATT or UART, and how POPOPX Chat on iOS, Android and Desktop completes the pairing and revocation loop. Since Mobile Profile v0.3 the SDK also ships reference device-side BLE bridges (ESP32-S3 NimBLE, nRF52840 Zephyr) with CRL fragmentation and a five-state Auth read; the phone UI belongs to POPOPX Chat. The byte-level service map, fragment frames, session rules and troubleshooting live in the Mobile integration chapter (06).",
      },
      { type: "h2", text: "One transport shape" },
      {
        type: "p",
        text: "The SDK never opens a socket, a BLE link or a UART itself. A transport is one `send()` hook for complete D2D frames; ingress is pushed back with `popopx_transport_receive()`. GATT writes, UART DMA and UDP carry whole frames — nothing smaller, nothing reassembled late.",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/transport.h",
        code: `typedef struct popopx_transport {
    /* Transmit one complete D2D frame on \`link\`. Return 0 on success. */
    int (*send)(void *ctx, uint8_t link, const uint8_t *frame, size_t len);
    void *ctx;
} popopx_transport;`,
      },
      { type: "h2", text: "BLE GATT profile" },
      {
        type: "p",
        text: "The GATT adapter contract lives in `popopx/transport.h`. Since Mobile Profile v0.3 the repository also ships reference bridges — ESP32-S3 (NimBLE) and nRF52840 (Zephyr) — behind `CONFIG_APP_BLE_MOBILE`:",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Advertise the vendor service `5ec50001-…` with five characteristics: RX (write frames), TX (notify), Offer (read), Auth (credential mailbox + five-state read) and CRL (whole list or v0.3 fragments).",
          "RX accepts writes of complete length-prefixed units (`u16 LE` + one D2D frame) and feeds them to `popopx_transport_receive(link = 1, …)`.",
          "TX notifies with whatever `send()` is handed — chunked to the ATT MTU, clamped to 512-byte attribute values — and must not notify before the phone writes the CCCD notify bit.",
          "Fragments larger than the ATT MTU are reassembled by the adapter from consecutive offset-0 writes; the SDK only ever sees whole frames.",
          "Auth reads back a five-state status (`state | reason | text`) and CRL accepts `BEGIN`/`CHUNK`/`COMPLETE` fragments, so a 760-byte list crosses a link that cannot carry one whole ATT write.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "MTU is the adapter's problem",
        text: "A 1024-byte frame needs client-side chunking or an ATT MTU large enough to carry it; the SDK has no fragmentation layer and rejects partial frames. Pick one link number per transport and keep BLE on the documented `link = 1`.",
      },
      { type: "h2", text: "UART framing" },
      {
        type: "p",
        text: "The reference links (ESP32-S3, nRF52840 on Zephyr, RP2040) share one framing: a 2-byte little-endian length followed by exactly one complete D2D frame. The reader takes the length first, then reads that many bytes; a truncated packet is dropped rather than injected.",
      },
      {
        type: "code",
        lang: "c",
        title: "examples/esp32/main/link_uart.c",
        code: `/* Wire format: u16 LE length followed by the complete PECS D2D frame. */
    prefix[0] = (uint8_t)(len & 0xff);
    prefix[1] = (uint8_t)(len >> 8);`,
      },
      { type: "h2", text: "Pairing loop with POPOPX Chat" },
      {
        type: "p",
        text: "The loop is the same on iOS, Android and Desktop: the phone is the owner wallet, the device shows the offer, and only the public half of the device key ever leaves the board.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "The device emits a 121-byte signed offer (`0xB8`, device key, nonce, expiry, signature). The SDK's own URI form is `popopx://pair?v=1&d=<base64url offer>`, as specified in the pairing chapter.",
          "POPOPX Chat's device QR is the public-field form: `popopx://device-pair?v=1&id=…&pk=…&n=…&caps=…` (optional `name`, `chip`, `lan` and `port`). The client accepts `popopx://pair` as the embedded-web demo's spelling for interop, and derives the device ID from the key when `id` is absent. Neither form trusts the QR channel; the signature does.",
          "The phone verifies the offer, shows scopes and validity, and the owner approves. The owner key signs the grant — on the PECS wire the binary PC credential returned as `popopx://cred?v=1&c=…`; the chat clients' provisioning desk additionally emits the 11-field `POPOPX_AUTHORIZATION` grant as canonical JSON (RFC 8785) signed with the owner Ed25519 key.",
          "The device verifies the grant: issuer equals the pinned anchor, subject equals its own key (constant-time), the window holds, capabilities survive the local policy. It persists the credential under storage key `pair`.",
          "Noise XX runs, both 97-byte binds verify, and payloads flow. From here the phone can be offline; the credential remains the authority.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Two artifact layers, both real",
        text: "The binary PC credential and PR list are the SDK wire. The `POPOPX_AUTHORIZATION` grant and `POPOPX_CRL` envelope are the clients' desk formats, signed by the same owner key and carried as a D2D CONTROL frame (34-byte header, flags = 0) over UDP on the LAN. Document which layer your device firmware implements; do not mix them.",
      },
      { type: "h2", text: "Revocation loop" },
      {
        type: "list",
        ordered: true,
        items: [
          "The owner revokes a `(subject, serial)` pair — serial 0 revokes every serial of that subject. The CRL epoch increments and is never rolled back.",
          "The phone signs the list. In the chat clients this is the `POPOPX_CRL` envelope: a 5-field signed body (`v`, `type`, `epoch`, `issued_at`, `entries`) plus `owner_public_key` and `signature`.",
          "Delivery is application-defined: a BLE characteristic, a QR or paste channel, or the same D2D CONTROL frame the clients use on the LAN. Over BLE the v0.3 profile adds `BEGIN`/`CHUNK`/`COMPLETE` fragments for a list that does not fit one ATT write.",
          "The device verifies issuer, signature and freshness, then `popopx_crl_store` persists the list and its epoch, rejecting any epoch that is not strictly greater.",
          "The authorization gate calls `popopx_crl_contains()` inside `popopx_authorization_check()` and the peer handshake; under `fail_closed = 1`, a missing, stale or corrupt list fails the gate instead of degrading, and a storage I/O failure aborts start-up.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Reference bridges, not a phone app",
        text: "The repository ships the device-side reference bridges behind `CONFIG_APP_BLE_MOBILE` and the Mobile Profile v0.3 doc; it does not ship a phone app, QR renderer or camera scanner. POPOPX Chat is the client, and `popopx_pair_respond()` is the whole SDK-side surface the wallet needs.",
      },
    ],
  },
  {
    id: "mobile-integration",
    number: "06",
    group: "platforms",
    title: "Mobile integration: POPOPX Chat ↔ BLE GATT ↔ MCU",
    subtitle: "Discovery, QR/BLE pairing, the five-state Auth mailbox, CRL fragmentation, session control and the revocation loop over Mobile Profile v0.3.",
    readTime: "15 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "Mobile Profile v0.3 pins the whole phone-to-device path: one GATT service with five characteristics, one length-prefixed frame stream, a provisioning mailbox with a five-state read, and a CRL lane that works at every ATT MTU. Reference bridges ship for ESP32-S3 (NimBLE) and nRF52840 (Zephyr) behind `CONFIG_APP_BLE_MOBILE`; the phone side is POPOPX Chat on iOS and Android. This chapter follows one device from discovery to revocation and ends with the failures you will actually see.",
      },
      {
        type: "callout",
        tone: "success",
        title: "Verification level: compile, host-simulated, hardware pending",
        text: `Both bridges compile in CI (\`sdkconfig.mobile.defaults\` on ESP32-S3, \`prj_mobile.conf\` on nRF52840). The wire behaviour is proven host-side: \`tests/test_interop.c\` reports ${HOST_INTEROP?.checks ?? 0} checks / ${HOST_INTEROP?.failures ?? 0} failures and \`tests/test_ble_profile.c\` ${HOST_PROFILE?.checks ?? 0} / ${HOST_PROFILE?.failures ?? 0}, in Release and ASan/UBSan. No combination has run on real hardware yet — every lane that needs a radio or a phone app stays \`hardware_pending\` in the evidence ledger (\`docs/en/interop-evidence.md\`). Nothing here certifies a phone model.`,
      },
      { type: "h2", text: "The service map" },
      {
        type: "p",
        text: "One vendor service, five characteristics. The UUIDs below are part of the profile — not values exported by the SDK — and both ends must use them verbatim.",
      },
      {
        type: "table",
        head: ["Element", "UUID", "Properties", "Purpose"],
        rows: [
          ["Service", `\`${MP.service_uuid}\``, "—", "Phone ↔ MCU vendor service"],
          ["RX", `\`${MP.characteristics.rx}\``, "Write + Write Without Response", "Phone → device: one length-prefixed PECS unit per write"],
          ["TX", `\`${MP.characteristics.tx}\``, "Notify + CCCD (0x2902)", "Device → phone: same unit framing, chunked to the ATT MTU"],
          ["Offer", `\`${MP.characteristics.offer}\``, "Read", "Pairing offer URI `popopx://pair?v=1&d=…`, UTF-8, no terminator"],
          ["Auth", `\`${MP.characteristics.auth}\``, "Read + Write", `Credential mailbox: one encoded PC credential (≤ ${MP.credential_max_bytes} B); reads return \`state | reason | text\``],
          ["CRL", `\`${MP.characteristics.crl}\``, "Write + Write Without Response", "One legacy whole list ('P', 120–760 B) or v0.3 BEGIN/CHUNK/COMPLETE fragments"],
        ],
      },
      { type: "h2", text: "Discovery and pairing" },
      {
        type: "list",
        ordered: true,
        items: [
          "The device creates a self-signed offer with `popopx_pair_offer_create()` / `popopx_pair_offer_uri()`; the reference bridges print the URI on the serial console as the QR content and expose it on Offer. The URI is regenerated after boot and after each phone connection, and may be empty before initialisation.",
          "The phone scans the QR or reads Offer over BLE. Both channels are public; the 0xB8 self-signature is what the wallet verifies. LE Security Mode 1 pairing is recommended but is not a substitute for the Noise handshake.",
          "The phone connects as the initiator and requests an ATT MTU of at least 247 bytes; it must write the CCCD notify bit on TX before expecting any notification.",
          "Provisioning without a programmer: the phone writes one complete encoded credential to Auth. The device accepts it only if it decodes, `subject` equals its own public key, the signature verifies under the pinned mobile-authority key and it carries `PECS_CAP_MESSAGE`; it is stored under `pair` and the handle is reinitialised. The Auth read returns `state | reason | text` and walks five states plus FAILED, so the phone can read back exactly how far its credential got — including after a reconnect.",
          "Pinning is fail-closed: `CONFIG_APP_MOBILE_AUTHORITY_PUB_HEX` is a build-time 64-hex pin with no runtime setter. An empty or unparsable pin rejects every Auth and CRL write and leaves QR pairing as the only path.",
        ],
      },
      { type: "h2", text: "Auth status: five states plus FAILED" },
      {
        type: "p",
        text: "The Auth read returns `state (1) | reason (1) | UTF-8 text`, no terminator. The state byte reports how far the last push got, and the push itself is queued — the BLE handler only validates and enqueues; the application thread verifies, persists and applies.",
      },
      {
        type: "table",
        head: ["State", "Name", "Meaning", "Read text"],
        rows: [
          ["0", "IDLE", "Nothing pushed since boot", "`awaiting credential`"],
          ["1", "RECEIVED", "Write accepted, push queued", "—"],
          ["2", "VERIFYING", "Decode, subject, capability bits and signature under way", "—"],
          ["3", "STORED", "Verified and persisted under `pair`; handle reload pending", "`credential stored`"],
          ["4", "APPLIED", "Handle reinitialised with the new credential; live", "`credential stored`"],
          ["5", "FAILED", "Rejected; `reason` carries the low 8 bits of the applying `POPOPX_ERR_*` code", "`credential rejected (<code>)`"],
        ],
      },
      {
        type: "p",
        text: "Verification and persistence happen before any change takes effect: a rejection or a failed store leaves the previous credential and the live handle untouched, and a store that succeeds while the reload fails reports FAILED with `credential stored; init failed`. The status survives a disconnect on purpose — after reconnecting, the phone can still read whether its last credential was verified, stored and became live. The provisioning queue holds one push being applied plus one pending push; a third concurrent push is rejected at the ATT layer with Insufficient Resources, so a later write can never overwrite an unprocessed one.",
      },
      { type: "h2", text: "CRL fragmentation (v0.3)" },
      {
        type: "p",
        text: "A whole CRL is 56 header bytes + up to 16 × 40 entry bytes + a 64-byte signature (120–760 bytes). At ATT MTU 23 no phone can write that in one attribute, so v0.3 adds a fragment lane on the same CRL characteristic: `BEGIN → CHUNK → COMPLETE → VERIFY → COMMIT`. A write whose first byte is `'P'` remains the legacy whole-list form; any other first byte starts a fragment sequence.",
      },
      {
        type: "table",
        head: ["Frame", "Layout", "Size", "Purpose"],
        rows: [
          ["BEGIN", "`'B' (0x42) | tx_id (1) | part (1) | payload slice`", "38 B logical", "Declares total (u16 LE, 120–760), epoch (u32 LE) and the SHA-256 digest of the whole CRL; sliced into 1–3 ordered parts by the phone's write capacity"],
          ["CHUNK", "`'K' (0x4B) | tx_id (1) | seq u16 LE | offset u16 LE | data`", "varies", "One data slice per write; `seq` starts at 0 and `offset` is an absolute byte position"],
          ["COMPLETE", "`'E' (0x45) | tx_id (1)`", "2 B", "Accepted only after every declared byte arrived; recomputes SHA-256 and compares it with BEGIN"],
        ],
      },
      {
        type: "list",
        items: [
          "At MTU 23 the three BEGIN parts carry 17 / 17 / 4 payload bytes; a phone with 41 bytes of write capacity sends all 38 in one write. Because every fragment is its own small write, the lane works at MTU 23, 247 and 517.",
          "The device checks `seq` and `offset` against its running state: a gap, a duplicate, a wrong `tx_id` or data past `total` drops the reassembly. A duplicate BEGIN for the in-progress transaction also drops it; a BEGIN with a different `tx_id` supersedes a stale one.",
          "Only a complete, digest-matched CRL enters the provisioning queue; there `popopx_crl_store()` verifies issuer and Ed25519 signature, requires a strictly newer epoch (`POPOPX_ERR_VERSION` otherwise) and commits through the A/B slot pair with the `crl_commit` marker — a torn write keeps the previous list.",
          "An idle reassembly is dropped after 10 s; every BLE connect and disconnect clears it. A full queue at COMPLETE returns Insufficient Resources and keeps the reassembly so a retried COMPLETE can deliver it. Malformed or out-of-order fragments and digest mismatches are rejected with Invalid Attribute Length.",
        ],
      },
      { type: "h2", text: "Session control" },
      {
        type: "p",
        text: "The profile narrows the handshake roles so both ends can be written without negotiation: the phone is always the Noise initiator, the device is the responder, and every reconnect starts a fresh handshake — the profile has no resumption tickets and no cached traffic keys.",
      },
      {
        type: "list",
        items: [
          "Rekey is phone-driven only. `popopx_rekey()` succeeds on ACTIVE initiator slots and returns `POPOPX_ERR_NOTFOUND` on the device; a device that calls it is out of profile.",
          "Framing: `u16 LE length | one complete D2D frame`, length in [34, 1024]. RX writes stay at or below `ATT MTU − 3` and larger units are split over consecutive writes at offset 0 — GATT Prepare/Execute long writes are not part of the profile (the Zephyr bridge rejects a non-zero offset).",
          "Flow control is bounded-queue based. Use Write with response when the phone needs ATT backpressure; notification loss is normal and is recovered by the 64-frame anti-replay window plus application retries, not by acks.",
          "During a rekey up to 16 old-key frames (`PECS_REKEY_TOMBSTONE_FRAMES`) are tolerated in both directions before the session fails closed.",
          "At most one notification is in flight. The adapter's TX state machine (IDLE → QUEUED → SENDING → WAIT_NOTIFY_COMPLETE → NEXT_CHUNK → FRAME_COMPLETE) latches QUEUE_FULL, SUBMIT_FAILED, NOTIFY_TIMEOUT, DISCONNECTED or STALE_GENERATION; a completion that does not arrive within 5 s drops the queue and bumps a generation counter so a late callback cannot revive it. A 517-byte MTU yields a 514-byte window, but one ATT attribute value is capped at 512, so TX clamps chunks to 512.",
          "MTU 23 cannot open a session with the shipped clients: Android submits one length-prefixed unit per write and the stack cannot deliver more than `MTU − 3` bytes, so the first handshake unit is refused — `popopx_connect()` reports `POPOPX_ERR_STATE` and the slot latches FAILED. The fragment lane is the exception: it works at MTU 23 because each fragment is its own small write.",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "mandatory device-side configuration",
        code: `popopx_config cfg;
memset(&cfg, 0, sizeof(cfg));
cfg.identity = &device_id;        /* provisioned before init */
cfg.trust_anchor = issuer_pub;    /* 32-byte Ed25519 issuer key */
cfg.storage = &nvs_storage;
cfg.transport = &ble_transport;   /* link = 1 */
cfg.policy_caps = PECS_CAP_MESSAGE;
cfg.link = 1;
cfg.session_timeout_ms = 30000;   /* needs a monotonic clock */
cfg.time_ms = monotonic_ms;
cfg.time_ms_ctx = &clock;`,
      },
      {
        type: "p",
        text: "The timeout covers the handshake and identity bind only. Expiry poisons the session: keys are wiped, the slot becomes FAILED, and later calls fail with `POPOPX_ERR_STATE`. `POPOPX_EVENT_PEER_DOWN` is emitted only if the slot had reached ACTIVE, so poll `popopx_peer_state()`. A FAILED slot is not revived by inbound handshake frames: re-initialise or call `popopx_connect()` deliberately, and surface the condition instead of retrying silently.",
      },
      { type: "h2", text: "The revocation loop" },
      {
        type: "list",
        ordered: true,
        items: [
          "The owner revokes a `(subject, serial)` pair; serial 0 revokes every serial of that subject. The epoch increments and never rolls back.",
          "POPOPX Chat signs the list. Over BLE it either writes one legacy whole CRL (`'P'` magic, 120–760 bytes, no length prefix) when it fits one ATT write, or sends v0.3 BEGIN/CHUNK/COMPLETE fragments; both lanes land in the same provisioning queue.",
          "The device verifies issuer and signature under the pinned mobile-authority key, requires the epoch to be strictly newer (`POPOPX_ERR_VERSION` otherwise) and commits through the A/B slot pair, keeping the previous list on a torn write. The fragment lane first requires the SHA-256 digest to match, so a corrupted sequence never reaches `popopx_crl_store()`.",
          "Under `fail_closed = 1` a missing, stale or corrupt list fails the authorization gate instead of degrading; the gate re-checks the CRL inside `popopx_authorization_check()` and the peer handshake.",
        ],
      },
      { type: "h2", text: "When it does not work" },
      {
        type: "table",
        head: ["Symptom", "Cause", "Fix"],
        rows: [
          ["No notifications on the phone", "CCCD notify bit never written on TX", "Subscribe to 0x2902 before the handshake; TX must not notify first"],
          ["Auth write rejected (`POPOPX_ERR_CREDENTIAL`)", "Empty or unparsable authority pin, subject mismatch, or missing `PECS_CAP_MESSAGE`", "Set `CONFIG_APP_MOBILE_AUTHORITY_PUB_HEX` and reissue the credential for this device"],
          ["CRL rejected (`POPOPX_ERR_VERSION`)", "Epoch is not strictly newer than the stored list", "Bump the epoch on the phone; never reuse or roll back"],
          ["Frames dropped", "Unit length outside [34, 1024], or a long write with non-zero offset", "One length-prefixed frame per unit at offset 0; request MTU ≥ 247"],
          ["Auth read says `state 5`, `reason 0x2e`", "The last credential was rejected; the reason byte is the low 8 bits of a `POPOPX_ERR_*` code and the text reads `credential rejected (46)`", "Decode the reason, compare against `popopx.h`; the previous credential and handle stay untouched"],
          ["Auth read stays at `state 1`", "Credential queued behind an applying write (one applying + one pending)", "Wait for STORED/APPLIED; a third write is rejected with Insufficient Resources"],
          ["CRL fragment write returns `ATT_ERR_INVALID_ATTRIBUTE_LEN`", "Slice too short, `seq`/`offset` out of order, or a digest mismatch", "Restart with BEGIN; seq starts at 0 with absolute offsets; the device drops the whole reassembly"],
          ["CRL fragment write returns Insufficient Resources", "Provisioning queue full while another credential or CRL is applying", "Retry after the current operation latches STORED/APPLIED; fragmentation state itself survives"],
          ["Fragment sequence silently abandoned", "More than 10 s idle between writes, or the link dropped", "The 10 s timer and any disconnect clear reassembly; resend from BEGIN"],
          ["Session stalls then fails", "TX waited 5 s for notify-complete (`NOTIFY_TIMEOUT`)", "Check CCCD subscription and phone notify handling; the queue drops and the generation bumps"],
          ["`popopx_init()` fails with `POPOPX_ERR_TIME`", "`session_timeout_ms` set without `cfg.time_ms`", "Wire a monotonic millisecond clock"],
          ["Phone cannot reconnect after a drop", "FAILED slot is not revived by inbound handshakes", "Re-initialise or re-arm with `popopx_connect()`; make it visible to the user"],
          ["`popopx_rekey()` returns `POPOPX_ERR_NOTFOUND`", "Called on the device (responder)", "Only the phone initiates rekey"],
          ["Offer reads empty", "Read before initialisation, or already consumed", "Wait for init; re-read after each phone connection"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Reference, at profile scope",
        text: "The bridges are reference implementations for one phone at a time, compiled in CI — not a certification across every phone model or stack version. If your product needs multiple concurrent connections or a different GATT layout, treat the profile doc and `tests/test_ble_profile.c` as the contract and keep the unit framing.",
      },
      {
        type: "p",
        text: "The normative source is `docs/en/mobile-profile.md` in the SDK repository; measured per-combination evidence lives in `docs/en/interop-evidence.md` and `scripts/hardware-matrix.json`, rendered on this site as the verification matrix. This chapter is the site's integration walkthrough of the same v0.3 profile.",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "07",
    group: "tools",
    title: "Benchmarks and platform notes",
    subtitle: "Measured host numbers, CI size tiers for the v1.2.1 examples, and what to re-measure on your board.",
    readTime: "9 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "Every number on this page is either measured in the repository’s CI or on its crypto core, or explicitly marked as not measured. There are no target latency claims for v1.2.1 on MCUs — the ARM cross-compiler was not available in the measurement environment, so latency stays a target-board exercise.",
      },
      { type: "h2", text: "Host measurements" },
      {
        type: "table",
        head: ["Platform", "Build", "Noise + both binds", "AEAD seal + open, 966 B"],
        rows: [
          ["Apple arm64 (M-series)", "-Os", "11.99–12.05 ms", "4.80 µs"],
          ["Apple arm64 (M-series)", "-O2", "6.29 ms", "4.80 µs"],
          ["x86_64 under Rosetta", "-Os", "18.7–19.0 ms", "7.01 µs"],
        ],
      },
      {
        type: "p",
        text: "The handshake number is three Noise messages plus both 97-byte bind verifications. The AEAD number is one seal and one open of a 966-byte plaintext, the default maximum after the 8-byte sequence and 16-byte tag.",
      },
      { type: "h2", text: "Code size and static RAM" },
      {
        type: "table",
        head: ["Target", "Core code", "Router", "Session RAM", "Status"],
        rows: [
          ["Cortex-M4", "19,131 B", "8,504 B with default 8 KiB RX ring", "520 B", "v1.0 measurement"],
          ["Cortex-M33", "19,145 B", "not separately measured", "520 B", "v1.0 measurement"],
          ["Cortex-M0+", "20,211 B", "not separately measured", "520 B", "v1.0 measurement"],
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "These are v1.0 code sizes",
        text: "The v1.1 tree added credential, CRL, pairing and storage modules, and v1.2 adds session deadlines, rekey, multi-publisher OTA and route adverts, so expect the core figure to grow. The router number includes its 8 KiB RX ring; subtract it when comparing against a build that overrides `PECS_RX_QUEUE_BYTES`. Re-measure with your compiler and flags before quoting a datasheet number.",
      },
      { type: "h2", text: "CI size-tier budgets for the example firmware" },
      {
        type: "p",
        text: `Schema 2 orients the checked-in examples on three tiers: minimal (the example with optional features trimmed), recommended (the CI budget, measured + 3% headroom) and full (a hard ceiling at +10%). Values below are from CI run ${SDK_MANIFEST.ci.budget_run} at SDK commit \`${SDK_MANIFEST.ci.measured_sdk_commit}\`, with a coverage floor of ${SDK_MANIFEST.ci.coverage_floor_pct}%. They bound the example firmware including its OS and runtime — not a per-feature promise.`,
      },
      {
        type: "table",
        head: ["Board", "Toolchain", "Minimal flash / RAM", "Recommended flash / RAM", "Full flash / RAM"],
        rows: Object.values(SDK_MANIFEST.budgets.boards).map((board) => [
          board.label,
          board.toolchain,
          `${formatKiB(board.minimal.flash)} / ${formatKiB(board.minimal.ram)} KiB`,
          `${formatKiB(board.recommended.flash)} / ${formatKiB(board.recommended.ram)} KiB`,
          `${formatKiB(board.full.flash)} / ${formatKiB(board.full.ram)} KiB`,
        ]),
      },
      {
        type: "p",
        text: "The POSIX build also runs in CI but is not budget-gated by flash tiers, because host binaries carry different toolchain overhead. When you integrate, compare against your own link map rather than these numbers.",
      },
      {
        type: "p",
        text: "Fixed RAM outside the router ring is roughly 520 bytes per session, 200 bytes for a credential struct, 760 bytes for a 16-entry CRL struct and 64 bytes for an identity. The configurator on the home page uses these values to estimate a static budget.",
      },
      { type: "h2", text: "Platform status" },
      {
        type: "table",
        head: ["Platform", "Adapter", "What is actually in the repository"],
        rows: [
          ["ESP32-S3", "FreeRTOS PAL", "`examples/esp32`: NVS identity, UART link, router RX task"],
          ["STM32F407 / H563", "CMSIS / bare-metal", "`examples/stm32`: PAL init, identity, credential issue/verify"],
          ["POSIX", "POSIX PAL", "Host tests and the reference build"],
          ["nRF52840", "Zephyr PAL", "`examples/zephyr_nrf52`: UART1 whole-frame link, RAM credential store"],
          ["RP2040", "bare-metal PAL", "`examples/rp2040`: UART1 link, `pico_rand`, RAM credential store"],
        ],
      },
      { type: "h2", text: "How to reproduce" },
      {
        type: "list",
        ordered: true,
        items: [
          "Check out the same SDK revision you ship and record it. Benchmarks without a revision are not evidence.",
          "Run the host test suite first. A red suite invalidates any performance number.",
          "Build the example or product firmware with your real flags. Record `-O*`, `-mcpu`, `-mfpu`, the C library and the crypto backend.",
          "Measure code size with the size tool for your target, not with the host binary. Separate core, router and application objects.",
          "Measure static RAM from the map file or a linker report; include the router’s RX ring and the session table.",
          "Time the handshake with a monotonic millisecond or cycle counter, including both bind verifications. Report the distribution, not one lucky run.",
          "Time AEAD with a 966-byte plaintext, warm cache, and enough iterations to dominate timer resolution.",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "timing skeleton",
        code: `uint64_t t0 = pal_now_us();
for (int i = 0; i < N; i++) {
    /* m1 -> m2 -> m3, then verify both 97-byte binds */
    run_handshake(&session, peer_pub);
}
uint64_t t1 = pal_now_us();
printf("handshake avg: %.3f ms\\n", (double)(t1 - t0) / N / 1000.0);`,
      },
      {
        type: "p",
        text: `For MCU latency, the only honest answer in v${V} is “measure on target.” The host figures describe the crypto core, not an STM32H5 or an nRF52840. Flash wait states, instruction cache, hardware RNG latency and the link stack dominate once the core leaves a desktop CPU.`,
      },
      {
        type: "callout",
        tone: "success",
        title: "What to put in your datasheet",
        text: "Quote the SDK revision, compiler, optimization, CPU, clock, cache and crypto backend with every number. If a value was not measured on the shipping target, label it as an estimate or leave it out.",
      },
    ],
  },
  {
    id: "getting-started",
    number: "00",
    group: "start",
    title: "Getting started",
    subtitle: "Three paths from zero to a paired, publishing node.",
    readTime: "6 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "You do not need a POPOPX account, a cloud project or a certificate authority to run this SDK. Pick the path that matches the hardware in front of you, finish it, then come back for the concept chapters.",
      },
      { type: "h2", text: "Pick a path" },
      {
        type: "table",
        head: ["Path", "Time", "You end up with"],
        rows: [
          ["A · ESP32-S3 firmware", "8–12 min", "A flashed board printing `[PECS] session established`"],
          ["B · high-level API", "12–18 min", "A host or MCU binary that pairs once and publishes"],
          ["C · new platform port", "1–2 h", "A PAL that passes the frozen-size self-test"],
        ],
      },
      { type: "h2", text: "Path A — flash the ESP32-S3 example" },
      {
        type: "code",
        lang: "bash",
        title: "terminal",
        code: `git clone https://github.com/popopx-chat/popopx-embedded
cd popopx-embedded/examples/esp32
. $IDF_PATH/export.sh
idf.py set-target esp32s3
idf.py build flash monitor`,
      },
      {
        type: "p",
        text: "The example keeps two PECS contexts on one chip and connects them over a loopback transport, so the first session needs no second board and no phone. When both peers report PEER_UP you should see `[PECS] session established`, followed by a message on the `lamp` topic. Replace the loopback with the UART link in `main/link_uart.c` when a second node is available.",
      },
      {
        type: "callout",
        tone: "info",
        title: "If the build stops early",
        text: "Run `idf.py erase-flash` once, confirm the target is esp32s3, and check that both credential buffers fit — the PC credential is capped at 193 bytes.",
      },
      { type: "h2", text: "Path B — the seven calls" },
      {
        type: "p",
        text: "`include/popopx/popopx.h` defines the whole high-level flow. The order below is not decorative; pairing must persist a credential before connect can present it.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "`popopx_init` — install identity, transport, storage, policy caps and the trust anchor.",
          "`popopx_pair` — show the 121-byte 0xB8 offer, wait for `popopx://cred`, verify and persist.",
          "`popopx_connect` — run Noise_XX with the peer; pass NULL to reuse the paired credential.",
          "`popopx_subscribe` — register a 1–32 byte topic filter locally.",
          "`popopx_publish` — seal a topic-prefixed payload into 34-byte D2D frames.",
          "`popopx_poll` — drive handshakes, deadlines and the event queue until PEER_UP / MESSAGE.",
          "`popopx_deinit` — wipe the context, including session keys and credentials.",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "order matters",
        code: `popopx h;
popopx_init(&h, &cfg);
popopx_pair(&h, &qr_bearer, 60000);   /* once, first boot */
popopx_connect(&h, friend_pub, NULL, 0);
popopx_subscribe(&h, "lamp");
popopx_publish(&h, "lamp", "on", 2);
popopx_event ev;
while (popopx_poll(&h, &ev) == POPOPX_OK) {
    if (ev.type == POPOPX_EVENT_MESSAGE) { /* copy ev.payload */ }
}
popopx_deinit(&h);`,
      },
      { type: "h2", text: "Path C — port the PAL" },
      {
        type: "p",
        text: "A port is four PAL hooks (`time_ms`, `random`, `lock`/`unlock`, `log`), one whole-frame `transport.send`, and a `popopx_storage` implementation. Start from `ports/` and read the dedicated porting chapter before writing radio code.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "The gate is size, not opinion",
        text: "Before you trust a port, assert the frozen wire sizes (34 B header, 121 B offer, ≤193 B credential, 760 B CRL) and run one sealed round trip on the target. A port that cannot pass the self-test is not a port.",
      },
      { type: "h2", text: "After the first session" },
      {
        type: "list",
        items: [
          "Read the architecture chapter to see what the relay can and cannot observe.",
          "Keep the owner key on the phone; issue credentials with the narrowest scopes and shortest window that work.",
          "Use the resource tuner to pick frame, queue and route budgets for your part, then re-measure static RAM.",
        ],
      },
    ],
  },
  {
    id: "ports",
    number: "04",
    group: "platforms",
    title: "Porting guide: the PAL contract",
    subtitle: "Four hooks, one whole-frame transport, and the storage adapter you must not fake.",
    readTime: "8 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "The core never calls an OS. Time, entropy, locks and logging enter through a single `popopx_pal` vtable; frames enter and leave through a `popopx_transport`; credentials and the CRL persist through `popopx_storage`. A port is done when those three contracts are honest.",
      },
      { type: "h2", text: "The four PAL hooks" },
      {
        type: "table",
        head: ["Hook", "Contract", "Failure mode if wrong"],
        rows: [
          ["`time_ms`", "64-bit monotonic milliseconds; NULL allowed only if you never use deadlines", "Handshake timeouts never fire, or `POPOPX_ERR_TIME`"],
          ["`random`", "Fill the whole buffer, return 0; any other value is a severe failure", "Weak keys; crypto returns `POPOPX_ERR_CRYPTO`"],
          ["`lock` / `unlock`", "Mutual exclusion around shared sessions; NULL is a no-op", "Corrupted session state under preemption"],
          ["`log`", "Non-NUL-terminated message plus length", "Nothing breaks; you just lose diagnostics"],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_pal.h",
        code: `typedef struct popopx_pal {
    uint64_t (*time_ms)(void *ctx);
    int (*random)(void *ctx, uint8_t *buf, size_t len);
    void (*lock)(void *ctx);
    void (*unlock)(void *ctx);
    void (*log)(void *ctx, int level, const char *msg, size_t len);
    void *ctx;
} popopx_pal;

void popopx_pal_set(const popopx_pal *pal);`,
      },
      {
        type: "p",
        text: "Ships four ready-made PALs: `popopx_pal_posix`, `popopx_pal_freertos`, `popopx_pal_zephyr` and `popopx_pal_baremetal`. The bare-metal one needs a hardware entropy callback and a tick source installed with `popopx_pal_baremetal_set_entropy` and `popopx_pal_baremetal_set_time` before the first crypto call.",
      },
      { type: "h2", text: "The transport is one send, whole frames only" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/transport.h",
        code: `typedef struct popopx_transport {
    int (*send)(void *ctx, uint8_t link, const uint8_t *frame, size_t len);
    void *ctx;
} popopx_transport;`,
      },
      {
        type: "p",
        text: "The SDK hands you exactly one complete D2D frame per call. If your radio delivers fragments, reassemble them in the adapter and inject only whole frames through `popopx_transport_receive(h, link, frame, len)`. The reference links use a 2-byte little-endian length prefix; BLE adapters must handle MTU fragmentation themselves.",
      },
      { type: "h2", text: "Storage: three calls, durable or honest" },
      {
        type: "p",
        text: "`read` returns `POPOPX_ERR_NOTFOUND` for a key that was never written, `POPOPX_ERR_BUFFER` when the destination is too small, and sets `*len` on success. `write` returns `POPOPX_OK` only after the bytes are durable; `erase` treats an absent key as success. The SDK persists `pair`, `pair_used` and the CRL slots (`crl_a`, `crl_b`, `crl_commit`).",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Do not fake durability",
        text: "Returning `POPOPX_OK` before the flash write completes turns a reboot into a corrupt credential or a lost revocation epoch. `popopx_memstore` is a bench tool, not a production store.",
      },
      { type: "h2", text: "Bring-up order" },
      {
        type: "list",
        ordered: true,
        items: [
          "Build the core with a host PAL and run the test suite. If the host fails, the port is not the problem yet.",
          "Implement `random` first and prove it fills 32 bytes under a logic analyzer or a known-answer test.",
          "Implement `time_ms` and prove monotonicity across a 32-bit boundary.",
          "Implement `transport.send` and loop back one frame into `popopx_transport_receive`.",
          "Implement storage and prove read-after-write survives a power cycle.",
          "Install the PAL with `popopx_pal_set` before any PECS call, then run one sealed round trip.",
          "Record flash and static RAM with the target size tool; do not quote host numbers.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "Reference ports",
        text: "`examples/esp32`, `examples/stm32`, `examples/zephyr_nrf52`, `examples/rp2040` and the POSIX host build all compile in CI. Copy the closest one rather than starting from an empty file.",
      },
    ],
  },
  {
    id: "conformance",
    number: "08",
    group: "conformance",
    title: "Conformance: errors, caps and frozen sizes",
    subtitle: `The tables a port and a product must satisfy before claiming PECS v${V}.`,
    readTime: "5 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: `PECS conformance is deliberately mechanical: every function returns one of nineteen status codes, capability bits are a fixed four-bit mask, and the wire sizes are frozen by \`static_assert\`. If a build disagrees with any table here, it is not PECS v${V}.`,
      },
      { type: "h2", text: "Status codes" },
      {
        type: "table",
        head: ["Code", "Name", "Meaning"],
        rows: [
          ["0", "`POPOPX_OK`", "Success"],
          ["-1", "`POPOPX_ERR_ARG`", "NULL pointer or malformed argument"],
          ["-2", "`POPOPX_ERR_STATE`", "Call not valid in the current state"],
          ["-3", "`POPOPX_ERR_AUTH`", "AEAD tag or signature verification failed"],
          ["-4", "`POPOPX_ERR_REPLAY`", "Anti-replay window rejected the frame"],
          ["-5", "`POPOPX_ERR_BUFFER`", "Output buffer too small"],
          ["-6", "`POPOPX_ERR_CRYPTO`", "Entropy missing or DH yielded zero"],
          ["-7", "`POPOPX_ERR_TIME`", "Credential outside its validity window"],
          ["-8", "`POPOPX_ERR_NOTFOUND`", "Route or entry missing"],
          ["-9", "`POPOPX_ERR_TTL`", "Frame TTL exhausted"],
          ["-10", "`POPOPX_ERR_FULL`", "Ring or table capacity exhausted"],
          ["-11", "`POPOPX_ERR_EMPTY`", "Queue empty"],
          ["-12", "`POPOPX_ERR_CREDENTIAL`", "Credential malformed or untrusted"],
          ["-13", "`POPOPX_ERR_BINDING`", "Identity proof does not match the session"],
          ["-14", "`POPOPX_ERR_WAIT`", "Peer input needed before the next step"],
          ["-15", "`POPOPX_ERR_VERSION`", "Image or version policy rejected the input"],
          ["-16", "`POPOPX_ERR_ERASED`", "Context destroyed after an integrity failure"],
          ["-17", "`POPOPX_ERR_TIMEOUT`", "Handshake or bind deadline expired"],
          ["-18", "`POPOPX_ERR_CORRUPT`", "Persisted data failed integrity checks"],
          ["-19", "`POPOPX_ERR_IO`", "Storage backend I/O failure"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "What the authorization gate adds",
        text: "`popopx_authorization_check` maps a bad signature, subject mismatch or revoked serial to `-12`, a missing wall clock for a time-windowed credential to `-7`, and a missing list under `fail_closed` to `-8`. Every refusal except `-1` bumps `authz_denied`.",
      },
      { type: "h2", text: "Capability bits" },
      {
        type: "table",
        head: ["Bit", "Name", "Grants"],
        rows: [
          ["1 << 0", "`PECS_CAP_MESSAGE`", "Send and receive encrypted messages"],
          ["1 << 1", "`PECS_CAP_ROUTE`", "Act as a forwarding node"],
          ["1 << 2", "`PECS_CAP_RELAY`", "Accept multi-hop traffic"],
          ["1 << 3", "`PECS_CAP_PAIR`", "Issue pairing credentials"],
        ],
      },
      {
        type: "p",
        text: "Credential caps and the local `policy_caps` mask are ANDed. A credential that grants `MESSAGE | RELAY` on a node configured with `MESSAGE` can message but not relay; the narrower side always wins.",
      },
      { type: "h2", text: "Frozen wire sizes" },
      {
        type: "table",
        head: ["Artifact", "Size", "Enforced by"],
        rows: [
          ["D2D header", `${P.frame_header_bytes} B`, "`static_assert(PECS_D2D_HEADER_SIZE == 34)`"],
          ["Credential header", `${P.credential_header_bytes} B`, "`static_assert(PECS_CRED_HEADER_SIZE == 97)`"],
          ["Credential maximum", `${P.credential_max_bytes} B`, "`static_assert(PECS_CRED_MAX_SIZE == 193)`"],
          ["Pairing offer", `${P.pairing_offer_bytes} B`, "0xB8 self-signed offer parser"],
          [`CRL maximum (${P.crl_max_entries} entries)`, `${P.crl_struct_bytes} B`, `${P.crl_header_bytes} B header + ${P.crl_max_entries} × ${P.crl_entry_bytes} B + ${P.sig_len} B signature`],
          ["CRL persisted slot (with CRC)", `${P.crl_slot_max_bytes} B`, "two slots `crl_a` / `crl_b` plus `crl_commit`"],
          ["Pairing replay ring", `${P.pair_replay_slots} slots`, "`PECS_STORE_KEY_PAIR_USED`, CRC-protected"],
          ["Default whole frame", `${P.frame_max_bytes} B`, "`PECS_MAX_FRAME_SIZE`"],
          ["Default max plaintext", `${P.plaintext_max_bytes} B`, `${P.frame_max_bytes} − ${P.frame_header_bytes} header − ${P.aead_tag_len} tag − ${P.session_seq_len} seq`],
        ],
      },
      { type: "h2", text: "The conformance gate" },
      {
        type: "list",
        ordered: true,
        items: [
          "Build with C11 and the project headers; no warnings from `include/popopx/`.",
          "Pass the host test suite (`tests/`) on the exact revision you ship.",
          "Assert every frozen size at compile time and at runtime in your self-test.",
          "Complete one Noise_XX handshake, one credential exchange and one sealed round trip on the target.",
          "Reject a tampered AEAD tag, a replayed frame, an expired credential and a revoked serial.",
          "Record flash and static RAM with your target toolchain and archive the map file with the release.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "What conformance does not mean",
        text: "Passing these gates does not certify your radio stack, your key storage or your product security. It proves the PECS bytes and state machine are implemented as specified — nothing more.",
      },
    ],
  },
  {
    id: "security-closure",
    number: "10",
    group: "security",
    title: "v1.2.1 security closure",
    subtitle: "Six closures from the adversarial review of v1.2.0 — same wire format, stricter state.",
    readTime: "8 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "v1.2.1 is a security-closure release, not a protocol revision. Every v1.2 frame, handshake, credential, CRL and pairing format is unchanged byte for byte; what changed is the state the SDK is willing to keep, the ordering it enforces on durable writes, and the evidence it demands before accepting a route or a delegation link. This chapter records each closure with its failure mode and the knob that resets it.",
      },
      {
        type: "callout",
        tone: "success",
        title: "Compatibility statement",
        text: "A v1.2.0 peer interoperates with a v1.2.1 peer: the wire is frozen. The additions are local — storage slots, provider hooks, counters and gates — so mixed fleets upgrade node by node.",
      },
      { type: "h2", text: "1 · Pairing replay persistence" },
      {
        type: "p",
        text: "Before v1.2.1 an accepted pairing offer was only remembered in RAM, so a reboot re-opened the same 121-byte offer to replay. The closure records each accepted offer in a 4-slot, CRC-protected ring under `PECS_STORE_KEY_PAIR_USED` before pairing reports success. If the write fails, the pairing fails — the node never acknowledges a pairing it cannot remember. `popopx_pair_used_reset()` is the only supported way to clear the ring, and calling it is an explicit application decision, for example a factory reset.",
      },
      {
        type: "list",
        items: [
          "Write-before-accept: the durable record precedes the success return, never the other way round.",
          "CRC per slot: a torn write is detected at load and treated as an unused slot only when the full slot fails integrity checks as absent — not silently accepted.",
          "Four slots bound the window: the ring is sized for realistic re-pairing cadence, not for long-term audit.",
        ],
      },
      { type: "h2", text: "2 · Identity-provider ABI 2" },
      {
        type: "p",
        text: "The v1.2 identity provider could load a key and sign, but it could not perform the X25519 half of the Noise static step, so a secure element could not hold the Noise static key. ABI 2 (`POPOPX_IDENTITY_PROVIDER_ABI` = 2) adds `public_key`, `sign` and a `dh` hook that computes X25519 and rejects an all-zero shared secret as an invalid key, not a usable one. `popopx_session_init_provider()` runs the handshake against the provider, and `popopx_identity_provider_software()` keeps the reference implementation for boards without an element.",
      },
      {
        type: "list",
        items: [
          "The provider proof (a signature over the session context) is self-verified before use; a mismatch surfaces as `POPOPX_ERR_BINDING`.",
          "An all-zero DH output is rejected before key derivation, mirroring `popopx_random`'s all-zero rule.",
          "ABI 2 is additive: existing software providers compile through `popopx_identity_provider_software()`.",
        ],
      },
      { type: "h2", text: "3 · CRL two-slot atomicity" },
      {
        type: "p",
        text: "The v1.1 scheme kept the list and its epoch under two unrelated keys, so power loss between the two writes could leave a newer list with an older epoch, or the reverse. v1.2.1 stores two complete slots, `crl_a` and `crl_b`, and commits with a `crl_commit` marker: erase the inactive slot, write the new list (CRC protected, capped at 776 bytes), then write the marker. Load only trusts a slot named by the marker and only if its CRC passes.",
      },
      {
        type: "list",
        items: [
          "Strictly newer epochs: a stale list or a rollback is `POPOPX_ERR_VERSION`, never a silent reuse.",
          "A torn slot or marker is `POPOPX_ERR_CORRUPT`; fail-closed refuses to authorize, fail-open reports `valid = 0`.",
          "One-time migration imports the v1.1 `crl` / `crl_epoch` pair on first load after upgrade.",
          "`popopx_crl_store_clear()` removes both slots and the marker for decommissioning and tests.",
        ],
      },
      { type: "h2", text: "4 · Authorization chain gate" },
      {
        type: "p",
        text: "Delegated credentials form a chain up to `PECS_MAX_CHAIN` (4) links. v1.2.0 verified the leaf and trusted the path that produced it. `popopx_authorization_check_chain()` re-verifies every link against the pinned anchor at decision time and consults the CRL per link, so a revoked intermediate cannot keep authorizing a leaf. The depth-1 `popopx_authorization_check()` stays as the fast path for the common case; it is now defined as the chain function with one link.",
      },
      {
        type: "p",
        text: "Refusals are observable: every failed decision other than `POPOPX_ERR_ARG` increments `authz_denied`, so a product can alarm on repeated denials instead of hoping a log line was noticed.",
      },
      { type: "h2", text: "5 · Signed v2 route adverts" },
      {
        type: "p",
        text: "Route adverts tell neighbours which destinations are reachable through a node. In v1.2.0 an advert was plain data a relay could forge. v1.2.1 signs them as `POPOPX-PECS-ADVERT-v2` and pins the expected issuer, so a frame from an unpinned signer is rejected and counted in `sig_rejected`. Rate limiting allows 8 adverts per 1000 ms per link (`adverts_rate_limited`), routes age out after 90 s (`routes_expired`), and accepted adverts count as `trusted`.",
      },
      {
        type: "table",
        head: ["Counter", "Meaning"],
        rows: [
          ["`adverts_rate_limited`", "Adverts dropped by the per-link rate limit"],
          ["`sig_rejected`", "Adverts whose signature or issuer pin failed"],
          ["`trusted`", "Adverts accepted and installed into the route table"],
          ["`routes_expired`", "Routes removed after 90 s without a fresh advert"],
        ],
      },
      { type: "h2", text: "6 · Concurrency contract, size tiers and fault injection" },
      {
        type: "p",
        text: "The concurrency contract is now part of the interface: one owner thread calls the handle, the transport feeds the single-producer/single-consumer RX ring, and ISRs stay outside the API. `DROP_OLDEST` is documented as single-threaded only. Size budgets moved to schema 2 — minimal (+1% warn), recommended (+3% gate) and full (+10% cap) — and the CI suite gained fault-injection tests against storage failures, torn slots and rate limits, with a ${SDK_MANIFEST.ci.coverage_floor_pct}% coverage floor.",
      },
      { type: "h2", text: "Verifying the upgrade on your hardware" },
      {
        type: "list",
        ordered: true,
        items: [
          "Recompile against the v1.2.1 headers and run the host suite on the exact revision you ship.",
          "Pair once, power-cycle, and replay the same offer: it must be rejected and remain rejected after another reboot.",
          "Interrupt a `popopx_crl_store` write in a test build and confirm `POPOPX_ERR_CORRUPT` rather than a half-installed list.",
          "Revoke an intermediate credential in a chain and confirm the leaf stops authorizing offline.",
          "Point a test relay at a wrong-signing advert and confirm `sig_rejected` increments and the route never appears.",
          "Feed the RX ring from a simulated ISR context and confirm the API is never entered from interrupt.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Where the details live",
        text: "The security chapter covers trust anchors, clocks, entropy and revocation policy; this chapter is the change log with failure modes. Both are versioned with the SDK, and the wire chapter remains the byte-level reference.",
      },
    ],
  },
  {
    id: "edge-relay",
    number: "11",
    group: "platforms",
    title: "Self-hosted edge relay",
    subtitle: "Run an ordinary PECS node as your own relay — what it forwards, what it cannot see, and the knobs that bound it.",
    readTime: "7 min",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "A relay is optional infrastructure, not a dependency of the protocol. Devices talk LAN-direct or BLE-direct with no third party in the path; when two peers cannot reach each other directly, any PECS node with the `PECS_CAP_RELAY` capability (bit `1 << 2`) can forward their encrypted frames. Self-hosting the edge relay means running that node on hardware you control — a Linux host with the POSIX PAL, or a board with the FreeRTOS, Zephyr or bare-metal PAL — so the forwarding path stays inside your network.",
      },
      {
        type: "callout",
        tone: "success",
        title: "Zero centralized dependency",
        text: "The SDK ships no account service, no directory server and no vendor endpoint that a session must consult. Identity is an Ed25519 key pair, trust is a pinned public key, and routing is local state. A self-hosted relay adds reach, not authority: if it disappears, direct paths keep working and peers can be re-homed to another node with the same capability.",
      },
      { type: "h2", text: "What a relay is — and what it can see" },
      {
        type: "list",
        items: [
          "The relay is an ordinary node running `popopx_router`. It parses the 34-byte D2D header, decrements TTL, and re-sends ciphertext on the next link; it never parses the payload and never holds session keys.",
          "The session layer authenticates the header as AEAD associated data with the TTL byte zeroed, so a relay may decrement TTL without invalidating the tag — and cannot touch any other field without the endpoint rejecting the frame as `POPOPX_ERR_AUTH`.",
          "The end-to-end session, not the relay, decides whether a data frame is genuine. A relay that drops traffic is an availability problem, not a confidentiality one.",
          "What the relay does see is metadata: which node ids are talking, when, and at what volume. If that matters to your threat model, keep the relay inside your own trust boundary — which is the point of hosting it yourself.",
        ],
      },
      { type: "h2", text: "A minimal relay loop" },
      {
        type: "p",
        text: "Links are opaque send callbacks — UART, ESP-NOW, BLE L2CAP, lwIP, anything with a frame boundary. Forwarding happens inside `popopx_router_handle()` through those callbacks; `popopx_router_poll()` only pops frames addressed to the relay's own node id.",
      },
      {
        type: "code",
        lang: "c",
        title: "relay_main.c (sketch)",
        code: "popopx_router router;\npopopx_router_init(&router, popopx_node_id(self_pub));\npopopx_router_link_set(&router, 0, uart_link_send, &uart_ctx);\npopopx_router_link_set(&router, 1, lan_link_send, &lan_ctx);\n/* static next hops, or let signed route adverts learn them */\npopopx_router_route_add(&router, left_peer_id, 0, 1);\npopopx_router_route_add(&router, right_peer_id, 1, 1);\n\nfor (;;) {\n    popopx_router_tick(&router, now_ms());\n    while (uart_frame_ready(&uart_ctx))\n        popopx_router_handle(&router, 0, uart_buf, uart_len);\n    while (lan_frame_ready(&lan_ctx))\n        popopx_router_handle(&router, 1, lan_buf, lan_len);\n    uint8_t frame[PECS_MAX_FRAME_SIZE];\n    size_t len;\n    while (popopx_router_poll(&router, frame, sizeof frame, &len) == POPOPX_OK)\n        app_deliver(frame, len); /* addressed to this node, not forwarded */\n    (void)popopx_router_advertise(&router, now_ms());\n    sleep_ms(10);\n}",
      },
      {
        type: "list",
        items: [
          "One owner thread calls `handle`, `poll`, `tick` and `advertise`. The whole `popopx_*` surface is thread API, not ISR API: an ISR may only push received bytes into the transport's own SPSC ring.",
          "`PECS_RX_QUEUE_BYTES` (default 8192) bounds the RX ring and drops the newest frame when full (`PECS_QUEUE_DROP_NEWEST`), keeping the strict lock-free SPSC contract. `PECS_QUEUE_DROP_OLDEST` is available but weakens it and is only valid in the single-threaded router contract.",
          "The POSIX PAL (`pal/posix/pal_posix.c`, built as `pecs_pal_posix`) is what the host suites link, so a Linux edge relay is an ordinary process linking `pecs` plus your link callbacks. There is no shipped relay daemon: framing, transports and supervision are yours, exactly as on an MCU.",
        ],
      },
      { type: "h2", text: "The knobs that bound a relay" },
      {
        type: "table",
        head: ["Knob", "Default", "What it bounds"],
        rows: [
          ["`PECS_MAX_TTL`", "16", "Initial hop ceiling; a frame with TTL 0 is dropped as `POPOPX_ERR_TTL`"],
          ["`PECS_MAX_LINKS`", "4", "Links per router"],
          ["`PECS_MAX_ROUTES`", "16", "Routing table entries"],
          ["`PECS_RX_QUEUE_BYTES`", "8192", "RX ring; power of two, 512..65536"],
          ["`PECS_ROUTE_ADVERTISE_MS`", "30000", "Advert cadence; 0 disables adverts"],
          ["`PECS_ROUTE_ADVERTISE_LIFETIME_MS`", "90000", "Learned-route age before `popopx_router_tick()` purges it"],
          ["`PECS_ADVERT_RATE_MAX` / `_WINDOW_MS`", "8 / 1000", "Adverts accepted per ingress link before signature check; excess counted in `adverts_rate_limited`"],
        ],
      },
      { type: "h2", text: "Signed adverts, pinned issuers" },
      {
        type: "p",
        text: "v1.2.1 routers can sign route adverts as `POPOPX-PECS-ADVERT-v2`: the frame carries the origin Ed25519 key and a signature over the canonical route list, while metric bytes stay outside the signature because every relay bumps them. A router whose signer is installed sends the v2 frame first and a v1 copy for older nodes. On ingress, a v2 advert from the issuer pinned with `popopx_router_set_advert_issuer()` produces `TRUSTED` routes; everything else is a notice-level hint that never overrides `TRUSTED` or `STATIC` entries.",
      },
      {
        type: "list",
        items: [
          "If your topology is fixed, pin your own relay and gateway keys as issuers and prefer static routes for next hops — trust becomes configuration, not gossip.",
          "Metrics travel unauthenticated by design (each hop increments them), so they stay advisory: the distance is a hint, the end-to-end session is the fact.",
          "Malformed adverts count in `dropped_malformed`, bad signatures in `adverts_sig_rejected`, rate-limit drops in `adverts_rate_limited`; monitor those counters on a self-hosted relay.",
        ],
      },
      { type: "h2", text: "Hardening checklist" },
      {
        type: "list",
        ordered: true,
        items: [
          "Grant `PECS_CAP_RELAY` only where a node must forward; credential caps and `policy_caps` are ANDed, and the narrower side wins.",
          "Keep `fail_closed = 1` and a fresh CRL on the relay itself: a revoked relay credential stops being trusted even if the node keeps forwarding bytes.",
          "Pin the advert issuer(s); run `popopx_router_tick()` on a real monotonic clock so stale learned routes expire.",
          "Watch `dropped_ttl`, `dropped_noroute`, `dropped_full`, `dropped_dup` and the advert counters — they separate a shrinking TTL budget from queue pressure and loops.",
          "Assume availability is your problem: a relay can drop frames, so production topologies keep a redundant path or a direct fallback.",
          "Isolate the relay's management plane from its forwarding links; it needs network position, not secrets — never give it identity keys of the endpoints.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Trust boundary, restated",
        text: "Relay blindness is cryptographic, not total: payloads and keys stay hidden, but traffic patterns do not. A hostile relay can delay, drop or replay frames — the replay window and AEAD tags reject the replays, and the session reports what it can — but it cannot forge a frame the endpoints accept. Host the relay where you would host any other piece of your infrastructure.",
      },
      {
        type: "p",
        text: "The normative sources are `docs/en/d2d.md` (frames, router, adverts) and `docs/en/security.md` (threat model) in the SDK repository; the router counters are listed in the API chapter. This page is the site's integration walkthrough of a self-hosted edge relay.",
      },
    ],
  },
];
