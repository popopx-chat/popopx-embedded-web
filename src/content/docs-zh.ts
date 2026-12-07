import type { DocChapter } from "./types";
import { SDK_MANIFEST, formatKiB } from "./generated/sdk-manifest";

const V = SDK_MANIFEST.sdk.version;
const P = SDK_MANIFEST.protocol;
const MP = SDK_MANIFEST.mobile_profile;
const HM = SDK_MANIFEST.hardware_matrix;
const HOST_INTEROP = HM.evidence.host_tests.find((suite) => suite.suite === "test_interop");
const HOST_PROFILE = HM.evidence.host_tests.find((suite) => suite.suite === "test_ble_profile");

export const docsZh: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
    group: "concepts",
    title: "架构白皮书",
    subtitle: "身份在手机，验证在设备，Edge 是可选项。",
    readTime: "9 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "POPOPX Embedded 是一个 C11 SDK：让小型设备拥有自己的 Ed25519 身份，并能直接通信，不需要消息代理，也不需要云账号。本章说明三种角色、它们交换的字节，以及可选 Edge 能做什么、不能做什么。",
      },
      {
        type: "callout",
        tone: "info",
        title: "设计命题",
        text: "设备网络应当在没有互联网、没有厂商服务的情况下继续工作，同时每台设备仍拥有独立且可撤销的身份。信任根属于所有者，而不属于中继。",
      },
      { type: "h2", text: "三种角色，而不是三个层级" },
      {
        type: "p",
        text: "拓扑图常被画成三层，但运行时真正重要的是三种角色。只有第一种是信任根。",
      },
      {
        type: "table",
        head: ["角色", "运行在", "持有", "运行时必需？"],
        rows: [
          [
            "身份钱包",
            "所有者手机（`POPOPX Chat`）",
            "所有者 Ed25519 密钥、策略、撤销 epoch",
            "否——只在签发或撤销凭证时需要",
          ],
          [
            "可选 Edge",
            "局域网主机或 ESP32 级开发板",
            "路由表、接收环形缓冲、应用层 CRL 缓存",
            "否——仅在应用需要扩展距离或存储转发时作为可选本地中继",
          ],
          [
            "设备",
            "MCU 或边缘 Linux",
            "设备 Ed25519 种子、固定信任锚、自己的凭证",
            "是——它在本地验证对端与载荷",
          ],
        ],
      },
      {
        type: "p",
        text: "手机为设备签发 **PC 凭证**。凭证把设备公钥写为 `subject`，携带能力位与有效期，并由所有者密钥签名。设备持久化该凭证，在连接建立时出示。整个过程不需要在线查询。",
      },
      { type: "h2", text: "Direct D2D 改变了什么" },
      {
        type: "p",
        text: "两台持有有效凭证的设备可以在路径中没有 Edge 的情况下直接连接。它们在任意能承载完整帧的链路上运行 Noise XX——UART、BLE、CAN、IP 均可——交换凭证，然后用 34 字节 PECS 帧封装载荷。示例默认走 Direct D2D；Edge 是优化项，不是依赖项。",
      },
      {
        type: "list",
        items: [
          "**距离与存储转发（应用层）：** Edge 应用可以为休眠节点暂存帧，并在两种链路之间桥接；SDK 路由器会立即调用下一跳链路，不会为断开的链路缓冲。",
          "**CRL 缓存（应用层）：** Edge 应用可以把已签名的撤销列表带给很少在线的设备；SDK 定义 CRL 格式与验证，不定义分发通道。",
          "**没有新权力：** Edge 不持有能签发凭证或伪造设备签名的密钥。",
          "**可以缺席：** Edge 消失后，已配对设备之间的直连仍然工作。",
        ],
      },
      { type: "h2", text: "Edge 能看到什么" },
      {
        type: "p",
        text: "中继必须读取路由头。该头部会暴露源/目的节点 ID、帧类型、TTL 与序列号。载荷保持端到端密封：当 `PECS_FRAME_FLAG_ENCRYPTED` 置位时，中继看到的是密文与 Poly1305 标签，而不是明文。",
      },
      {
        type: "table",
        head: ["Edge 可见", "Edge 不可见"],
        rows: [
          ["转发所需的 34 字节头字段", "明文主题与载荷"],
          ["帧时序、大小与链路元数据", "Noise 会话密钥"],
          ["它缓存的已签名 CRL 数据块", "所有者或设备的私钥"],
        ],
      },
      {
        type: "p",
        text: "因此 Edge 是元数据观察者与可用性依赖，不是信任锚。被攻陷的 Edge 可以丢弃或延迟流量，但不能凭空生成身份，也不能解密端到端载荷。",
      },
      { type: "h2", text: "身份派生" },
      {
        type: "p",
        text: "设备身份是一对 Ed25519 密钥。同一个 32 字节种子通过双有理映射派生出 Noise 使用的 X25519 静态密钥，因此只需持久化一个秘密，而不是两个。D2D 头中的节点 ID 是由公钥派生的稳定 64 位值，不是秘密。",
      },
      {
        type: "code",
        lang: "c",
        title: "身份与凭证",
        code: `popopx_identity id;
popopx_credential cred;
uint8_t cred_buf[PECS_CRED_MAX_SIZE];
size_t cred_len = 0;

popopx_identity_generate(&id);

memset(&cred, 0, sizeof(cred));
memcpy(cred.subject, id.pub, 32);
cred.capabilities = PECS_CAP_MESSAGE | PECS_CAP_ROUTE;
cred.serial = 1;
cred.not_after = 0;                 /* 0 = 不过期 */
popopx_credential_issue(&owner, &cred, cred_buf, sizeof(cred_buf),
                        &cred_len);`,
      },
      { type: "h2", text: "失效模式" },
      {
        type: "table",
        head: ["失效", "影响", "恢复"],
        rows: [
          ["手机离线", "无法新增配对或撤销", "既有凭证在到期前继续工作"],
          ["Edge 离线", "少了中继路径；D2D 仍可用", "直连或恢复中继"],
          ["CRL 过期", "由策略决定拒绝还是放行", "明确设置 `crl_max_age_s` 与 `fail_closed`"],
          ["设备时钟错误", "有效期与 CRL 新鲜度判断失真", "连接前对时；仅在头文件允许处使用 `now_s = 0`"],
          ["设备丢失", "凭证在撤销前仍然有效", "为 subject + serial 签发 CRL 条目并送达"],
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "它不是云平台的替代品",
        text: "SDK 不提供 NAT 穿透、全球消息代理、OTA 更新或远程证明。它提供身份、认证会话、授权与撤销原语。产品级可用性仍由你的设计负责。",
      },
      { type: "h2", text: "明确不在范围内" },
      {
        type: "list",
        items: [
          "没有隐藏的安全元件驱动：`popopx_storage` 与 `popopx_signer` 是接口，由板级层绑定。",
          "没有 CRL 分发服务：SDK 验证并存储已签名列表，传输方式由应用决定。",
          "没有匿名网络：节点 ID 稳定存在，且对中继可见。",
          "没有配网云：配对是手机与设备之间的本地 URI 交换。",
        ],
      },
      { type: "rule" },
      {
        type: "p",
        text: "下一章给出字节布局，随后是 API 章节中的 C 入口点。安全章节会不掺营销地说明边界。",
      },
    ],
  },
  {
    id: "pecs",
    number: "02",
    group: "concepts",
    title: `PECS v${V} 线格式`,
    subtitle: `帧、Noise 消息、控制载荷、凭证、CRL 与配对 URI。自 v1.2 起线格式未变。`,
    readTime: "13 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "PECS 是由头文件定义的线格式契约。“兼容”意味着线上字节相同、验证规则相同，而不是参加了某个标志计划。除特别说明外，下文的多个字节字段均为小端。",
      },
      { type: "h2", text: "D2D 帧头" },
      {
        type: "table",
        head: ["偏移", "大小", "字段", "说明"],
        rows: [
          ["0", "1", "magic 'P'", "ASCII 0x50"],
          ["1", "1", "magic 'X'", "ASCII 0x58"],
          ["2", "1", "version", "1"],
          ["3", "1", "type", "1 = DATA，2 = CONTROL"],
          ["4", "1", "flags", "bit0 = ENCRYPTED；bit1 = REKEY（v1.2）"],
          ["5", "1", "ttl", "由中继递减"],
          ["6", "2", "reserved", "必须为 0"],
          ["8", "8", "src", "源节点 ID"],
          ["16", "8", "dst", "目的节点；全 1 = 广播"],
          ["24", "8", "seq", "加密时的会话传输序列号"],
          ["32", "2", "plen", "载荷长度；必须等于帧长 - 34"],
          ["34", "N", "payload", "加密时为密文 || 16 字节标签"],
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
        title: "TTL 字节不被认证",
        text: "AEAD 关联数据是完整 34 字节头，但偏移 5 的 TTL 字节在两端都置零。中继可递减 TTL 而不破坏标签；其余头字段都与密文绑定。",
      },
      {
        type: "table",
        head: ["常量", "默认值", "含义"],
        rows: [
          ["`PECS_D2D_HEADER_SIZE`", `${P.frame_header_bytes}`, "冻结的头长度"],
          ["`PECS_MAX_FRAME_SIZE`", `${P.frame_max_bytes}`, "整帧，含头"],
          ["`PECS_MAX_PAYLOAD`", `${P.payload_max_bytes}`, `${P.frame_max_bytes} - ${P.frame_header_bytes}`],
          ["`PECS_MAX_ENCRYPTED_PAYLOAD`", `${P.plaintext_max_bytes}`, `${P.payload_max_bytes} - ${P.session_seq_len} 字节 seq - ${P.aead_tag_len} 字节标签`],
          ["`PECS_REPLAY_WINDOW`", `${P.replay_window}`, "滑动重放位图"],
          ["`PECS_MAX_ROUTES`", `${P.max_routes}`, "路由器路由表"],
          ["`PECS_MAX_LINKS`", `${P.max_links}`, "路由器链路回调"],
          ["`PECS_RX_QUEUE_BYTES`", `${P.rx_queue_bytes}`, "路由器接收环形缓冲"],
          ["`PECS_MAX_TTL`", `${P.max_ttl}`, "初始跳数预算"],
          ["`PECS_BCAST_DEDUP_SLOTS`", `${P.bcast_dedup_slots}`, "广播去重槽位"],
          ["`PECS_ROUTE_ADVERTISE_MS`", `${P.advertise_interval_ms}`, "路由通告节奏；0 关闭"],
          ["`PECS_OTA_MAX_PUBLISHERS`", `${P.ota_max_publishers}`, "每次 OTA begin 固定的发布者公钥数"],
          ["`PECS_REKEY_TOMBSTONE_FRAMES`", `${P.rekey_tombstone_frames}`, "切换后容忍的旧密钥帧数"],
          ["`PECS_QUEUE_OVERFLOW_POLICY`", P.queue_overflow_policy, "路由器接收环；DROP_OLDEST 仅限单线程"],
        ],
      },
      { type: "h2", text: "v1.2 控制载荷" },
      {
        type: "p",
        text: "v1.2 扩展了 CONTROL 帧，34 字节头与 DATA 路径保持不变。载荷以类型字节开始：",
      },
      {
        type: "list",
        items: [
          "`POPOPX_CTRL_HANDSHAKE`（0x01）与 `POPOPX_CTRL_CREDENTIAL`（0x02）承载高层句柄的握手与凭证交换。",
          "`POPOPX_CTRL_REKEY`（0x03）开始并结束一轮 rekey；帧本身置 `PECS_FRAME_FLAG_REKEY`（0x02）。",
          "`PECS_CTRL_ROUTE_ADVERTISE`（82，ASCII “R”）是路由通告：版本 1、计数字节，然后是 9 字节条目——目的节点 ID（u64 LE）与度量（u8）。条目 0 永远是发送者自身、度量为 0，邻居无需额外查表即可学到第一跳。",
        ],
      },
      {
        type: "p",
        text: "通告以广播 CONTROL 帧在每个链路上发出，频率不超过 `PECS_ROUTE_ADVERTISE_MS` 一次；重广播帧按 `PECS_BCAST_DEDUP_SLOTS` 个槽位去重。rekey 一旦切换立即生效；旧密钥封装的帧在每个方向上最多被接受 `PECS_REKEY_TOMBSTONE_FRAMES` 帧，随后会话 fail closed。",
      },
      { type: "h2", text: "Noise 握手" },
      {
        type: "p",
        text: "套件为 `Noise_XX_25519_ChaChaPoly_SHA256`，prologue 为空。握手消息大小固定：",
      },
      {
        type: "table",
        head: ["消息", "大小", "内容"],
        rows: [
          ["m1 ->", `${P.handshake_m1_bytes} B`, "发起方临时公钥"],
          ["m2 <-", `${P.handshake_m2_bytes} B`, "响应方临时公钥 + 加密静态密钥"],
          ["m3 ->", `${P.handshake_m3_bytes} B`, "加密的发起方静态密钥 + 载荷"],
          ["bind", `${P.bind_bytes} B`, `0xB7 || Ed25519 公钥 (32) || 签名 (${P.sig_len})`],
        ],
      },
      {
        type: "p",
        text: "三条 Noise 消息之后，双方各发送一个 97 字节 bind 包，用 Ed25519 身份密钥签名。bind 把 Noise 静态密钥与凭证中出现的长期身份绑定。只有两个 bind 都验证通过，才接受载荷。",
      },
      { type: "h2", text: "PC 凭证" },
      {
        type: "p",
        text: `PC 凭证是紧凑的、由签发者签名的授权。固定头 ${P.credential_header_bytes} 字节；label 增加 0–${P.credential_max_label} 字节；Ed25519 签名增加 ${P.sig_len} 字节。总大小为 ${P.credential_min_bytes}–${P.credential_max_bytes} 字节。`,
      },
      {
        type: "table",
        head: ["字段", "大小", "说明"],
        rows: [
          ["magic", "2", "“PC”"],
          ["version + flags", "2", "version 1；bit0 = SELF_ISSUED"],
          ["capabilities", "2", "u16 掩码"],
          ["reserved", "2", "0"],
          ["serial", "8", "u64"],
          ["not_before / not_after", "16", "i64 Unix 秒；0 = 不过期"],
          ["issuer key", "32", "Ed25519"],
          ["subject key", "32", "Ed25519"],
          ["label_len + label", "1 + N", `UTF-8，N ≤ ${P.credential_max_label}`],
          ["signature", `${P.sig_len}`, `覆盖字节 [0, ${P.credential_header_bytes}+N)`],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "对固定信任锚验证",
        code: `popopx_credential cred;
int rc = popopx_credential_verify(&cred, buf, len,
                                  trust_anchor,   /* 必需，非 NULL */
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
          "信任锚是强制的。传 NULL 会被拒绝；校验不可关闭。",
          "自签发凭证只有在 issuer、subject 与 anchor 为同一密钥时才被接受。",
          "有效能力是凭证能力位经本地策略掩码过滤后的结果。",
          "委托必须衰减：子凭证由父 subject 签名，能力是父集子集，有效期落在父窗口内。",
        ],
      },
      { type: "h2", text: "PR 撤销列表" },
      {
        type: "p",
        text: `CRL 是已签名列表，不是服务器调用。它由 ${P.crl_header_bytes} 字节头、每项 ${P.crl_entry_bytes} 字节、${P.sig_len} 字节签名组成。默认 ${P.crl_max_entries} 项时，内存结构为 ${P.crl_struct_bytes} 字节。`,
      },
      {
        type: "table",
        head: ["偏移", "字段", "说明"],
        rows: [
          ["0", "magic “PR” + version + flags", "4 字节"],
          ["4", "epoch", "u32，严格递增"],
          ["8", "issued_at", "i64 Unix 秒"],
          ["16", "ttl_s", "u32，0 = 签发者不设过期"],
          ["20", "count", `u32，默认 ≤ ${P.crl_max_entries}`],
          ["24", "issuer key", "32 字节"],
          [`${P.crl_header_bytes}`, "entries", `subject(32) || serial(u64)，每项 ${P.crl_entry_bytes} 字节`],
          [`${P.crl_header_bytes}+${P.crl_entry_bytes}n`, "signature", `${P.sig_len} 字节，覆盖头 + 条目`],
        ],
      },
      {
        type: "list",
        items: [
          "serial 为 0 的条目撤销该 subject 的所有 serial。",
          "`popopx_crl_store` 只在新区 epoch 严格大于已存 epoch 时接受更新。",
          "选择 fail-open 时，`popopx_crl_load` 在列表缺失或过期时返回 `valid = 0`。",
          "没有 RTC 的目标可用 `now_s = 0` 关闭时间策略；签名与锚检查仍执行。",
        ],
      },
      { type: "h2", text: "配对 offer" },
      {
        type: "p",
        text: "配对通过任意文本承载交换三条短 URI：二维码、BLE 特征或聊天消息。offer 为 121 字节：",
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
        text: "offer 签名覆盖 32 字节标签 `POPOPX-PECS-PAIR-v1`（补零）及其后的已签名前缀。手机用所有者密钥签名并返回凭证 URI。设备只在签发者等于其固定信任锚时接受。",
      },
      {
        type: "callout",
        tone: "success",
        title: "一份契约，可覆盖的预算",
        text: "上述大小是 `pecs_config.h` 中由 `#ifndef` 保护的默认值。你可以在编译期降低帧、队列与路由预算，但 34 字节头布局与验证规则不会改变。",
      },
    ],
  },
  {
    id: "api",
    number: "03",
    group: "api",
    title: "C API 与集成",
    subtitle: "高层 popopx.h 流程与低层 PECS 入口点。",
    readTime: "16 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "SDK 有两层。`popopx.h` 用小型事件循环驱动身份、配对、会话与主题；当你需要自己掌控调度时，`pecs_*.h` 直接暴露帧、凭证、撤销与配对。",
      },
      { type: "h2", text: "头文件" },
      {
        type: "table",
        head: ["头文件", "用途"],
        rows: [
          ["`popopx/popopx.h`", "高层上下文、配置、授权门禁、连接、发布、订阅、轮询、统计"],
          ["`popopx/pecs.h`", "低层 PECS 模块的伞形头"],
          ["`popopx/pecs_d2d.h`", "34 字节帧编解码与多跳路由器"],
          ["`popopx/pecs_session.h`", "Noise XX 会话与 AEAD 封装/解封"],
          ["`popopx/pecs_credential.h`", "PC 凭证签发、验证与委托"],
          ["`popopx/pecs_revocation.h`", "PR 列表签名、验证、存储与加载"],
          ["`popopx/pecs_pairing.h`", "0xB8 offer 与 URI 交换"],
          ["`popopx/pecs_ota.h`", "PXFW 信封、流式验证器、发布者固定"],
          ["`popopx/pecs_ringbuf.h`", "无锁 SPSC 环形缓冲与溢出策略"],
          ["`popopx/transport.h`", "单函数传输接缝；BLE GATT Mobile Profile 桥接以参考实现随仓库发布"],
          ["`popopx/secure_storage.h`", "`popopx_storage`、`popopx_signer` 与 `popopx_identity_provider` 接口"],
        ],
      },
      { type: "h2", text: "高层生命周期" },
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
          "`popopx_init` 校验配置并绑定身份、传输、存储与策略。",
          "`popopx_pair` 通过 `popopx_pair_bearer` 发布 offer 并消费凭证 URI。",
          "`popopx_connect` 为某个对端运行 Noise XX、两个 97 字节 bind 与凭证验证。",
          "`popopx_publish` 把主题头写进密文，并发送一个密封帧。",
          "`popopx_subscribe` 记录接收事件的主题过滤条件。",
          "`popopx_poll` 返回 `PEER_UP`、`MESSAGE` 或 `PEER_DOWN`；载荷指针在下一次轮询前有效。",
        ],
      },
      {
        type: "p",
        text: "跨越 v1.1.1 与 v1.2，`popopx_config` 携带三个时间钩子：遗留的墙上时钟 `time()`（Unix 秒）、首选的 `time_info()` 回调（同时声明时钟信任级别），以及用于期限的单调 `time_ms()`。`session_timeout_ms` 只能与 `time_ms()` 一起设置；缺少所需时钟时 `popopx_init` 返回 `POPOPX_ERR_TIME`，`fail_closed` 缺少存储或信任锚时返回 `POPOPX_ERR_NOTFOUND`。",
      },
      {
        type: "p",
        text: "v1.1.1 把墙上时钟的信任级别显式化。只有 `POPOPX_TIME_RTC` 与 `POPOPX_TIME_TRUSTED` 会把墙上时间送入凭证与 CRL 检查；`POPOPX_TIME_NONE`、`POPOPX_TIME_UPTIME` 以及失败的回调都会得到 `now_s = 0`，因此凭证有效期仍按字面执行，而不是对照一个编造的日期。",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/popopx.h",
        code: `typedef enum popopx_time_source {
    POPOPX_TIME_NONE = 0,    /* 无时钟                                     */
    POPOPX_TIME_UPTIME = 1,  /* 自启动起单调，非墙上时钟                    */
    POPOPX_TIME_RTC = 2,     /* 未认证的墙上时钟                            */
    POPOPX_TIME_TRUSTED = 3  /* 已认证或外部锚定的时钟                       */
} popopx_time_source;

typedef struct popopx_time_info {
    int64_t unix_s;         /* Unix 秒；0 = 未知                           */
    uint32_t source;        /* popopx_time_source                          */
    uint32_t uncertainty_s; /* 建议误差上界，0 = 未指定                     */
} popopx_time_info;

/* popopx_config 新增： */
int (*time_info)(void *ctx, popopx_time_info *info); /* 首选的时钟 */
void *time_info_ctx;`,
      },
      {
        type: "code",
        lang: "c",
        title: "配对与连接",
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
    /* NULL 表示复用配对时学到的凭证。 */
    return popopx_connect(&h, peer_pub, NULL, 0);
}`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "不要臆造安全存储类型",
        text: "SDK 为数据块提供 `popopx_storage`，为签名提供 `popopx_signer`。`popopx_identity_storage_t` 是本网站展示的应用自带适配器形状，不是 SDK 导出的符号。请在板级层实现 load/persist/wipe。",
      },
      { type: "h2", text: "v1.1.1 授权门禁与状态诊断" },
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
    uint32_t pending_dropped; /* 因队列已满而丢弃的事件数 */
    uint32_t pending_depth;   /* 当前排队的事件数           */
    uint32_t peers_active;    /* 处于 ACTIVE 状态的对端槽位 */
} popopx_stats_info;

int popopx_stats(const popopx *h, popopx_stats_info *out);`,
      },
      {
        type: "list",
        items: [
          "一次调用跑完整门禁：对照固化信任锚与句柄时钟执行 `popopx_credential_verify`、常数时间比对 `subject == peer_pub`（失败为 `POPOPX_ERR_CREDENTIAL`）、`popopx_credential_permits(required_caps, policy_caps)`（失败为 `POPOPX_ERR_AUTH`）以及 CRL 拦截。",
          "存在已验证列表时，匹配的 `(subject, serial)` 条目——serial 0 撤销该 subject 的全部序列号——返回 `POPOPX_ERR_AUTH`。没有已验证列表时，`fail_closed = 1` 返回 `POPOPX_ERR_NOTFOUND` 而不是未经检查地放行；fail-open 保留其余检查。",
          "对端握手以 `PECS_CAP_MESSAGE` 调用同一门禁，因此被撤销的设备无法进入 `PEER_UP`。`out` 非 NULL 时接收解码后的凭证。",
          "`popopx_stats` 报告待处理环（`POPOPX_MAX_PEERS + 2` 个条目，默认四个对端槽位时为 6）：队列满时丢弃最旧事件并累加 `pending_dropped`。把递增的计数当作数据丢失而不是背压——帧在接收时就泵入事件，突发的帧流无法藏进路由器环里。",
        ],
      },
      { type: "h2", text: "低层 D2D 路径" },
      {
        type: "p",
        text: "当你已经掌控会话与链路时，可直接写入和解析帧。路由器可在链路之间转发帧，但它不创建会话或凭证。",
      },
      {
        type: "code",
        lang: "c",
        title: "密封并注入",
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

/* 本地注入使用 -1 作为入口链路。 */
popopx_router_handle(&router, -1, frame, PECS_D2D_HEADER_SIZE + ct_len);`,
      },
      {
        type: "list",
        items: [
          "`popopx_router_init` 使用的存储必须在路由器生命周期内有效；8 KiB 接收环就在结构体内。",
          "用 `popopx_router_link_set` 注册链路；回调发送一个完整帧，成功返回 0。",
          "`popopx_router_handle` 转发非本节点帧，递减 TTL，且绝不从入口链路原路返回。",
          "`popopx_router_poll` 取出一个发给本节点或广播的完整帧。",
        ],
      },
      { type: "h2", text: "v1.2 会话期限与统计" },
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
          "在 `popopx_session_init` 之后武装期限；对端 bind 验证通过前，每一次成功的握手步骤都会刷新它。在你的周期上下文中调用 `popopx_session_tick`：期限耗尽会毒化会话并返回 `POPOPX_ERR_TIMEOUT`。",
          "`popopx_session_poison` 清零全部密钥材料，把阶段留在 `FAILED`，且幂等；`popopx_session_poisoned` 报告状态，之后的 seal/open/read/write 返回 `POPOPX_ERR_STATE`。",
          "计数器在整个会话生命周期内累计，用 `popopx_session_get_stats` 拷出；`rekey_stragglers` 统计切换后仍被接受的旧密钥帧。",
        ],
      },
      { type: "h2", text: "v1.2 rekey" },
      {
        type: "p",
        text: "rekey 轮次让会话在双方换用新密钥时保持在线。只有 Noise 发起方可以启动。",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/pecs_session.h 与 popopx.h",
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

int popopx_rekey(popopx *h);   /* 每个 ACTIVE 发起方槽位各一轮 */`,
      },
      {
        type: "list",
        items: [
          "发起方用旧发送密钥封装一个新的 32 字节盐。响应方回复自己的盐加 `SHA-256(发起方盐)`，并在回复发出后才提交。",
          "发起方解封回复，以常数时间比较回显（`popopx_ct_compare`），再用 `popopx_session_rekey_finish` 安装新密钥；`popopx_session_rekey_abort` 放弃本轮并保留旧密钥，不毒化会话。",
          "本轮走正常重放窗口：AEAD 序列号取外层头的 `seq`，AAD 是 TTL 字节置零的 34 字节头，与数据帧完全一致。",
          "切换后，旧密钥帧在每个方向上最多被接受 `PECS_REKEY_TOMBSTONE_FRAMES`（16）帧，然后 fail closed。`popopx_rekey` 为每个 ACTIVE 的发起方槽位启动一轮；没有活动槽位时返回 `POPOPX_ERR_NOTFOUND`。",
        ],
      },
      { type: "h2", text: "v1.2 OTA：多发布者与进度" },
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
          "多密钥变体接受内嵌发布者公钥匹配 `count` 个固定公钥之一（`1..PECS_OTA_MAX_PUBLISHERS`，默认 4）的信封。轮换方式：预置 {新, 旧}，用新密钥发布，再移除旧密钥。",
          "进度回调在每次被接受的 `popopx_ota_update` 后触发，携带已完成与总字节数；最终校验通过时再以 `(image_len, image_len)` 触发一次。",
          "`popopx_ota_finish` 在流被截断或完整性/签名失败时返回 `POPOPX_ERR_ERASED`：验证器被销毁，传输需从信封头重新开始。验证器在每条退出路径上都会被擦除。",
        ],
      },
      { type: "h2", text: "v1.1.1 委托链" },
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
          "`chain[0]` 按与 `popopx_credential_verify` 相同的规则对照信任锚验证：信任锚必需、自签发一致性、按字面执行的有效期窗口。",
          "每一跳都必须由上一凭证的 subject 签名（常数时间比对，失败为 `POPOPX_ERR_CREDENTIAL`），只能收窄能力（越权为 `POPOPX_ERR_CREDENTIAL`），只能收窄有效期（子窗口超出父窗口为 `POPOPX_ERR_TIME`）。",
          "`chain[chain_len - 1]` 是叶子凭证，成功时写入 `*leaf`。跳序被跳过、重排或重放都会失败，且衰减在验证时重新检查，因此被委托的签发者无法通过直接签名来扩宽根授权。",
        ],
      },
      { type: "h2", text: "v1.2 对端生命周期与路由器计数" },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/popopx.h 与 pecs_d2d.h",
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
          "`popopx_peer_state` 报告槽位生命周期而不暴露槽位本身；句柄从未见过的对端返回 `POPOPX_PEER_FREE`。",
          "`popopx_router_advertise` 广播发送者与所有已用路由，受 `PECS_ROUTE_ADVERTISE_MS` 限速；间隔未到或通告被禁用时返回 `POPOPX_ERR_WAIT`。",
          "`popopx_router_stats` 统计在用路由、接收与转发的帧、TTL/无路由/队列满/重复/畸形丢弃，以及发送、接收与中继的通告。",
          "`popopx_router_set_overflow` 选择 `PECS_QUEUE_DROP_NEWEST`（默认，无锁 SPSC）或 `PECS_QUEUE_DROP_OLDEST`（仅单线程路由器契约）。",
        ],
      },
      { type: "h2", text: "平台适配" },
      {
        type: "table",
        head: ["目标", "状态", "仓库提供的内容"],
        rows: [
          ["ESP32-S3 / ESP-IDF", "参考示例", "FreeRTOS PAL、NVS 种子、UART 链路任务"],
          ["STM32F407 / H563", "参考示例", "CMSIS 初始化、硬件 RNG、SysTick、UART"],
          ["POSIX 主机", "参考构建", "POSIX PAL；存储与传输已提供"],
          ["nRF52840 / Zephyr", "参考示例", "`examples/zephyr_nrf52`：Zephyr PAL、UART1 链路、RAM 存储"],
          ["RP2040 / Pico SDK", "参考示例", "`examples/rp2040`：裸机 PAL、UART1 链路、pico_rand"],
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "ESP-IDF 初始化",
        code: `nvs_flash_init();
popopx_pal_baremetal_set_entropy(pal_entropy, NULL);
popopx_pal_baremetal_set_time(pal_time_ms, NULL);
popopx_pal_set(popopx_pal_baremetal());

app_identity_init(&id);                 /* NVS key "seed" */
popopx_router_init(&router, popopx_node_id(id.pub));
link_uart_start(&router);               /* u16-LE 长度 + 帧 */`,
      },
      {
        type: "p",
        text: "Zephyr 侧链接 `pecs` 与 `pecs_pal_zephyr`，然后实现完整帧链路。BLE MTU 分片由应用负责：路由器要求每次 `popopx_router_handle` 恰好传入一帧。",
      },
      { type: "h2", text: "错误与所有权" },
      {
        type: "list",
        items: [
          "返回值为 `POPOPX_OK` 或负的 `POPOPX_ERR_*`。`POPOPX_ERR_ARG` 表示调用方传入了不可能的缓冲区或长度。",
          "`POPOPX_ERR_ERASED`（-16）表示验证器或上下文因完整性失败被销毁——请重新开始传输。`POPOPX_ERR_TIMEOUT`（-17）表示握手或 bind 期限耗尽，会话已被毒化。",
          "`POPOPX_ERR_CORRUPT`（-18）表示持久化状态未通过完整性或长度检查；`POPOPX_ERR_IO`（-19）表示存储后端本身失败（总线、Flash、权限）。CRL 加载在两种 fail 模式下都把 I/O 视为致命错误，并按策略在 NOTFOUND/CORRUPT 时降级。",
          "SDK 不做动态分配。缓冲区归调用方所有，大小是编译期常量。",
          "`popopx_poll` 返回的载荷指针只在下一次轮询前有效；让出 CPU 前请复制。",
          "路由器结构体内含接收环；请放静态区或长生命周期分配，不要放在小任务栈上。",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "09",
    group: "security",
    title: "安全模型与存储",
    subtitle: "信任锚、启动门槛、撤销、熵源、v1.2.1 闭环，以及诚实的硬件边界。",
    readTime: "14 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "PECS 组合标准原语，而不是另造密码。安全论证关注密钥放在哪里、签了什么，以及检查无法完成时选择哪种失败方式。",
      },
      { type: "h2", text: "信任决策" },
      {
        type: "table",
        head: ["决策", "由谁做", "证据"],
        rows: [
          ["对端是否通过认证？", "Noise XX + 97 字节 bind", "静态密钥占有 + Ed25519 签名"],
          ["对端是否被授权？", "PC 凭证验证", "签发者签名、subject 绑定、能力位、有效期"],
          ["凭证是否仍有效？", "高层授权门禁（`popopx_authorization_check`）+ 本地时间策略", "签发者签名、subject 绑定、能力位、CRL 拦截、递增 epoch"],
          ["帧是否新鲜？", "重放窗口 + 会话序列", "64 帧滑动位图"],
          ["会话是否仍在线？", "单调期限 + 毒化", "期限耗尽即清空密钥；后续调用 fail closed"],
        ],
      },
      {
        type: "p",
        text: "信任锚在配网时固定。凭证验证必须提供它；即使签名有效，签发者不等于锚的凭证也会被拒绝。自签发凭证是狭窄的引导例外：issuer、subject 与 anchor 必须是同一密钥。",
      },
      { type: "h2", text: "启动门槛" },
      {
        type: "p",
        text: "自 v1.1.1 与 v1.2 起，高层句柄会拒绝那些缺少应有证据仍要运行的配置：",
      },
      {
        type: "list",
        items: [
          "设置了 `session_timeout_ms` 却没有单调 `time_ms()` 时，`popopx_init` 返回 `POPOPX_ERR_TIME`；时钟未提供，期限就不能武装。",
          "`fail_closed = 1` 且没有存储或没有信任锚时，`popopx_init` 返回 `POPOPX_ERR_NOTFOUND`，而不是启动一个永远无法加载 CRL 的节点。",
          "`popopx_init` 以常数时间把所配置 `popopx_signer` 的公钥与设备身份绑定，不一致即拒绝启动（`POPOPX_ERR_BINDING`），被调换或过期的适配器无法冒充本节点。",
          "`popopx_identity_provider_load` 在每次加载时执行同样的绑定并擦除临时值；回调缺失返回 `POPOPX_ERR_ARG`，加载错误原样上抛，签名器公钥与加载的身份不一致返回 `POPOPX_ERR_BINDING`。",
          "`popopx_connect` 把出示的凭证绑定到本设备：subject 必须等于本地身份公钥，以常数时间比较（`popopx_ct_compare`），否则返回 `POPOPX_ERR_CREDENTIAL`。配对执行同样的 subject 检查。",
          "期限耗尽会执行 `popopx_session_poison`：密钥被清空，会话报告 `POPOPX_ERR_TIMEOUT`，之后的 seal/open/read/write 返回 `POPOPX_ERR_STATE`。",
        ],
      },
      { type: "h2", text: "两个时钟，两种信任级别" },
      {
        type: "p",
        text: "墙上时钟与单调时钟回答不同问题，分别配置。`time()`（Unix 秒）决定凭证有效期与 CRL 新鲜度；它是不受信的输入，水平取决于板载 RTC。`time_ms()` 只度量握手期限的流逝时间，绝不参与有效性检查。首选的墙上时钟钩子是 `time_info()`，它同时声明读数的来源。",
      },
      {
        type: "list",
        items: [
          "只有 `POPOPX_TIME_RTC` 与 `POPOPX_TIME_TRUSTED` 会把墙上时间送入凭证与 CRL 检查。`POPOPX_TIME_NONE`、`POPOPX_TIME_UPTIME` 以及失败的回调都会得到 `now_s = 0`：时间策略降级为锚定的签名检查，而不是接受一个编造的日期。",
          "无 RTC：不设置该时钟，或报告 `POPOPX_TIME_NONE` / `POPOPX_TIME_UPTIME`；签名、锚与 subject 检查仍执行，有效期窗口按字面执行而不是被跳过。",
          "绝不为了“让时间窗口动起来”而把运行时长声明为 `POPOPX_TIME_TRUSTED`：单调计数器每次启动都归零，过期的设备会给出远古日期，而被攻陷的设备可以给出任意日期。",
          "期限：设置 `session_timeout_ms` 并提供 `time_ms()`；对端 bind 验证前，每次成功握手都会刷新期限，慢但活的握手不会被误杀。",
          "绝不互相派生：把墙上时钟喂给 `time_ms()`，一次时钟跳变就可能杀死活着的握手，或延长已死的握手。",
        ],
      },
      { type: "h2", text: "熵源失败即关闭" },
      {
        type: "p",
        text: "所有密钥、nonce 与握手临时值都来自 PAL 熵钩子。`popopx_random` 在三种情况下 fail closed：没有 PAL 或没有随机函数、返回非零、输出全零——最后一种会被清零并报告 `POPOPX_ERR_CRYPTO`，因为全零的“成功”永远不是可用的密钥。",
      },
      {
        type: "list",
        items: [
          "身份生成、握手临时值、配对 nonce 与 rekey 盐都会上抛同一个错误，而不是继续。",
          "熵源死亡会中止启动或握手；它绝不降级到更弱的随机源。",
          "示例接入硬件 RNG（ESP32 `esp_fill_random`、STM32 RNG、RP2040 `pico_rand`）；没有 RNG 的板子宁可阻止启动，也不要出货。",
        ],
      },
      { type: "h2", text: "密钥存储边界" },
      {
        type: "p",
        text: "SDK 定义三个接口。`popopx_storage` 读写擦除数据块（用于 CRL 与配对状态）。`popopx_signer` 暴露公钥与签名操作，使凭证和 CRL 签名可以留在安全元件之后。`popopx_identity_provider` 在一次调用中加载身份，并可一并加载签名器——且在返回前执行签名器/身份绑定检查。",
      },
      {
        type: "code",
        lang: "c",
        title: "应用自带的身份适配器",
        code: `/* 不是 SDK 类型：在你的板级层实现这个形状。 */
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
        title: "Noise 静态密钥的边界",
        text: "使用软件身份提供者时，Noise 从 Ed25519 种子派生 X25519 静态密钥，因此握手期间 32 字节种子会出现在 RAM 中。使用身份提供者 ABI 2 时，安全元件改为暴露 `public_key`、`sign` 与 `dh` 钩子：`es`/`se` 步骤调用 `dh(peer_pub)`，以基点 `{9}` 调用可取得与静态标量匹配的 Montgomery 公钥，静态标量始终不离开元件。提供者证明自校验并以 `POPOPX_ERR_BINDING` 绑定；全零 DH 输出返回 `POPOPX_ERR_CRYPTO`。软件提供者句柄在加载时仍会把身份复制进 RAM，请用读保护或 MPU 保护这块内存。",
      },
      {
        type: "list",
        items: [
          "当所有者密钥存放在硬件中时，用 `popopx_signer` 签发凭证与 CRL；SDK 在签名前以常数时间把它的公钥与身份比对。",
          "当身份与签名器共用安全元件时，用 `popopx_identity_provider` ABI 2：`public_key`、`sign` 与 `dh` 让静态标量不进入宿主，`popopx_init()` 校验 `abi_version == 2` 与绑定关系。",
          "派生完成后对种子副本调用 `popopx_wipe`。",
          "不要记录种子、私钥或完整凭证缓冲区。",
          "没有安全元件的 MCU 上，静态保护是板级决策；Flash 读保护不能替代安全元件。",
        ],
      },
      { type: "h2", text: "撤销语义" },
      {
        type: "p",
        text: "CRL 是带 epoch 的已签名 `(subject, serial)` 列表。持久化使用两个槽位加一个提交标记：`popopx_crl_store` 先擦除 `crl_a` / `crl_b` 中不活跃的那个槽，在里面写入新列表，再写 `crl_commit`。新 epoch 必须严格更大，否则以 `POPOPX_ERR_VERSION` 拒绝更新。撕裂的槽位或标记报告为 `POPOPX_ERR_CORRUPT`，绝不半装入。升级后首次启动会做一次性迁移，导入 v1.1 的 `crl` / `crl_epoch` 键；`popopx_crl_store_clear()` 会移除两个槽位与标记。",
      },
      {
        type: "table",
        head: ["策略", "行为"],
        rows: [
          ["`fail_closed = 1`", "CRL 缺失或过期时拒绝凭证"],
          ["`fail_closed = 0`", "CRL 缺失或过期时返回 `valid = 0`，由应用决定"],
          ["`crl_max_age_s = 0`", "关闭本地过期门槛；签名与锚仍强制"],
          ["`now_s = 0`", "无可信时钟目标关闭时间策略；签名与锚仍强制"],
          ["持久化列表损坏（`POPOPX_ERR_CORRUPT`）", "撕裂的 `crl_a` / `crl_b` 槽位或 `crl_commit` 标记视为缺失：fail-open 降级，fail-closed 拒绝"],
          ["存储后端故障（`POPOPX_ERR_IO`）", "两种模式下都致命——总线损坏不是策略问题"],
          ["持久化列表旧于已存 epoch（回滚）", "`popopx_crl_store` 以 `POPOPX_ERR_VERSION` 拒绝写入；加载时 fail-closed 拒绝启动，fail-open 保持 `valid = 0`"],
        ],
      },
      {
        type: "p",
        text: "SDK 不含 CRL 分发通道。你选择二维码、BLE、HTTP、USB 或伴随应用，也由你决定重试频率。SDK 只保证：它接受的列表已签名、锚定、符合你的新鲜度策略，且比上一份更新。",
      },
      {
        type: "p",
        text: "`popopx_init` 加载已持久化的列表，并通过 `h.crl` / `h.crl_valid` 暴露。撤销在 `popopx_authorization_check()` 内部强制执行：对端握手使用的同一门禁会验证签名、锚、subject 绑定、能力与 CRL 拦截；匹配的 `(subject, serial)` 条目返回 `POPOPX_ERR_AUTH`——serial 0 撤销该 subject 的全部序列号。没有已验证列表时，`fail_closed = 1` 返回 `POPOPX_ERR_NOTFOUND`，而不是未经检查地放行。应用仍可直接调用 `popopx_crl_contains()` 用于自己的展示逻辑，但不再需要记得单独做一次查询。",
      },
      { type: "h2", text: "CRC-32 是损坏检测，不是 MAC" },
      {
        type: "p",
        text: "持久化的协议记录——CRL 槽位与提交标记、`pair_used` 重放环——都带 CRC-32。该检查用于发现断电或 Flash 故障造成的撕裂或意外写入，让半写入的槽位以 `POPOPX_ERR_CORRUPT` 失败关闭而不是被信任。它是无密钥的：任何能改写存储的人都可以重新计算 CRC，CRC 校验通过不能证明任何真实性。在存储适配器之上的任何层面，都不要把 CRC 通过当作防篡改依据。",
      },
      { type: "p", text: "信任的分工是刻意的：" },
      {
        type: "list",
        items: [
          "**真实性与防篡改** —— Ed25519 签名：CRL 列表每次加载都对照钉住的信任锚复验，配对 offer 自签名，凭证与 OTA 信封由发行方签名。在链路上，同样的职责由 Noise/AEAD 层承担。",
          "**防回滚** —— 持久化、严格单调的 `epoch` 与提交标记比对，绝不是 CRC。",
          "**可信存储边界** —— 两种机制都假定存储后端本身不可被攻击者改写。能把提交标记**与**两个槽一起替换成一套更旧一致集合的对手可以绕过 epoch 检查；本设计没有安全计数器。需要防范这类攻击时，请为分区开启读保护，或把状态放进安全元件。",
        ],
      },
      { type: "h2", text: "离线运行与撤销边界" },
      {
        type: "p",
        text: "PECS 面向可能永远不联网的设备，因此撤销有明确的边界：",
      },
      {
        type: "list",
        items: [
          "**没有实时撤销通道。** 设备只有在收到更新的签名 CRL 时才会得知撤销。这份列表的生成、调度与投递——空中、配置时或管理帧——属于应用层工作；本仓库不含任何分发协议。",
          "**在下一份列表到达之前**，执行力度受设备本地状态约束：最后一次通过校验的列表、本地 `max_age_s` 陈旧门限，以及凭证内的有效期窗口。",
          "**无 RTC 设备**没有新鲜度执行：`now_s == 0` 会关闭 `issued_at`/`ttl_s`/`max_age_s` 检查，而信任锚与 Ed25519 签名始终强制。没有墙钟的句柄上，带窗口的凭证以 `POPOPX_ERR_TIME` 被拒绝，而不是被无限期信任。",
          "**整队策略**：`fail_closed = 1` 在没有有效列表时拒绝启动（整队锁定姿态）；`fail_closed = 0` 带着最近已知状态离线继续工作。因此完全离线设备的撤销不是即时的——时效性要求高的封禁请配合运营手段，并记住 serial 为 0 的 CRL 条目会在设备看到列表的瞬间撤销该 subject 的全部凭证。",
        ],
      },
      { type: "h2", text: "v1.2.1 安全闭环" },
      {
        type: "p",
        text: "对 v1.2.0 的对抗性审查产出了六项闭环。线格式未变——v1.2 的字节仍可解码——但状态、存储与验证变得更严格。第 09 章逐项展开，这里先给摘要：",
      },
      {
        type: "list",
        items: [
          "**配对重放持久化：** 被接受的 offer 在配对报告成功之前落入 `PECS_STORE_KEY_PAIR_USED` 下 4 槽位 CRC 保护的环形区；写入失败则配对失败，`popopx_pair_used_reset()` 负责清空。",
          "**身份提供者 ABI 2：** `public_key`、`sign` 与 X25519 `dh` 钩子让安全元件承担 Noise 静态步骤；provider 证明自验证并以 `POPOPX_ERR_BINDING` 绑定，全零 DH 输出被拒绝。",
          "**CRL 双槽原子性：** `crl_a` / `crl_b` 加 `crl_commit`，epoch 必须严格递增，撕裂数据报告 `POPOPX_ERR_CORRUPT`，v1.1 键一次性迁移。",
          "**授权链门禁：** `popopx_authorization_check_chain()` 在决策时对每个委派环节重新对照锚验证，并逐环节检查 CRL；拒绝计入 `authz_denied`。深度为 1 的 `popopx_authorization_check()` 仍是快路径。",
          "**签名 v2 路由通告：** `POPOPX-PECS-ADVERT-v2`，签发者钉扎，每链路每 1000 ms 8 条，路由 90 s 老化，计数器 `adverts_rate_limited` / `sig_rejected` / `trusted` / `routes_expired`。",
          "**并发契约与尺寸档位：** 每个句柄一个所有者线程，传输侧喂入 SPSC RX 环形区，ISR 不进入 API，schema-2 尺寸档位与故障注入测试。",
        ],
      },
      {
        type: "p",
        text: "从 v1.2.0 升级是即插即用的源码变更：重新编译，并执行一次存储迁移。之后若降级回 v1.2.0，`pair_used` 与 CRL 槽位不会被读取，因此应重新配网而不是回滚。",
      },
      { type: "h2", text: "重放与中继行为" },
      {
        type: "p",
        text: "加密帧携带 8 字节会话传输序列号。接收方维护 64 帧滑动位图；重复帧与窗口之外的旧帧被拒绝。中继递减 TTL，但不能改动已认证的头字段而不破坏 AEAD 标签——AAD 中被刻意置零的 TTL 字节除外。",
      },
      {
        type: "table",
        head: ["威胁", "缓解", "残余风险"],
        rows: [
          ["被动窃听", "端到端 ChaCha20-Poly1305", "对头部元数据的流量分析"],
          ["主动中间人", "Noise XX + Ed25519 bind", "端点被攻陷"],
          ["设备被盗", "按 subject + serial 写入 CRL", "撤销送达前的窗口期"],
          ["Edge 被攻陷", "不具信任权威；载荷密封", "丢包、延迟或元数据观察"],
          ["帧重放", "64 帧重放窗口 + 序列号", "核心不恢复丢失帧"],
          ["回滚到旧 CRL", "持久化 epoch 必须严格递增", "设备必须曾见过更新的 epoch"],
          ["熵源死亡", "`popopx_random` 拒绝失败与全零输出", "设备拒绝启动或连接"],
          ["握手或 bind 停滞", "期限 tick 毒化会话", "失联对端无法让密钥材料保持开放"],
          ["rekey 掉队帧", "旧密钥帧每方向上限 16 帧", "超出墓碑窗口的帧被丢弃"],
          ["伪造签名器身份", "`popopx_init` 常数时间绑定签名器/身份（`POPOPX_ERR_BINDING`）", "被调换的适配器在签出任何内容前就被拒绝"],
          ["以运行时长冒充墙上时钟", "只有 `POPOPX_TIME_RTC` / `POPOPX_TIME_TRUSTED` 参与有效性检查", "撒谎的 RTC 仍会撒谎；把墙上时间当作不受信输入"],
          ["跨重启重放配对 offer", "成功前写入 4 槽位 CRC 保护的 `pair_used` 环形区；`popopx_pair_used_reset()` 清空", "已接受过的 offer 无法二次消费；重置由应用掌控"],
          ["伪造路由通告", "`POPOPX-PECS-ADVERT-v2` 签发者钉扎 + 签名；限速并老化", "中继仍可选择不通告"],
          ["委派链降级", "`popopx_authorization_check_chain()` 逐环节重新验证并逐环节查 CRL", "超过 `PECS_MAX_CHAIN` 的深度被拒绝，而不是截断"],
          ["跨线程使用 API", "成文的单所有者契约；SPSC RX 环形区；ISR 不进入 API", "契约无法机器强制；审查中保持关注"],
        ],
      },
      { type: "h2", text: "不在范围内" },
      {
        type: "list",
        items: [
          "没有远程证明：协议认证密钥，不认证固件度量。",
          "没有 OTA 通道：`pecs_ota.h` 验证已签名的 PXFW 信封，但搬运字节与切换启动槽是产品工作。",
          "没有匿名性：源与目的 ID 对中继可见。",
          "没有流量填充或整形：网络观察者可以看到节点 id、帧类型、大小与时序。",
          "没有射频或 IP 层的拒绝服务防护。",
          "端点被攻破不在范围内：种子一旦被提取，身份即被攻破；请使用读保护存储或安全元件。",
          "物理 Wi-Fi 配对：签名配置包不隐藏秘密；Wi-Fi PSK 改为在加密会话内部下发。",
          "跨设备失陷没有前向保密：会话密钥每次握手临时生成，但长期种子被盗后可冒充该设备建立新会话。",
          "除所选原语与编译器产物外，没有额外的侧信道加固；请自行评估威胁模型。",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "诚实的总结",
        text: "PECS 以较小、可审计的表面提供强端到端认证与授权。它不隐藏元数据，不交付固件（当你的通道把已签名镜像送来时，它负责验证），也不会把通用 MCU 变成安全元件。",
      },
    ],
  },
  {
    id: "mobile",
    number: "05",
    group: "platforms",
    title: "移动端档案：BLE GATT 与 UART",
    subtitle: "整帧传输、Mobile Profile v0.3 参考桥接，以及与 POPOPX Chat 的配对与撤销闭环。",
    readTime: "8 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "本章是手机与其名下设备的对接档案：完整 PECS 帧如何跨过 BLE GATT 或 UART，以及 iOS、Android 与 Desktop 上的 POPOPX Chat 如何完成配对与撤销闭环。自 Mobile Profile v0.3 起，SDK 还随仓库提供设备侧 BLE 参考桥接（ESP32-S3 NimBLE、nRF52840 Zephyr），带 CRL 分片与五态 Auth 读；手机 UI 属于 POPOPX Chat。字节级服务映射、分片帧、会话规则与排错见第 06 章《手机端集成》。",
      },
      { type: "h2", text: "唯一的传输形状" },
      {
        type: "p",
        text: "SDK 从不自己打开套接字、BLE 链路或 UART。传输就是一个 `send()` 钩子，接收完整 D2D 帧；入站通过 `popopx_transport_receive()` 推回。GATT 写入、UART DMA 与 UDP 搬运的都是整帧——不能更小，也不能迟到才重组。",
      },
      {
        type: "code",
        lang: "c",
        title: "include/popopx/transport.h",
        code: `typedef struct popopx_transport {
    /* 在 \`link\` 上发送一个完整 D2D 帧。成功返回 0。 */
    int (*send)(void *ctx, uint8_t link, const uint8_t *frame, size_t len);
    void *ctx;
} popopx_transport;`,
      },
      { type: "h2", text: "BLE GATT 档案" },
      {
        type: "p",
        text: "GATT 适配器契约记录在 `popopx/transport.h`。自 Mobile Profile v0.3 起，仓库还随附参考桥接——ESP32-S3（NimBLE）与 nRF52840（Zephyr）——由 `CONFIG_APP_BLE_MOBILE` 编译开关启用：",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "广播厂商服务 `5ec50001-…`，暴露五个特征：RX（写入帧）、TX（通知）、Offer（读取）、Auth（凭据邮箱 + 五态读）与 CRL（整份列表或 v0.3 分片）。",
          "RX 接受完整带长度前缀的单元写入（`u16 LE` + 一个 D2D 帧），并送入 `popopx_transport_receive(link = 1, …)`。",
          "TX 把 `send()` 交来的内容按 ATT MTU 分块以通知发出（单个属性值上限 512 字节）；在手机写入 CCCD 通知位之前不得先发通知。",
          "超过 ATT MTU 的分片由适配器从连续的 offset-0 写入中重组；SDK 永远只看到整帧。",
          "Auth 读回五态状态（`state | reason | text`），CRL 接受 `BEGIN`/`CHUNK`/`COMPLETE` 分片——760 字节的列表也能跨过无法单次写完的链路。",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "MTU 是适配器的问题",
        text: "1024 字节的帧需要客户端分片，或大到足以承载它的 ATT MTU；SDK 没有分片层，会拒绝残缺帧。每个传输固定一个链路号，BLE 按契约使用 `link = 1`。",
      },
      { type: "h2", text: "UART 分帧" },
      {
        type: "p",
        text: "参考链路（ESP32-S3、Zephyr 上的 nRF52840、RP2040）共用一种分帧：2 字节小端长度，随后恰好一个完整 D2D 帧。读取方先取长度，再读对应字节数；被截断的包会被丢弃，而不是注入。",
      },
      {
        type: "code",
        lang: "c",
        title: "examples/esp32/main/link_uart.c",
        code: `/* Wire format: u16 LE length followed by the complete PECS D2D frame. */
    prefix[0] = (uint8_t)(len & 0xff);
    prefix[1] = (uint8_t)(len >> 8);`,
      },
      { type: "h2", text: "与 POPOPX Chat 的配对闭环" },
      {
        type: "p",
        text: "iOS、Android 与 Desktop 走同一闭环：手机是所有者钱包，设备展示 offer，离开板子的永远只有设备公钥那一半。",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "设备发出 121 字节已签名 offer（`0xB8`、设备公钥、nonce、有效期、签名）。SDK 自己的 URI 形式是 `popopx://pair?v=1&d=<base64url offer>`，详见配对章节。",
          "POPOPX Chat 的设备二维码采用公开字段形式：`popopx://device-pair?v=1&id=…&pk=…&n=…&caps=…`（可选 `name`、`chip`、`lan`、`port`）。客户端接受 `popopx://pair` 作为 embedded-web 演示页面的写法以便互操作；缺少 `id` 时从公钥派生设备 ID。两种形式都不信任二维码通道，信任的是签名。",
          "手机验证 offer，展示能力范围与有效期，由所有者批准。所有者密钥签名授权——PECS 线上是二进制 PC 凭证，以 `popopx://cred?v=1&c=…` 返回；各聊天客户端的配网面板还会签发 11 字段的 `POPOPX_AUTHORIZATION` 授权，按 RFC 8785 规范化 JSON 并由所有者 Ed25519 签名。",
          "设备验证授权：签发者等于固定锚、subject 等于自身公钥（常数时间）、有效期成立、能力通过本地策略。凭证持久化在存储键 `pair` 下。",
          "Noise XX 运行、两个 97 字节 bind 验证通过，载荷开始流动。此后手机可以离线；凭证仍是权威。",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "两层工件，都是真的",
        text: "二进制 PC 凭证与 PR 列表是 SDK 线格式；`POPOPX_AUTHORIZATION` 授权与 `POPOPX_CRL` 信封是客户端面板格式，由同一把所有者密钥签名，在局域网上以 D2D CONTROL 帧（34 字节头、flags = 0）经 UDP 传递。请明确你的设备固件实现哪一层，不要混用。",
      },
      { type: "h2", text: "撤销闭环" },
      {
        type: "list",
        ordered: true,
        items: [
          "所有者撤销一对 `(subject, serial)`——serial 为 0 表示撤销该 subject 的全部 serial。CRL 的 epoch 递增，且永不回滚。",
          "手机签名列表。在聊天客户端中这是 `POPOPX_CRL` 信封：5 字段签名主体（`v`、`type`、`epoch`、`issued_at`、`entries`）加 `owner_public_key` 与 `signature`。",
          "送达方式由应用决定：BLE 特征、二维码或粘贴通道，或客户端在局域网上使用的同一个 D2D CONTROL 帧。在 BLE 上，放不进单次 ATT 写入的列表由 v0.3 的 `BEGIN`/`CHUNK`/`COMPLETE` 分片承载。",
          "设备验证签发者、签名与新鲜度，然后 `popopx_crl_store` 持久化列表与 epoch，拒绝任何非严格递增的 epoch。",
          "授权门禁在 `popopx_authorization_check()` 与对端握手内部调用 `popopx_crl_contains()`；在 `fail_closed = 1` 下，列表缺失、过期或损坏会使门禁失败而不是降级放行，存储 I/O 故障则中止启动。",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "是参考桥接，不是手机应用",
        text: "仓库随 `CONFIG_APP_BLE_MOBILE` 提供设备侧参考桥接与 Mobile Profile v0.3 文档；不提供手机应用、二维码渲染器或摄像头扫描器。客户端是 POPOPX Chat，手机钱包所需的全部 SDK 侧表面就是 `popopx_pair_respond()`。",
      },
    ],
  },
  {
    id: "mobile-integration",
    number: "06",
    group: "platforms",
    title: "手机端集成：POPOPX Chat ↔ BLE GATT ↔ MCU",
    subtitle: "在 Mobile Profile v0.3 上完成发现、QR/BLE 配对、五态 Auth 邮箱、CRL 分片、会话控制与撤销闭环。",
    readTime: "15 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "Mobile Profile v0.3 把手机到设备的整条路径固定下来：一个 GATT 服务、五个特征、一路带长度前缀的帧流、一个带五态读的配网邮箱，以及一条在任何 ATT MTU 下都能工作的 CRL 通道。参考桥接已随仓库提供：ESP32-S3（NimBLE）与 nRF52840（Zephyr），由 `CONFIG_APP_BLE_MOBILE` 启用；手机侧是 iOS 与 Android 上的 POPOPX Chat。本章跟随一台设备从发现走到撤销，最后列出你实际会遇到的故障与修法。",
      },
      {
        type: "callout",
        tone: "success",
        title: "验证等级：编译、主机模拟、硬件待测",
        text: `两套桥接都在 CI 中编译（ESP32-S3 用 \`sdkconfig.mobile.defaults\`，nRF52840 用 \`prj_mobile.conf\`）。线上行为由主机侧测试证明：\`tests/test_interop.c\` 报告 ${HOST_INTEROP?.checks ?? 0} 项检查 / ${HOST_INTEROP?.failures ?? 0} 项失败，\`tests/test_ble_profile.c\` 为 ${HOST_PROFILE?.checks ?? 0} / ${HOST_PROFILE?.failures ?? 0}，Release 与 ASan/UBSan 均通过。尚无任何组合在真实硬件上运行——证据台账（\`docs/en/interop-evidence.md\`）里凡是需要射频或手机应用的通道都标记为 \`hardware_pending\`。这里没有任何内容认证某一手机机型。`,
      },
      { type: "h2", text: "服务映射" },
      {
        type: "p",
        text: "一个厂商服务、五个特征。下列 UUID 是 profile 的一部分——不是 SDK 导出的值——两端必须逐字一致。",
      },
      {
        type: "table",
        head: ["元素", "UUID", "属性", "用途"],
        rows: [
          ["服务", `\`${MP.service_uuid}\``, "—", "手机 ↔ MCU 厂商服务"],
          ["RX", `\`${MP.characteristics.rx}\``, "Write + Write Without Response", "手机 → 设备：每次写入一个带长度前缀的 PECS 单元"],
          ["TX", `\`${MP.characteristics.tx}\``, "Notify + CCCD (0x2902)", "设备 → 手机：同样按单元分帧，按 ATT MTU 分块"],
          ["Offer", `\`${MP.characteristics.offer}\``, "Read", "配对邀约 URI `popopx://pair?v=1&d=…`，UTF-8，无结尾符"],
          ["Auth", `\`${MP.characteristics.auth}\``, "Read + Write", `凭据邮箱：一个完整的编码后 PC 凭据（≤ ${MP.credential_max_bytes} B）；读回 \`state | reason | text\``],
          ["CRL", `\`${MP.characteristics.crl}\``, "Write + Write Without Response", "一份传统整列表（'P'，120–760 B）或 v0.3 BEGIN/CHUNK/COMPLETE 分片"],
        ],
      },
      { type: "h2", text: "发现与配对" },
      {
        type: "list",
        ordered: true,
        items: [
          "设备用 `popopx_pair_offer_create()` / `popopx_pair_offer_uri()` 生成自签名邀约；参考桥接把该 URI 作为二维码内容打印到串口控制台，并暴露在 Offer 特征上。URI 在启动后与每次手机连接后重新生成，初始化之前可能为空。",
          "手机扫描二维码或经 BLE 读取 Offer。两条通道都是公开的；钱包验证的是 0xB8 自签名。建议启用 LE Security Mode 1 链路加密，但它不能替代 Noise 握手。",
          "手机作为发起方连接，并请求至少 247 字节的 ATT MTU；在期待任何通知之前，必须先写入 TX 上的 CCCD 通知位。",
          "免编程器配网：手机向 Auth 写入一个完整的编码后凭据。只有当它能解码、`subject` 等于设备自身公钥、签名在固定的移动授权密钥下验证通过，且携带 `PECS_CAP_MESSAGE` 时，设备才接受；随后存放在 `pair` 键下并重新初始化句柄。Auth 读回 `state | reason | text`，走过五种状态加 FAILED，手机可以精确读回凭据走到了哪一步——重连之后也一样。",
          "固定密钥是 fail-closed 的：`CONFIG_APP_MOBILE_AUTHORITY_PUB_HEX` 是构建期 64 位十六进制固定值，没有运行时设置接口。为空或无法解析时，所有 Auth 与 CRL 写入都会被拒绝，只保留二维码配对通道。",
        ],
      },
      { type: "h2", text: "Auth 状态：五态加 FAILED" },
      {
        type: "p",
        text: "Auth 读返回 `state (1) | reason (1) | UTF-8 文本`，无结尾符。状态字节报告最后一次推送走到哪一步；推送本身是排队的——BLE 处理器只做校验并入队，验证、持久化与应用由应用线程完成。",
      },
      {
        type: "table",
        head: ["状态", "名称", "含义", "读取文本"],
        rows: [
          ["0", "IDLE", "启动以来没有推送", "`awaiting credential`"],
          ["1", "RECEIVED", "写入已接受，推送已入队", "—"],
          ["2", "VERIFYING", "解码、subject、能力位与签名验证进行中", "—"],
          ["3", "STORED", "已验证并持久化到 `pair`；句柄重载待完成", "`credential stored`"],
          ["4", "APPLIED", "句柄已用新凭据重新初始化，生效", "`credential stored`"],
          ["5", "FAILED", "被拒绝；`reason` 携带实际 `POPOPX_ERR_*` 码的低 8 位", "`credential rejected (<code>)`"],
        ],
      },
      {
        type: "p",
        text: "验证与持久化先于任何生效变更：拒绝或存储失败都不会动上一份凭据与正在运行的句柄；存储成功而重载失败时报告 FAILED，文本为 `credential stored; init failed`。状态故意在断连后保留——重连后手机仍能读到上一份凭据是否已验证、已存储并已生效。配网队列容纳一个正在应用的推送加一个待处理的推送；第三个并发推送在 ATT 层以 Insufficient Resources 拒绝，后来的写入永远不会覆盖尚未处理的推送。",
      },
      { type: "h2", text: "CRL 分片（v0.3）" },
      {
        type: "p",
        text: "一份完整 CRL 是 56 字节头 + 最多 16 × 40 字节条目 + 64 字节签名（120–760 字节）。在 ATT MTU 23 下没有手机能一次写完，所以 v0.3 在同一个 CRL 特征上增加分片通道：`BEGIN → CHUNK → COMPLETE → VERIFY → COMMIT`。首字节为 `'P'` 的写入仍是传统整列表形式；任何其他首字节开启一次分片序列。",
      },
      {
        type: "table",
        head: ["帧", "布局", "大小", "用途"],
        rows: [
          ["BEGIN", "`'B' (0x42) | tx_id (1) | part (1) | 载荷切片`", "逻辑 38 B", "声明总长（u16 LE，120–760）、epoch（u32 LE）与整份 CRL 的 SHA-256 摘要；按手机写入容量切成 1–3 个有序片段"],
          ["CHUNK", "`'K' (0x4B) | tx_id (1) | seq u16 LE | offset u16 LE | 数据`", "不定", "每次写入一个数据切片；`seq` 从 0 开始，`offset` 为绝对字节位置"],
          ["COMPLETE", "`'E' (0x45) | tx_id (1)`", "2 B", "只有声明的全部字节都到齐才接受；重算 SHA-256 并与 BEGIN 比对"],
        ],
      },
      {
        type: "list",
        items: [
          "MTU 23 时三个 BEGIN 片段分别携带 17 / 17 / 4 个载荷字节；写入容量 41 字节的手机一次写完 38 字节。由于每个分片都是独立的小写入，这条通道在 MTU 23、247 与 517 下都能工作。",
          "设备把 `seq` 与 `offset` 对照运行状态检查：缺口、重复、错误的 `tx_id` 或越过 `total` 的数据都会丢弃整个重组。进行中的事务收到重复 BEGIN 同样丢弃；不同 `tx_id` 的 BEGIN 会取代过期事务。",
          "只有完整且摘要匹配的 CRL 才进入配网队列；在那里 `popopx_crl_store()` 验证签发者与 Ed25519 签名，要求 epoch 严格更新（否则 `POPOPX_ERR_VERSION`），并通过 A/B 双槽与 `crl_commit` 标记提交——撕裂写入保留上一份列表。",
          "空闲的重组在 10 秒后丢弃；每次 BLE 连接与断开都会清空它。COMPLETE 时队列已满返回 Insufficient Resources，但保留重组，重试的 COMPLETE 仍可送达。畸形或乱序分片与摘要不匹配以 Invalid Attribute Length 拒绝。",
        ],
      },
      { type: "h2", text: "会话控制" },
      {
        type: "p",
        text: "profile 收敛了握手角色，使两端无需协商即可实现：手机永远是 Noise 发起方，设备是响应方；每次重连都是全新握手——profile 没有会话恢复票据，也没有缓存的流量密钥。",
      },
      {
        type: "list",
        items: [
          "重密钥只能由手机发起。`popopx_rekey()` 只在 ACTIVE 的发起方槽位上成功，设备上返回 `POPOPX_ERR_NOTFOUND`；设备调用它就偏离了 profile。",
          "分帧：`u16 LE 长度 | 一个完整 D2D 帧`，长度范围 [34, 1024]。RX 每次写入不超过 `ATT MTU − 3`，更大的单元拆成连续多次 offset-0 写入——GATT Prepare/Execute 长写不属于本 profile（Zephyr 桥接会拒绝非零 offset）。",
          "流控基于有界队列。手机需要 ATT 级背压时使用带响应的 Write；通知丢失是正常现象，由 64 帧防重放窗口加应用层重试恢复，而不是靠 ack。",
          "重密钥期间，双向各容忍最多 16 个旧密钥帧（`PECS_REKEY_TOMBSTONE_FRAMES`），超过后会话 fail-closed。",
          "同一时刻只允许一个通知在途。适配器的 TX 状态机（IDLE → QUEUED → SENDING → WAIT_NOTIFY_COMPLETE → NEXT_CHUNK → FRAME_COMPLETE）会锁存 QUEUE_FULL、SUBMIT_FAILED、NOTIFY_TIMEOUT、DISCONNECTED 或 STALE_GENERATION；5 秒内未到的完成回调会丢弃队列并递增代数计数器，迟到的回调无法复活它。517 字节 MTU 给到 514 字节窗口，但单个 ATT 属性值上限 512，因此 TX 把分块钳到 512。",
          "MTU 23 无法与随附客户端建立会话：Android 每次写入提交一个带长度前缀的单元，协议栈无法交付超过 `MTU − 3` 字节，第一个握手单元就被拒绝——`popopx_connect()` 返回 `POPOPX_ERR_STATE`，槽位锁存 FAILED。分片通道是例外：每个分片都是独立的小写入，在 MTU 23 下照常工作。",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "设备侧强制配置",
        code: `popopx_config cfg;
memset(&cfg, 0, sizeof(cfg));
cfg.identity = &device_id;        /* 初始化前完成配网 */
cfg.trust_anchor = issuer_pub;    /* 32 字节 Ed25519 签发者公钥 */
cfg.storage = &nvs_storage;
cfg.transport = &ble_transport;   /* link = 1 */
cfg.policy_caps = PECS_CAP_MESSAGE;
cfg.link = 1;
cfg.session_timeout_ms = 30000;   /* 需要单调时钟 */
cfg.time_ms = monotonic_ms;
cfg.time_ms_ctx = &clock;`,
      },
      {
        type: "p",
        text: "超时只覆盖握手与身份绑定阶段。超时会使会话中毒：密钥被擦除、槽位变为 FAILED，后续调用返回 `POPOPX_ERR_STATE`。`POPOPX_EVENT_PEER_DOWN` 仅在槽位曾达到 ACTIVE 时发出，因此需要用 `popopx_peer_state()` 轮询。FAILED 槽位不会被入站握手帧复活：需要重新初始化或主动调用 `popopx_connect()`，并把这一状态呈现给用户，而不是静默重试。",
      },
      { type: "h2", text: "撤销闭环" },
      {
        type: "list",
        ordered: true,
        items: [
          "所有者撤销一对 `(subject, serial)`；serial 为 0 表示撤销该 subject 的全部 serial。epoch 递增且永不回滚。",
          "POPOPX Chat 签名列表。在 BLE 上，如果放得进单次 ATT 写入，就写一份传统整列表（`'P'` 魔数，120–760 字节，无长度前缀）；否则发送 v0.3 的 BEGIN/CHUNK/COMPLETE 分片；两条路都落到同一个配网队列。",
          "设备在固定移动授权密钥下验证签发者与签名，要求 epoch 严格更新（否则 `POPOPX_ERR_VERSION`），并通过 A/B 双槽提交，撕裂写入时保留上一份列表。分片通道还要求 SHA-256 摘要先行匹配，被破坏的序列永远不会到达 `popopx_crl_store()`。",
          "在 `fail_closed = 1` 下，列表缺失、过期或损坏会使授权门禁失败而不是降级放行；门禁在 `popopx_authorization_check()` 与对端握手内部重新检查 CRL。",
        ],
      },
      { type: "h2", text: "常见排错" },
      {
        type: "table",
        head: ["现象", "原因", "修法"],
        rows: [
          ["手机收不到任何通知", "TX 上的 CCCD 通知位从未写入", "握手前先订阅 0x2902；TX 不得先发通知"],
          ["Auth 写入被拒（`POPOPX_ERR_CREDENTIAL`）", "授权公钥固定值为空或无法解析、subject 不匹配，或缺少 `PECS_CAP_MESSAGE`", "设置 `CONFIG_APP_MOBILE_AUTHORITY_PUB_HEX`，并为该设备重新签发凭据"],
          ["CRL 被拒（`POPOPX_ERR_VERSION`）", "epoch 不严格新于已存列表", "在手机上递增 epoch；不得复用或回滚"],
          ["帧被丢弃", "单元长度超出 [34, 1024]，或长写 offset 非零", "每个单元在 offset 0 写入一个带长度前缀的帧；请求 MTU ≥ 247"],
          ["Auth 读为 `state 5`、`reason 0x2e`", "上一份凭据被拒绝；reason 字节是某个 `POPOPX_ERR_*` 码的低 8 位，文本为 `credential rejected (46)`", "解码 reason 并对照 `popopx.h`；上一份凭据与句柄保持不变"],
          ["Auth 读停在 `state 1`", "凭据排在正在应用的写入后面（一个应用 + 一个待处理）", "等待 STORED/APPLIED；第三个写入会以 Insufficient Resources 拒绝"],
          ["CRL 分片写入返回 `ATT_ERR_INVALID_ATTRIBUTE_LEN`", "切片过短、`seq`/`offset` 乱序，或摘要不匹配", "从 BEGIN 重新开始；seq 从 0 起、offset 为绝对位置；设备会丢弃整个重组"],
          ["CRL 分片写入返回 Insufficient Resources", "另一个凭据或 CRL 正在应用，配网队列已满", "等当前操作进入 STORED/APPLIED 后重试；分片状态本身会保留"],
          ["分片序列无声中止", "两次写入间空闲超过 10 秒，或链路断开", "10 秒计时器与任何断连都会清空重组；从 BEGIN 重发"],
          ["会话卡住后失败", "TX 等待通知完成超时 5 秒（`NOTIFY_TIMEOUT`）", "检查 CCCD 订阅与手机通知处理；队列被丢弃、代数计数器递增"],
          ["`popopx_init()` 返回 `POPOPX_ERR_TIME`", "设置了 `session_timeout_ms` 却未提供 `cfg.time_ms`", "接入单调毫秒时钟"],
          ["掉线后手机无法重连", "FAILED 槽位不会被入站握手复活", "重新初始化或用 `popopx_connect()` 重新武装；让用户可见"],
          ["`popopx_rekey()` 返回 `POPOPX_ERR_NOTFOUND`", "在设备（响应方）上调用了它", "只有手机发起重密钥"],
          ["Offer 读到空内容", "在初始化前读取，或已被消费", "等待初始化；每次手机连接后重新读取"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "参考实现，以 profile 为界",
        text: "两套桥接是同一时刻只服务一部手机的参考实现，仅在 CI 中编译验证——不是对所有手机机型或协议栈版本的认证。若产品需要多连接或不同的 GATT 布局，以 profile 文档与 `tests/test_ble_profile.c` 为契约，并保持单元分帧不变。",
      },
      {
        type: "p",
        text: "规范来源是 SDK 仓库的 `docs/zh-Hans/mobile-profile.md`（英文版 `docs/en/mobile-profile.md`）；逐组合的实测证据在 `docs/en/interop-evidence.md` 与 `scripts/hardware-matrix.json`，本站以验证矩阵呈现。本章是站点对同一份 v0.3 profile 的集成走查。",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "07",
    group: "tools",
    title: "基准与平台说明",
    subtitle: "实测主机数据、v1.2.1 示例的 CI 尺寸档位，以及在你的板子上要重测什么。",
    readTime: "9 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "本页每个数字要么是在仓库密码核心上实测，要么明确标注为未实测。v1.2.1 没有 MCU 目标时延数据——测量环境没有 ARM 交叉编译器，时延仍是目标板上的实测功课。",
      },
      { type: "h2", text: "主机实测" },
      {
        type: "table",
        head: ["平台", "构建", "Noise + 两个 bind", "AEAD 封装 + 解封，966 B"],
        rows: [
          ["Apple arm64（M 系列）", "-Os", "11.99–12.05 ms", "4.80 µs"],
          ["Apple arm64（M 系列）", "-O2", "6.29 ms", "4.80 µs"],
          ["x86_64（Rosetta）", "-Os", "18.7–19.0 ms", "7.01 µs"],
        ],
      },
      {
        type: "p",
        text: "握手数据是三条 Noise 消息加双方 97 字节 bind 验证。AEAD 数据是对 966 字节明文执行一次封装与一次解封；966 是扣除 8 字节序列号与 16 字节标签后的默认最大值。",
      },
      { type: "h2", text: "代码尺寸与静态 RAM" },
      {
        type: "table",
        head: ["目标", "核心代码", "路由器", "会话 RAM", "状态"],
        rows: [
          ["Cortex-M4", "19,131 B", "8,504 B，含默认 8 KiB 接收环", "520 B", "v1.0 实测"],
          ["Cortex-M33", "19,145 B", "未单独测量", "520 B", "v1.0 实测"],
          ["Cortex-M0+", "20,211 B", "未单独测量", "520 B", "v1.0 实测"],
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "这些是 v1.0 代码尺寸",
        text: "v1.1 增加了凭证、CRL、配对与存储模块，v1.2 又加入会话期限、rekey、多发布者 OTA 与路由通告，核心尺寸预计增长。路由器数字包含 8 KiB 接收环；若构建覆盖了 `PECS_RX_QUEUE_BYTES`，比较时应扣除。引用到数据手册前，请用你的编译器与标志重测。",
      },
      { type: "h2", text: "示例固件的 CI 尺寸档位" },
      {
        type: "p",
        text: `Schema 2 把随仓库交付的示例放在三档上：minimal（裁掉可选特性的示例）、recommended（CI 预算，实测 + 3% 余量）与 full（+10% 的硬上限）。下表的数值来自 CI run ${SDK_MANIFEST.ci.budget_run}、SDK 提交 \`${SDK_MANIFEST.ci.measured_sdk_commit}\`，覆盖率下限 ${SDK_MANIFEST.ci.coverage_floor_pct}%。它们约束的是包含操作系统与运行时的示例固件——不是逐特性的承诺。`,
      },
      {
        type: "table",
        head: ["开发板", "工具链", "Minimal flash / RAM", "Recommended flash / RAM", "Full flash / RAM"],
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
        text: "POSIX 构建同样在 CI 中运行，但不按 flash 档位设预算门禁，因为主机二进制的工具链开销不同。集成时请对照你自己的链接映射，而不是这些数字。",
      },
      {
        type: "p",
        text: "环形缓冲之外的固定 RAM 约为：每个会话 520 字节，凭证结构 200 字节，16 项 CRL 结构 760 字节，身份 64 字节。首页配置器用这些值估算静态预算。",
      },
      { type: "h2", text: "平台状态" },
      {
        type: "table",
        head: ["平台", "适配层", "仓库中实际有什么"],
        rows: [
          ["ESP32-S3", "FreeRTOS PAL", "`examples/esp32`：NVS 身份、UART 链路、路由器接收任务"],
          ["STM32F407 / H563", "CMSIS / 裸机", "`examples/stm32`：PAL 初始化、身份、凭证签发/验证"],
          ["POSIX", "POSIX PAL", "主机测试与参考构建"],
          ["nRF52840", "Zephyr PAL", "`examples/zephyr_nrf52`：UART1 整帧链路、RAM 凭据存储"],
          ["RP2040", "裸机 PAL", "`examples/rp2040`：UART1 链路、`pico_rand`、RAM 凭据存储"],
        ],
      },
      { type: "h2", text: "如何复现" },
      {
        type: "list",
        ordered: true,
        items: [
          "检出你实际发布的同一 SDK 版本并记录。没有版本的基准不是证据。",
          "先跑主机测试套件。测试红了，任何性能数字都无效。",
          "用真实标志构建示例或产品固件。记录 `-O*`、`-mcpu`、`-mfpu`、C 库与密码后端。",
          "用目标平台的 size 工具测量代码尺寸，而不是主机二进制。区分核心、路由器与应用对象。",
          "从 map 文件或链接报告读取静态 RAM；包含路由器接收环与会话表。",
          "用单调毫秒或周期计数器计时握手，包含两个 bind 验证。报告分布，而不是一次幸运运行。",
          "用 966 字节明文、热缓存和足够多的迭代计时 AEAD，使计时器分辨率可忽略。",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "计时骨架",
        code: `uint64_t t0 = pal_now_us();
for (int i = 0; i < N; i++) {
    /* m1 -> m2 -> m3，然后验证两个 97 字节 bind */
    run_handshake(&session, peer_pub);
}
uint64_t t1 = pal_now_us();
printf("handshake avg: %.3f ms\\n", (double)(t1 - t0) / N / 1000.0);`,
      },
      {
        type: "p",
        text: `对于 MCU 时延，v${V} 唯一诚实的答案是“在目标板上测量”。主机数据描述的是密码核心，不是 STM32H5 或 nRF52840。核心离开桌面 CPU 后，Flash 等待周期、指令缓存、硬件 RNG 时延与链路栈会占主导。`,
      },
      {
        type: "callout",
        tone: "success",
        title: "写进数据手册的内容",
        text: "每个数字都要同时给出 SDK 版本、编译器、优化级别、CPU、主频、缓存与密码后端。没有在出货目标上实测的值，请标注为估算，或干脆不写。",
      },
    ],
  },
  {
    id: "getting-started",
    number: "00",
    group: "start",
    title: "快速开始",
    subtitle: "三条路径，从零走到已配对、可发布消息的节点。",
    readTime: "6 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "运行这套 SDK 不需要 POPOPX 账号、云项目或证书机构。先挑一条与你桌面硬件匹配的路径跑通，再回来读概念章节。",
      },
      { type: "h2", text: "选择路径" },
      {
        type: "table",
        head: ["路径", "耗时", "最终状态"],
        rows: [
          ["A · ESP32-S3 固件", "8–12 分钟", "板子打印 `[PECS] session established`"],
          ["B · 高层 API", "12–18 分钟", "主机或 MCU 程序完成配对并发布消息"],
          ["C · 新平台移植", "1–2 小时", "通过冻结尺寸自检的 PAL"],
        ],
      },
      { type: "h2", text: "Path A —— 烧录 ESP32-S3 示例" },
      {
        type: "code",
        lang: "bash",
        title: "终端",
        code: `git clone https://github.com/popopx-chat/popopx-embedded
cd popopx-embedded/examples/esp32
. $IDF_PATH/export.sh
idf.py set-target esp32s3
idf.py build flash monitor`,
      },
      {
        type: "p",
        text: "示例在同一颗芯片上保留两个 PECS 上下文，并通过回环传输相连，因此第一次会话不需要第二块板，也不需要手机。两端都报告 PEER_UP 后，应看到 `[PECS] session established`，随后是 `lamp` 主题上的消息。有第二个节点时，把回环换成 `main/link_uart.c` 中的 UART 链路。",
      },
      {
        type: "callout",
        tone: "info",
        title: "如果构建提前停止",
        text: "先执行一次 `idf.py erase-flash`，确认 target 是 esp32s3，并检查两个凭据缓冲区是否放得下——PC 凭据上限为 193 字节。",
      },
      { type: "h2", text: "Path B —— 七次调用" },
      {
        type: "p",
        text: "`include/popopx/popopx.h` 定义了完整的高层流程。下面的顺序不是装饰：connect 之前，pair 必须已经把凭据持久化。",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "`popopx_init` —— 装入身份、传输、存储、策略能力位与信任锚。",
          "`popopx_pair` —— 展示 121 字节 0xB8 邀约，等待 `popopx://cred`，验证并持久化。",
          "`popopx_connect` —— 与对端运行 Noise_XX；传 NULL 复用已配对凭据。",
          "`popopx_subscribe` —— 在本地登记 1–32 字节主题过滤。",
          "`popopx_publish` —— 把带主题前缀的载荷密封进 34 字节 D2D 帧。",
          "`popopx_poll` —— 驱动握手、期限与事件队列，直到 PEER_UP / MESSAGE。",
          "`popopx_deinit` —— 擦除上下文，包括会话密钥与凭据。",
        ],
      },
      {
        type: "code",
        lang: "c",
        title: "顺序很重要",
        code: `popopx h;
popopx_init(&h, &cfg);
popopx_pair(&h, &qr_bearer, 60000);   /* 首次启动，仅一次 */
popopx_connect(&h, friend_pub, NULL, 0);
popopx_subscribe(&h, "lamp");
popopx_publish(&h, "lamp", "on", 2);
popopx_event ev;
while (popopx_poll(&h, &ev) == POPOPX_OK) {
    if (ev.type == POPOPX_EVENT_MESSAGE) { /* 复制 ev.payload */ }
}
popopx_deinit(&h);`,
      },
      { type: "h2", text: "Path C —— 移植 PAL" },
      {
        type: "p",
        text: "一次移植包含四个 PAL 钩子（`time_ms`、`random`、`lock`/`unlock`、`log`）、一个整帧 `transport.send`，以及一份 `popopx_storage` 实现。从 `ports/` 出发，写射频代码之前先读专门的移植章节。",
      },
      {
        type: "callout",
        tone: "warn",
        title: "验收靠尺寸，不靠感觉",
        text: "信任一次移植之前，先断言冻结的线格式尺寸（34 B 帧头、121 B 邀约、≤193 B 凭据、760 B CRL），并在目标板上跑通一次密封往返。过不了自检的移植不算移植。",
      },
      { type: "h2", text: "第一次会话之后" },
      {
        type: "list",
        items: [
          "读架构章节，了解中继能看到什么、不能看到什么。",
          "机主私钥留在手机上；签发凭据时使用能工作的最窄 scope 与最短有效期。",
          "用资源调谐器为目标芯片选择帧、队列与路由预算，然后重新实测静态 RAM。",
        ],
      },
    ],
  },
  {
    id: "ports",
    number: "04",
    group: "platforms",
    title: "移植指南：PAL 契约",
    subtitle: "四个钩子、一个整帧传输，以及不能造假的存储适配器。",
    readTime: "8 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "核心从不调用操作系统。时间、熵、锁与日志通过单一 `popopx_pal` vtable 进入；帧通过 `popopx_transport` 进出；凭据与 CRL 通过 `popopx_storage` 持久化。三份契约都诚实，移植才算完成。",
      },
      { type: "h2", text: "四个 PAL 钩子" },
      {
        type: "table",
        head: ["钩子", "契约", "写错后的表现"],
        rows: [
          ["`time_ms`", "64 位单调毫秒；不用期限时可传 NULL", "握手超时不再触发，或返回 `POPOPX_ERR_TIME`"],
          ["`random`", "填满整个缓冲区并返回 0；其他值视为严重失败", "密钥变弱；加密返回 `POPOPX_ERR_CRYPTO`"],
          ["`lock` / `unlock`", "保护共享会话的互斥；NULL 表示无操作", "抢占下会话状态损坏"],
          ["`log`", "非 NUL 结尾的消息加长度", "不会出错，只是失去诊断信息"],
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
        text: "内置四套 PAL：`popopx_pal_posix`、`popopx_pal_freertos`、`popopx_pal_zephyr` 与 `popopx_pal_baremetal`。裸机版必须在第一次加密调用前，用 `popopx_pal_baremetal_set_entropy` 与 `popopx_pal_baremetal_set_time` 装入硬件熵回调与 tick 源。",
      },
      { type: "h2", text: "传输只有一个 send，而且只收整帧" },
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
        text: "每次调用，SDK 交给你的恰好是一条完整 D2D 帧。如果射频会分片，适配器必须自己重组，只通过 `popopx_transport_receive(h, link, frame, len)` 注入完整帧。参考链路使用 2 字节小端长度前缀；BLE 适配器要自行处理 MTU 分片。",
      },
      { type: "h2", text: "存储：三个调用，要么持久，要么诚实报错" },
      {
        type: "p",
        text: "`read` 对从未写入的键返回 `POPOPX_ERR_NOTFOUND`，目标缓冲区太小时返回 `POPOPX_ERR_BUFFER`，成功时设置 `*len`。`write` 只在新字节已持久化后返回 `POPOPX_OK`；`erase` 把不存在的键视为成功。SDK 持久化 `pair`、`pair_used` 与 CRL 槽位（`crl_a`、`crl_b`、`crl_commit`）。",
      },
      {
        type: "callout",
        tone: "warn",
        title: "不要伪造成持久性",
        text: "Flash 写入完成前就返回 `POPOPX_OK`，一次重启就会变成损坏的凭据或丢失的吊销 epoch。`popopx_memstore` 是台架工具，不是生产存储。",
      },
      { type: "h2", text: "启动顺序" },
      {
        type: "list",
        ordered: true,
        items: [
          "用主机 PAL 构建核心并跑测试套件。主机都过不了，先别怪移植。",
          "先实现 `random`，用逻辑分析仪或已知答案测试证明它能填满 32 字节。",
          "实现 `time_ms`，证明跨 32 位边界仍单调。",
          "实现 `transport.send`，把一帧回环进 `popopx_transport_receive`。",
          "实现存储，证明写入后读回能经受断电。",
          "在任何 PECS 调用前用 `popopx_pal_set` 安装 PAL，然后跑一次密封往返。",
          "用目标尺寸工具记录 Flash 与静态 RAM；不要引用主机数字。",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "参考移植",
        text: "`examples/esp32`、`examples/stm32`、`examples/zephyr_nrf52`、`examples/rp2040` 与 POSIX 主机构建全部在 CI 中编译。复制最接近的一份，不要从空文件开始。",
      },
    ],
  },
  {
    id: "conformance",
    number: "08",
    group: "conformance",
    title: "一致性：错误码、能力位与冻结尺寸",
    subtitle: `声称支持 PECS v${V} 之前，移植与产品必须满足的表格。`,
    readTime: "5 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: `PECS 的一致性刻意做成机械可查：每个函数返回十九个状态码之一，能力位是固定的四位掩码，线格式尺寸由 \`static_assert\` 冻结。构建结果与这里任何一张表不符，就不是 PECS v${V}。`,
      },
      { type: "h2", text: "状态码" },
      {
        type: "table",
        head: ["码", "名称", "含义"],
        rows: [
          ["0", "`POPOPX_OK`", "成功"],
          ["-1", "`POPOPX_ERR_ARG`", "空指针或参数格式错误"],
          ["-2", "`POPOPX_ERR_STATE`", "当前状态下不允许该调用"],
          ["-3", "`POPOPX_ERR_AUTH`", "AEAD tag 或签名验证失败"],
          ["-4", "`POPOPX_ERR_REPLAY`", "防重放窗口拒绝了该帧"],
          ["-5", "`POPOPX_ERR_BUFFER`", "输出缓冲区太小"],
          ["-6", "`POPOPX_ERR_CRYPTO`", "熵源缺失，或 DH 结果为零"],
          ["-7", "`POPOPX_ERR_TIME`", "凭据超出有效期"],
          ["-8", "`POPOPX_ERR_NOTFOUND`", "路由或条目不存在"],
          ["-9", "`POPOPX_ERR_TTL`", "帧 TTL 耗尽"],
          ["-10", "`POPOPX_ERR_FULL`", "环形缓冲区或表容量已满"],
          ["-11", "`POPOPX_ERR_EMPTY`", "队列为空"],
          ["-12", "`POPOPX_ERR_CREDENTIAL`", "凭据格式错误或不受信任"],
          ["-13", "`POPOPX_ERR_BINDING`", "身份证明与会话不匹配"],
          ["-14", "`POPOPX_ERR_WAIT`", "需要等待对端输入才能继续"],
          ["-15", "`POPOPX_ERR_VERSION`", "镜像或版本策略拒绝了输入"],
          ["-16", "`POPOPX_ERR_ERASED`", "完整性失败后上下文已销毁"],
          ["-17", "`POPOPX_ERR_TIMEOUT`", "握手或绑定期限已过"],
          ["-18", "`POPOPX_ERR_CORRUPT`", "持久化数据未通过完整性检查"],
          ["-19", "`POPOPX_ERR_IO`", "存储后端 I/O 失败"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "授权门额外做了什么",
        text: "`popopx_authorization_check` 把签名错误、subject 不匹配或序列号已吊销映射为 `-12`；带有效期凭据缺少墙钟映射为 `-7`；`fail_closed` 下缺少列表映射为 `-8`。除 `-1` 外，每次拒绝都会累加 `authz_denied`。",
      },
      { type: "h2", text: "能力位" },
      {
        type: "table",
        head: ["位", "名称", "授予"],
        rows: [
          ["1 << 0", "`PECS_CAP_MESSAGE`", "收发加密消息"],
          ["1 << 1", "`PECS_CAP_ROUTE`", "作为转发节点工作"],
          ["1 << 2", "`PECS_CAP_RELAY`", "接受多跳流量"],
          ["1 << 3", "`PECS_CAP_PAIR`", "签发配对凭据"],
        ],
      },
      {
        type: "p",
        text: "凭据能力位与本地 `policy_caps` 掩码按位与。一份授予 `MESSAGE | RELAY` 的凭据，在配置为 `MESSAGE` 的节点上可以发消息但不能中继；较窄的一侧总是生效。",
      },
      { type: "h2", text: "冻结的线格式尺寸" },
      {
        type: "table",
        head: ["产物", "尺寸", "由什么约束"],
        rows: [
          ["D2D 帧头", `${P.frame_header_bytes} B`, "`static_assert(PECS_D2D_HEADER_SIZE == 34)`"],
          ["凭据头", `${P.credential_header_bytes} B`, "`static_assert(PECS_CRED_HEADER_SIZE == 97)`"],
          ["凭据上限", `${P.credential_max_bytes} B`, "`static_assert(PECS_CRED_MAX_SIZE == 193)`"],
          ["配对邀约", `${P.pairing_offer_bytes} B`, "0xB8 自签名邀约解析器"],
          [`CRL 上限（${P.crl_max_entries} 条）`, `${P.crl_struct_bytes} B`, `${P.crl_header_bytes} B 头 + ${P.crl_max_entries} × ${P.crl_entry_bytes} B + ${P.sig_len} B 签名`],
          ["CRL 持久化槽位（含 CRC）", `${P.crl_slot_max_bytes} B`, "两个槽位 `crl_a` / `crl_b` 加 `crl_commit`"],
          ["配对重放环形区", `${P.pair_replay_slots} 槽位`, "`PECS_STORE_KEY_PAIR_USED`，CRC 保护"],
          ["默认整帧", `${P.frame_max_bytes} B`, "`PECS_MAX_FRAME_SIZE`"],
          ["默认最大明文", `${P.plaintext_max_bytes} B`, `${P.frame_max_bytes} − ${P.frame_header_bytes} 帧头 − ${P.aead_tag_len} tag − ${P.session_seq_len} seq`],
        ],
      },
      { type: "h2", text: "一致性验收门" },
      {
        type: "list",
        ordered: true,
        items: [
          "用 C11 与项目头文件构建；`include/popopx/` 不得产生警告。",
          "在你出货的确切版本上通过主机测试套件（`tests/`）。",
          "在编译期与运行期自检中断言全部冻结尺寸。",
          "在目标板上完成一次 Noise_XX 握手、一次凭据交换与一次密封往返。",
          "拒绝篡改的 AEAD tag、重放的帧、过期凭据与已吊销序列号。",
          "用目标工具链记录 Flash 与静态 RAM，并把 map 文件随版本归档。",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "一致性不代表什么",
        text: "通过以上验收，不等于认证了你的射频栈、密钥存储或产品安全。它只证明 PECS 的字节与状态机按规范实现——仅此而已。",
      },
    ],
  },
  {
    id: "security-closure",
    number: "10",
    group: "security",
    title: "v1.2.1 安全闭环",
    subtitle: "来自 v1.2.0 对抗性审查的六项闭环——线格式相同，状态更严格。",
    readTime: "8 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "v1.2.1 是安全闭环版本，不是协议修订。每个 v1.2 帧、握手、凭证、CRL 与配对格式都逐字节未变；变的是 SDK 愿意保留的状态、它对持久化写入强制的顺序，以及它在接受一条路由或一个委派环节之前要求的证据。本章逐项记录每个闭环的失效模式与重置开关。",
      },
      {
        type: "callout",
        tone: "success",
        title: "兼容性声明",
        text: "v1.2.0 对端可与 v1.2.1 对端互通：线格式已冻结。新增内容是本地的——存储槽位、provider 钩子、计数器与门禁——因此混合车队可以逐节点升级。",
      },
      { type: "h2", text: "1 · 配对重放持久化" },
      {
        type: "p",
        text: "在 v1.2.1 之前，被接受的配对 offer 只记在 RAM 里，一次重启就会让同一个 121 字节 offer 重新暴露于重放。闭环在配对报告成功之前，把每个被接受的 offer 记入 `PECS_STORE_KEY_PAIR_USED` 下 4 槽位、CRC 保护的环形区。写入失败则配对失败——节点绝不确认一次它记不住的配对。`popopx_pair_used_reset()` 是唯一受支持的清空方式，调用它是应用的显式决定，例如恢复出厂。",
      },
      {
        type: "list",
        items: [
          "先写后认：持久记录先于成功返回，绝不反过来。",
          "逐槽 CRC：撕裂写入在加载时被检出，仅当整槽完整性检查失败时按未使用处理——绝不静默接受。",
          "四个槽位界定窗口：环形区按现实的重复配对节奏设计，而不是长期审计。",
        ],
      },
      { type: "h2", text: "2 · 身份提供者 ABI 2" },
      {
        type: "p",
        text: "v1.2 的身份提供者能加载密钥并签名，但无法执行 Noise 静态步骤中的 X25519 一半，因此安全元件无法持有 Noise 静态密钥。ABI 2（`POPOPX_IDENTITY_PROVIDER_ABI` = 2）增加 `public_key`、`sign` 与计算 X25519 的 `dh` 钩子，并把全零共享密钥当作无效密钥而不是可用密钥拒绝。`popopx_session_init_provider()` 针对 provider 运行握手；没有安全元件的板子继续用 `popopx_identity_provider_software()` 的参考实现。",
      },
      {
        type: "list",
        items: [
          "provider 证明（对会话上下文的签名）在使用前自验证；不一致以 `POPOPX_ERR_BINDING` 暴露。",
          "全零 DH 输出在密钥派生之前被拒绝，与 `popopx_random` 的全零规则一致。",
          "ABI 2 是增量式的：既有软件 provider 通过 `popopx_identity_provider_software()` 继续编译。",
        ],
      },
      { type: "h2", text: "3 · CRL 双槽原子性" },
      {
        type: "p",
        text: "v1.1 方案把列表与 epoch 放在两个互不相关的键下，两次写入之间掉电可能留下新列表配旧 epoch，或反之。v1.2.1 存储两个完整槽位 `crl_a` 与 `crl_b`，并用 `crl_commit` 标记提交：擦除不活跃槽，写入新列表（CRC 保护，上限 776 字节），再写标记。加载只信任标记指向、且 CRC 通过的槽位。",
      },
      {
        type: "list",
        items: [
          "epoch 严格递增：过期列表或回滚是 `POPOPX_ERR_VERSION`，绝不静默复用。",
          "撕裂的槽位或标记是 `POPOPX_ERR_CORRUPT`；fail-closed 拒绝授权，fail-open 报告 `valid = 0`。",
          "升级后首次加载执行一次性迁移，导入 v1.1 的 `crl` / `crl_epoch`。",
          "`popopx_crl_store_clear()` 清除两个槽位与标记，用于退役与测试。",
        ],
      },
      { type: "h2", text: "4 · 授权链门禁" },
      {
        type: "p",
        text: "委派凭证构成最多 `PECS_MAX_CHAIN`（4）个环节的链。v1.2.0 验证叶子并信任产生它的路径。`popopx_authorization_check_chain()` 在决策时对照钉扎锚重新验证每个环节，并逐环节查询 CRL，被吊销的中间环节无法继续授权叶子。深度为 1 的 `popopx_authorization_check()` 保留为常见情形的快路径；它现在定义为单环节的链函数。",
      },
      {
        type: "p",
        text: "拒绝可观测：除 `POPOPX_ERR_ARG` 外的每次失败决策都会累加 `authz_denied`，产品可以对反复拒绝告警，而不是指望某行日志被看见。",
      },
      { type: "h2", text: "5 · 签名 v2 路由通告" },
      {
        type: "p",
        text: "路由通告告诉邻居经由某节点可达哪些目的地。v1.2.0 中通告是明文数据，中继可以伪造。v1.2.1 以 `POPOPX-PECS-ADVERT-v2` 签名并钉扎预期签发者，未钉扎签发者的帧被拒绝并计入 `sig_rejected`。限速为每链路每 1000 ms 8 条（`adverts_rate_limited`），路由 90 s 后老化过期（`routes_expired`），被接受的通告计入 `trusted`。",
      },
      {
        type: "table",
        head: ["计数器", "含义"],
        rows: [
          ["`adverts_rate_limited`", "被逐链路限速丢弃的通告"],
          ["`sig_rejected`", "签名或签发者钉扎失败的通告"],
          ["`trusted`", "被接受并装入路由表的通告"],
          ["`routes_expired`", "90 s 内没有新通告而被移除的路由"],
        ],
      },
      { type: "h2", text: "6 · 并发契约、尺寸档位与故障注入" },
      {
        type: "p",
        text: `并发契约现在是接口的一部分：一个所有者线程调用句柄，传输侧喂入单生产者/单消费者 RX 环形区，ISR 留在 API 之外。\`DROP_OLDEST\` 明确仅限单线程。尺寸预算迁移到 schema 2——minimal（+1% 警告）、recommended（+3% 门禁）与 full（+10% 上限）——CI 套件增加了针对存储故障、撕裂槽位与限速的故障注入测试，覆盖率下限 ${SDK_MANIFEST.ci.coverage_floor_pct}%。`,
      },
      { type: "h2", text: "在你的硬件上验证升级" },
      {
        type: "list",
        ordered: true,
        items: [
          "针对 v1.2.1 头文件重新编译，并在你实际发布的修订上运行主机套件。",
          "配对一次，断电重启，重放同一 offer：必须被拒绝，并且在再次重启后仍被拒绝。",
          "在测试构建中中断一次 `popopx_crl_store` 写入，确认得到 `POPOPX_ERR_CORRUPT` 而不是半装入的列表。",
          "吊销链中的一个中间凭证，确认叶子在离线状态下停止授权。",
          "让测试中继发出错误签名的通告，确认 `sig_rejected` 累加且该路由从不出现。",
          "用模拟 ISR 上下文喂入 RX 环形区，确认 API 从不被中断进入。",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "细节在哪里",
        text: "安全章覆盖信任锚、时钟、熵源与撤销策略；本章是带失效模式的变更记录。两者都随 SDK 版本化，线格式章仍是字节级参考。",
      },
    ],
  },
  {
    id: "edge-relay",
    number: "11",
    group: "platforms",
    title: "自托管边缘中继",
    subtitle: "把一个普通 PECS 节点跑成你自己的中继——它转发什么、看不到什么，以及约束它的开关。",
    readTime: "7 分钟",
    updated: "2026-12-07",
    blocks: [
      {
        type: "p",
        text: "中继是可选的基础设施，不是协议依赖。设备之间可以局域网直连或 BLE 直连，路径上没有第三方；当两个对端无法直连时，任何具备 `PECS_CAP_RELAY` 能力位（`1 << 2`）的 PECS 节点都可以转发它们的加密帧。自托管边缘中继，就是在你控制的硬件上运行这个节点——用 POSIX PAL 的 Linux 主机，或用 FreeRTOS、Zephyr、裸机 PAL 的板卡——让转发路径留在你自己的网络里。",
      },
      {
        type: "callout",
        tone: "success",
        title: "零中心化依赖",
        text: "SDK 不附带账号服务、目录服务器，也不存在会话必须咨询的厂商端点。身份是 Ed25519 密钥对，信任是钉扎的公钥，路由是本地状态。自托管中继增加的是可达性，不是权威：它消失时直连路径照常工作，对端可以带着同样的能力被迁到另一个节点。",
      },
      { type: "h2", text: "中继是什么——以及它能看到什么" },
      {
        type: "list",
        items: [
          "中继就是运行 `popopx_router` 的普通节点。它解析 34 字节 D2D 头、递减 TTL，并把密文转发到下一条链路；它从不解析载荷，也从不持有会话密钥。",
          "会话层把头作为 AEAD 关联数据认证，其中 TTL 字节置零，因此中继可以递减 TTL 而不使标签失效——也正因如此，它改动任何其他字段都会被对端以 `POPOPX_ERR_AUTH` 拒绝。",
          "判定一个数据帧是否真实的是端到端会话，不是中继。丢包的中继是可用性问题，不是机密性问题。",
          "中继确实能看到元数据：哪些节点 ID 在通信、何时、流量多大。若这对你的威胁模型重要，就把中继留在自己的信任边界内——这正是自托管的理由。",
        ],
      },
      { type: "h2", text: "最小中继循环" },
      {
        type: "p",
        text: "链路是不透明的发送回调——UART、ESP-NOW、BLE L2CAP、lwIP，任何有帧边界的通道。转发发生在 `popopx_router_handle()` 内部、经由这些回调完成；`popopx_router_poll()` 只弹出寻址到中继自身节点 ID 的帧。",
      },
      {
        type: "code",
        lang: "c",
        title: "relay_main.c（示意）",
        code: "popopx_router router;\npopopx_router_init(&router, popopx_node_id(self_pub));\npopopx_router_link_set(&router, 0, uart_link_send, &uart_ctx);\npopopx_router_link_set(&router, 1, lan_link_send, &lan_ctx);\n/* 静态下一跳，或让签名路由通告自动学习 */\npopopx_router_route_add(&router, left_peer_id, 0, 1);\npopopx_router_route_add(&router, right_peer_id, 1, 1);\n\nfor (;;) {\n    popopx_router_tick(&router, now_ms());\n    while (uart_frame_ready(&uart_ctx))\n        popopx_router_handle(&router, 0, uart_buf, uart_len);\n    while (lan_frame_ready(&lan_ctx))\n        popopx_router_handle(&router, 1, lan_buf, lan_len);\n    uint8_t frame[PECS_MAX_FRAME_SIZE];\n    size_t len;\n    while (popopx_router_poll(&router, frame, sizeof frame, &len) == POPOPX_OK)\n        app_deliver(frame, len); /* 寻址到本节点，不转发 */\n    (void)popopx_router_advertise(&router, now_ms());\n    sleep_ms(10);\n}",
      },
      {
        type: "list",
        items: [
          "由一个所有者线程调用 `handle`、`poll`、`tick` 与 `advertise`。整个 `popopx_*` 表面是线程 API，不是 ISR API：ISR 只能把收到的字节推进传输自己的 SPSC 环形区。",
          "`PECS_RX_QUEUE_BYTES`（默认 8192）界定 RX 环形区，满时丢弃最新帧（`PECS_QUEUE_DROP_NEWEST`），维持严格的无锁 SPSC 契约。`PECS_QUEUE_DROP_OLDEST` 可用，但会削弱该契约，只在单线程路由契约下有效。",
          "POSIX PAL（`pal/posix/pal_posix.c`，构建为 `pecs_pal_posix`）正是主机套件链接的实现，因此 Linux 边缘中继就是一个链接 `pecs` 加你的链路回调的普通进程。仓库不附带中继守护进程：分帧、传输与进程监管由你负责，与在 MCU 上完全一样。",
        ],
      },
      { type: "h2", text: "约束中继的开关" },
      {
        type: "table",
        head: ["开关", "默认值", "约束什么"],
        rows: [
          ["`PECS_MAX_TTL`", "16", "初始跳数上限；TTL 为 0 的帧以 `POPOPX_ERR_TTL` 丢弃"],
          ["`PECS_MAX_LINKS`", "4", "每个路由器的链路数"],
          ["`PECS_MAX_ROUTES`", "16", "路由表条目数"],
          ["`PECS_RX_QUEUE_BYTES`", "8192", "RX 环形区；2 的幂，512..65536"],
          ["`PECS_ROUTE_ADVERTISE_MS`", "30000", "通告节奏；0 禁用通告"],
          ["`PECS_ROUTE_ADVERTISE_LIFETIME_MS`", "90000", "学习路由的老化时间，到期由 `popopx_router_tick()` 清除"],
          ["`PECS_ADVERT_RATE_MAX` / `_WINDOW_MS`", "8 / 1000", "每条入站链路在签名校验前接受的通告数；超出计入 `adverts_rate_limited`"],
        ],
      },
      { type: "h2", text: "签名通告与钉扎签发者" },
      {
        type: "p",
        text: "v1.2.1 路由器可以把路由通告签名为 `POPOPX-PECS-ADVERT-v2`：帧携带源 Ed25519 公钥与对规范路由列表的签名，metric 字节因每个中继都会递增而留在签名之外。安装签名器的路由器先发 v2 帧，再为旧节点发一份 v1 副本。入站时，来自 `popopx_router_set_advert_issuer()` 钉扎签发者的 v2 通告产生 `TRUSTED` 路由；其余一切只是通知级提示，永远不会覆盖 `TRUSTED` 或 `STATIC` 条目。",
      },
      {
        type: "list",
        items: [
          "拓扑固定时，把你自己的中继与网关密钥钉扎为签发者，下一跳优先用静态路由——信任变成配置，而不是传闻。",
          "metric 按设计不参与认证（每一跳都会递增），因此只作参考：距离是提示，端到端会话才是事实。",
          "畸形通告计入 `dropped_malformed`，签名失败计入 `adverts_sig_rejected`，限速丢弃计入 `adverts_rate_limited`；自托管中继上请监控这些计数器。",
        ],
      },
      { type: "h2", text: "加固清单" },
      {
        type: "list",
        ordered: true,
        items: [
          "只在必须转发的节点上授予 `PECS_CAP_RELAY`；凭证能力与 `policy_caps` 取交集，较窄的一侧获胜。",
          "中继自身保持 `fail_closed = 1` 与新鲜的 CRL：被吊销的中继凭据即使节点还在转发字节，也不再被信任。",
          "钉扎通告签发者；用真实的单调时钟运行 `popopx_router_tick()`，让过期的学习路由及时失效。",
          "监控 `dropped_ttl`、`dropped_noroute`、`dropped_full`、`dropped_dup` 与通告计数器——它们区分 TTL 预算收缩、队列压力与环路。",
          "把可用性当作自己的问题：中继可能丢帧，生产拓扑要保留冗余路径或直连回退。",
          "把中继的管理面与转发链路隔离；它需要的是网络位置，不是秘密——永远不要把端点的身份密钥交给它。",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "重述信任边界",
        text: "中继的「盲」是密码学意义上的，不是全部：载荷与密钥保持隐藏，但流量模式不隐藏。恶意中继可以延迟、丢弃或重放帧——防重放窗口与 AEAD 标签会拒绝重放，会话会报告它能报告的一切——但它无法伪造端点会接受的帧。像托管任何其他基础设施一样托管中继。",
      },
      {
        type: "p",
        text: "规范来源是 SDK 仓库的 `docs/en/d2d.md`（帧、路由器、通告）与 `docs/en/security.md`（威胁模型）；路由器计数器列在 API 章。本页是站点对自托管边缘中继的集成走查。",
      },
    ],
  },
];
