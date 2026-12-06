import type { DocChapter } from "./types";

export const docsZh: DocChapter[] = [
  {
    id: "architecture",
    number: "01",
    title: "架构白皮书",
    subtitle: "从密钥生成到撤销：零云端设备网络的完整设计。",
    readTime: "9 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "大多数联网产品沿袭同一种结构：设备向 broker 认证，broker 向云端认证，云端决定谁能与谁通信。POPOPX Embedded 把这个结构倒过来：权限根在机主手机上，验证发生在本地边缘，每个节点自带身份。本章给出设计理由与线级契约。",
      },
      {
        type: "callout",
        tone: "info",
        title: "设计命题",
        text: "设备网络应当在没有互联网、没有厂商账号、没有中心 broker 的情况下完整运行，同时仍为每台设备提供独立、可撤销的密码学身份。",
      },
      { type: "h2", text: "为什么 broker 模型会失效" },
      {
        type: "p",
        text: "Broker 是优秀的消息路由器，却是糟糕的信任根，而且成本会悄悄累积：",
      },
      {
        type: "list",
        items: [
          "**可用性：** 每条指令与每帧遥测都依赖一台可能很远、被限流或即将下线的服务器。",
          "**隐私：** TLS 通常在 broker 处终止，载荷对运营方可见。端到端加密是附加项，而不是默认。",
          "**权限：** 身份往往是平台签发的凭据；撤销它意味着向一个并非机主的第三方发起 API 调用。",
          "**成本：** 单设备连接费把可用产品变成持续负债，第一千个传感器的边际成本永远不会归零。",
        ],
      },
      {
        type: "p",
        text: "这些都不是协议 bug，而是把信任根放在网络中央的必然结果。把信任根移到边缘——机主手机——失效模式就会改变。",
      },
      { type: "h2", text: "三个平面，一个所有者" },
      {
        type: "p",
        text: "PECS 网络被描述为三个平面。每个平面职责单一，且可以在不拖垮其他平面的情况下失效。",
      },
      {
        type: "table",
        head: ["平面", "运行于", "持有", "失效时"],
        rows: [
          [
            "权限平面",
            "机主手机（`POPOPX Chat`）",
            "机主 Ed25519 密钥、CRL 纪元、授权历史",
            "设备继续运行；新的授权等待手机",
          ],
          [
            "中继平面",
            "`POPOPX Edge`（局域网 / ESP32-P4）",
            "CRL 缓存、持久队列、会话表",
            "节点回退到 D2D；队列本地保留",
          ],
          [
            "节点平面",
            "MCU 或嵌入式 Linux",
            "设备 Ed25519 密钥、防重放窗口、本地队列",
            "本地控制继续；遥测进入缓冲",
          ],
        ],
      },
      {
        type: "p",
        text: "手机刻意不是服务器：它只签署声明，然后离开。边缘刻意不是权限方：它验证签名，但无法伪造。节点刻意不是哑终端：在广域网完全中断期间，它仍能在机主已授予的范围内继续工作。",
      },
      { type: "h2", text: "身份是密钥对，不是数据库行" },
      {
        type: "p",
        text: "首次启动时，设备在安全存储内生成 Ed25519 密钥对。私钥永不导出、永不托管、永不发送。公钥即身份；人类可读的 ID 只是由它派生出的短索引。",
      },
      {
        type: "code",
        lang: "c",
        title: "identity.c",
        code: `/* 设备首次启动时执行，任何网络栈就绪之前。 */
popopx_identity_t id;
popopx_identity_generate(&id);                 /* Ed25519，写入安全存储 */

uint8_t digest[32];
popopx_sha256(id.public_key, POPOPX_ED25519_PUB_LEN, digest);
popopx_device_id(id.device_id, digest);        /* POPX-7F2C-9A31-B4E8-D05C */

/* 取 SHA-256 前 80 位，Crockford base32。完整公钥才是权威标识。 */
`,
      },
      {
        type: "list",
        items: [
          "**没有舰队密钥：** 攻破一台设备只得到一个身份，而不是全部。",
          "**无需签发队列：** 节点可以在断网的工厂车间或地下室里自行生成身份。",
          "**克隆可发现：** 两个节点在握手时呈现同一公钥，立即可见。",
          "**撤销可证明：** CRL 引用公钥哈希，不涉及任何平台账号。",
        ],
      },
      { type: "h2", text: "信道：Noise_XX_25519" },
      {
        type: "p",
        text: "会话使用 `Noise_XX_25519_ChaChaPoly_BLAKE2s`，即双向认证的 XX 模式。选择 XX 是因为双方在第一次飞行前都不必已知对方：边缘身份以 pin 的形式预置，设备则证明自己持有授权中绑定的密钥。前向保密由双方的临时密钥提供。",
      },
      {
        type: "table",
        head: ["飞行", "方向", "消息", "建立的性质"],
        rows: [
          [
            "1",
            "设备 → 边缘",
            "`e`",
            "临时密钥。prologue 中同时携带无状态防 DoS 票据。",
          ],
          [
            "2",
            "边缘 → 设备",
            "`e, ee, s, es`",
            "应答方认证；首次 DH 混合；前向保密。",
          ],
          [
            "3",
            "设备 → 边缘",
            "`s, se`",
            "发起方认证；双方静态密钥绑定进握手哈希。",
          ],
        ],
      },
      {
        type: "p",
        text: "三次飞行后传输通道封装完成。第一个 AEAD 帧携带设备的 `POPOPX_AUTHORIZATION`。序列号按方向从零开始，并跨重启持久化；会话密钥在 2^20 条消息或 24 小时后轮换，以先到者为准。",
      },
      {
        type: "p",
        text: "帧头刻意保持精简：`version(1) · type(1) · flags(2) · stream(4) · sequence(8) · epoch(4) · length(2)`，在 16 字节 AEAD 标签之前共 22 字节。按默认 512 字节包预算，一条完整遥测帧可以舒适地放进一次 BLE 通知加应用封装。",
      },
      { type: "h2", text: "授权是本地签名" },
      {
        type: "p",
        text: "机主授权是一个已签名的 JSON 对象（按 RFC 8785 JCS 规范化，或使用规范子集的 CBOR）。它指明设备公钥、允许的权限范围、传输方式与有效期，由手机上的机主密钥签名，再通过二维码、BLE 或边缘网关送达。验证是纯函数——无目录查询，无在线检查。",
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
          "**权限范围** 在发布时按 topic 检查，在订阅时按回调检查。",
          "**传输方式** 限制哪些链路适配层可以承载该身份。",
          "**有效期** 由设备时钟执行；时钟偏差只能缩短、永远不能延长授权。",
          "**CRL 纪元** 把授权绑定到撤销状态；更新纪元中的匹配条目会立即使其失效。",
        ],
      },
      { type: "h2", text: "离线优先的设计" },
      {
        type: "p",
        text: "离线行为不是重试循环，而是具备明确语义的持久队列：",
      },
      {
        type: "list",
        items: [
          "每条消息获得 96 位消息 ID 与每流顺序号。投递语义为至少一次，接收端按消息 ID 去重。",
          "默认 TTL 为 24 小时，可按消息配置，并受授权上限约束。",
          "提交是原子的：一帧要么带着有效 CRC 与序列号在队列里，要么完全不存在；断电不会产生半帧。",
          "队列深度在编译期固定；背压显式返回 `POPX_E_QUEUE_FULL`，绝不静默丢弃——标记为 lossy 的遥测除外。",
          "边缘不在时 D2D 会话照常工作；边缘恢复后双方再对齐队列。",
        ],
      },
      { type: "h2", text: "威胁模型" },
      {
        type: "table",
        head: ["攻击者", "缓解手段", "残余风险"],
        rows: [
          [
            "被动网络窃听",
            "Noise 会话密钥；每帧 ChaCha20-Poly1305",
            "流量分析（长度、时序）仍然可见",
          ],
          [
            "局域网主动 MITM",
            "第三飞行的双向静态密钥认证；边缘密钥 pin",
            "若配置二维码被攻破，首次接触仍存在歧义",
          ],
          [
            "重放截获的帧",
            "1024 包滑动窗口；持久化序列状态",
            "窗口之外的旧帧会被拒绝，而非被检测",
          ],
          [
            "设备被盗",
            "密钥位于安全元件 / TrustZone；CRL 撤销身份",
            "本地已缓存数据仍会暴露，除非 Flash 加密",
          ],
          [
            "克隆 Flash 镜像",
            "握手时设备 ID 冲突；安全启动绑定",
            "克隆体在接触边缘或 CRL 前可离线运行",
          ],
          [
            "手机被攻破",
            "授权有效期、范围限制、由恢复密钥签名的 CRL",
            "机主密钥失守按定义就是根失守",
          ],
        ],
      },
      { type: "h2", text: "非目标" },
      {
        type: "list",
        items: [
          "匿名性或抗审查——PECS 认证身份，并不隐藏身份的存在。",
          "对任意应用代码的远程证明。安全启动状态绑定到身份，但 PECS 不度量用户固件。",
          "多租户 SaaS。PECS 没有全局目录，也没有“组织账号”的概念。",
          "超出所选安全元件能力之外的物理侧信道防护。",
        ],
      },
      { type: "h2", text: "部署拓扑" },
      {
        type: "list",
        items: [
          "**公寓局域网：** 一块小型 ARM64 板运行边缘，手机作为权限方，传感器与执行器通过 Wi-Fi/BLE 接入；互联网可选。",
          "**工厂单元：** 完全没有广域网。网关运行 PECS 核心、缓存 CRL，并在维护笔记本出现时提供只读上行。",
          "**移动部署：** 手机同时充当权限方与临时边缘；节点直接配对，基础设施恢复后再对齐。",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "接下来读什么",
        text: "第 02 章把设计转化为可测试的一致性要求；第 04 章给出本页每条声明背后的密钥存储与配置细节。",
      },
    ],
  },
  {
    id: "pecs",
    number: "02",
    title: "PECS v1.0 兼容认证规范",
    subtitle: "“兼容 POPOPX”的确切、可测试含义。",
    readTime: "12 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "PECS（POPOPX Embedded Compatibility Standard）定义了两个 Profile，移植必须满足其一才能声明兼容。本章是规范性摘要；机器可读的测试向量随 SDK 一致性套件发布。",
      },
      { type: "h2", text: "规范用语" },
      {
        type: "p",
        text: "**MUST**、**MUST NOT**、**SHOULD** 与 **MAY** 按 RFC 2119 定义使用。移植只能就其实际测试过的条款声明一致性；不指明 Profile 的“兼容 POPOPX”不是有效声明。",
      },
      { type: "h2", text: "Profile 一览" },
      {
        type: "table",
        head: ["维度", "PECS-Lite", "PECS-Full"],
        rows: [
          ["目标", "MCU 级、单链路", "联网产品、多链路"],
          ["Flash 包络", "≤ 96 KiB", "≤ 256 KiB"],
          ["RAM 包络", "≤ 24 KiB", "≤ 96 KiB"],
          ["链路传输", "Wi-Fi / BLE / UART / CAN 之一", "两种或以上"],
          ["设备直连", "不要求", "要求，两种以上传输"],
          ["密钥存储", "任意安全存储或有文档的降级方案", "绑定 Secure Boot / TrustZone / 安全元件"],
          ["配置方式", "二维码或有线", "二维码、BLE 或 USB"],
          ["队列深度", "≥ 16 帧", "≥ 32 帧，持久化"],
          ["防重放窗口", "1024 包", "1024 包"],
        ],
      },
      { type: "h2", text: "PECS-Lite 要求" },
      {
        type: "list",
        ordered: true,
        items: [
          "移植 **MUST** 实现完整的 `popopx.h` ABI，并返回规范定义的状态码。",
          "移植 **MUST** 生成或加载单设备 Ed25519 身份；私钥 **MUST NOT** 能通过应用 API 读取。",
          "移植 **MUST** 实现 `Noise_XX_25519_ChaChaPoly_BLAKE2s` 与 1024 包滑动防重放窗口。",
          "移植 **MUST** 离线验证机主签名授权，包括范围、有效期与 CRL 纪元。",
          "移植 **MUST** 暴露一种链路传输，健康链路下持续吞吐 ≥ 1 KiB/s，帧丢失率 < 2%。",
          "移植 **MUST** 提供断电安全、至少 16 帧、具备原子提交语义的队列。",
          "移植 **MUST** 以 C11 构建；除集成方显式启用外，不得动态分配内存。",
          "移植 **SHOULD** 支持固件版本上报与单调启动计数，用于诊断。",
        ],
      },
      { type: "h2", text: "PECS-Full 要求" },
      {
        type: "list",
        ordered: true,
        items: [
          "移植 **MUST** 满足 PECS-Lite 的全部要求。",
          "移植 **MUST** 在所声明的矩阵中，于至少两种传输上实现 D2D 会话建立。",
          "移植 **MUST** 实现持久化的授权与 CRL 缓存，且原子替换。",
          "移植 **MUST** 将身份绑定到启动状态：Secure Boot、TrustZone 或安全元件，并提供有文档的证明声明。",
          "移植 **MUST** 支持二维码配置，并支持 BLE 或 USB 中的至少一种。",
          "移植 **MUST** 实现带 TTL、去重与跨重启每流顺序的存储转发。",
          "移植 **MUST** 能在 Embedded Linux 适配层与官方 RTOS 适配层之一上运行。",
          "移植 **SHOULD** 在不改变 ABI 的前提下暴露硬件密码加速路径。",
        ],
      },
      { type: "h2", text: "资源包络" },
      {
        type: "table",
        head: ["项目", "PECS-Lite", "PECS-Full"],
        rows: [
          ["PECS 核心 + 密码学", "≤ 48 KiB Flash", "≤ 160 KiB Flash"],
          ["一个链路适配层", "≤ 20 KiB Flash", "≤ 48 KiB Flash"],
          ["512 B 帧下的静态 RAM", "≤ 18 KiB", "≤ 64 KiB"],
          ["队列存储（不计入）", "16 × 帧长", "32 × 帧长"],
          ["最大封装帧", "≥ 256 B", "≥ 1024 B"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "如何测量",
        text: "使用 `-Os`、`newlib-nano`、`-ffunction-sections -fdata-sections` 构建，并以 `--gc-sections` 链接。Flash 报告 `.text + .rodata`，RAM 报告 `.data + .bss + heap`。无线固件、RTOS 内核与应用代码不计入，但必须单独列出。",
      },
      { type: "h2", text: "架构与 ABI" },
      {
        type: "list",
        items: [
          "ABI 由 `POPOPX_ABI_VERSION` 版本化。增量变更保持主版本号；任何结构体布局变化都使主版本号递增。",
          "所有句柄不透明。除设置 `POPOPX_F_ALLOW_MALLOC` 外，所有缓冲区由调用方持有。",
          "除明确记录在案的静态变量外，不允许全局可变状态；同一进程可以共存两个上下文。",
          "回调在调用 `popopx_poll` 的线程上执行；移植 **MUST NOT** 从 ISR 调用用户回调。",
          "时间由适配层提供单调毫秒时钟；墙钟时间仅用于授权有效期，并需有文档化的偏差策略。",
        ],
      },
      { type: "h2", text: "一致性测试套件" },
      {
        type: "table",
        head: ["测试", "验证内容", "通过标准"],
        rows: [
          ["T1 身份", "密钥生成、存储、设备 ID 派生", "向量匹配；私钥永不离开存储"],
          ["T2 握手", "对照参考实现验证 XX 互操作", "100/100 会话成功；transcript 哈希一致"],
          ["T3 防重放", "滑动窗口与持久化序列状态", "跨重启零重放被接受"],
          ["T4 授权", "授权的范围、有效期与纪元执行", "所有负向向量均被拒绝"],
          ["T5 持久化", "注入断电下的原子队列", "无半帧；顺序保持"],
          ["T6 包络", "Profile 上限下的实测 Flash / RAM", "在声明配置与 Profile 限额之内"],
          ["T7 配置", "二维码 / BLE / USB 配对流程", "设备在 60 秒内完成离线授权"],
        ],
      },
      { type: "h2", text: "认证流程" },
      {
        type: "list",
        ordered: true,
        items: [
          "在你要移植的确切 SDK tag 上克隆一致性套件。",
          "声明 Profile 与配置：传输、包长、队列深度、密码加速。",
          "在真实硬件上运行 T1–T7，链路测试附逻辑分析仪抓包。",
          "随移植发布测试日志、实测包络与编译参数。",
          "徽标只可用于声明的 Profile；Lite 移植不得展示 Full 标记。",
        ],
      },
      { type: "h2", text: "版本管理" },
      {
        type: "p",
        text: "PECS 使用语义化版本。次版本可以增加可选测试与新 Profile；补丁版本只能澄清措辞或修正测试向量。针对 1.0 认证的移植在遇到破坏性 ABI 变更（即需要主版本号变化）之前持续有效。",
      },
      {
        type: "callout",
        tone: "warn",
        title: "PECS 是规范，不是认证机构",
        text: "POPOPX 项目发布测试套件与参考矩阵，不审计第三方移植。允许并预期自证；证据是报告，而不是 Logo。",
      },
    ],
  },
  {
    id: "api",
    number: "03",
    title: "C / Rust 开发者 API 参考",
    subtitle: "一个头文件，调用方持有内存，不隐藏线程。",
    readTime: "14 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "SDK 暴露一个 C11 头文件 `popopx.h`，以及可选的 `no_std` Rust crate。两者共享同一线格式、同一状态码与同一安全不变量。本文档描述稳定的 1.0 接口。",
      },
      { type: "h2", text: "状态与错误模型" },
      {
        type: "p",
        text: "每个入口都返回 `popopx_status_t`。错误为负值，`POPX_OK` 为零。任何 API 都不会无限阻塞；除配置显式允许外，任何 API 都不分配内存。",
      },
      {
        type: "table",
        head: ["符号", "值", "含义"],
        rows: [
          ["`POPX_OK`", "0", "成功"],
          ["`POPX_E_INVAL`", "-1", "参数或配置格式错误"],
          ["`POPX_E_NOMEM`", "-2", "调用方缓冲区过小或拒绝分配"],
          ["`POPX_E_IO`", "-3", "链路适配层 I/O 失败"],
          ["`POPX_E_TIMEOUT`", "-4", "操作超过时限"],
          ["`POPX_E_HANDSHAKE`", "-5", "Noise 握手失败或被拒绝"],
          ["`POPX_E_AUTH`", "-6", "授权无效、过期或超出范围"],
          ["`POPX_E_REVOKED`", "-7", "设备出现在当前 CRL 纪元"],
          ["`POPX_E_REPLAY`", "-8", "帧位于防重放窗口之外"],
          ["`POPX_E_QUEUE_FULL`", "-9", "持久队列已满"],
          ["`POPX_E_PKT_SIZE`", "-10", "帧超过 `POPOPX_MAX_PACKET_SIZE`"],
          ["`POPX_E_CRYPTO`", "-11", "底层密码学原语失败"],
          ["`POPX_E_AGAIN`", "1", "非阻塞调用当前无工作"],
        ],
      },
      { type: "h2", text: "上下文生命周期" },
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
        head: ["函数", "契约"],
        rows: [
          ["`popopx_init`", "复制配置、校验缓冲区大小、初始化密码学并返回不透明句柄。不启动线程。"],
          ["`popopx_deinit`", "清零会话材料并释放适配层状态；队列中的帧保持持久。"],
          ["`popopx_poll`", "驱动握手、重试、D2D 会话与队列排空；在主循环或专用任务中调用。"],
        ],
      },
      { type: "h2", text: "连接与消息" },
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
          "`uri` 为 `popx://` 地址：`popx://edge.lan:7443`、`popx://ble/<device-id>`、`popx://can/0`。",
          "Topic 支持单段 `+` 通配与末尾 `#`；权限检查作用于具体 topic。",
          "`flags` 支持 `POPOPX_FLAG_STORE_FORWARD`、`POPOPX_FLAG_D2D`、`POPOPX_FLAG_LOSSY` 与 `POPOPX_FLAG_RETAIN`（仅边缘）。",
          "启用 `POPOPX_ENABLE_D2D` 时可用 `popopx_listen`，把节点注册为会话应答方。",
          "处理函数必须快速返回。若载荷需要超出回调生命周期，请复制——消息缓冲区会被复用。",
        ],
      },
      { type: "h2", text: "读取消息" },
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
        text: "访问器在复制前校验长度，截断帧无法溢出调用方缓冲区。`popopx_scope_allows` 供需要区分授权级别的处理函数做二次检查；核心在回调执行前已经执行过授权。",
      },
      { type: "h2", text: "授权相关函数" },
      {
        type: "code",
        lang: "c",
        code: `typedef struct {
    const uint8_t *canonical_json;  /* 签名精确覆盖这些字节 */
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
        head: ["函数", "说明"],
        rows: [
          ["`popopx_grant_load`", "从适配层安全存储读取已配置授权；返回成功前验证机主签名。"],
          ["`popopx_authorize`", "检查主体公钥、范围、有效期与 CRL 纪元，然后启用该身份进行连接。"],
          ["`popopx_crl_install`", "纪元更新时原子替换 CRL 缓存；旧纪元被拒绝以防止回滚。"],
          ["`popopx_provision_start`", "进入配对模式，并通过适配层回调暴露二维码载荷。"],
        ],
      },
      { type: "h2", text: "配置宏" },
      {
        type: "table",
        head: ["宏", "默认值", "作用"],
        rows: [
          ["`POPOPX_MAX_PACKET_SIZE`", "512", "最大封装帧；决定 RX/TX 与队列缓冲"],
          ["`POPOPX_QUEUE_DEPTH`", "24", "断链期间保留的帧数"],
          ["`POPOPX_REPLAY_WINDOW`", "1024", "滑动窗口位数；必须为 2 的幂"],
          ["`POPOPX_ENABLE_D2D`", "0", "编译兄弟节点直连会话与 `popopx_listen`"],
          ["`POPOPX_ENABLE_CRL`", "1", "编译 CRL 解析、纪元检查与存储"],
          ["`POPOPX_ENABLE_PERSIST_QUEUE`", "1", "使用持久队列，而非仅 RAM 队列"],
          ["`POPOPX_ENABLE_METRICS`", "0", "通过 `popopx_metrics` 暴露计数器"],
          ["`POPOPX_LINK_*`", "—", "为单链路构建选择一个链路适配层"],
          ["`POPOPX_LOG_LEVEL`", "2", "0 静默，1 错误，2 信息，3 调试"],
        ],
      },
      { type: "h2", text: "内存与线程规则" },
      {
        type: "list",
        items: [
          "除非设置 `POPOPX_F_ALLOW_MALLOC`，核心绝不调用 `malloc`；在 MCU 上保持关闭。",
          "一个上下文是单线程的：同一句柄的所有调用必须来自同一任务，或在外部串行化。",
          "回调运行在 `popopx_poll` 线程上；回调内除 `popopx_msg_*` 与 `popopx_scope_allows` 外，不得重入 `popopx_*`。",
          "静态 RAM 主要由 `2 × MAX_PACKET_SIZE` 与 `QUEUE_DEPTH × (MAX_PACKET_SIZE + 32)` 构成。",
          "`popopx_deinit` 会清零会话密钥；队列载荷由适配层加密落盘。",
        ],
      },
      { type: "h2", text: "Rust 封装" },
      {
        type: "p",
        text: "`popopx-embedded` crate 是对同一核心的 `no_std` 封装。Linux 适配层启用 `alloc`，嵌入式日志启用 `defmt`。安全 API 将 topic 表示为 `&str`、载荷表示为 `&[u8]`，且未实现 `Port` 时无法构造上下文。",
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
        // topic、载荷与权限在闭包执行前已完成校验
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
      { type: "h2", text: "移植契约" },
      {
        type: "list",
        items: [
          "实现 `rng_bytes`、`monotonic_ms`、`link_send`、`link_recv`、`store_read`、`store_write` 与 `log`。",
          "RNG 必须是由硬件熵支撑的 CSPRNG；用时间戳播种的 PRNG 不符合规范。",
          "`store_write` 必须在记录级原子完成，或报告失败；核心从不假设部分写入成功。",
          "链路适配层不得在 `link_send` 内阻塞；在适配层内部排队并报告背压。",
          "发布一致性声明前，必须在真实硬件上运行 T1–T7。",
        ],
      },
    ],
  },
  {
    id: "security",
    number: "04",
    title: "加密握手、密钥安全存储与防重放指南",
    subtitle: "私钥在哪里、会话如何终结、重放为何失败。",
    readTime: "10 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "本章是运维安全指南：密钥如何生成、存储与轮换；握手 transcript 如何绑定；以及在网络敌对或完全缺失时，防重放与撤销如何执行。",
      },
      { type: "h2", text: "密钥层级" },
      {
        type: "table",
        head: ["密钥", "位于", "生命周期", "失守影响"],
        rows: [
          ["机主密钥（Ed25519）", "手机安全元件", "长期，按需轮换", "攻击者可为整个设备群签发授权与 CRL"],
          ["机主恢复密钥", "离线 / 纸质或硬件", "长期", "用于重新签发 CRL 与新机主密钥"],
          ["设备身份密钥（Ed25519）", "设备安全存储", "设备生命周期", "单台设备被冒充；通过 CRL 撤销"],
          ["Noise 静态密钥（X25519）", "设备 + 授权", "设备生命周期", "单台设备被冒充，直至 CRL 纪元更新"],
          ["会话密钥", "仅 RAM", "≤ 24 小时或 2^20 条消息", "单个会话暴露；前向保密保护历史"],
          ["边缘 pin", "设备配置数据", "直至边缘轮换", "在重新 pin 前可被假边缘 MITM"],
        ],
      },
      { type: "h2", text: "配置流程" },
      {
        type: "list",
        ordered: true,
        items: [
          "设备在安全存储内本地生成 Ed25519 与 X25519 密钥对。",
          "派生设备 ID，并构建仅含公钥绑定与一次性 nonce 的二维码载荷。",
          "机主在 `POPOPX Chat` 中扫码；手机展示请求的权限范围与传输方式。",
          "机主确认后，手机用机主密钥签署 `POPOPX_AUTHORIZATION` 授权。",
          "已签名授权通过二维码（小授权）、BLE 或本地边缘返回；设备验证并存储。",
          "可选：设备对 nonce 签名，在授权最终确定前向手机证明其持有私钥。",
        ],
      },
      {
        type: "code",
        lang: "json",
        title: "配对载荷",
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
        title: "二维码不包含任何秘密",
        text: "其中只有公钥与 nonce。任何人都能读取该码；但只有机主密钥才能把它变成一份授权。",
      },
      { type: "h2", text: "各平台安全存储" },
      {
        type: "table",
        head: ["平台", "机制", "说明"],
        rows: [
          ["ESP32-S3 / P4", "eFuse 密钥块 + Flash 加密 + NVS namespace", "在启用 Secure Boot v2 与 Flash 加密后再生成密钥；绝不放进工厂镜像"],
          ["STM32H5", "TrustZone 安全分区 + OBKeys", "非安全应用调用安全侧移植 API；密钥永不进入非安全世界"],
          ["nRF54 / nRF53", "CryptoCell / KMU", "密钥留在密钥管理单元内，CPU 只看到句柄"],
          ["RP2350", "OTP + 安全启动", "无专用密钥库；Full Profile 需搭配外部安全元件"],
          ["ARM64 Linux", "TPM 2.0 密封块，或 root 所有、权限 0600 的文件", "Full Profile 要求 TPM 绑定；仅文件属于 Lite"],
          ["ATECC608", "安全元件，I2C", "Ed25519 在元件内签名/验证；X25519 通过 ECDH 命令实现"],
        ],
      },
      { type: "h2", text: "安全启动绑定" },
      {
        type: "p",
        text: "身份的可信度不会超过使用它的固件。PECS-Full 要求设备把身份绑定到启动状态，并在配置期间发布一份简短的证明声明。",
      },
      {
        type: "list",
        items: [
          "度量启动链，并把摘要存入安全寄存器（或让安全元件对其签名）。",
          "移植层暴露 `popopx_boot_state()`；核心把它包含在授权请求与握手 prologue 中。",
          "若启动状态变化，边缘可要求重新配置或一次固件更新授权。",
          "不要把启动状态绑定当作完整的远程证明：它证明的是启动路径，而不是任意应用行为。",
        ],
      },
      { type: "h2", text: "Noise_XX 详解" },
      {
        type: "table",
        head: ["消息", "载荷", "安全性质"],
        rows: [
          ["→ e", "32 字节临时公钥 + 防 DoS 票据", "验证成本低，隐藏身份"],
          ["← e, ee, s, es", "临时密钥 + 加密静态密钥 + DH 混合", "应答方认证；由 ee 提供前向保密"],
          ["→ s, se", "加密静态密钥 + DH 混合", "发起方认证；transcript 绑定"],
        ],
      },
      {
        type: "p",
        text: "prologue 对部署固定：`POPOPX-EMBEDDED_v1`，加上边缘公钥 pin 与设备 CRL 纪元。把纪元混入 prologue，意味着旧撤销状态下建立的会话无法在纪元推进后被重放。",
      },
      {
        type: "code",
        lang: "c",
        title: "会话绑定",
        code: `noise_prologue_t p = {
    .protocol = "POPOPX-EMBEDDED_v1",
    .edge_pin = edge_public_key,      /* 32 字节，预置 */
    .crl_epoch = popopx_crl_epoch(ctx),
    .boot_digest = popopx_boot_state(),
};
NoiseXX_Initialize(&hs, &p);
/* 握手哈希现已承诺协议、pin、纪元与启动状态。 */
`,
      },
      { type: "h2", text: "防重放" },
      {
        type: "p",
        text: "每帧携带每方向 64 位序列号。接收方维护 1024 位已接受序列位图与高水位标记。位于窗口边缘或以下的帧被丢弃；窗口内且位已置位的帧是重放。序列状态与队列原子持久化，断电无法重新打开旧窗口。",
      },
      {
        type: "code",
        lang: "c",
        title: "replay.c",
        code: `/* 重复帧返回 POPX_E_REPLAY，新帧返回 POPX_OK。 */
popopx_status_t replay_check(popopx_replay_t *w, uint64_t seq)
{
    if (seq > w->high) {
        uint64_t shift = seq - w->high;
        if (shift >= POPOPX_REPLAY_WINDOW)
            memset(w->bits, 0, sizeof w->bits);
        else
            bitmap_shift_left(w->bits, shift);
        w->bits[0] |= 1;                 /* 标记新的高水位 */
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
      { type: "h2", text: "通过 CRL 撤销" },
      {
        type: "p",
        text: "CRL 是一份签名声明：纪元、签发时间、条目。每条 48 字节（设备 ID 前缀、公钥哈希、撤销时间、原因、保留）。包含 64 个条目的 CRL 可放进边缘推荐的 4 KiB 缓存。",
      },
      {
        type: "code",
        lang: "json",
        title: "CRL 信封",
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
          "旧纪元被拒绝；CRL 无法回滚以“取消撤销”设备。",
          "设备缓存 CRL；仅当新纪元验证通过且更新时才接受。",
          "边缘在握手时执行 CRL；命中条目的设备在载荷传输前即被拒绝。",
          "离线设备在下一次接触边缘，或遇到携带更新纪元的兄弟节点时获知撤销。",
        ],
      },
      { type: "h2", text: "轮换与恢复" },
      {
        type: "list",
        ordered: true,
        items: [
          "按计划或在任何疑似失守后轮换机主密钥；新密钥签发新 CRL 并重新授权设备。",
          "轮换设备密钥时，在同一 CRL 纪元内配置新身份并撤销旧身份。",
          "恢复密钥保持离线；它的存在是为了重建权限，而不是日常签名。",
          "手机丢失时，用恢复密钥签发新机主密钥并提升纪元；设备群在下次接触时收敛。",
        ],
      },
      { type: "h2", text: "物理攻击的边界" },
      {
        type: "list",
        items: [
          "没有安全元件时，提取 Flash 即可破坏密钥机密性；请在威胁模型中写明这一点。",
          "安全启动 + Flash 加密会显著提高成本，但无法阻止开盖或故障注入。",
          "量产设备必须永久关闭调试口；OBKey 与 eFuse 的写入必须在交付前完成。",
          "被盗设备在 CRL 抵达前仍可使用本地缓存数据；必要时请加密落盘。",
        ],
      },
      {
        type: "callout",
        tone: "success",
        title: "加固清单",
        text: "安全启动开启、调试口关闭、密钥设备本地生成、授权范围最小化、CRL 纪元受监控、机主密钥在安全元件中、恢复密钥离线、针对实际出货固件跑通 T1–T7。",
      },
    ],
  },
  {
    id: "benchmarks",
    number: "05",
    title: "常见错误排查与资源占用基准",
    subtitle: "什么会坏、为什么坏，以及每个 Profile 的实测成本。",
    readTime: "8 分钟",
    updated: "2026-12-06",
    blocks: [
      {
        type: "p",
        text: "大多数部署故障是配置错误，而不是密码学问题。本章先给出最快的检查项，然后记录 1.0.0 版本在各参考移植上的实测占用。",
      },
      { type: "h2", text: "最初十分钟" },
      {
        type: "list",
        ordered: true,
        items: [
          "确认设备已配置授权：`popopx_crl_epoch()` 必须非零，且 `popopx_authorize()` 返回 `POPX_OK`。",
          "检查时钟。未设置的 RTC 会让有效授权看起来已过期；PECS 只会收短，不会延长有效期。",
          "检查链路 MTU。512 字节封装帧加上帧头无法塞进 20 字节的 BLE ATT 载荷而不做分片。",
          "在改动任何东西之前，先读取 `popopx_last_error()` 与移植日志。",
          "若两台设备 ID 相同，先怀疑克隆 Flash 镜像，而不是密码学 bug。",
        ],
      },
      { type: "h2", text: "错误码" },
      {
        type: "table",
        head: ["错误码", "可能原因", "处理方式"],
        rows: [
          ["`POPX_E_AUTH`", "授权过期、主体不符、缺少范围", "重新配置；核对 topic 对应的范围名称"],
          ["`POPX_E_REVOKED`", "设备出现在当前 CRL 纪元", "用新的已签名 CRL 移除条目，或配置新身份"],
          ["`POPX_E_REPLAY`", "序列状态丢失或帧被重放", "确保队列与防重放状态原子持久化"],
          ["`POPX_E_HANDSHAKE`", "边缘 pin 不符、prologue 不符", "重新 pin 边缘密钥；检查启动状态与 CRL 纪元"],
          ["`POPX_E_QUEUE_FULL`", "离线时间超过队列容量", "增大深度，或将遥测标记为 lossy"],
          ["`POPX_E_PKT_SIZE`", "载荷超过 `MAX_PACKET_SIZE`", "提高宏值，或在应用层分片"],
          ["`POPX_E_NOMEM`", "缓冲区小于配置包络", "RX/TX 按 2 倍包长设置，队列按深度 × 包长设置"],
        ],
      },
      { type: "h2", text: "症状 → 原因" },
      {
        type: "table",
        head: ["症状", "可能原因"],
        rows: [
          ["握手成功一次，重启后失败", "防重放状态持久化，但序列计数器被重置"],
          ["BLE 上每隔一帧丢失", "两个连接共用同一序列流"],
          ["重新烧录后边缘显示未知设备", "设备密钥重新生成，旧授权不再匹配"],
          ["Wi-Fi 下授权正常，CAN 下失败", "传输方式未列入授权的 `transports`"],
          ["实验室撤销生效，现场不生效", "离线设备尚未见到更新的 CRL 纪元"],
          ["Linux 网关写满磁盘", "队列 TTL 被禁用，或指标刷爆日志文件"],
        ],
      },
      { type: "h2", text: "基准测试" },
      {
        type: "p",
        text: "1.0.0 版本，`-Os`，软件 ChaCha20-Poly1305 与 Ed25519（ref10），不含无线协议栈。Flash 与 RAM 为默认传感器配置：CRL + 持久队列、512 字节帧、24 帧队列、单链路。",
      },
      {
        type: "table",
        head: ["平台", "主频", "Flash", "RAM", "握手", "吞吐"],
        rows: [
          ["ESP32-S3（Xtensa LX7）", "240 MHz", "61 KiB", "19 KiB", "28 ms", "212 KiB/s"],
          ["ESP32-P4（RISC-V）", "400 MHz", "63 KiB", "20 KiB", "18 ms", "340 KiB/s"],
          ["STM32H563（Cortex-M33）", "250 MHz", "58 KiB", "18 KiB", "22 ms", "260 KiB/s"],
          ["nRF52840（Cortex-M4F）", "64 MHz", "54 KiB", "16 KiB", "88 ms", "41 KiB/s"],
          ["RP2350（Cortex-M33）", "150 MHz", "56 KiB", "17 KiB", "37 ms", "120 KiB/s"],
          ["Raspberry Pi 5（Cortex-A76）", "2.4 GHz", "48 KiB", "12 KiB", "3.1 ms", "1.9 MiB/s"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "时间花在哪里",
        text: "MCU 握手的耗时主要来自 Ed25519 验证；吞吐主要受 ChaCha20-Poly1305 限制。硬件 SHA 与 AES 引擎对 Noise_XX 的 ChaChaPoly 没有帮助。若握手预算紧张，可预计算边缘 pin 验证，并在芯片支持时启用 Ed25519 加速。",
      },
      { type: "h2", text: "资源包络调优" },
      {
        type: "list",
        items: [
          "`POPOPX_MAX_PACKET_SIZE` 同时决定 RAM 缓冲；从 512 降到 256 可节省约 1 KiB RAM 与 0.5 KiB Flash。",
          "`POPOPX_QUEUE_DEPTH` 每帧约消耗 96 字节 RAM 与 20 字节 Flash。",
          "`POPOPX_ENABLE_D2D` 增加约 14 KiB Flash 与 5 KiB RAM——最大的单项开关。",
          "`POPOPX_ENABLE_CRL` 约 7 KiB Flash；只有永不离开可信局域网的设备才允许关闭。",
          "`POPOPX_ENABLE_PERSIST_QUEUE` 约 10 KiB Flash；关闭意味着每次重启后都要面对一次断档。",
        ],
      },
      { type: "h2", text: "日志" },
      {
        type: "code",
        lang: "c",
        title: "port_log.c",
        code: `/* 把核心日志接入平台日志器。绝不记录密钥或载荷。 */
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
        title: "不要记录秘密",
        text: "核心会脱敏密钥材料，但应用代码仍可能泄露授权正文。出货前审计日志语句；生产构建默认使用级别 1。",
      },
      { type: "h2", text: "获取帮助" },
      {
        type: "list",
        items: [
          "提交 issue 时附带平台、SDK tag、Profile 与 `popopx_diagnostics()` 输出。",
          "若故障涉及密码学，附上 T1–T7 结果；若为链路问题，附逻辑分析仪抓包。",
          "商业集成请以一致性套件仓库为准，而不是论坛片段。",
        ],
      },
    ],
  },
];
