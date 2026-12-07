import type { DocsCopy, SiteContent } from "./types";
import { SDK_MANIFEST as SDK, formatKiB } from "./generated/sdk-manifest";
import ECOSYSTEM_STATUS from "./ecosystem-status.json";

type SiteWithoutChapters = Omit<SiteContent, "docs"> & {
  docs: Omit<DocsCopy, "chapters">;
};

const V = SDK.sdk.version;
const boards = SDK.budgets.boards;

export const siteZh: SiteWithoutChapters = {
  meta: {
    title: `POPOPX Embedded — PECS v${V} 嵌入式身份与设备直连安全网络 SDK`,
    description: `MIT 许可的 C11 SDK，让 ESP32-S3、STM32、nRF52840、RP2040 与 POSIX 设备成为 POPOPX 加密网络中的独立节点：本地优先的设备身份、Noise 会话、机主签发授权与设备间直连——无需自建云后台。`,
  },
  nav: {
    brand: "POPOPX",
    suffix: "Embedded",
    links: [
      { id: "overview", label: "概览" },
      { id: "releases", label: "发布" },
      { id: "quickstart", label: "快速开始" },
      { id: "docs", label: "文档" },
      { id: "examples", label: "平台移植" },
      { id: "pecs", label: "规范" },
      {
        id: "github",
        label: "GitHub",
        external: true,
      },
    ],
    ecosystem: {
      label: "生态",
      title: "POPOPX 网络",
      note: "一个身份，贯通所有 POPOPX 产品。",
      items: [
        {
          name: "popopx.chat",
          url: "https://popopx.chat",
          description: "私密通信与身份钱包",
          tag: "应用",
        },
        {
          name: "node.popopx.chat",
          url: "https://node.popopx.chat",
          description: "自托管 SMP 中继节点",
          tag: "中继",
        },
        {
          name: "mp.popopx.chat",
          url: "https://mp.popopx.chat",
          description: "小程序控制台",
          tag: "小程序",
        },
        {
          name: "bot.popopx.chat",
          url: "https://bot.popopx.chat",
          description: "自动化与机器人运行时",
          tag: "自动化",
        },
        {
          name: "status.popopx.chat",
          url: "https://status.popopx.chat",
          description: "网络健康状态",
          tag: "状态",
        },
      ],
    },
    github: "GitHub",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    menuTitle: "导航",
    menuDescription: "门户、标准、硬件与文档。",
    language: "语言",
    languageOptions: { en: "EN", zh: "中文" },
    skipToContent: "跳到正文",
    versionBadge: `PECS v${V}`,
    versionNote: "安全闭环",
  },
  hero: {
    badge: `PECS v${V} · MIT 许可 · 永久免费`,
    titleLine1: "让每一台硬件，",
    titleLine2: "都成为 POPOPX 加密网络里的",
    titleAccent: "独立节点。",
    tagline:
      "无需自建云后台：直接用 POPOPX Chat 手机 / 电脑端收发端到端加密消息、接收实时告警，并让设备之间直接联动——本地直连，或经你自己托管的中继。",
    description:
      "把同一个 C11 SDK 烧进 ESP32-S3、STM32、nRF52840、RP2040 或 Linux 设备，板子就拥有自己的 Ed25519 身份。扫一次二维码与手机配对后，它就能与 POPOPX Chat 或其他设备交换加密消息——走参考 UART 链路、BLE GATT Mobile Profile v0.3 参考桥接（ESP32-S3 NimBLE、nRF52840 Zephyr；CRL 分片与五态 Auth 回读），或经你自行集成的 Wi-Fi 适配器。没有云账号，也没有月费。",
    primaryCta: "15 分钟上手",
    secondaryCta: "2 分钟配对演练",
    tertiaryCta: "GitHub 加星",
    trustLine:
      "参考构建：ESP32-S3（ESP-IDF）· STM32F407 / H563（CMSIS）· nRF52840（Zephyr）· RP2040（Pico SDK）· POSIX。内置 PAL：FreeRTOS · Zephyr · 裸机。",
    mobileProfile: {
      verification: "验证等级",
      openChapter: "打开手机端集成章节",
    },
    stats: [
      {
        value: "0",
        label: "云依赖",
        sub: "密钥、凭据与 CRL 都留在设备本地。",
      },
      {
        value: "5",
        label: "CI 构建的板级目标",
        sub: "ESP32-S3、STM32 F407/H563、nRF52840、RP2040、POSIX。",
      },
      {
        value: "3",
        label: "层传输架构",
        sub: "本地直连 · 设备间直连 · 可选自托管中继。",
      },
      {
        value: "PECS_*",
        label: "编译期宏控制规模",
        sub: "无按设备授权费；peer、路由与链路数都是编译期上限。",
      },
    ],
    passport: {
      label: `节点护照 · PECS v${V}`,
      chip: "Ed25519",
      serialCaption: "设备 ID",
      serial: "POPX-7F2C-9A31-B4E8-D05C",
      status: "已授权",
      statusNote: "凭据已验证 · CRL 本地校验",
      fields: [
        { k: "角色", v: "温度传感器" },
        { k: "公钥", v: "ed25519:9tK…Qe4" },
        { k: "会话", v: "Noise_XX_25519_ChaChaPoly_SHA256" },
        { k: "传输", v: "UART · BLE GATT（Mobile Profile v0.3）" },
      ],
      footer: "设备端签名 · 对端验证",
      governed: "授权依据",
      governedValue: "PC 凭据 · cap MESSAGE",
    },
    scrollHint: "看看硬件是如何通信的",
  },
  how: {
    eyebrow: "硬件如何通信",
    title: "三层传输架构，同一套 SDK",
    lead: "本地直连（近场 / 局域网）、设备间直连，以及可选的自托管中继。每一层都明确说明字节由什么承载——SDK 从不声称穿透 NAT，也不提供全局 broker。",
    diagramLabel:
      "三层传输架构动画图：UART / BLE / Wi-Fi 局域网本地直连、设备间直连，以及只转发密文的可选自托管中继",
    diagram: {
      caption: "三层传输架构 · 同一套 SDK",
      chat: "POPOPX Chat",
      chatSub: "iPhone · Android · Mac · 桌面端",
      device: "你的设备",
      deviceSub: "ESP32-S3 · STM32 · nRF52840 · RP2040",
      relay: "自托管中继",
      relaySub: "可选 · 只转发密文",
      sensor: "ESP32 传感器",
      sensorSub: "温控 · 门磁 · 水浸",
      controller: "STM32 执行器",
      controllerSub: "继电器 · 阀门 · 电机",
      directLabel: "本地直连 · 近场 / 局域网",
      directNote: "同一局域网或信号范围内——完全不需要互联网",
      d2dLabel: "设备间直连",
      d2dNote: "路径中没有手机，也没有中继",
      relayLabel: "可选自托管中继",
      relayNote: "只转发密文 · 不承诺 NAT 穿透",
    },
    modes: [
      {
        id: "lan",
        index: "01",
        code: "UART · BLE GATT · Wi-Fi 局域网",
        title: "本地直连——近场与局域网",
        summary:
          "手机与设备在同一网络或信号范围内直接点对点通信：台架上的 UART、近距离的 BLE GATT、局域网里的 Wi-Fi UDP 链路。完全不依赖互联网。",
        bullets: [
          "UART、POSIX 与 BLE GATT Mobile Profile v0.3 桥接（ESP32-S3 NimBLE、nRF52840 Zephyr——任意 MTU 均可传输 CRL 分片）是仓库内的参考实现；Wi-Fi 局域网仍是需你自行集成的适配器契约。",
          "手机与板子之间建立点对点会话；外网断了，本地控制照常。",
        ],
        tag: "断外网照常控制",
      },
      {
        id: "d2d",
        index: "02",
        code: "D2D · 设备与设备直连",
        title: "设备之间直接对话",
        summary:
          "传感器可以直接指挥执行器，路径里没有手机也没有云：ESP32 温控把加密指令通过任意能承载整帧的适配器链路直接发给 STM32 控制器。",
        bullets: [
          "本地自动化自主运行：手机不在身边、外网断开也不瘫痪。",
          "多台板子之间支持多跳转发；每个转发节点转发的都是它读不懂的密文。",
        ],
        tag: "无需手机，无需服务器",
      },
      {
        id: "relay",
        index: "03",
        code: "可选自托管中继 · SMP",
        title: "可选的自托管中继，用于远程可达",
        summary:
          "需要超出本地链路的可达性？自己运行一个中继——POPOPX SMP 节点——由它转发密封帧。中继是可选的、自托管的，永远不是信任锚。SDK 不承诺 NAT 穿透，请据此规划网络。",
        bullets: [
          "中继只能看到 34 字节帧头与密文，无法读取或伪造载荷。",
          "远程不可达时降级为本地直连与 D2D——绝不会降级到更弱的安全模式。",
        ],
        tag: "自托管 · 可选",
      },
    ],
    transportEyebrow: "传输状态",
    transportTitle: "哪些是随仓库交付的代码，哪些只是契约。",
    transportLead:
      "SDK 的传输矩阵定义哪些是随仓库交付的代码、哪些仍是适配器契约。每一行都带有上游证据路径；状态图例直接引用 SDK 的英文原文。",
    transportColumns: { transport: "传输", status: "状态", note: "实际交付内容" },
    transportFootnote:
      "传输就是一个整帧 send() 钩子；入口数据通过 popopx_transport_receive() 送回。SDK 自身从不打开套接字或无线电，也不承诺 NAT 穿透。",
    footnote:
      "三层跑的都是同一套端到端加密 PECS 帧。链路只决定字节怎么走，从不决定谁被信任。",
  },
  usecases: {
    eyebrow: "开箱即用的真实场景",
    title: "同一个 SDK，四种马上能做出来的产品",
    lead: "四种场景共用同一套配对流程。先上一块板子，需要时再加——全程不需要云账号。",
    cards: [
      {
        id: "chat-control",
        number: "01",
        icon: "chat",
        title: "聊天式远程控制",
        body: "在 iPhone / Android / Mac / 桌面端的 POPOPX Chat 里，就像和朋友发消息一样：一键开关、调节参数、查询最新读数。",
        example: "「开灯」→ 板子回复「灯已开启 · 21.4 °C」",
      },
      {
        id: "alerts",
        number: "02",
        icon: "alert",
        title: "端到端加密主动告警",
        body: "门锁异常、漏水、温度超标或工业设备故障时，硬件主动把加密告警卡片推到你的 POPOPX Chat——没有任何监控云先看到它。",
        example: "「告警 · 水浸传感器 · 地下室」在水管渗漏几秒后送达",
      },
      {
        id: "automation",
        number: "03",
        icon: "network",
        title: "零云端多设备自动化网络",
        body: "多台硬件在本地自组加密网络，规则跑在设备自己身上。外网断开，整个系统照常运转。",
        example: "ESP32 温控 → STM32 执行器，手机只负责围观",
      },
      {
        id: "ota",
        number: "04",
        icon: "ota",
        title: "签名安全远程升级（Signed OTA）",
        body: "通过加密通道下发新固件；板子只烧写由你的发布者密钥签名、且版本不倒退的镜像，篡改或截断一律拒绝。",
        example: "「PXFW v1.4.2 · 签名已验证 · 槽位 A → B」",
      },
    ],
    cta: "打开 15 分钟快速开始",
    footnote:
      "每个场景都用同一个 Ed25519 身份、同一张 PC 凭据和同样的 34 字节帧；手机端是 POPOPX Chat，中继可有可无。",
  },
  scenarios: {
    eyebrow: "真实部署",
    title: "这套 SDK 为三种现场而做。",
    lead: `同一套协议，三种截然不同的约束。体积数字是 v${V} CI 为仓库内示例固件设的预算——实测值加 3% 余量——不是营销数字。`,
    cards: [
      {
        id: "apartment",
        tag: "智能公寓",
        title: "断网也能继续的本地控制",
        body: "ESP32-S3 温控器、门窗与水浸传感器通过 Wi-Fi 局域网适配器或 BLE GATT 与 POPOPX Chat 通信。上行链路断开时，定时与直接控制照常运行；告警排队，手机回来后补投。",
        points: [
          "手机 ↔ 设备走局域网或 BLE 适配器，路径中没有 broker",
          `ESP32-S3 示例镜像 ≤ ${formatKiB(boards.esp32s3.recommended.flash)} KiB Flash / ${formatKiB(boards.esp32s3.recommended.ram)} KiB DIRAM`,
          "签名 OTA 复用同一条加密会话",
        ],
        metric: `≤ ${formatKiB(boards.esp32s3.recommended.flash)} KiB`,
        metricLabel: "ESP32-S3 镜像 Flash 上限（CI 预算）",
      },
      {
        id: "factory",
        tag: "工厂单元",
        title: "无外网：CRL 缓存 + 产线直连",
        body: "一台 STM32H5 控制器与其传感器组成直连 D2D 单元。网关只负责搬运签名 CRL，设备以 fail_closed 运行，因此过期或被篡改的列表会让单元停机，而不是悄悄降级。",
        points: [
          "ESP32-S3 → STM32 直连，数据路径中没有网关",
          "CRL 经签名、纪元校验并以 A/B 双槽本地持久化",
          `STM32H563 示例镜像 ≤ ${formatKiB(boards.stm32h563.recommended.flash)} KiB Flash / ${formatKiB(boards.stm32h563.recommended.ram)} KiB RAM`,
        ],
        metric: `≤ ${formatKiB(boards.stm32h563.recommended.flash)} KiB`,
        metricLabel: "STM32H563 镜像 Flash 上限（CMSIS，CI）",
      },
      {
        id: "lab",
        tag: "个人实验室",
        title: "桌面上扫码配对，不需要控制台",
        body: "RP2040 与 nRF52840 板子用手机扫码完成配对，然后在 32 字节以内的主题下发布传感器读数。台架构建使用 RAM 凭据存储；量产时换成 Flash 或安全元件。",
        points: [
          `RP2040 示例镜像 ≤ ${formatKiB(boards.rp2040.recommended.flash)} KiB Flash / ${formatKiB(boards.rp2040.recommended.ram)} KiB RAM`,
          `nRF52840（Zephyr）示例镜像 ≤ ${formatKiB(boards.nrf52840.recommended.flash)} KiB Flash / ${formatKiB(boards.nrf52840.recommended.ram)} KiB RAM`,
          "两块板共用同一套 popopx_pair 流程",
        ],
        metric: `≤ ${formatKiB(boards.nrf52840.recommended.flash)} KiB`,
        metricLabel: "nRF52840 镜像 Flash 上限（Zephyr，CI）",
      },
    ],
    footnote:
      `镜像体积为 SDK CI 的尺寸分级预算（schema 2，run ${SDK.ci.budget_run} 实测值 + 3% 上限，覆盖率下限 ${SDK.ci.coverage_floor_pct}%），覆盖仓库内完整示例（含 OS/运行时）；它约束的是示例固件，不是逐功能保证。Core + Router 静态代码在 Cortex-M4 -Os 下实测 19,131 B + 8,504 B（v1.0）。`,
  },
  topology: {
    eyebrow: "三层结构，两条路径",
    title: "手机授权，设备直连。",
    lead: "钱包是唯一的授权根。POPOPX Edge 是可选的、自托管的中继——不是信任锚，D2D 也不需要它。只要双方凭据都带有对方公钥，任意两台设备都能在路径中没有中继的情况下建立 Noise 会话。",
    diagramLabel:
      "交互式拓扑：身份钱包、可选自托管中继与四类设备，包含直连与中继路径",
    diagram: {
      walletSub: "Ed25519 · 安全隔区",
      walletRoot: "授权根",
      edgeSub: "可选 · 自托管 · 应用层 CRL 缓存",
      edgeSees: "只见 34 字节帧头 + 密文",
      edgeNotAnchor: "不是信任锚",
      edgeBadge: "可选中继",
      edgeOffPath: "不在 D2D 路径上",
      directNoRelay: "设备直连 · 无中继",
      directPath: "直连路径",
      mobileCredential: "PC 凭据",
      mobileRelay: "可选中继 · 支持设备直连",
      live: "实时",
    },
    layers: {
      identity: "01 · 身份钱包",
      edge: "02 · 可选自托管中继",
      nodes: "03 · 设备",
    },
    legend: {
      identity: "授权根",
      edge: "可选中继",
      node: "身份持有者",
    },
    hint: "选择一个节点，或运行流程查看线路上的帧。",
    selectedLabel: "检查器",
    protocolLabel: "协议",
    protocolValue: "Noise_XX_25519_ChaChaPoly_SHA256 · 34 字节 PECS 帧",
    flows: [
      {
        id: "d2d",
        label: "设备直连",
        caption: "2 台设备 · 0 个中继 · 1.5 RTT",
        steps: [
          {
            actor: "wallet",
            code: "PC 凭据",
            title: "机主为双方签名",
            detail:
              "手机签发 161–193 字节的 PC 凭据，携带设备 Ed25519 公钥与能力位。此步骤完全不需要中继存在。",
          },
          {
            actor: "esp32",
            code: "-> e",
            title: "m1 跨过链路",
            detail:
              "传感器通过 BLE 或 UART 发送 32 字节 Noise XX 消息，封装在 34 字节 PECS 帧中。目的地址是对端节点 ID，不是 Broker 主题。",
          },
          {
            actor: "stm32",
            code: "<- e, ee, s, es",
            title: "对端应答",
            detail:
              "执行器返回 80 字节消息。双方混合临时密钥与静态密钥的 Diffie–Hellman 输出；静态密钥由 Ed25519 身份派生。",
          },
          {
            actor: "esp32",
            code: "-> s, se + bind",
            title: "密钥分离，身份证明",
            detail:
              "48 字节 m3 完成握手。随后双方各发送 97 字节绑定包（0xB7 | Ed25519 公钥 | 签名），通过后才接受业务载荷。",
          },
          {
            actor: "stm32",
            code: "== ChaCha20-Poly1305",
            title: "载荷密封，Edge 不在路径上",
            detail:
              "默认明文上限 966 字节。34 字节帧头作为 AEAD 关联数据，其中 TTL 字节置零，因此中继递减 TTL 不会破坏认证标签。",
          },
        ],
      },
      {
        id: "relay",
        label: "中继转发",
        caption: "可选 Edge · TTL · 只见密封帧",
        steps: [
          {
            actor: "esp32",
            code: "frame · ttl 16",
            title: "设备寻址对端",
            detail:
              "帧中带有源、目的、序号与 TTL。第一跳只是路由上的下一条链路——选择 Edge 是因为可达，而不是因为信任它。",
          },
          {
            actor: "edge",
            code: "ttl 16 -> 15",
            title: "Edge 转发密文",
            detail:
              "路由器查表选路、对中继帧递减 TTL，然后调用下一跳链路。链路未注册或拒收时返回错误，不做缓冲。它只能看到 34 字节帧头与密文，永远看不到明文。",
          },
          {
            actor: "nordic",
            code: "ttl 15 -> 14",
            title: "第二跳",
            detail:
              "任何持有 ROUTE 能力的节点都能向已知目的转发。TTL 限定跳数，入链路规则阻止把帧原路反射；64 帧重放窗口作用于加密会话端点，而不是中继节点。",
          },
          {
            actor: "rp2040",
            code: "open(seq, aad)",
            title: "目的端解密",
            detail:
              "只有目的端持有会话密钥。Edge 可以丢包或延迟，但无法读取或伪造。",
          },
        ],
      },
      {
        id: "authorization",
        label: "授权",
        caption: "机主签发 · 离线验证 · CRL 纪元",
        steps: [
          {
            actor: "wallet",
            code: "0xB8 offer",
            title: "配对新设备",
            detail:
              "设备发布 121 字节签名 offer，格式为 popopx://pair?v=1&d=...；手机扫描后验证自签名，并返回 popopx://cred?v=1&c=...",
          },
          {
            actor: "esp32",
            code: "PC verify",
            title: "凭据本地校验",
            detail:
              "设备验证第 0..97+N 字节上的 64 字节 Ed25519 签名，检查 issuer 等于固定信任锚、subject 等于自身公钥，并检查有效期。",
          },
          {
            actor: "wallet",
            code: "PR · epoch 42",
            title: "吊销是一份签名列表",
            detail:
              "CRL 由 56 字节头、最多 16 条 40 字节条目与 64 字节签名组成。纪元必须递增；serial 0 表示吊销该 issuer 的全部序号。",
          },
          {
            actor: "edge",
            code: "CRL max-age",
            title: "本地新鲜度策略",
            detail:
              "Edge 可以缓存并转发 CRL，但分发方式由应用决定。每个验证方各自执行 crl_max_age_s 与 fail_closed 策略。",
          },
        ],
      },
    ],
    runFlow: "运行流程",
    pauseFlow: "暂停",
    stepLabel: "步骤",
    flowDone: "流程完成",
    tryNode: "查看其他节点",
    nodes: {
      wallet: {
        id: "wallet",
        label: "POPOPX Chat",
        sublabel: "手机身份钱包与授权根",
        short: "钱包",
        detail:
          "唯一的授权根。机主密钥保存在 Secure Enclave / Android Keystore 中，用于签发 PC 凭据与 PR CRL。配对只交换两个 URI，不涉及账号与服务器。",
        facts: [
          { k: "角色", v: "授权根" },
          { k: "签发", v: "PC 凭据 · PR CRL" },
          { k: "配对", v: "0xB8 offer · popopx:// URI" },
          { k: "需要 Edge", v: "否" },
        ],
      },
      edge: {
        id: "edge",
        label: "自托管中继",
        sublabel: "可选 POPOPX Edge · SMP 节点",
        short: "中继（可选）",
        detail:
          "由你自己托管、向已知路由转发 PECS 帧的中继。它不是证书机构，也不是信任锚，并且不承诺 NAT 穿透。路由器会立即调用下一跳链路；链路断开时的存储转发与 CRL 缓存属于应用策略。存在直连路径时，它可以被完全去掉。",
        facts: [
          { k: "角色", v: "可选中继" },
          { k: "可见范围", v: "34 字节帧头 + 密文" },
          { k: "状态", v: "路由表 · 应用自有缓存" },
          { k: "直连所需", v: "否" },
        ],
      },
      esp32: {
        id: "esp32",
        label: "ESP32-S3",
        sublabel: "Wi-Fi 传感器 · ESP-IDF 参考",
        short: "ESP32-S3",
        detail:
          "仓库内的参考应用。种子存放在 NVS 的 pecs 命名空间；UART 链路用 2 字节小端长度前缀封装每个 PECS 包。ESP-IDF 组件会编译 core 与 router。",
        facts: [
          { k: "构建", v: "ESP-IDF 组件" },
          { k: "种子", v: "NVS pecs/seed" },
          { k: "链路", v: "UART 长度前缀" },
          { k: "状态", v: "参考示例" },
        ],
      },
      stm32: {
        id: "stm32",
        label: "STM32F407 / H563",
        sublabel: "电机控制 · CMSIS 参考",
        short: "STM32",
        detail:
          "第二个在树参考：arm-none-eabi-gcc 加固定版本 CMSIS，不依赖厂商 HAL。板级层提供时钟、UART、RNG 与 SysTick；身份与凭据示例直接构建在同一套 PECS 头文件之上。",
        facts: [
          { k: "构建", v: "CMake + CMSIS" },
          { k: "板卡", v: "F407 · H563" },
          { k: "内核", v: "Cortex-M4F / M33" },
          { k: "状态", v: "参考示例" },
        ],
      },
      nordic: {
        id: "nordic",
        label: "nRF52840",
        sublabel: "BLE 可穿戴 · Zephyr 示例",
        short: "nRF52840",
        detail:
          "nRF52840 DK 的完整 Zephyr 示例：高层 popopx API 运行在 UART1 上，使用 2 字节小端长度前缀、sys_rand_get 熵源与 RAM 凭据存储；控制台保留在 UART0。",
        facts: [
          { k: "构建", v: "Zephyr + west" },
          { k: "PAL", v: "pal/zephyr" },
          { k: "传输", v: "UART1 · u16 长度" },
          { k: "状态", v: "参考示例" },
        ],
      },
      rp2040: {
        id: "rp2040",
        label: "RP2040",
        sublabel: "Pico SDK · 裸机示例",
        short: "RP2040",
        detail:
          "裸机 PAL 上的 Pico SDK 示例：熵源接 pico_rand，时间接 time_us_64，传输使用 UART1，控制台输出留在 UART0。RP2040 没有安全元件，静态保护仍属于板级决策。",
        facts: [
          { k: "构建", v: "Pico SDK + CMake" },
          { k: "PAL", v: "pal/baremetal" },
          { k: "熵源", v: "get_rand_32" },
          { k: "状态", v: "参考示例" },
        ],
      },
    },
    footnote:
      "SDK 提供四个板级示例（ESP32、STM32、nRF52840、RP2040）、一个配对示例与主机测试。所有板卡复用同一套公开头文件，外加一个 PAL、一个整帧链路适配器与应用自有的存储/签名实现；四个固件目标与 POSIX 构建全部在 CI 中编译。",
  },
  value: {
    eyebrow: "为什么选择 POPOPX",
    title: "做联网产品，不必再租一朵云。",
    lead: "传统 IoT 架构按设备计费、断网即停，还要替你保管用户数据。POPOPX 把身份、授权与消息放回设备本身，以及用户自己的手机。",
    oldLabel: "传统云方案",
    newLabel: "POPOPX 方案",
    cta: "打开交互式密码学协议演练",
    items: [
      {
        id: "billing",
        icon: "billing",
        tag: "单位成本",
        title: "彻底告别按台计费",
        problem:
          "MQTT broker 与 IoT 平台按连接数、消息量或坐席收费，每多出货一台，账单就多一行持续成本。",
        solution:
          "SDK 采用 MIT 永久免费许可，无账号、无 broker、不限设备数量。身份、授权与 D2D 消息都跑在你已经出货的硬件上。",
        metric: "0",
        metricLabel: "身份 / 消息持续云费用",
      },
      {
        id: "offline",
        icon: "offline",
        tag: "可用性",
        title: "断网照常工作，设备直接联动",
        problem: "一旦上行网络、broker 或厂商服务故障，依赖云端中转的设备立刻变砖。",
        solution:
          "通过局域网、UART、CAN 或 BLE 直连，配合应用自有的离线队列缓存补发；本地控制不再等待云端往返。",
        metric: "D2D",
        metricLabel: "本地链路不需要外网",
      },
      {
        id: "privacy",
        icon: "privacy",
        tag: "数据主权",
        title: "厂商永远看不到明文",
        problem:
          "托管后端能看见设备流量、持有信任根，还会把每次部署变成数据合规审查。",
        solution:
          "主私钥留在用户手机，授权在本地签名；负载经 Noise XX 端到端加密。厂商既没有明文，也不持有用户根密钥。",
        metric: "E2E",
        metricLabel: "机主签名，厂商零明文",
      },
      {
        id: "silicon",
        icon: "silicon",
        tag: "供应链",
        title: "换主控，不重写安全层",
        problem: "缺芯或降本迫使更换 MCU，身份、凭证与网络代码往往要整套重写。",
        solution:
          "一套 C11 API、一种凭证格式，覆盖 ESP32-S3、STM32 F407/H563、nRF52840、RP2040 与 POSIX。换新芯片时复用同一套 PAL 契约，而不是重造安全栈；CI 构建的目标恰好就是这五个。",
        metric: "1",
        metricLabel: "跨平台统一 C API",
      },
      {
        id: "app",
        icon: "app",
        tag: "上市时间",
        title: "免开发手机 App 与账号后台",
        problem:
          "配网页面、账号体系、权限管理和 OTA 管道，会把硬件团队拖进移动端与云端开发。",
        solution:
          "直接接入现成的 POPOPX Chat 身份钱包：扫码配对、勾选权限、本地签名授权与 OTA 授权一步完成。团队专注硬件本身。",
        metric: "0",
        metricLabel: "需要自建的移动端 / 后台系统",
      },
    ],
    footnote:
      "范围：SDK 的本地优先身份与消息链路。需要扩展可达范围时，用户可自行运行可选的 POPOPX Edge/SMP 自托管中继；SDK 本身不提供 NAT 穿透，也不提供全局 broker。仓库内 CI 构建的目标为 ESP32-S3、STM32 F407/H563、nRF52840/Zephyr、RP2040 与 POSIX。",
  },
  capabilities: {
    eyebrow: "为零云设备群而生",
    title: "六个改变威胁模型的性质。",
    lead: "身份、加密、授权与路由属于同一套本地设计。线格式尺寸由编译期断言冻结；可调参数采用下列文档化默认值。",
    cards: [
      {
        id: "identity",
        number: "01",
        icon: "fingerprint",
        title: "每台设备持有 Ed25519 身份",
        description:
          "首次启动时在设备端生成 32 字节种子。Ed25519 密钥用于签署 97 字节身份绑定；Noise 使用的 X25519 静态密钥通过双有理映射从同一种子派生。没有设备群共享密钥，也没有预置 PSK。",
        metric: "32 B",
        metricLabel: "设备种子",
        tag: "身份",
      },
      {
        id: "channel",
        number: "02",
        icon: "lock",
        title: "固定 Noise 套件，不靠猜配置",
        description:
          "Noise_XX_25519_ChaChaPoly_SHA256，空 prologue。握手消息为 32、80、48 字节；每个数据帧使用 ChaCha20-Poly1305 密封，并通过 64 帧滑动重放窗口检查。",
        metric: "34 B",
        metricLabel: "帧头",
        tag: "信道",
      },
      {
        id: "authority",
        number: "03",
        icon: "key",
        title: "手机在本地签发凭据",
        description:
          "PC 凭据携带 subject 公钥、issuer、能力位、序列号与有效期，由机主签名。设备用固定 32 字节信任锚离线验证，无需账号查询，也无需 OCSP。",
        metric: "161–193 B",
        metricLabel: "PC 凭据",
        tag: "授权",
      },
      {
        id: "topology",
        number: "04",
        icon: "network",
        title: "设备直连，中继可选",
        description:
          "只要链路的适配器能承载整帧，两台设备就能直接运行 Noise：参考 UART 或 BLE GATT Mobile Profile 桥接，或由你自行集成的 CAN-FD / Wi-Fi 适配器。自托管中继是可选的，永远不是必经跳点。",
        metric: "0",
        metricLabel: "必需中继",
        tag: "拓扑",
      },
      {
        id: "recovery",
        number: "05",
        icon: "queue",
        title: "有界队列，持久化显式选择",
        description:
          "路由器默认持有 8 KiB 接收环；无法入队、TTL 耗尽或无可用路由时返回负错误码，由应用决定如何计数与记录。除非应用提供 popopx_storage 适配器，否则不会写入任何持久介质。",
        metric: "8 KiB",
        metricLabel: "默认接收环",
        tag: "缓冲",
      },
      {
        id: "economics",
        number: "06",
        icon: "cloud-off",
        title: "MIT 许可，无单设备收费",
        description:
          "SDK 永久采用 MIT 许可。吊销、配对与安全元件支持没有开放核心式阉割。商业集成支持可单独购买，不改变许可证。",
        metric: "MIT",
        metricLabel: "OSI 许可",
        tag: "商业",
      },
    ],
    footnote:
      "线格式尺寸由编译期断言冻结。吞吐与延迟取决于目标芯片、编译器与密码学后端；主机实测数字与复测方法见基准章节。",
  },
  comparison: {
    eyebrow: "诚实对比",
    title: "不同工具，同一组坐标。",
    lead: "传统 IoT 栈把身份与载荷集中到云端。POPOPX 把两者都移到网络边缘。下表比较可查文档中的能力，而不是宣传语。",
    featureColumn: "能力",
    columns: [
      {
        id: "popopx",
        label: "POPOPX Embedded",
        tag: "本地优先 SDK",
        accent: true,
      },
      { id: "esp-mqtt", label: "ESP-MQTT", tag: "MQTT 客户端" },
      { id: "aws", label: "AWS IoT Core", tag: "托管云" },
      { id: "tb", label: "ThingsBoard", tag: "IoT 平台" },
      { id: "zephyr", label: "Zephyr RTOS", tag: "RTOS" },
    ],
    rows: [
      {
        id: "identity",
        label: "每设备密码学身份",
        values: {
          popopx: { kind: "yes", text: "设备自生成 Ed25519" },
          "esp-mqtt": { kind: "no", text: "Broker 凭证或 PSK" },
          aws: { kind: "partial", text: "云端签发 X.509" },
          tb: { kind: "partial", text: "平台托管 Token" },
          zephyr: { kind: "no", text: "不在范围" },
        },
      },
      {
        id: "e2e",
        label: "端到端载荷加密",
        values: {
          popopx: { kind: "yes", text: "Noise XX + ChaCha20-Poly1305" },
          "esp-mqtt": { kind: "no", text: "TLS 终止于 Broker" },
          aws: { kind: "no", text: "mTLS 终止于云端" },
          tb: { kind: "no", text: "TLS 终止于服务器" },
          zephyr: { kind: "no", text: "应用自带 TLS" },
        },
      },
      {
        id: "authorization",
        label: "机主签发授权",
        values: {
          popopx: { kind: "yes", text: "PC 凭据 + PR CRL" },
          "esp-mqtt": { kind: "no" },
          aws: { kind: "no", text: "云端 IAM 策略" },
          tb: { kind: "no", text: "服务端 RBAC" },
          zephyr: { kind: "no" },
        },
      },
      {
        id: "serverless",
        label: "零服务器可运行",
        values: {
          popopx: { kind: "yes", text: "局域网优先，无固定端点" },
          "esp-mqtt": { kind: "no", text: "必须有 Broker" },
          aws: { kind: "no", text: "必须有云" },
          tb: { kind: "no", text: "必须有服务器" },
          zephyr: { kind: "partial", text: "可运行，无连接层" },
        },
      },
      {
        id: "d2d",
        label: "设备到设备会话",
        values: {
          popopx: { kind: "yes", text: "UART + BLE GATT 参考桥接 · Wi-Fi/CAN 适配器" },
          "esp-mqtt": { kind: "no", text: "经 Broker 中转" },
          aws: { kind: "no", text: "经云端中转" },
          tb: { kind: "no", text: "经服务器中转" },
          zephyr: { kind: "partial", text: "仅无线电协议栈" },
        },
      },
      {
        id: "offline",
        label: "离线缓冲",
        values: {
          popopx: { kind: "partial", text: "有界 RAM 环；持久化由应用实现" },
          "esp-mqtt": { kind: "partial", text: "客户端缓冲" },
          aws: { kind: "partial", text: "SDK 队列" },
          tb: { kind: "partial", text: "客户端缓冲" },
          zephyr: { kind: "partial", text: "应用自定义" },
        },
      },
      {
        id: "fee",
        label: "单设备固定费用",
        values: {
          popopx: { kind: "text", text: "$0 · MIT" },
          "esp-mqtt": { kind: "text", text: "$0" },
          aws: { kind: "text", text: "分档计费" },
          tb: { kind: "text", text: "社区版 + 付费" },
          zephyr: { kind: "text", text: "$0" },
        },
      },
      {
        id: "footprint",
        label: "典型 Flash 占用",
        values: {
          popopx: { kind: "text", text: "数十 KiB（见基准）" },
          "esp-mqtt": { kind: "text", text: "约 600 KiB" },
          aws: { kind: "text", text: "1.5 MiB+（FreeRTOS SDK）" },
          tb: { kind: "text", text: "随客户端变化" },
          zephyr: { kind: "text", text: "应用决定" },
        },
      },
      {
        id: "conformance",
        label: "公开线格式契约",
        values: {
          popopx: { kind: "yes", text: `PECS v${V} · 尺寸冻结` },
          "esp-mqtt": { kind: "text", text: "MQTT 3.1.1 / 5.0" },
          aws: { kind: "text", text: "AWS 协议" },
          tb: { kind: "text", text: "平台 API" },
          zephyr: { kind: "text", text: "PECS 的宿主 RTOS" },
        },
      },
    ],
    legend: {
      yes: "内置、本地完成",
      partial: "可行，但依赖服务器或厂商",
      no: "不提供",
    },
    footnote:
      "基于截至 2026 年 12 月各项目公开文档。Zephyr 是 RTOS，不是连接协议栈；PECS 可在其上运行，二者互补。占用随配置变化，应在目标板上实测。",
    moreLabel: "PECS 定义可度量的部分。",
  },
  releases: {
    eyebrow: "发布与 CI 证据",
    title: "三个独立标识，永不混用。",
    lead: "已发布版本、最新导入的源码、以及尺寸预算的测量基线是三种不同的证明。三者分别固定，上游一动，部署门禁立即失败。",
    release: {
      label: "SDK Release",
      note: "安全收口版本 1.2.0 → 1.2.1；所有线格式与 v1.2 完全一致。",
    },
    source: {
      label: "Latest Source",
      note: "本站导入的上游 HEAD；manifest 与全部生成产物逐字节锁定到它。",
    },
    budget: {
      label: "Budget Baseline",
      note: "CI 测量尺寸分级与覆盖率下限所在的提交。",
    },
    manifestLabel: "Web manifest SHA-256",
    manifestNote: "SDK generated/web-manifest.json 的逐字节副本，按上方源码提交导入。",
    coverageLabel: "覆盖率下限",
    coverageNote: "core/ 的 gcovr 行覆盖率；低于下限时主机构建作业失败。",
    ciTitle: "六大架构，一次全绿 CI",
    ciLead: "Host POSIX 加五个板卡固件作业。下方运行记录均由 SDK 账本引用。",
    ciJobs: [
      { name: "Host POSIX", detail: "Release + ASan/UBSan · ctest · 覆盖率下限" },
      { name: "ESP32-S3", detail: "ESP-IDF 固件构建 · Mobile profile 编译证明" },
      { name: "STM32F407", detail: "CMSIS 交叉构建 · 互操作编译证明（role A）" },
      { name: "STM32H563", detail: "CMSIS 交叉构建 · 互操作编译证明（role A）" },
      { name: "nRF52840", detail: "Zephyr 构建 · Mobile profile 编译证明" },
      { name: "RP2040", detail: "Pico SDK 配置并构建" },
    ],
    runsTitle: "账本引用的 CI 运行",
    runsNote: "每条记录链接到上游 GitHub Actions 的真实运行页。",
    hostTitle: "主机互操作证据",
    hostNote: "Release 与 ASan/UBSan；检查数与失败数直接取自账本。",
    budgetsTitle: "资源预算基线",
    gateTitle: "上游新鲜度门禁",
    gateNote:
      "针对同级 SDK 检出运行。HEAD 越过已导入源码、release 不再是 HEAD 祖先、或 manifest 字节漂移时失败。",
    gateCommand: "npm run sync:sdk:verify",
    gateChecks: [
      "public/web-manifest.json 与已提交的生成模块逐字节一致。",
      "导入的源码提交等于同级 SDK 检出的 HEAD。",
      "release 提交仍是 HEAD 的祖先。",
      "硬件矩阵基线等于 CI 实测提交。",
      "失败信息直接给出修复方式：重跑 sync:sdk:from-sdk 后重新部署。",
    ],
    viewRun: "查看运行",
    footnote:
      "本区所有数值均在构建时从 public/web-manifest.json 与 src/content/ecosystem-status.json 渲染，无一手写；scripts/sync-from-sdk.mjs 的发行门禁拒绝为过期产物出包。",
  },
  matrix: {
    eyebrow: "设备验证矩阵",
    title: "五块板卡，四级如实呈现。",
    lead: "编译证明、主机模拟、手机互操作与长期运行是四种独立声明。矩阵直接渲染 SDK 自己的证据账本——包括仍未完成的部分。",
    columns: { board: "板卡", compile: "编译", host: "主机模拟", phone: "手机互操作", longrun: "长期运行" },
    statuses: {
      compile: "编译已验证",
      host: "主机模拟",
      hostPartial: "部分 · iOS 通道待验证",
      none: "暂无手机组合",
      pending: "硬件待验证",
      longRun: "无硬件长跑",
    },
    boardNoteLabel: "CI 证明",
    combosTitle: "手机组合，逐通道呈现",
    combosLead: "四个设备 ↔ 手机组合 × 七条通道，与 tests/test_interop.c 今日所证完全一致。",
    lanes: {
      offer: "Offer",
      session: "会话",
      d2d: "D2D",
      credential: "凭据",
      crl_legacy: "传统 CRL",
      crl_fragments: "CRL 分片",
      receipts: "回执",
    },
    levelChip: {
      compile_verified: "编译",
      host_simulated: "模拟",
      hardware_pending: "待验证",
    },
    levelsTitle: "每个级别的含义",
    levelsLead: "直接来自 manifest——站点不能引用账本未定义的级别。",
    stressTitle: "压力测试与长期运行，直说",
    stressLead:
      "主机套件在 Release 与 ASan/UBSan 下运行并发压力（pthread 收发/复位竞态）。目前没有任何硬件长跑记录；evidence.hardware_runs 故意为空。记录一次运行是板卡或通道离开 hardware_pending 的唯一途径。",
    hardwareRunsLabel: "硬件运行记录",
    hardwareRunsValue: "0 条（故意为空）",
    hostStressLabel: "主机压力",
    hostStressValue: "并发与故障注入套件在主机 CI 内运行；尚无射频或板级长跑。",
    footnote:
      "数据渲染自 web manifest 的 hardware_matrix；它与 docs/en/interop-evidence.md 和 scripts/hardware-matrix.json 同源。记录一次硬件运行之前，板卡不会离开 hardware_pending。将鼠标悬停在通道上可查看账本原文注释。",
  },
  pecs: {
    eyebrow: `POPOPX EMBEDDED 兼容标准 · v${V}`,
    title: "一份线格式契约，两种构建形态。",
    lead: `PECS v${V} 将 v1.2 的每一种帧、握手、凭据、CRL 与配对格式保持冻结，并关闭对抗性审查发现的六项问题：配对重放持久化、身份提供者 ABI 2、CRL 双槽原子性、授权链校验门槛与签名 v2 路由通告。“兼容”指线上字节一致，而不是一个 Logo 计划。`,
    tiersLabel: "你链接什么",
    tiers: [
      {
        id: "core",
        name: "Core",
        tagline: "身份、凭据、Noise、D2D、CRL。",
        description:
          "每个移植都会链接的静态库：Ed25519 身份、PC 凭据、Noise XX 会话、34 字节 D2D 帧、重放保护与 CRL 验证。调度、传输与持久化由应用负责。",
        flash: "约 19 KiB*",
        ram: "520 B/会话",
        badge: "静态库",
        requirements: [
          "Ed25519 身份 + X25519 双有理映射",
          "Noise_XX_25519_ChaChaPoly_SHA256",
          "PC 凭据签发、验证与委托",
          "PR CRL 解码、验证、存储与加载",
          "34 字节 D2D 帧头，TTL 纳入 AAD",
          "64 帧滑动重放窗口",
          "可覆盖的 PECS_* 配置项",
        ],
      },
      {
        id: "router",
        name: "Router",
        tagline: "Core 加转发与多链路分发。",
        description:
          "增加路由选择、TTL 处理与整帧链路回调。自托管中继或多链路设备链接这一层；单个叶子传感器可能只需要 Core。",
        flash: "约 28 KiB*",
        ram: "8,504 B（含 8 KiB 环）",
        badge: "Core + Router",
        requirements: [
          "包含 Core 全部内容",
          "路由表（PECS_MAX_ROUTES，默认 16）",
          "最多 PECS_MAX_LINKS 条整帧链路（默认 4）",
          "TTL 递减与环路抑制",
          "接收环缓冲，默认 8 KiB",
          "广播目的地址 0xFFFF…FF",
          "适合作为可选的自托管中继",
        ],
      },
    ],
    releaseLabel: "安全闭环",
    releaseTitle: `从 v${SDK.sdk.previous_version} 到 v${V}`,
    releaseLead:
      "对 v1.2.0 的对抗性审查产生六项闭环。所有线格式保持不变；变严格的只有状态、存储与验证。",
    releaseUnchanged: "线格式不变 · v1.2 的字节仍可解码",
    releaseVerifiedLabel: "清单核验",
    releaseSourceLabel: "SDK 来源",
    releaseHashLabel: "SHA-256",
    releaseHighlightsLabel: "变更内容",
    budgetLabel: "线格式包络",
    envelopeTitle: "默认帧与握手尺寸",
    envelopeNote:
      "帧头共 34 字节：magic PX（2）、版本（1）、类型（1）、标志（1）、TTL（1）、保留（2）、源（8）、目的（8）、序号（8）、载荷长度（2）。AEAD 的 AAD 是完整帧头但 TTL 字节置零，因此中继递减 TTL 不会使标签失效。",
    layersTitle: "四层结构，一个公开 ABI。",
    layersLead:
      "应用只看到稳定的 C 头文件。下层核心使用 C11 与调用方提供的缓冲区；移植层提供熵、时间、存储、签名器与整帧链路。",
    layersHint: "选择一层查看其模块。",
    layers: [
      {
        id: "api",
        index: "L1",
        name: "公开 API",
        subtitle: "高层 popopx.h 加底层 PECS 头文件。",
        modules: [
          { name: "popopx_init", description: "身份 · 传输 · 存储 · 策略" },
          { name: "popopx_pair", description: "0xB8 offer → PC 凭据" },
          { name: "popopx_connect", description: "Noise + 凭据交换" },
          { name: "popopx_publish", description: "主题头位于密文内部" },
          { name: "popopx_poll", description: "对端 / 消息事件" },
        ],
      },
      {
        id: "core",
        index: "L2",
        name: "PECS 核心",
        subtitle: "无 libc 依赖，无隐藏分配。",
        modules: [
          { name: "Noise XX", description: "32 / 80 / 48 字节消息" },
          { name: "身份绑定", description: "97 字节 Ed25519 证明" },
          { name: "D2D", description: "34 字节帧头 · 1024 字节帧" },
          { name: "重放防护", description: "64 帧滑动位图" },
          { name: "凭据", description: "PC · 97 + N + 64 字节" },
          { name: "吊销", description: "PR · 56 字节头" },
        ],
      },
      {
        id: "adapters",
        index: "L3",
        name: "存储与签名",
        subtitle: "密钥不必是全局数组。",
        modules: [
          { name: "popopx_storage", description: "读取 · 写入 · 擦除" },
          { name: "popopx_memstore", description: "RAM 参考适配器" },
          { name: "popopx_signer", description: "公钥 + 签名" },
          { name: "popopx_signer_software", description: "种子签名器" },
          { name: "安全存储", description: "应用自有硬件适配器" },
        ],
      },
      {
        id: "ports",
        index: "L4",
        name: "PAL 与移植",
        subtitle: "四个 PAL，四个板级示例。",
        modules: [
          { name: "POSIX", description: "主机 · 测试 · 边缘 Linux" },
          { name: "FreeRTOS", description: "ESP-IDF 参考" },
          { name: "Zephyr", description: "nRF52840 示例" },
          { name: "裸机", description: "RP2040 示例" },
          { name: "ESP32-S3", description: "examples/esp32" },
          { name: "STM32", description: "examples/stm32" },
        ],
      },
    ],
    chipsTitle: "芯片矩阵",
    chipsLead:
      "状态反映仓库实际提供的内容。除通用 Cortex-M 行外，每个列出的目标都有在树示例并在 CI 中编译。",
    chipColumns: {
      family: "系列",
      os: "OS 适配",
      pecs: "构建",
      secure: "密钥存储",
      status: "状态",
    },
    chips: [
      {
        family: "Espressif",
        parts: "ESP32-S3",
        os: "ESP-IDF / FreeRTOS",
        pecs: "Core + Router",
        secure: "NVS 种子 · eFuse 可选",
        status: "reference",
      },
      {
        family: "STMicroelectronics",
        parts: "STM32F407 · STM32H563",
        os: "CMSIS / 裸机",
        pecs: "Core + Router",
        secure: "MCU Flash / RNG",
        status: "reference",
      },
      {
        family: "POSIX",
        parts: "x86_64 · arm64",
        os: "Linux / macOS",
        pecs: "Core + Router",
        secure: "文件 / Keychain 适配器",
        status: "reference",
      },
      {
        family: "Nordic Semiconductor",
        parts: "nRF52840",
        os: "Zephyr",
        pecs: "Zephyr PAL",
        secure: "RAM 存储（演示）· CryptoCell 应用决定",
        status: "reference",
      },
      {
        family: "Raspberry Pi",
        parts: "RP2040",
        os: "Pico SDK / 裸机",
        pecs: "裸机 PAL",
        secure: "RAM 存储（演示）· 仅板级",
        status: "reference",
      },
      {
        family: "其他 Cortex-M",
        parts: "M0+ / M3 / M4 / M33",
        os: "自有 RTOS 或超级循环",
        pecs: "Core",
        secure: "厂商定义",
        status: "planned",
      },
    ],
    statusLabels: {
      reference: "参考实现",
      planned: "自带移植",
    },
    certificationTitle: "如何集成一块新板卡",
    certificationLead:
      "没有需要付费的认证机构。检查清单就是线格式契约加上你自己的测量。",
    certificationSteps: [
      {
        title: "选择构建形态",
        description:
          "叶子节点只链接 Core。需要转发帧或终结多条链路时再加 Router。",
      },
      {
        title: "实现 PAL",
        description:
          "提供熵源、毫秒时钟，必要时提供互斥锁。POSIX、FreeRTOS、Zephyr 与裸机 PAL 是参考实现。",
      },
      {
        title: "选择存储与签名器",
        description:
          "实现 popopx_storage 以持久化 CRL/配对。把机主签发的凭据放入你的安全存储；用 popopx_signer 让签名密钥留在主核之外。",
      },
      {
        title: "跑测试并测量",
        description:
          "先跑主机测试，再把握手/凭据测试移植到目标板，记录编译器参数下的 Flash、静态 RAM、握手时间与 AEAD 吞吐。",
      },
    ],
    footnote:
      `PECS 是头文件中的线格式规范，不是认证机构。*Flash 数字为 v1.0 Cortex-M4 -Os 的 Core（19,131 B）与 Core+Router（约 28 KiB）测量；凭据、CRL、配对与存储模块，以及 v1.2 的会话/OTA/路由增量都另计。v${V} 的示例镜像受 CI 尺寸分级（run ${SDK.ci.budget_run}）约束；请在目标板上复测。`,
    cta: "打开 PECS 参考",
  },
  trust: {
    eyebrow: "许可 · 存储 · 吊销 · 基准",
    title: "生产团队真正会问的部分。",
    lead: "MIT 许可、对 Noise 边界不加粉饰的硬件存储方案、没有隐藏分发服务的签名 CRL，以及附带测量方法的实测数字。",
    license: {
      title: "永久 MIT",
      tag: "SDK 许可",
      body: "POPOPX Embedded SDK 采用 MIT 许可。可以放进闭源固件、修改并再分发，没有单设备收费，也没有商业功能闸门。设备群规模由编译期宏决定——PECS_MAX_PEERS、PECS_MAX_ROUTES 与 PECS_MAX_LINKS——而不是厂商的计费表。",
      points: [
        "没有开放核心拆分：吊销、配对与安全存储适配器都在 MIT 代码树中。",
        "没有人为设备群上限：peers、routes 与 links 都是编译期上限，不是许可证数量。",
        "商业集成支持单独提供，不改变许可证。",
        "网站自身采用 AGPL-3.0-only；SDK 与网站的许可证不同。",
      ],
      cta: "阅读 MIT 许可证",
      href: SDK.sdk.license_url,
    },
    storage: {
      title: "硬件存储，不做过度的承诺",
      tag: "静态身份保护",
      body: "SDK 提供 popopx_storage 存取数据块，提供 popopx_signer 完成签名。身份的持久化由应用适配器负责——不存在隐藏的安全元件驱动，因为每块板卡都不同。",
      points: [
        "popopx_identity_storage_t 就是这里的适配器契约：load、persist、wipe。",
        "安全元件可以把 Ed25519 签名密钥藏在 popopx_signer 后面，凭据与 CRL 签名无需暴露私钥。",
        "Noise 需要 32 字节种子进入 RAM 才能派生 X25519 静态密钥。硬件能保护静态存储并控制访问，但无法让种子在握手期间完全不出芯片。",
      ],
      codeTitle: "popopx_identity_storage_t",
      code: `/* 应用自有。可绑定 NVS、文件或安全元件。 */
typedef struct popopx_identity_storage_t {
    int (*load)(void *ctx, popopx_identity *id);
    int (*persist)(void *ctx, const popopx_identity *id);
    int (*wipe)(void *ctx);
    void *ctx;
} popopx_identity_storage_t;

/* 可用 PIN 门禁 load()；但种子仍需进入 RAM 供 Noise 使用。 */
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
      title: "签名 CRL，分发方式由应用决定",
      tag: "吊销",
      body: "CRL 是一份签名列表，不是一次服务器调用。SDK 负责解码、验证、存储与加载；如何送到设备上则有意留给产品决定。",
      points: [
        "存储通过 crl_a / crl_b 双槽加 crl_commit 标记提交：先擦除非活动槽、写入新列表，再写标记。槽或标记撕裂即 POPOPX_ERR_CORRUPT。",
        "纪元必须严格递增；过期列表或纪元回滚会被拒绝，而不是静默复用。",
        "serial 0 表示吊销该 issuer 签发的全部序号。",
        "除 Mobile Profile 的 CRL 特征外，SDK 不内置自动分发通道。请自行选择二维码、HTTP、USB 或伴随应用，并在本地执行 crl_max_age_s / fail_closed。",
      ],
      layout: [
        { field: "magic + 版本 + 标志", bytes: "4", note: "“PR”，版本 1" },
        { field: "纪元 + 签发时间 + TTL + 条数", bytes: "20", note: "u32、i64、u32、u32" },
        { field: "issuer 公钥", bytes: "32", note: "Ed25519 公钥" },
        { field: "条目", bytes: "40 × N", note: "subject(32) + serial u64 LE" },
        { field: "签名", bytes: "64", note: "覆盖头部 + 条目" },
      ],
      note: "默认 PECS_CRL_MAX_ENTRIES 为 16，因此结构体为 760 字节（56 字节头 + 640 字节条目 + 64 字节签名）；持久化槽带 CRC 保护，每个上限 776 字节。",
    },
    benchmarks: {
      title: "实测，并明确空白",
      tag: "基准",
      body: "主机数字来自 SDK 使用的同一份密码学核心。MCU 代码尺寸是 v1.0 Core 的实测值；v1.1 与 v1.2 的模块叠加在其上。MCU 延迟不做编造——请在目标板上实测。",
      columns: ["平台", "CPU", "构建", "Noise + 绑定", "AEAD 966 B", "Core 代码", "会话 RAM"],
      rows: [
        {
          platform: "Apple arm64",
          cpu: "M 系列",
          build: "-Os",
          handshake: "11.99–12.05 ms",
          aead: "4.80 µs",
          code: "—",
          ram: "—",
        },
        {
          platform: "Apple arm64",
          cpu: "M 系列",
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
          cpu: "STM32F4 级",
          build: "-Os",
          handshake: "目标板实测",
          aead: "目标板实测",
          code: "19,131 B",
          ram: "520 B/会话",
        },
        {
          platform: "Cortex-M33",
          cpu: "STM32H5 级",
          build: "-Os",
          handshake: "目标板实测",
          aead: "目标板实测",
          code: "19,145 B",
          ram: "520 B/会话",
        },
        {
          platform: "Cortex-M0+",
          cpu: "入门 MCU",
          build: "-Os",
          handshake: "目标板实测",
          aead: "目标板实测",
          code: "20,211 B",
          ram: "520 B/会话",
        },
      ],
      note: `主机握手 = 3 条 Noise 消息 + 双方 97 字节绑定。AEAD = 对 966 字节明文执行 seal + open。Core 代码为 v1.0 arm-none-eabi-gcc -Os，未包含 v1.1 的凭据/CRL/配对/存储模块与 v1.2/v1.2.1 的期限、rekey、OTA、路由与安全闭环新增；Router 加默认 8 KiB 接收环在 Cortex-M4 上实测 8,504 B。当前示例预算见文档基准章节（CI run ${SDK.ci.budget_run}）。集成后请按该章节的方法复测。`,
    },
    footnote:
      "本页没有任何基准数字构成目标板保证。仓库测试与基准方法才是事实来源；请用你的编译器、优化等级与密码学后端重跑。",
  },
  examples: {
    eyebrow: "真实硬件，不是幻灯片",
    title: "从传感器到网关，使用真实 SDK 调用。",
    lead: `四个由 CI 构建的固件示例，外加一个底层 D2D 演示，全部基于 v${V} 头文件。四个板级标签页与仓库文件一致；D2D 演示是节选示意。`,
    tabLabel: "选择构建",
    fileLabel: "文件",
    items: {
      esp32: {
        tab: "ESP32-S3",
        title: "ESP-IDF 节点，NVS 身份",
        subtitle: "ESP-IDF · FreeRTOS · UART 链路",
        description:
          "仓库内 ESP32 示例从 NVS 生成或读取种子，安装长度前缀 UART 链路，并在接收任务中把完整 PECS 帧送入路由器。",
        meta: [
          { k: "构建", v: "ESP-IDF 组件" },
          { k: "链路", v: "UART 115200 · u16 长度" },
          { k: "帧", v: "≤ 1024 B · 帧头 34 B" },
          { k: "状态", v: "参考示例" },
        ],
        highlights: [
          "种子位于 NVS pecs/seed",
          "esp_fill_random 熵源",
          "路由器任务隔离帧 I/O",
        ],
      },
      stm32: {
        tab: "STM32H563",
        title: "CMSIS 参考与凭据流程",
        subtitle: "STM32F407 / H563 · arm-none-eabi-gcc",
        description:
          "无厂商 HAL 的 CMake 构建。示例初始化板级 PAL、生成身份、签发演示 PC 凭据并验证——使用与 v1.2 头文件一致的五参数签名。",
        meta: [
          { k: "构建", v: "CMake + 固定 CMSIS" },
          { k: "板卡", v: "F407 · H563" },
          { k: "凭据", v: "签发 + 验证" },
          { k: "状态", v: "参考示例" },
        ],
        highlights: [
          "不依赖 STM32Cube",
          "硬件 RNG + SysTick PAL",
          "演示凭据为自签发",
        ],
      },
      nordic: {
        tab: "nRF52840",
        title: "nRF52840 DK 上的 Zephyr 示例",
        subtitle: "nRF52840 · Zephyr",
        description:
          "仓库内的 Zephyr 示例在 UART1 上运行高层 popopx API：2 字节小端长度前缀、每个包一个完整 D2D 帧、sys_rand_get 熵源与 RAM 凭据存储。UART0 留给日志。",
        meta: [
          { k: "构建", v: "Zephyr + west" },
          { k: "PAL", v: "sys_rand_get · k_uptime_get" },
          { k: "链路", v: "UART1 · u16 长度" },
          { k: "状态", v: "参考示例" },
        ],
        highlights: [
          "nrf52840dk/nrf52840 目标",
          "RAM 凭据存储 · 8 KiB 主栈",
          "每次推送都在 CI 中构建",
        ],
      },
      rp2040: {
        tab: "RP2040",
        title: "Pico SDK 与裸机 PAL 示例",
        subtitle: "RP2040 · Pico SDK",
        description:
          "仓库内的 Pico SDK 示例把 pico_rand 接到裸机熵钩子、time_us_64 接到时间钩子，然后在 UART1 上运行高层 API。RP2040 没有安全元件，静态保护属于板级决策。",
        meta: [
          { k: "构建", v: "Pico SDK + CMake" },
          { k: "PAL", v: "pal/baremetal" },
          { k: "熵源", v: "get_rand_32" },
          { k: "状态", v: "参考示例" },
        ],
        highlights: [
          "Pico 目标，UART1 链路",
          "控制台 UART0 · 链路 GP4/GP5",
          "每次推送都在 CI 中构建",
        ],
      },
      d2d: {
        tab: "设备直连",
        title: "无中继地密封并解封一帧",
        subtitle: "底层 API · 34 字节帧头",
        description:
          "标准 D2D 路径：取下一个会话序号，写入 34 字节帧头，把 TTL 置零作为 AAD，密封明文，再本地注入。接收端解析帧、重建 AAD 并解封。",
        meta: [
          { k: "帧头", v: "34 B · TTL 在第 5 字节" },
          { k: "明文", v: "默认 ≤ 966 B" },
          { k: "重放", v: "64 帧窗口" },
          { k: "中继", v: "不需要" },
        ],
        highlights: [
          "AAD 绑定路由字段",
          "中继可安全递减 TTL",
          "双方必须持有同一会话",
        ],
      },
    },
    configurator: {
      title: "编译期包络构建器",
      lead: "调整真实的 PECS_* 配置项，头文件实时更新；低层估算汇总路由器、会话、凭据、CRL 与临时缓冲区，高层数字覆盖完整的 popopx 上下文。",
      presetsLabel: "芯片预设",
      presets: [
        { id: "esp32s3", label: "ESP32-S3", meta: "Wi-Fi · 512 KiB SRAM" },
        { id: "stm32h5", label: "STM32H5", meta: "Cortex-M33 · 640 KiB" },
        { id: "nrf52840", label: "nRF52840", meta: "BLE · 256 KiB" },
        { id: "rp2040", label: "RP2040", meta: "双核 M0+ · 264 KiB" },
      ],
      download: "下载 pecs_config.h",
      downloadNote:
        "下载内容就是上方显示的头文件本身——放进 include/popopx/，或把所在目录加入 include path 即可。",
      knobsLabel: "PECS 配置项",
      frameSize: {
        label: "PECS_MAX_FRAME_SIZE",
        hint: "线上的完整帧，含帧头。默认 1024。",
      },
      rxQueue: {
        label: "PECS_RX_QUEUE_BYTES",
        hint: "路由器环形缓冲。默认 8192 字节。",
      },
      routes: {
        label: "PECS_MAX_ROUTES",
        hint: "路由表条目数。默认 16。",
      },
      links: {
        label: "PECS_MAX_LINKS",
        hint: "每个路由器的整帧链路数。默认 4。",
      },
      ttl: {
        label: "PECS_MAX_TTL",
        hint: "可接受的最大 TTL。默认 16。",
      },
      handshake: {
        label: "PECS_NOISE_MAX_HS_PAYLOAD",
        hint: "握手载荷上限。默认 256。",
      },
      payloadLabel: "最大载荷",
      encryptedLabel: "最大加密明文",
      staticRamLabel: "低层静态 RAM 明细",
      highLevelLabel: "高层 popopx 上下文（估）",
      sessionRam: "会话",
      crlRam: "CRL（16 条）",
      credentialRam: "凭据",
      routerFixed: "路由器 + 表",
      identityLabel: "身份",
      scratchLabel: "2 × 帧临时缓冲（应用）",
      statusFits: "高层适配 16 KiB 级",
      statusTight: "高层需 32 KiB 级 RAM",
      statusOver: "高层超过 32 KiB，请缩小",
      reset: "恢复默认",
      headerTitle: "pecs_config.h",
      note: "低层合计含路由器（固定部分 + 路由/链路表 + 接收环）、单会话 520 B、单凭据 200 B、CRL 760 B、身份 64 B 与两个调用方自有的帧缓冲。高层数字是完整 popopx 上下文的独立估算：路由器与接收环、四个 peer 槽位（各 968 B，含两份 193 B 凭据）、四个帧缓冲、配对状态、八个订阅、自身凭据与 CRL，按 32 位 Cortex-M4 布局计算；不估算 Flash。",
      totalLabel: "低层静态 RAM",
    },
    footnote:
      "ESP32、STM32、nRF52840 与 RP2040 源码位于 examples/，四个固件目标全部在 CI 中编译。MCU 凭据演示使用自签发凭据，生产环境必须替换为机主签发。",
  },
  quickstart: {
    eyebrow: "三条路径 · 一套 SDK",
    title: "选一条路径，走到配对完成。",
    lead: "Path A 烧录一个完整的 ESP32-S3 节点；Path B 用七次调用驱动高层 API；Path C 用七步 PAL 清单把 SDK 移植到新芯片。准备离开台架时，切换到「硬件集成」。",
    modeLabel: "模式",
    modes: [
      {
        id: "bench",
        label: "台架演示",
        hint: "自包含 · 不需要第二块板、不需要手机、不需要持久化存储",
      },
      {
        id: "production",
        label: "硬件集成",
        hint: "机主签发凭据 · 两个节点 · 断电重启验证",
      },
    ],
    pathLabel: "选择路径",
    paths: [
      {
        id: "a",
        tab: "Path A · ESP32-S3 固件",
        title: "8–12 分钟烧录一个完整节点",
        summary:
          "一个 ESP-IDF 应用，在同一颗芯片上跑两个 PECS 上下文：从 NVS 加载身份、自签发引导凭据、建立 Noise 会话并完成一次发布/订阅往返。真实硬件到手后，把回环传输换成 UART 或 BLE 即可。",
        timeLabel: "典型耗时",
        time: "8–12 分钟",
        prereqLabel: "前置工具链",
        prerequisites: [
          "ESP-IDF v5.4+（`idf.py` 在 PATH 中）",
          "ESP32-S3 DevKitC 或同等级开发板",
          "USB 线与 115200 波特率的串口监视器",
        ],
        codeLabel: "完整固件",
        successLabel: "预期串口输出",
        successLog: `I (312) PECS: [PECS] identity ready on 0f3c1d9a77b0c245
I (355) PECS: [PECS] session established
I (356) PECS: [PECS] message on lamp: on`,
        troubleshootLabel: "常见排查",
        troubleshooting: [
          {
            symptom: "`idf.py: command not found`",
            fix: "在同一 shell 中执行 `. $IDF_PATH/export.sh`，然后重试 `idf.py set-target esp32s3`。",
          },
          {
            symptom: "NVS 报告没有空闲页",
            fix: "先用 `idf.py erase-flash` 擦除一次，再执行 `idf.py flash monitor`。",
          },
          {
            symptom: "没有出现 `[PECS] session established`",
            fix: "握手超时。打印 `popopx_connect` 的返回码，并确认两份凭据都已签发。",
          },
          {
            symptom: "监视器显示芯片型号不对",
            fix: "`idf.py set-target esp32s3` 会写入 `sdkconfig`；换板后重新执行该命令或删除该文件。",
          },
        ],
        note: "`examples/esp32` 是 CI 构建的温控器参考；这个文件是从 set-target 到会话验证的最短完整路径。",
        verified: "已验证：CI 编译 · 单芯片自检",
      },
      {
        id: "b",
        tab: "Path B · 高层 API",
        title: "从复位到发布/订阅，七次调用",
        summary:
          "`include/popopx/popopx.h` 中的确切调用顺序：init → pair → connect → subscribe → publish → poll → deinit。复制文件、填入机主公钥与链路适配器，任何带 PAL 的目标都能跑。",
        timeLabel: "典型耗时",
        time: "12–18 分钟",
        prereqLabel: "前置工具链",
        prerequisites: [
          "C11 编译器 + CMake（或任意构建系统）",
          "已链接一套 PAL（POSIX、FreeRTOS、Zephyr 或裸机）",
          "POPOPX Chat 打印的 32 字节机主公钥",
        ],
        codeLabel: "最小可运行节点",
        successLabel: "预期输出",
        successLog: `[PECS] scan: popopx://pair?v=1&d=...
[PECS] scan: popopx://cred?v=1&c=...   (粘贴手机上的 URI)
[PECS] peer up: 9a31b4e8d05c7f2c
[PECS] message on lamp: on`,
        troubleshootLabel: "常见排查",
        troubleshooting: [
          {
            symptom: "`-12 POPOPX_ERR_CREDENTIAL`",
            fix: "凭据不是由固定机主公钥签发，或 subject 指向了别的设备。重新配对并核对 `owner_pub`。",
          },
          {
            symptom: "`-8 POPOPX_ERR_NOTFOUND`",
            fix: "没有已存凭据或路由。先配对再 connect，并且存储适配器要全程存活。",
          },
          {
            symptom: "`-14 POPOPX_ERR_WAIT`",
            fix: "对端尚未回应时属正常。持续调用 `popopx_poll`，直到事件或真实错误出现。",
          },
          {
            symptom: "`-7 POPOPX_ERR_TIME`",
            fix: "带有效期的凭据遇到没有墙钟的板子。提供 `cfg.time`，或签发时令 `not_before = not_after = 0`。",
          },
        ],
        note: "`popopx_pair` 会在二维码 bearer 上阻塞；其余全部由 `popopx_poll` 驱动。`popopx_deinit` 会擦除上下文，包括会话密钥。",
        verified: "已验证：CI 编译 · 七次调用的主机流程",
      },
      {
        id: "c",
        tab: "Path C · 新平台移植",
        title: "1–2 小时移植到新芯片",
        summary:
          "七个钩子加一个整帧传输。不需要 RTOS、堆或动态分配；同一份核心源码可跑在 32 位 MCU 与 POSIX 上。",
        timeLabel: "典型耗时",
        time: "1–2 小时",
        prereqLabel: "前置工具链",
        prerequisites: [
          "目标 MCU 的交叉工具链",
          "硬件随机数（或以其为种子的 CSPRNG）",
          "能承载完整帧的 UART、BLE 或 CAN 链路",
        ],
        codeLabel: "PAL 骨架与目录",
        successLabel: "预期自检输出",
        successLog: `[PECS] pal: random 32/32 bytes · time_ms monotonic
[PECS] selftest: header=34 offer=121 credential<=193 crl=760
[PECS] selftest: Noise_XX + bind + seal/open ok
[PECS] port ready`,
        troubleshootLabel: "常见排查",
        troubleshooting: [
          {
            symptom: "加密返回 `-6 POPOPX_ERR_CRYPTO`",
            fix: "熵源缺失或没有填满整个缓冲区。任何短读都必须返回非零，绝不能回退到 `rand()`。",
          },
          {
            symptom: "期限从不触发，或出现 `-7 POPOPX_ERR_TIME`",
            fix: "`time_ms` 不单调或在 32 位处回绕。返回 64 位毫秒计数。",
          },
          {
            symptom: "帧在路由器处被丢弃",
            fix: "链路在交付分片。进入 `popopx_transport_receive` 前必须重组出恰好一条 D2D 帧；参考链路用 2 字节小端长度前缀。",
          },
          {
            symptom: "重启后出现 `-18 POPOPX_ERR_CORRUPT`",
            fix: "存储后端返回了截断的数据。检查 `read` 是否设置 `*len`，以及返回 `POPOPX_OK` 前写入是否已持久化。",
          },
        ],
        note: "勾选进度只保存在本标签页；七步与文档中的 PAL 启动顺序一致。",
        verified: "指南：自检在你的板子上运行",
      },
    ],
    checklist: {
      title: "PAL 移植清单",
      lead: "实现一个钩子就勾选一项。第七步的一致性自检就是验收门。",
      progressLabel: "已完成",
      steps: [
        {
          id: "entropy",
          title: "熵源",
          file: "pal.random",
          description: "接入硬件 RNG，填满整个缓冲区并返回 0。缺失时加密会 fail-closed。",
        },
        {
          id: "time",
          title: "单调时间",
          file: "pal.time_ms",
          description: "返回 64 位单调毫秒，`session_timeout_ms` 与握手期限都依赖它。",
        },
        {
          id: "transport",
          title: "整帧传输",
          file: "transport.send",
          description: "每条完整 D2D 帧调用一次 send()；接收侧交回 `popopx_transport_receive()`。",
        },
        {
          id: "storage",
          title: "持久化存储",
          file: "storage.read/write/erase",
          description: "为 `pair`、`pair_used` 与 CRL 键实现三个调用。台架阶段用 `popopx_memstore` 即可。",
        },
        {
          id: "install",
          title: "安装 PAL",
          file: "popopx_pal_set()",
          description: "在第一次加密调用前安装，并且只链接一套 PAL 实现。",
        },
        {
          id: "loop",
          title: "帧循环与 poll",
          file: "popopx_poll()",
          description: "接收侧重组完整帧，运行 poll 循环；payload 在下一次调用前复制走。",
        },
        {
          id: "conformance",
          title: "一致性自检",
          file: "tests/ · check-size.py",
          description: "断言冻结尺寸（34 B 帧头、121 B 邀约、≤193 B 凭据、760 B CRL）并完成一次密封往返。",
        },
      ],
      reset: "清除勾选",
      templateTitle: "目录模板",
      templateNote: "构建系统只需要 `include/` 与 `core/` 源码；板级代码放在 `ports/` 下。",
    },
    production: {
      title: "从台架演示到可出货硬件",
      lead: "台架路径证明协议与 API 成立。量产还要补上六项集成义务——没有一项是可选的。",
      steps: [
        {
          title: "机主签发的凭据",
          file: "信任锚 + PC 凭据",
          description:
            "用机主签名的凭据替换自签发引导凭据，并在产线预置时固定机主公钥。",
        },
        {
          title: "持久化存储",
          file: "pair · pair_used · crl_a / crl_b / crl_commit",
          description:
            "持久化凭据、配对重放环与 CRL A/B 双槽。写入真正落盘后才确认，并要挺过断电。",
        },
        {
          title: "第二个物理节点",
          file: "link_uart.c · app_ble_mobile.c",
          description:
            "在两块板之间通过参考 UART 链路或 BLE GATT Mobile Profile 桥接完成 0xB8 配对与凭据交换。",
        },
        {
          title: "CRL 分发",
          file: "应用自有通道",
          description:
            "选择二维码、BLE、HTTP 或 USB；每个验证方都执行 crl_max_age_s 与 fail_closed，并保持纪元严格递增。",
        },
        {
          title: "并发契约",
          file: "owner 线程 · SPSC 环",
          description:
            "handle 只由一个 owner 线程调用，接收环由传输层喂入，ISR 不进入 API。DROP_OLDEST 仅限单线程使用。",
        },
        {
          title: "重启与吊销演练",
          file: "断电重启 · serial 0",
          description:
            "证明重启后会话 fail-closed、被吊销的 serial 离线即被拒收、撕裂的 CRL 槽报 POPOPX_ERR_CORRUPT。",
        },
      ],
      note: "这与下方「已验证结果阶梯」是同一把尺子。台架演示不等于量产的硬件集成。",
    },
    verification: {
      title: "已验证结果阶梯",
      lead: "每一级实际证明了什么——以及没有证明什么。",
      columns: { rung: "层级", proves: "证明了什么", status: "状态" },
      rows: [
        {
          rung: "CI 编译",
          proves: "每次推送，Core 与示例都用目标工具链构建成功。",
          status: "5 块板 + POSIX · CI run",
          tone: "verified",
        },
        {
          rung: "单机自检",
          proves: "同一颗芯片上的两个 PECS 上下文完成 Noise XX、双向绑定与一次密封往返。",
          status: "台架演示 · Path A",
          tone: "bench",
        },
        {
          rung: "双节点互通",
          proves: "两块真实板卡在真实链路上完成配对、授权并交换加密帧。",
          status: "你的硬件 · 集成",
          tone: "hardware",
        },
        {
          rung: "重启恢复",
          proves: "凭据、配对重放环与 CRL 槽在断电后依然完整，并保持 fail-closed。",
          status: "你的存储 · 集成",
          tone: "hardware",
        },
      ],
      note: "本网站不声称最后两级已经达成；它们需要你在自己的硬件上验证。",
    },
    pairing: {
      eyebrow: "配对闭环 · 设备 ↔ POPOPX CHAT",
      title: "扫一次码，路径里再无云端。",
      lead: "设备证明自己持有私钥，手机在本地签发凭据，设备离线完成验证。机主私钥始终不离开手机。",
      stepsLabel: "四个步骤",
      steps: [
        {
          id: "key",
          index: "01",
          title: "设备生成身份",
          description: "首次启动时，板子用硬件熵生成 Ed25519 种子，并保存到 NVS、Flash 或安全元件。",
          detail: "popopx_identity_generate()",
        },
        {
          id: "offer",
          index: "02",
          title: "设备展示 popopx://pair",
          description: "121 字节的签名邀约绑定设备公钥与一次性 nonce。POPOPX Chat 先验证 0xB8 自签名，再展示任何权限。",
          detail: "popopx_pair_offer_create()",
        },
        {
          id: "sign",
          index: "03",
          title: "手机本地签名，返回 popopx://cred",
          description: "你选择 scope 与有效期。钱包用机主私钥签发二进制 PC 凭据；不上传任何内容。",
          detail: "popopx_pair_respond()",
        },
        {
          id: "verify",
          index: "04",
          title: "设备验证、入库、上线",
          description: "发行方等于固定锚、subject 等于自身公钥、有效期成立且 nonce 未被重放。凭据持久化在 `pair` 下。",
          detail: "popopx_pairing_complete() → ACTIVE",
        },
      ],
      securityTitle: "量产硬件边界",
      securityNote: "SDK 如实说明密钥能放在哪里。",
      securityPoints: [
        "Ed25519 种子会进入 RAM 参与 Noise 握手。安全元件可以通过 `popopx_signer` 让长期签名密钥不出芯片，但它无法替你计算 X25519。",
        "Flash 加密、Secure Boot 与调试锁是板级决策；SDK 既不启用也不削弱它们。",
        "配对是针对固定机主公钥的 TOFU（首次使用即信任）。量产时应预置信任锚，或带外核验。",
        "不存在能为你的设备签发凭据的 broker、账号或厂商服务。",
      ],
      clientsTitle: "客户端状态，直说",
      clientsNote: "协议与 SDK 已稳定。iOS 应用 v1.2.0 正在审核；Android 与 macOS 今天即可完成配对与吊销。",
      clients: [
        { name: "POPOPX Chat · iOS", status: "v1.2.0 — App Store 审核中", tone: "pending" },
        { name: "POPOPX Chat · Android", status: "v1.2 — 可用", tone: "ready" },
        { name: "POPOPX Chat · macOS", status: "v1.2 — 可用", tone: "ready" },
        { name: "PECS 协议", status: `v${V} — 线格式稳定`, tone: "stable" },
      ],
    },
    provisioning: {
      badge: "交互式密码学协议演练 · 实时演示",
      title: "逐步看清密码学配对闭环。",
      lead: "分屏演练完整六步生产链路：MCU 生成 0xB8 自签名邀约，钱包对规范化 POPOPX_AUTHORIZATION 签名，凭据写入 Auth 特征并回读五态状态，Noise 会话建立，设备离线完成验签。密码学与 PECS 字节是真实的；手机摄像头、GATT 链路、会话与 MCU 外壳为模拟，并逐步标注。",
      steps: [
        { id: "offer", label: "硬件出码", note: "真实 121 字节 0xB8 邀约", tags: ["pecs-bytes", "hardware-required"] },
        { id: "scan", label: "手机扫码选权", note: "权限位 + 有效期", tags: ["simulated-transport"] },
        { id: "sign", label: "本地私钥签名", note: "RFC 8785 排序 JSON", tags: ["web-crypto"] },
        { id: "deliver", label: "写入 Auth", note: "IDLE → APPLIED · 五态", tags: ["web-crypto", "simulated-transport"] },
        { id: "session", label: "建立 Noise 会话", note: "32 / 80 / 48 字节单元", tags: ["simulated-transport", "hardware-required"] },
        { id: "enforce", label: "离线验签与吊销", note: "指令 / 篡改 / CRL", tags: ["web-crypto", "pecs-bytes", "hardware-required"] },
      ],
      stepTags: {
        "web-crypto": "真实 Web Crypto",
        "pecs-bytes": "真实 PECS 字节",
        "simulated-transport": "模拟传输",
        "hardware-required": "需要硬件",
      },
      mcuTitle: "MCU 硬件模拟器",
      chipLabel: "目标芯片",
      chips: [
        { id: "esp32s3", label: "ESP32-S3", meta: "ESP-IDF 5.4 · Wi-Fi + UART" },
        { id: "stm32h5", label: "STM32H5", meta: "Cortex-M33 · CMSIS + UART" },
        { id: "nrf52840", label: "nRF52840", meta: "Zephyr 3.7 · BLE + UART" },
        { id: "linux", label: "ARM64 Linux", meta: "POSIX PAL · socket 链路" },
      ],
      deviceLabel: "设备名称",
      devicePlaceholder: "电机控制器 · 3 号线",
      generate: "生成设备身份与邀约",
      regenerate: "重新生成身份",
      offerTitle: "设备配对邀约",
      offerWaiting: "生成设备身份后，这里会渲染真实的 popopx://pair 二维码。",
      offerHint: "POPOPX Chat 会先验证邀约的 0xB8 自签名，再展示权限。",
      offerVerified: "0xB8 自签名验证通过",
      scanTitle: "扫描二维码",
      scan: "模拟手机扫码",
      scanHint: "摄像头为模拟；二维码内容就是真实的 121 字节邀约。",
      walletTitle: "POPOPX Chat · 身份钱包",
      walletSubtitle: "主私钥只保存在这台手机",
      walletStatus: "本地 · 零联网",
      requestTitle: "配对请求",
      requestLine: "请求与本钱包配对",
      permissionsTitle: "授予以下权限",
      permissionsHint:
        "应用级 scope 写入已签名 JSON 授权；PECS 传输层仍使用粗粒度能力位。",
      scopes: [
        {
          id: "sensor.read",
          label: "读取传感器",
          description: "读取温度、运动与状态遥测。",
          pecs: "PECS MESSAGE",
        },
        {
          id: "gpio.control",
          label: "控制 GPIO",
          description: "驱动继电器、执行器与本地设定值。",
          pecs: "PECS MESSAGE",
        },
        {
          id: "d2d.relay",
          label: "D2D 中继",
          description: "为本地链路上的 peer 转发帧。",
          pecs: "PECS RELAY",
        },
        {
          id: "ota.verify",
          label: "授权签名 OTA",
          description: "升级前确认固件哈希与签名。",
          pecs: "PECS MESSAGE + ROUTE",
        },
      ],
      validityLabel: "授权有效期",
      validity: [
        { label: "1 小时", seconds: 3600 },
        { label: "24 小时", seconds: 86400 },
        { label: "7 天", seconds: 604800 },
        { label: "30 天", seconds: 2592000 },
      ],
      confirm: "确认权限",
      confirmHint: "确认后钱包才会进行本地签名。",
      sign: "签名 POPOPX_AUTHORIZATION",
      signed: "已在手机上签名",
      signedHint: "JSON 排序 → Ed25519。主私钥始终不离开钱包。",
      deliver: "写入 Auth 特征",
      delivered: "凭据已生效",
      authLocked: "请先把凭据写入 Auth。",
      authMailboxTitle: "Auth 特征 · 五态回读",
      authMailboxHint:
        "Mobile Profile v0.3 将二进制 PC 凭据写入 Auth 0005，并回读 state、reason 与状态文本。GATT 链路为模拟；字节校验是真实的。",
      authReadLabel: "Auth 状态",
      authStates: {
        idle: "IDLE · 等待凭据",
        received: "RECEIVED · 已入推送队列",
        verifying: "VERIFYING · 签名 + 主体",
        stored: "STORED · 已按配对持久化",
        applied: "APPLIED · 句柄已重新初始化",
        failed: "FAILED · 凭据被拒绝",
      },
      sessionTitle: "Noise XX 会话",
      sessionHint:
        "本页复现 Profile 的握手单元尺寸（32 / 80 / 48 字节）与会话状态；握手本身仅有文档，不在此计算。",
      startSession: "建立会话（模拟）",
      sessionOpen: "会话 ACTIVE",
      sessionLocked: "请先写入凭据",
      revoke: "一键吊销并下发 POPOPX_CRL",
      revoked: "已吊销 · CRL 已下发",
      revokeHint: "设备保存带签名的 PR 吊销列表，离线拒收后续指令。",
      enforcementTitle: "MCU 侧离线执行校验",
      enforcementHint:
        "在凭据 APPLIED 且会话 ACTIVE 后，设备才在执行前依次校验授权签名、二进制 PC 凭证、0xB8 绑定、有效期、发行方签名 CRL 以及控制指令签名。",
      commandSend: "下发签名控制指令",
      commandTamper: "篡改授权字段",
      reset: "重置演示",
      commandIdle: "授权已签名，可下发控制指令。",
      commandPass: "全部校验通过 · 设定值已写入 21.5 °C",
      commandTampered: "已拒绝 · 授权签名不匹配",
      commandRevoked: "已拒绝 · 该主体存在于 POPOPX_CRL",
      commandWaiting: "等待手机完成签名授权。",
      checksTitle: "设备验签结果",
      checks: {
        grant: "POPOPX_AUTHORIZATION 签名（JCS）",
        command: "控制指令签名（Ed25519）",
        credential: "二进制 PC 凭证与能力位",
        binding: "0xB8 邀约证明设备持有私钥",
        window: "两份记录均满足 iat ≤ now < exp",
        revocation: "未出现在受信任的 POPOPX_CRL",
      },
      checkState: {
        pending: "待验",
        pass: "通过",
        fail: "失败",
        expired: "已过期",
        revoked: "已吊销",
      },
      status: {
        idle: "等待生成设备身份",
        offer: "邀约已出码 · 请用钱包扫码",
        scanned: "正在确认授权范围",
        signed: "授权已签名 · 等待离线校验",
        verified: "授权通过 · 指令已执行",
        tampered: "已拒绝 · 授权签名无效",
        expired: "已拒绝 · 超出有效期",
        revoked: "已拒绝 · 凭证已吊销",
        unsupported: "浏览器不支持 Web Crypto Ed25519",
      },
      statusNote: "密钥与授权只存在于本标签页，刷新即丢弃。",
      terminalTitle: "popopx-provision · MCU 会话",
      terminalIdle: "就绪。生成设备身份即可开始，全程不发起网络请求。",
      artifactsTitle: "线格式产物",
      artifactTabs: {
        auth: "POPOPX_AUTHORIZATION",
        credential: "PC 凭证",
        crl: "POPOPX_CRL",
      },
      artifactWaiting: {
        auth: "手机签名后显示排序后的 JSON 授权。",
        credential: "手机签名后显示二进制 PC 凭证。",
        crl: "手机吊销后显示带签名的吊销列表。",
      },
      labels: {
        deviceId: "设备 ID",
        publicKey: "设备公钥",
        ownerKey: "机主公钥",
        serial: "序列号",
        expires: "到期时间",
        scopes: "权限",
        epoch: "Epoch",
        offer: "邀约",
        credential: "凭证",
        crl: "CRL",
        signature: "签名",
      },
      copy: "复制",
      disclosureTitle: "这个标签页里哪些是真实的",
      disclosureGroups: [
        {
          id: "crypto",
          title: "真实 · 密码学",
          items: [
            "通过 Web Crypto 执行的 Ed25519 密钥生成、签名与验签",
            "POPOPX_AUTHORIZATION 的 RFC 8785 规范化 JSON，以及带严格纪元校验的签名 PR CRL",
            "基于已签名记录计算的篡改、过期与吊销判定",
          ],
        },
        {
          id: "wire",
          title: "真实 · PECS 线格式字节",
          items: [
            "121 字节 0xB8 邀约及其自签名",
            "PC 凭据布局：97 字节头 + 标签 + 64 字节签名（161–193 字节）",
            "与 SDK 解码完全一致的能力位与有效期编码",
          ],
        },
        {
          id: "simulated",
          title: "模拟环境",
          items: [
            "手机摄像头、GATT/UART 链路、五态 Auth 时序与 OTA 下发",
            "Noise 握手按 Profile 的单元尺寸（32 / 80 / 48 字节）模拟；本标签页不推导任何会话密钥",
            "MCU 时序、存储持久性、重启行为，以及真正执行判定的运行时",
          ],
        },
        {
          id: "boundary",
          title: "本标签页未演练",
          items: [
            "Noise 密钥推导与加密 D2D 帧路径",
            "安全元件密钥隔离（签名器 vtable / 身份提供者 ABI 2）",
            "GATT 上的 CRL 分片与双槽持久化 / 掉电恢复",
          ],
        },
      ],
      note: "POPOPX_AUTHORIZATION 是本演练中钱包侧使用的规范化 JSON 授权记录；在 PECS 线格式上，同一把机主密钥还会签署二进制 PC 凭据与 PR CRL，文档解释这两层产物的区别。Ed25519 运算为真实 Web Crypto；摄像头、GATT/UART 链路、五态 Auth 时序、会话模拟、MCU 存储与重启行为为模拟。Noise 密钥推导、安全元件隔离与 CRL 分片持久化有文档说明，但本标签页未演练。",
      unsupported:
        "当前浏览器未开放 Web Crypto Ed25519，请使用最新版 Chrome、Edge、Firefox 或 Safari。",
    },
    footnote:
      "Path A 与 Path C 都是自包含的台架方案：Path A 把两个 PECS 上下文放在同一颗芯片上，Path C 的自检会在任何射频工作之前核对冻结尺寸。下方的交互式密码学协议演练使用真实的 Web Crypto 原语，并模拟手机钱包、链路与 MCU 外壳。",
  },
  docs: {
    eyebrow: "文档",
    title: "完整设计，连同所有配置项。",
    lead: `架构、PECS v${V} 线格式契约、C API、移植指南、一致性表格与实测基准。中英双语，随 SDK 版本更新。`,
    sidebarLabel: "章节",
    groups: [
      { id: "start", label: "快速开始" },
      { id: "concepts", label: "核心概念" },
      { id: "api", label: "API 参考" },
      { id: "platforms", label: "平台移植" },
      { id: "tools", label: "开发工具" },
      { id: "conformance", label: "合规认证" },
      { id: "security", label: "安全与威胁模型" },
    ],
    groupLabels: {
      start: "快速开始",
      concepts: "核心概念",
      api: "API 参考",
      platforms: "平台移植",
      tools: "开发工具",
      conformance: "合规认证",
      security: "安全与威胁模型",
    },
    searchPlaceholder: "搜索章节…",
    noResults: "没有匹配的章节。",
    chaptersLabel: "章",
    onThisPage: "本页目录",
    prev: "上一章",
    next: "下一章",
    backToTop: "回到顶部",
    updatedLabel: "更新于",
    readTimeLabel: "阅读",
    introLabel: "文档",
    chapterLabel: "章节",
    tocEmpty: "本章没有分节。",
    mobileSelect: "选择章节",
    note: `文档对应 PECS v${V} / SDK ${V}（commit ${SDK.sdk.commit}；来源 ${ECOSYSTEM_STATUS.sdk.source_commit.slice(0, 7)}，清单 ${ECOSYSTEM_STATUS.sdk.manifest_sha256.slice(0, 12)}…，核验于 ${ECOSYSTEM_STATUS.sdk.verified}）。Mobile Profile ${SDK.mobile_profile.profile_version} 记录 CRL 分片与五态 Auth 回读；硬件矩阵固定在 ${SDK.hardware_matrix.sdk_commit}。线格式尺寸由 static_assert 约束；五块板级目标与 POSIX 均在 CI 中构建（尺寸分级：run ${SDK.ci.budget_run}，覆盖率下限 ${SDK.ci.coverage_floor_pct}%）。`,
  },
  footer: {
    tagline:
      "跨平台嵌入式身份与安全网络 —— 免费、本地优先、零云依赖、用户自主。",
    statusLabel: "网络状态",
    statusValue: "所有系统正常",
    statusNote: "popopx.chat 生态",
    columns: [
      {
        title: "产品",
        links: [
          { label: "概览", href: "#overview" },
          { label: "发布与 CI", href: "#releases" },
          { label: "客户价值", href: "#value" },
          { label: "PECS 标准", href: "#pecs" },
          { label: "信任与基准", href: "#trust" },
          { label: "硬件示例", href: "#examples" },
          { label: "快速开始", href: "#quickstart" },
          { label: "验证矩阵", href: "#matrix" },
          { label: "文档", href: "#docs" },
        ],
      },
      {
        title: "生态",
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
        title: "开发者",
        links: [
          {
            label: "SDK 仓库",
            href: "https://github.com/popopx-chat/popopx-embedded",
            external: true,
          },
          {
            label: "网站仓库",
            href: "https://github.com/popopx-chat/popopx-embedded-web",
            external: true,
          },
          { label: "PECS 参考", href: "#docs/pecs" },
          { label: "API 参考", href: "#docs/api" },
          { label: "安全与 CRL", href: "#docs/security" },
          { label: "自托管中继", href: "#docs/edge-relay" },
          { label: "基准", href: "#docs/benchmarks" },
        ],
      },
    ],
    builtWith: "使用 Vite、React、Tailwind CSS 与 Glisse 构建。",
    license: "SDK MIT · 网站 AGPL-3.0-only。",
    copyright: "© 2026 POPOPX. 保留所有权利。",
    motto: "无 Broker。无账号。无需云。",
  },
  common: {
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    external: "外部链接",
    close: "关闭",
    open: "打开",
    loading: "加载中",
    backToTop: "回到顶部",
    newTab: "在新标签页打开",
    demo: "交互演示",
    comingSoon: "即将推出",
  },
};
