import type { DocChapter } from "./types";

export const docsEn: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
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
    title: "PECS v1.1 wire format",
    subtitle: "Frames, Noise messages, credentials, CRLs and pairing URIs.",
    readTime: "12 min",
    updated: "2026-12-06",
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
          ["4", "1", "flags", "bit0 = ENCRYPTED"],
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
          ["`PECS_D2D_HEADER_SIZE`", "34", "frozen header size"],
          ["`PECS_MAX_FRAME_SIZE`", "1024", "whole frame, header included"],
          ["`PECS_MAX_PAYLOAD`", "990", "1024 - 34"],
          ["`PECS_MAX_ENCRYPTED_PAYLOAD`", "966", "990 - 8-byte seq - 16-byte tag"],
          ["`PECS_REPLAY_WINDOW`", "64", "sliding replay bitmap"],
          ["`PECS_MAX_ROUTES`", "16", "router route table"],
          ["`PECS_MAX_LINKS`", "4", "router link callbacks"],
          ["`PECS_RX_QUEUE_BYTES`", "8192", "router RX ring"],
          ["`PECS_MAX_TTL`", "16", "initial hop budget"],
        ],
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
          ["m1 ->", "32 B", "initiator ephemeral key"],
          ["m2 <-", "80 B", "responder ephemeral + encrypted static"],
          ["m3 ->", "48 B", "encrypted initiator static + payload"],
          ["bind", "97 B", "0xB7 || Ed25519 public key (32) || signature (64)"],
        ],
      },
      {
        type: "p",
        text: "After the three Noise messages, each side sends a 97-byte bind packet signed with its Ed25519 identity key. The bind ties the Noise static key to the long-term identity that appears in the credential. Payloads are accepted only after both binds verify.",
      },
      { type: "h2", text: "PC credential" },
      {
        type: "p",
        text: "A PC credential is a compact, issuer-signed grant. The fixed header is 97 bytes; the label adds 0–32 bytes; the Ed25519 signature adds 64. Total size is 161–193 bytes.",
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
          ["label_len + label", "1 + N", "UTF-8, N ≤ 32"],
          ["signature", "64", "over bytes [0, 97+N)"],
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
        text: "A CRL is a signed list, not a server call. It is 56 bytes of header, 40 bytes per entry and a 64-byte signature. At the default 16 entries the in-memory struct is 760 bytes.",
      },
      {
        type: "table",
        head: ["Offset", "Field", "Notes"],
        rows: [
          ["0", "magic “PR” + version + flags", "4 bytes"],
          ["4", "epoch", "u32, strictly increasing"],
          ["8", "issued_at", "i64 unix seconds"],
          ["16", "ttl_s", "u32, 0 = no issuer expiry"],
          ["20", "count", "u32, ≤ 16 by default"],
          ["24", "issuer key", "32 bytes"],
          ["56", "entries", "subject(32) || serial(u64), 40 bytes each"],
          ["56+40n", "signature", "64 bytes over header + entries"],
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
    title: "C API and integration",
    subtitle: "The high-level popopx.h flow and the low-level PECS entry points.",
    readTime: "11 min",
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
          ["`popopx/popopx.h`", "High-level context, config, connect, publish, subscribe, poll"],
          ["`popopx/pecs.h`", "Umbrella for the low-level PECS modules"],
          ["`popopx/pecs_d2d.h`", "34-byte frame codec and multi-hop router"],
          ["`popopx/pecs_session.h`", "Noise XX session and AEAD seal/open"],
          ["`popopx/pecs_credential.h`", "Issue, verify and delegate PC credentials"],
          ["`popopx/pecs_revocation.h`", "Sign, verify, store and load PR lists"],
          ["`popopx/pecs_pairing.h`", "0xB8 offer and URI exchange"],
          ["`popopx/secure_storage.h`", "`popopx_storage` and `popopx_signer` interfaces"],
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
        text: "v1.1 exposes `popopx_storage` for blobs and `popopx_signer` for signatures. `popopx_identity_storage_t` is the application-owned adapter shape shown on this site, not a symbol exported by the SDK. Implement load/persist/wipe in your board layer.",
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
          "The SDK does not allocate. Buffers are caller-owned and sizes are compile-time constants.",
          "A payload pointer from `popopx_poll` is valid only until the next poll; copy it before yielding.",
          "The router struct contains its RX ring; keep it static or in a long-lived allocation, never on a small task stack.",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "04",
    title: "Security model and storage",
    subtitle: "Trust anchors, revocation, replay and the honest hardware boundary.",
    readTime: "10 min",
    updated: "2026-12-06",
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
          ["Is the credential still valid?", "CRL + local time policy", "Issuer-signed list, increasing epoch, `crl_max_age_s`"],
          ["Is this frame fresh?", "Replay window + session sequence", "64-frame sliding bitmap"],
        ],
      },
      {
        type: "p",
        text: "The trust anchor is pinned at provisioning time. Credential verification requires it; a credential whose issuer differs from the anchor is rejected even if its signature is valid. A self-issued credential is the narrow bootstrap exception: issuer, subject and anchor must all be the same key.",
      },
      { type: "h2", text: "Key storage boundary" },
      {
        type: "p",
        text: "The SDK defines two interfaces. `popopx_storage` reads, writes and erases blobs (for the CRL and pairing state). `popopx_signer` exposes a public key and a sign operation, so credential and CRL signatures can stay behind a secure element.",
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
        title: "The seed must enter RAM for Noise",
        text: "Noise derives the X25519 static key from the Ed25519 seed, so the 32-byte seed is present in RAM during a handshake. A secure element can protect the key at rest, gate access with a PIN or attestation, and keep signing keys off the main core. It cannot make the Noise handshake work with the seed never leaving the chip.",
      },
      {
        type: "list",
        items: [
          "Use `popopx_signer` for owner-side credential and CRL signing when the key lives in hardware.",
          "Use `popopx_wipe` on seed copies after derivation.",
          "Do not log seeds, private keys or full credential buffers.",
          "On MCUs without a secure element, at-rest protection is a board decision; flash read-out protection is not a substitute for a secure element.",
        ],
      },
      { type: "h2", text: "Revocation semantics" },
      {
        type: "p",
        text: "A CRL is a signed, epoch-stamped list of `(subject, serial)` pairs. The device verifies the issuer against its anchor, checks freshness, then persists the list. A replayed old list cannot win because `popopx_crl_store` rejects an epoch that is not strictly greater.",
      },
      {
        type: "table",
        head: ["Policy", "Behavior"],
        rows: [
          ["`fail_closed = 1`", "Missing or stale CRL rejects the credential"],
          ["`fail_closed = 0`", "Missing or stale CRL returns `valid = 0`; application decides"],
          ["`crl_max_age_s = 0`", "Local staleness gate disabled; signature and anchor still enforced"],
          ["`now_s = 0`", "Time policy disabled for targets without an RTC; signature and anchor still enforced"],
        ],
      },
      {
        type: "p",
        text: "There is no CRL distribution channel in the SDK. You choose QR, BLE, HTTP, USB or a companion app, and you choose how often to retry. The SDK only guarantees that a list it accepts is signed, anchored, fresh enough for your policy, and newer than the last one.",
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
          ["Rollback to old CRL", "Strictly increasing epoch", "Device must have seen a newer epoch once"],
        ],
      },
      { type: "h2", text: "Out of scope" },
      {
        type: "list",
        items: [
          "No remote attestation: the protocol authenticates keys, not firmware measurements.",
          "No over-the-air update channel: OTA is a product feature, not part of PECS.",
          "No anonymity: source and destination IDs are visible to relays.",
          "No denial-of-service protection at the radio or IP layer.",
          "No side-channel-hardened crypto beyond the chosen primitives and compiler output; evaluate your threat model.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "The honest summary",
        text: "PECS gives you strong end-to-end authentication and authorization with a small, auditable surface. It does not hide metadata, it does not manage device firmware, and it does not turn a general-purpose MCU into a secure element.",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "05",
    title: "Benchmarks and platform notes",
    subtitle: "Measured host numbers, v1.0 code sizes, and what to re-measure on your board.",
    readTime: "9 min",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "Every number on this page is either measured on the repository’s crypto core or explicitly marked as not measured. There are no target latency claims for v1.1 on MCUs, because the ARM cross-compiler was not available in the measurement environment.",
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
        text: "The v1.1 tree adds credential, CRL, pairing and storage modules, so expect the core figure to grow. The router number includes its 8 KiB RX ring; subtract it when comparing against a build that overrides `PECS_RX_QUEUE_BYTES`. Re-measure with your compiler and flags before quoting a datasheet number.",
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
        text: "For MCU latency, the only honest answer in v1.1 is “measure on target.” The host figures describe the crypto core, not an STM32H5 or an nRF52840. Flash wait states, instruction cache, hardware RNG latency and the link stack dominate once the core leaves a desktop CPU.",
      },
      {
        type: "callout",
        tone: "success",
        title: "What to put in your datasheet",
        text: "Quote the SDK revision, compiler, optimization, CPU, clock, cache and crypto backend with every number. If a value was not measured on the shipping target, label it as an estimate or leave it out.",
      },
    ],
  },
];
