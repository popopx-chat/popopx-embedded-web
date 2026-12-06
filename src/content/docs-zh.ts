import type { DocChapter } from "./types";

export const docsZh: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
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
    title: "PECS v1.1 线格式",
    subtitle: "帧、Noise 消息、凭证、CRL 与配对 URI。",
    readTime: "12 分钟",
    updated: "2026-12-06",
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
          ["4", "1", "flags", "bit0 = ENCRYPTED"],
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
          ["`PECS_D2D_HEADER_SIZE`", "34", "冻结的头长度"],
          ["`PECS_MAX_FRAME_SIZE`", "1024", "整帧，含头"],
          ["`PECS_MAX_PAYLOAD`", "990", "1024 - 34"],
          ["`PECS_MAX_ENCRYPTED_PAYLOAD`", "966", "990 - 8 字节 seq - 16 字节标签"],
          ["`PECS_REPLAY_WINDOW`", "64", "滑动重放位图"],
          ["`PECS_MAX_ROUTES`", "16", "路由器路由表"],
          ["`PECS_MAX_LINKS`", "4", "路由器链路回调"],
          ["`PECS_RX_QUEUE_BYTES`", "8192", "路由器接收环形缓冲"],
          ["`PECS_MAX_TTL`", "16", "初始跳数预算"],
        ],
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
          ["m1 ->", "32 B", "发起方临时公钥"],
          ["m2 <-", "80 B", "响应方临时公钥 + 加密静态密钥"],
          ["m3 ->", "48 B", "加密的发起方静态密钥 + 载荷"],
          ["bind", "97 B", "0xB7 || Ed25519 公钥 (32) || 签名 (64)"],
        ],
      },
      {
        type: "p",
        text: "三条 Noise 消息之后，双方各发送一个 97 字节 bind 包，用 Ed25519 身份密钥签名。bind 把 Noise 静态密钥与凭证中出现的长期身份绑定。只有两个 bind 都验证通过，才接受载荷。",
      },
      { type: "h2", text: "PC 凭证" },
      {
        type: "p",
        text: "PC 凭证是紧凑的、由签发者签名的授权。固定头 97 字节；label 增加 0–32 字节；Ed25519 签名增加 64 字节。总大小为 161–193 字节。",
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
          ["label_len + label", "1 + N", "UTF-8，N ≤ 32"],
          ["signature", "64", "覆盖字节 [0, 97+N)"],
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
          "信任锚是强制的。传 NULL 会被拒绝；v1.1 不允许关闭校验。",
          "自签发凭证只有在 issuer、subject 与 anchor 为同一密钥时才被接受。",
          "有效能力是凭证能力位经本地策略掩码过滤后的结果。",
          "委托必须衰减：子凭证由父 subject 签名，能力是父集子集，有效期落在父窗口内。",
        ],
      },
      { type: "h2", text: "PR 撤销列表" },
      {
        type: "p",
        text: "CRL 是已签名列表，不是服务器调用。它由 56 字节头、每项 40 字节、64 字节签名组成。默认 16 项时，内存结构为 760 字节。",
      },
      {
        type: "table",
        head: ["偏移", "字段", "说明"],
        rows: [
          ["0", "magic “PR” + version + flags", "4 字节"],
          ["4", "epoch", "u32，严格递增"],
          ["8", "issued_at", "i64 Unix 秒"],
          ["16", "ttl_s", "u32，0 = 签发者不设过期"],
          ["20", "count", "u32，默认 ≤ 16"],
          ["24", "issuer key", "32 字节"],
          ["56", "entries", "subject(32) || serial(u64)，每项 40 字节"],
          ["56+40n", "signature", "64 字节，覆盖头 + 条目"],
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
    title: "C API 与集成",
    subtitle: "高层 popopx.h 流程与低层 PECS 入口点。",
    readTime: "11 分钟",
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
          ["`popopx/popopx.h`", "高层上下文、配置、连接、发布、订阅、轮询"],
          ["`popopx/pecs.h`", "低层 PECS 模块的伞形头"],
          ["`popopx/pecs_d2d.h`", "34 字节帧编解码与多跳路由器"],
          ["`popopx/pecs_session.h`", "Noise XX 会话与 AEAD 封装/解封"],
          ["`popopx/pecs_credential.h`", "PC 凭证签发、验证与委托"],
          ["`popopx/pecs_revocation.h`", "PR 列表签名、验证、存储与加载"],
          ["`popopx/pecs_pairing.h`", "0xB8 offer 与 URI 交换"],
          ["`popopx/secure_storage.h`", "`popopx_storage` 与 `popopx_signer` 接口"],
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
        text: "v1.1 为数据块提供 `popopx_storage`，为签名提供 `popopx_signer`。`popopx_identity_storage_t` 是本网站展示的应用自带适配器形状，不是 SDK 导出的符号。请在板级层实现 load/persist/wipe。",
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
          "SDK 不做动态分配。缓冲区归调用方所有，大小是编译期常量。",
          "`popopx_poll` 返回的载荷指针只在下一次轮询前有效；让出 CPU 前请复制。",
          "路由器结构体内含接收环；请放静态区或长生命周期分配，不要放在小任务栈上。",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "04",
    title: "安全模型与存储",
    subtitle: "信任锚、撤销、重放，以及诚实的硬件边界。",
    readTime: "10 分钟",
    updated: "2026-12-06",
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
          ["凭证是否仍有效？", "CRL + 本地时间策略", "签发者签名列表、递增 epoch、`crl_max_age_s`"],
          ["帧是否新鲜？", "重放窗口 + 会话序列", "64 帧滑动位图"],
        ],
      },
      {
        type: "p",
        text: "信任锚在配网时固定。凭证验证必须提供它；即使签名有效，签发者不等于锚的凭证也会被拒绝。自签发凭证是狭窄的引导例外：issuer、subject 与 anchor 必须是同一密钥。",
      },
      { type: "h2", text: "密钥存储边界" },
      {
        type: "p",
        text: "SDK 定义两个接口。`popopx_storage` 读写擦除数据块（用于 CRL 与配对状态）。`popopx_signer` 暴露公钥与签名操作，使凭证和 CRL 签名可以留在安全元件之后。",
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
        title: "Noise 需要种子进入 RAM",
        text: "Noise 从 Ed25519 种子派生 X25519 静态密钥，因此握手期间 32 字节种子会出现在 RAM 中。安全元件可以保护静态密钥、用 PIN 或证明限制访问，并让签名密钥不进入主核；但它无法让种子永不离开芯片地完成 Noise 握手。",
      },
      {
        type: "list",
        items: [
          "当所有者密钥存放在硬件中时，用 `popopx_signer` 签发凭证与 CRL。",
          "派生完成后对种子副本调用 `popopx_wipe`。",
          "不要记录种子、私钥或完整凭证缓冲区。",
          "没有安全元件的 MCU 上，静态保护是板级决策；Flash 读保护不能替代安全元件。",
        ],
      },
      { type: "h2", text: "撤销语义" },
      {
        type: "p",
        text: "CRL 是带 epoch 的已签名 `(subject, serial)` 列表。设备用锚验证签发者、检查新鲜度，然后持久化。旧列表重放无法生效，因为 `popopx_crl_store` 拒绝非严格递增的 epoch。",
      },
      {
        type: "table",
        head: ["策略", "行为"],
        rows: [
          ["`fail_closed = 1`", "CRL 缺失或过期时拒绝凭证"],
          ["`fail_closed = 0`", "CRL 缺失或过期时返回 `valid = 0`，由应用决定"],
          ["`crl_max_age_s = 0`", "关闭本地过期门槛；签名与锚仍强制"],
          ["`now_s = 0`", "无 RTC 目标关闭时间策略；签名与锚仍强制"],
        ],
      },
      {
        type: "p",
        text: "SDK 不含 CRL 分发通道。你选择二维码、BLE、HTTP、USB 或伴随应用，也由你决定重试频率。SDK 只保证：它接受的列表已签名、锚定、符合你的新鲜度策略，且比上一份更新。",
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
          ["回滚到旧 CRL", "严格递增 epoch", "设备必须曾见过更新的 epoch"],
        ],
      },
      { type: "h2", text: "不在范围内" },
      {
        type: "list",
        items: [
          "没有远程证明：协议认证密钥，不认证固件度量。",
          "没有 OTA 通道：固件更新是产品功能，不属于 PECS。",
          "没有匿名性：源与目的 ID 对中继可见。",
          "没有射频或 IP 层的拒绝服务防护。",
          "除所选原语与编译器产物外，没有额外的侧信道加固；请自行评估威胁模型。",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "诚实的总结",
        text: "PECS 以较小、可审计的表面提供强端到端认证与授权。它不隐藏元数据，不管理设备固件，也不会把通用 MCU 变成安全元件。",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "05",
    title: "基准与平台说明",
    subtitle: "实测主机数据、v1.0 代码尺寸，以及在你的板子上要重测什么。",
    readTime: "9 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "本页每个数字要么是在仓库密码核心上实测，要么明确标注为未实测。v1.1 没有 MCU 目标时延数据，因为测量环境没有 ARM 交叉编译器。",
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
        text: "v1.1 增加了凭证、CRL、配对与存储模块，核心尺寸预计增长。路由器数字包含 8 KiB 接收环；若构建覆盖了 `PECS_RX_QUEUE_BYTES`，比较时应扣除。引用到数据手册前，请用你的编译器与标志重测。",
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
        text: "对于 MCU 时延，v1.1 唯一诚实的答案是“在目标板上测量”。主机数据描述的是密码核心，不是 STM32H5 或 nRF52840。核心离开桌面 CPU 后，Flash 等待周期、指令缓存、硬件 RNG 时延与链路栈会占主导。",
      },
      {
        type: "callout",
        tone: "success",
        title: "写进数据手册的内容",
        text: "每个数字都要同时给出 SDK 版本、编译器、优化级别、CPU、主频、缓存与密码后端。没有在出货目标上实测的值，请标注为估算，或干脆不写。",
      },
    ],
  },
];
