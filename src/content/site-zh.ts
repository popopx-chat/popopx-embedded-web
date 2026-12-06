import type { DocsCopy, SiteContent } from "./types";

type SiteWithoutChapters = Omit<SiteContent, "docs"> & {
  docs: Omit<DocsCopy, "chapters">;
};

export const siteZh: SiteWithoutChapters = {
  meta: {
    title: "POPOPX Embedded — 跨平台嵌入式数字身份与安全通信 SDK",
    description:
      "永久免费、本地优先、零云端依赖的嵌入式数字身份与安全通信 SDK：Ed25519 设备身份、Noise_XX_25519 + ChaCha20-Poly1305、手机本地签名授权与 PECS v1.0 标准。",
  },
  nav: {
    brand: "POPOPX",
    suffix: "Embedded",
    links: [
      { id: "overview", label: "生态概览" },
      { id: "capabilities", label: "核心优势" },
      { id: "pecs", label: "PECS 标准" },
      { id: "examples", label: "硬件样例" },
      { id: "quickstart", label: "快速接入" },
      { id: "docs", label: "开发文档" },
    ],
    ecosystem: {
      label: "生态",
      title: "POPOPX 生态",
      note: "一个身份，贯穿所有 POPOPX 产品。",
      items: [
        {
          name: "popopx.chat",
          url: "https://popopx.chat",
          description: "私密通信与数字身份钱包",
          tag: "App",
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
          description: "实时网络健康状态",
          tag: "状态",
        },
      ],
    },
    github: "GitHub",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    menuTitle: "站点导航",
    menuDescription: "门户、标准、硬件与文档。",
    language: "语言",
    languageOptions: { en: "EN", zh: "中文" },
    skipToContent: "跳到主要内容",
  },
  hero: {
    badge: "PECS v1.0 · 开放标准 · 永久免费",
    titleLine1: "嵌入式身份。",
    titleLine2: "零云端",
    titleAccent: "安全通信。",
    tagline:
      "跨平台嵌入式数字身份与安全通信 SDK — 永久免费 · 本地优先 · 零云端依赖 · 用户主权",
    description:
      "面向 MCU 与边缘 Linux 的 PECS 合规 C11 SDK：每台设备拥有独立的 Ed25519 身份，Noise 加密会话，授权由机主手机在本地签名。无 broker、无账号、无需一次云端往返。",
    primaryCta: "15 分钟接入",
    secondaryCta: "阅读 PECS 标准",
    tertiaryCta: "GitHub 加星",
    trustLine:
      "参考移植：ESP32-S3/P4 · STM32H5/H7 · nRF52/53/54 · RP2040/2350 · ARM64 Linux",
    stats: [
      {
        value: "0",
        label: "云端依赖",
        sub: "所有密钥与校验都在本地。",
      },
      {
        value: "4",
        label: "OS 适配层",
        sub: "FreeRTOS · Zephyr · Bare-metal · Linux",
      },
      {
        value: "10+",
        label: "芯片家族",
        sub: "ESP32、STM32、Nordic、NXP、TI、RISC-V…",
      },
      {
        value: "∞",
        label: "设备 / 机主",
        sub: "无席位费，无设备上限。",
      },
    ],
    passport: {
      label: "节点护照 · PECS v1.0",
      chip: "Ed25519",
      serialCaption: "设备 ID",
      serial: "POPX-7F2C-9A31-B4E8-D05C",
      status: "已授权",
      statusNote: "本地 · 离线 · CRL 纪元 41",
      fields: [
        { k: "角色", v: "温度传感器" },
        { k: "公钥", v: "ed25519:9tK…Qe4" },
        { k: "会话", v: "Noise_XX_25519" },
        { k: "传输", v: "Wi-Fi · BLE" },
      ],
      footer: "设备本地签名 · 边缘网关验证",
      governed: "授权依据",
      governedValue: "POPOPX_AUTHORIZATION",
    },
    scrollHint: "向下滚动，探索网络",
  },
  topology: {
    eyebrow: "三层信任模型",
    title: "中间没有 broker，每一跳都有信任。",
    lead: "手机是信任根，边缘网关负责中继与验证，每个节点自主持有密钥。点击任意节点，查看它持有什么。",
    diagramLabel: "交互式拓扑：身份钱包、边缘网关与六个安全节点家族",
    layers: {
      identity: "01 · 身份钱包",
      edge: "02 · 边缘验证",
      nodes: "03 · 安全节点",
    },
    legend: {
      identity: "信任根",
      edge: "中继 + 验证",
      node: "身份持有者",
    },
    hint: "选择节点，或运行一条流程观察数据流。",
    selectedLabel: "检查器",
    protocolLabel: "协议",
    protocolValue: "Noise_XX_25519 + ChaCha20-Poly1305",
    flows: [
      {
        id: "handshake",
        label: "握手",
        caption: "3 次飞行 · 1.5 RTT · 零云端往返",
        steps: [
          {
            actor: "esp32",
            code: "-> e",
            title: "临时密钥问候",
            detail:
              "设备以全新的 X25519 临时密钥发起，此时不暴露任何身份信息。",
          },
          {
            actor: "edge",
            code: "<- e, ee, s, es",
            title: "边缘网关应答",
            detail:
              "网关返回临时密钥与静态密钥，双方将四组 Diffie–Hellman 输出混入握手哈希。",
          },
          {
            actor: "esp32",
            code: "-> s, se",
            title: "身份得证",
            detail:
              "设备证明自己持有配置阶段与 Ed25519 身份绑定的静态密钥；会话密钥同时绑定双方。",
          },
          {
            actor: "edge",
            code: "== ChaCha20-Poly1305",
            title: "封装的会话",
            detail:
              "第一个 AEAD 帧携带设备的 POPOPX_AUTHORIZATION；此后每一帧都加密并做防重放检查。",
          },
        ],
      },
      {
        id: "authorization",
        label: "授权",
        caption: "本地签名 · 离线验证 · 通过 CRL 纪元撤销",
        steps: [
          {
            actor: "wallet",
            code: "POPOPX_AUTHORIZATION",
            title: "机主签发授权",
            detail:
              "手机用机主 Ed25519 密钥对主体公钥、权限范围、传输方式、有效期与当前 CRL 纪元签名。",
          },
          {
            actor: "esp32",
            code: "ed25519.verify()",
            title: "设备本地验证",
            detail:
              "授权经二维码、BLE 或边缘网关到达设备；验签是纯本地计算，无账号查询。",
          },
          {
            actor: "edge",
            code: "scope · exp · epoch",
            title: "边缘网关交叉检查",
            detail:
              "握手时网关校验同一份授权：范围、有效期与 CRL 纪元。不一致即终止会话。",
          },
          {
            actor: "wallet",
            code: "CRL epoch 42",
            title: "撤销也是一种签名",
            detail:
              "新的已签名 CRL 提升纪元；被撤销的设备在下一次握手时被拒绝，无论是否在线。",
          },
        ],
      },
    ],
    runFlow: "运行动画",
    pauseFlow: "暂停",
    stepLabel: "步骤",
    flowDone: "流程完成",
    tryNode: "试试其他节点",
    nodes: {
      wallet: {
        id: "wallet",
        label: "POPOPX Chat",
        sublabel: "手机钱包与本地授权中心",
        short: "钱包",
        detail:
          "唯一的信任根。机主密钥存放于 Secure Enclave / Keystore，永不离开手机；授权与 CRL 均可离线签名，一个二维码即可完成节点入网。",
        facts: [
          { k: "角色", v: "信任根" },
          { k: "密钥", v: "Ed25519 · Secure Enclave / Keystore" },
          { k: "签发", v: "授权 · CRL 纪元" },
          { k: "离线", v: "二维码 · BLE · 本地交付" },
        ],
      },
      edge: {
        id: "edge",
        label: "POPOPX Edge",
        sublabel: "局域网中继 · CRL 缓存 · 断点续传",
        short: "边缘",
        detail:
          "默认无状态的中继：验证授权、缓存 CRL、持有持久队列。它只看到封装帧，看不到明文载荷。可运行于 ARM64 Linux 或 ESP32-P4。",
        facts: [
          { k: "部署", v: "局域网本地 · 可选集群" },
          { k: "角色", v: "中继 + 验证" },
          { k: "可见", v: "仅封装帧" },
          { k: "占用", v: "48 KiB Flash · 12 KiB RAM" },
        ],
      },
      esp32: {
        id: "esp32",
        label: "ESP32-S3 / P4",
        sublabel: "Wi-Fi 传感器 · Matter 级网桥",
        short: "ESP32",
        detail:
          "参考移植，支持 Secure Boot v2 与 eFuse 保护密钥；P4 版本可兼作边缘网关。两种 Profile 均通过 CI 中的一致性测试。",
        facts: [
          { k: "无线", v: "Wi-Fi 6 · BLE 5" },
          { k: "Profile", v: "PECS-Full" },
          { k: "密钥存储", v: "eFuse + Flash 加密" },
          { k: "状态", v: "参考移植" },
        ],
      },
      stm32: {
        id: "stm32",
        label: "STM32H5 / H7",
        sublabel: "工业控制 · 电机驱动",
        short: "STM32",
        detail:
          "密钥隔离在 TrustZone 的 OBKeys 中，提供裸机或 FreeRTOS 适配层与 CAN-FD 传输；每条执行指令都会对照机主授权检查权限范围。",
        facts: [
          { k: "内核", v: "Cortex-M33 / M7" },
          { k: "Profile", v: "PECS-Full" },
          { k: "密钥存储", v: "TrustZone · OBKeys" },
          { k: "状态", v: "参考移植" },
        ],
      },
      nordic: {
        id: "nordic",
        label: "nRF52 / 53 / 54",
        sublabel: "BLE 可穿戴 · 电池传感器",
        short: "Nordic",
        detail:
          "CryptoCell 支撑密钥存储，并提供 Zephyr 适配层。nRF52/53 为 PECS-Lite；nRF54 增加双核路由并支持完整 Profile。",
        facts: [
          { k: "无线", v: "BLE · 802.15.4" },
          { k: "Profile", v: "PECS-Lite → Full" },
          { k: "密钥存储", v: "CryptoCell-310" },
          { k: "状态", v: "参考移植" },
        ],
      },
      nxp: {
        id: "nxp",
        label: "NXP MCX",
        sublabel: "车载邻近场景 · CAN-FD",
        short: "NXP",
        detail:
          "集成 EdgeLock 安全 enclave，提供 FreeRTOS 移植，适合需要确定性离线行为的多总线控制器。",
        facts: [
          { k: "内核", v: "Cortex-M33" },
          { k: "Profile", v: "PECS-Full" },
          { k: "密钥存储", v: "EdgeLock enclave" },
          { k: "状态", v: "移植指南" },
        ],
      },
      riscv: {
        id: "riscv",
        label: "RISC-V",
        sublabel: "开放 ISA · ESP32-C6 · CH32V · GD32VF",
        short: "RISC-V",
        detail:
          "小型 PECS-Lite 目标：在 96 KiB Flash 预算内实现 Ed25519、Noise 与防重放；密码学核心不绑定任何厂商。",
        facts: [
          { k: "指令集", v: "RV32IMC / RV32IMAC" },
          { k: "Profile", v: "PECS-Lite" },
          { k: "密钥存储", v: "厂商自定义" },
          { k: "状态", v: "移植指南" },
        ],
      },
      linux: {
        id: "linux",
        label: "ARM64 Linux",
        sublabel: "工业网关 · Pi 5 · i.MX",
        short: "Linux",
        detail:
          "Embedded Linux 适配层使用标准 socket、持久化文件队列与可选 TPM 2.0 封装，适合作为本地边缘或协议桥。",
        facts: [
          { k: "架构", v: "ARM64 / x86-64" },
          { k: "Profile", v: "PECS-Full" },
          { k: "密钥存储", v: "可选 TPM 2.0" },
          { k: "状态", v: "参考移植" },
        ],
      },
    },
    footnote:
      "节点目录仅展示所支持的芯片家族；密钥存储随具体型号而异。PECS 一致性按移植声明，而非按品牌。",
  },
  capabilities: {
    eyebrow: "为零云端设备网络而设计",
    title: "六个属性，改变威胁模型。",
    lead: "不是给 MQTT 打的补丁。身份、加密、授权与恢复是同一种本地设计，每一项都有可度量的保证。",
    cards: [
      {
        id: "identity",
        number: "01",
        icon: "fingerprint",
        title: "每台设备都拥有 Ed25519 身份",
        description:
          "密钥在设备首次启动时本地生成。没有全舰队共享密钥、没有 broker 证书、没有共用 PSK；复制 Flash 只能复制公钥，复制不了身份。",
        metric: "1",
        metricLabel: "身份 / 设备",
        tag: "身份",
      },
      {
        id: "channel",
        number: "02",
        icon: "lock",
        title: "端到端加密与防重放",
        description:
          "Noise_XX_25519 双向认证并具备前向保密，每个帧由 ChaCha20-Poly1305 封装；1024 包滑动窗口丢弃重放。",
        metric: "3",
        metricLabel: "次飞行握手",
        tag: "信道",
      },
      {
        id: "authority",
        number: "03",
        icon: "key",
        title: "手机在本地签发授权",
        description:
          "机主手机签发 POPOPX_AUTHORIZATION 授权与 CRL；设备离线验签，撤销永远不会变成一次服务器调用。",
        metric: "0",
        metricLabel: "在线校验",
        tag: "权限",
      },
      {
        id: "topology",
        number: "04",
        icon: "network",
        title: "设备直连，无需边缘网关",
        description:
          "当授权同时包含双方密钥时，兄弟节点可通过 Wi-Fi、BLE、UART 或 CAN 直连；网关宕机，局域网照常工作。",
        metric: "4",
        metricLabel: "种直连传输",
        tag: "拓扑",
      },
      {
        id: "recovery",
        number: "05",
        icon: "queue",
        title: "断电不丢的离线队列",
        description:
          "带 TTL、去重与断电安全持久化的存储转发；链路恢复后从断点续传，绝不重复执行。",
        metric: "16+",
        metricLabel: "帧缓存",
        tag: "恢复",
      },
      {
        id: "economics",
        number: "06",
        icon: "cloud-off",
        title: "零云端、零单设备费用",
        description:
          "免费开源，无账号、无 broker、无设备上限；SDK 运行在你已有的硬件上，密钥归你所有。",
        metric: "∞",
        metricLabel: "设备 / 机主",
        tag: "成本",
      },
    ],
    footnote: "这些保证由 PECS v1.0 一致性测试定义；实测占用见基准文档。",
  },
  comparison: {
    eyebrow: "客观对比",
    title: "不同的工具，用同一把尺子衡量。",
    lead: "传统 IoT 堆栈把身份与载荷集中到云端；POPOPX 把两者都推到网络边缘。下表比较公开文档记载的能力，而非营销话术。",
    featureColumn: "能力",
    columns: [
      {
        id: "popopx",
        label: "POPOPX Embedded",
        tag: "本地优先 SDK",
        accent: true,
      },
      { id: "esp-mqtt", label: "ESP-MQTT", tag: "MQTT 客户端" },
      { id: "aws", label: "AWS IoT Core", tag: "托管云服务" },
      { id: "tb", label: "ThingsBoard", tag: "IoT 平台" },
      { id: "zephyr", label: "Zephyr RTOS", tag: "RTOS" },
    ],
    rows: [
      {
        id: "identity",
        label: "单设备密码学身份",
        values: {
          popopx: { kind: "yes", text: "设备本地生成 Ed25519" },
          "esp-mqtt": { kind: "no", text: "Broker 凭据或 PSK" },
          aws: { kind: "partial", text: "云端签发 X.509" },
          tb: { kind: "partial", text: "平台托管令牌" },
          zephyr: { kind: "no", text: "不在范围内" },
        },
      },
      {
        id: "e2e",
        label: "端到端载荷加密",
        values: {
          popopx: { kind: "yes", text: "Noise + ChaCha20-Poly1305" },
          "esp-mqtt": { kind: "no", text: "TLS 止于 broker" },
          aws: { kind: "no", text: "mTLS 止于云端" },
          tb: { kind: "no", text: "TLS 止于服务器" },
          zephyr: { kind: "no", text: "应用层自备 TLS" },
        },
      },
      {
        id: "authorization",
        label: "机主签名授权",
        values: {
          popopx: { kind: "yes", text: "手机签名授权 + CRL" },
          "esp-mqtt": { kind: "no" },
          aws: { kind: "no", text: "云端 IAM 策略" },
          tb: { kind: "no", text: "服务器端 RBAC" },
          zephyr: { kind: "no" },
        },
      },
      {
        id: "serverless",
        label: "零服务器运行",
        values: {
          popopx: { kind: "yes", text: "局域网优先，无端点" },
          "esp-mqtt": { kind: "no", text: "必须 Broker" },
          aws: { kind: "no", text: "必须云端" },
          tb: { kind: "no", text: "必须服务器" },
          zephyr: { kind: "partial", text: "本身可运行，无连接层" },
        },
      },
      {
        id: "d2d",
        label: "设备直连会话",
        values: {
          popopx: { kind: "yes", text: "Wi-Fi · BLE · UART · CAN" },
          "esp-mqtt": { kind: "no", text: "经 Broker 转发" },
          aws: { kind: "no", text: "经云端转发" },
          tb: { kind: "no", text: "经服务器转发" },
          zephyr: { kind: "partial", text: "仅有无线协议栈" },
        },
      },
      {
        id: "offline",
        label: "离线队列与恢复",
        values: {
          popopx: { kind: "yes", text: "持久、去重、带 TTL" },
          "esp-mqtt": { kind: "partial", text: "客户端缓冲" },
          aws: { kind: "partial", text: "SDK 队列" },
          tb: { kind: "partial", text: "客户端缓冲" },
          zephyr: { kind: "partial", text: "由应用决定" },
        },
      },
      {
        id: "fee",
        label: "固定单设备费用",
        values: {
          popopx: { kind: "text", text: "$0" },
          "esp-mqtt": { kind: "text", text: "$0" },
          aws: { kind: "text", text: "分层计费" },
          tb: { kind: "text", text: "社区版 + 付费版" },
          zephyr: { kind: "text", text: "$0" },
        },
      },
      {
        id: "footprint",
        label: "典型 Flash 占用",
        values: {
          popopx: { kind: "text", text: "45–96 KiB" },
          "esp-mqtt": { kind: "text", text: "约 600 KiB" },
          aws: { kind: "text", text: "1.5 MiB+（FreeRTOS SDK）" },
          tb: { kind: "text", text: "因客户端而异" },
          zephyr: { kind: "text", text: "由应用决定" },
        },
      },
      {
        id: "conformance",
        label: "PECS 一致性",
        values: {
          popopx: { kind: "yes", text: "Lite / Full 两级" },
          "esp-mqtt": { kind: "no" },
          aws: { kind: "no" },
          tb: { kind: "no" },
          zephyr: { kind: "text", text: "PECS 可运行其上" },
        },
      },
    ],
    legend: {
      yes: "内置且本地",
      partial: "可行，但依赖服务器或厂商",
      no: "不提供",
    },
    footnote:
      "基于 2026 年 12 月各项目公开文档所记载的能力。Zephyr 是 RTOS 而非连接栈；PECS 核心可运行于其上，属互补关系。占用数据为指示值，随配置变化。",
    moreLabel: "PECS 定义了其中可度量的部分。",
  },
  pecs: {
    eyebrow: "POPOPX 嵌入式兼容标准 · v1.0",
    title: "一个标准，两级认证，覆盖所有芯片。",
    lead: "PECS 让“兼容 POPOPX”成为可证伪的命题：身份、握手、授权、传输与资源规则是移植必须通过的硬指标，而不是一张 Logo 授权。",
    tiersLabel: "兼容等级",
    tiers: [
      {
        id: "lite",
        name: "PECS-Lite",
        tagline: "MCU 级、单链路、最小化。",
        description:
          "为那些依然值得真实身份的小型器件设定下限：单一传输、不支持 D2D、与硬件无关的密钥存储，以及和完整 Profile 相同的握手。",
        flash: "≤ 96 KiB",
        ram: "≤ 24 KiB",
        badge: "可自证",
        requirements: [
          "纯 C11 核心，默认不使用动态内存",
          "Ed25519 身份 + Noise_XX_25519 + ChaCha20-Poly1305",
          "单一链路：BLE、UART、Wi-Fi 或 CAN",
          "验签授权与 CRL 校验",
          "1024 包滑动防重放窗口",
          "断电安全队列，≥ 16 帧",
          "裸机或 FreeRTOS / Zephyr",
        ],
      },
      {
        id: "full",
        name: "PECS-Full",
        tagline: "全传输、D2D、硬件级密钥。",
        description:
          "面向联网产品的参考 Profile：全部传输方式、兄弟节点直连、与安全启动绑定的密钥，以及完整的持久队列。",
        flash: "≤ 256 KiB",
        ram: "≤ 96 KiB",
        badge: "完整一致性报告",
        requirements: [
          "包含 PECS-Lite 全部要求",
          "两种以上传输的 D2D 会话",
          "带 TTL 与去重的存储转发",
          "Secure Boot / TrustZone / 安全元件绑定",
          "持久化授权与 CRL 缓存",
          "二维码 / BLE / USB 配置",
          "Embedded Linux 适配层与 ARM64",
        ],
      },
    ],
    budgetLabel: "资源包络",
    envelopeTitle: "包络包含什么",
    envelopeNote:
      "预算覆盖 PECS 核心、密码学与一个链路适配层，使用 -Os 与 newlib-nano 编译；不含无线驱动、RTOS 内核与应用逻辑。Full Profile 可用 Flash 换取硬件密码加速。",
    layersTitle: "四层架构，一个 ABI。",
    layersLead:
      "应用层只看到统一的 C API；其下是零 libc 依赖的纯 C11 核心，适配层薄且可审计。",
    layersHint: "选择一层查看其模块。",
    layers: [
      {
        id: "api",
        index: "L1",
        name: "统一 C API",
        subtitle: "一个头文件、一个句柄、调用方持有缓冲区。",
        modules: [
          { name: "生命周期", description: "init · connect · deinit · poll" },
          { name: "消息", description: "publish · subscribe · listen" },
          { name: "身份", description: "grant_load · authorize · provision" },
          { name: "可观测性", description: "CRL 事件 · 计数器 · 日志级别" },
        ],
      },
      {
        id: "core",
        index: "L2",
        name: "纯 C11 嵌入式核心",
        subtitle: "零依赖，默认不调用 malloc。",
        modules: [
          { name: "Noise XX", description: "X25519 握手状态机" },
          { name: "Ed25519", description: "设备验证；机主签名" },
          { name: "AEAD", description: "ChaCha20-Poly1305 帧" },
          { name: "防重放窗口", description: "1024 包滑动位图" },
          { name: "存储转发", description: "TTL · 去重 · 原子队列" },
          { name: "授权与 CRL 引擎", description: "范围、有效期、纪元校验" },
        ],
      },
      {
        id: "os",
        index: "L3",
        name: "OS 适配层",
        subtitle: "四个官方移植，一份移植契约。",
        modules: [
          { name: "FreeRTOS", description: "任务 · 队列 · NVS" },
          { name: "Zephyr", description: "k_thread · k_heap · settings" },
          { name: "Bare-metal", description: "轮询循环 · Flash KV" },
          { name: "Embedded Linux", description: "socket · 文件 · TPM" },
        ],
      },
      {
        id: "silicon",
        index: "L4",
        name: "芯片与开发板",
        subtitle: "参考移植与移植指南。",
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
    chipsTitle: "芯片矩阵",
    chipsLead: "按具体型号与 Profile 声明移植；这是随 v1.0 发布的参考矩阵。",
    chipColumns: {
      family: "家族",
      os: "OS 适配层",
      pecs: "PECS",
      secure: "密钥存储",
      status: "状态",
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
        pecs: "Lite · Full（nRF54）",
        secure: "CryptoCell-310",
        status: "reference",
      },
      {
        family: "Raspberry Pi",
        parts: "RP2040 · RP2350",
        os: "Bare-metal / FreeRTOS",
        pecs: "Lite",
        secure: "OTP · 安全启动（RP2350）",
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
        secure: "TSIP（RA8）",
        status: "guide",
      },
      {
        family: "Texas Instruments",
        parts: "CC26xx · CC27xx · MSPM0",
        os: "FreeRTOS / NoRTOS",
        pecs: "Lite",
        secure: "Crypto 引擎",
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
        secure: "厂商自定义",
        status: "guide",
      },
      {
        family: "ARM64 Linux",
        parts: "Pi 4/5 · i.MX · Rockchip",
        os: "Embedded Linux",
        pecs: "Full",
        secure: "可选 TPM 2.0",
        status: "reference",
      },
    ],
    statusLabels: {
      reference: "参考移植",
      guide: "移植指南",
      planned: "规划中",
    },
    certificationTitle: "移植如何获得 PECS 一致性",
    certificationLead: "允许自证；报告公开且可复现。",
    certificationSteps: [
      {
        title: "从一致性套件开始",
        description: "克隆 T1–T7 测试向量与对应芯片的 CI 矩阵。",
      },
      {
        title: "构建 Profile",
        description: "选择 PECS-Lite 或 Full，锁定资源包络并记录编译参数。",
      },
      {
        title: "运行 T1–T7",
        description:
          "身份、握手互操作、防重放、CRL、持久化、资源包络与配置流程。",
      },
      {
        title: "发布报告",
        description:
          "随移植提交实测占用与测试日志；徽标只可用于所测 Profile。",
      },
    ],
    footnote:
      "PECS v1.0 是一项规范，而非认证机构。状态列反映发布时 SDK 仓库中已公开的移植。",
    cta: "阅读一致性规范",
  },
  examples: {
    eyebrow: "真实硬件，不是幻灯片",
    title: "从传感器到网关，全部是真实的 SDK 调用。",
    lead: "四个可直接落地的参考构建。每段代码都能针对 v1.0 C API 编译；每个占用数据都以 -Os 实测。",
    tabLabel: "选择构建",
    fileLabel: "文件",
    items: {
      esp32: {
        tab: "ESP32-S3",
        title: "二维码配置的智能温控器",
        subtitle: "ESP-IDF · ESP32-S3 · Wi-Fi + BLE",
        description:
          "一个拥有独立 Ed25519 身份的温度节点：启动、加入本地边缘网关、发布遥测，并接受机主签名的设定点变更——无需账号，无需 broker。",
        meta: [
          { k: "OS", v: "ESP-IDF 5.4 / FreeRTOS" },
          { k: "传输", v: "Wi-Fi + BLE" },
          { k: "占用", v: "61 KiB Flash · 19 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "组件管理器安装",
          "私钥由 eFuse 与 Flash 加密保护",
          "32 帧离线队列",
        ],
      },
      stm32: {
        tab: "STM32H5",
        title: "逐条授权执行的工业电机控制器",
        subtitle: "STM32Cube · STM32H5 · CAN + UART",
        description:
          "TrustZone 将身份密钥隔离在应用核之外；每条指令都会对照机主授权检查范围，并记录执行时的 CRL 纪元。",
        meta: [
          { k: "OS", v: "STM32Cube / FreeRTOS" },
          { k: "传输", v: "CAN-FD + UART" },
          { k: "占用", v: "58 KiB Flash · 18 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "OBKey 支撑的身份",
          "STOP 通道不受队列影响",
          "审计环掉电不丢",
        ],
      },
      d2d: {
        tab: "D2D 直连",
        title: "局域网中断时的设备直连",
        subtitle: "ESP32-S3 ↔ STM32H5 · BLE + UART",
        description:
          "温度传感器直接与风扇控制器通信；机主授权同时携带双方静态密钥，因此边缘网关不在链路上。网关恢复后，双方再同步队列。",
        meta: [
          { k: "拓扑", v: "设备 ↔ 设备" },
          { k: "传输", v: "BLE + UART" },
          { k: "时延", v: "< 8 ms（本地）" },
          { k: "Profile", v: "PECS-Lite" },
        ],
        highlights: [
          "无 broker、无网关",
          "会话不受 WAN 中断影响",
          "仅限授权范围内的配对",
        ],
      },
      gateway: {
        tab: "ARM64 网关",
        title: "带持久队列的工业网关",
        subtitle: "Raspberry Pi 5 · Embedded Linux · Ethernet",
        description:
          "ARM64 网关转发封装流量、缓存已签名 CRL，并在断电后补发队列。配置中没有云端端点——因为本来就没有云端。",
        meta: [
          { k: "OS", v: "Debian 13 / Embedded Linux" },
          { k: "传输", v: "Ethernet + CAN" },
          { k: "占用", v: "48 KiB Flash · 12 KiB RAM" },
          { k: "Profile", v: "PECS-Full" },
        ],
        highlights: [
          "文件级队列，fsync 安全",
          "CRL 纪元持久化",
          "可选 TPM 2.0 封装",
        ],
      },
    },
    configurator: {
      title: "资源预算调节器",
      lead: "切换功能，观察资源包络变化。默认配置符合 PECS-Lite；开启 D2D 会把构建推入 PECS-Full。",
      toggles: {
        d2d: {
          label: "POPOPX_ENABLE_D2D",
          hint: "通过所选链路建立兄弟节点直连会话。",
        },
        crl: {
          label: "POPOPX_ENABLE_CRL",
          hint: "已签名撤销列表缓存与纪元校验。",
        },
        persist: {
          label: "POPOPX_ENABLE_PERSIST_QUEUE",
          hint: "断电后仍保留的持久化存储转发。",
        },
        metrics: {
          label: "POPOPX_ENABLE_METRICS",
          hint: "队列深度、重放与握手耗时计数器。",
        },
      },
      packetSize: {
        label: "POPOPX_MAX_PACKET_SIZE",
        hint: "最大封装帧长度（字节）。",
      },
      queueDepth: {
        label: "POPOPX_QUEUE_DEPTH",
        hint: "断链期间保留的帧数。",
      },
      link: {
        label: "链路 Profile",
        hint: "计入估算的无线或总线驱动。",
      },
      flash: "Flash",
      ram: "静态 RAM",
      envelopeLite: "PECS-Lite 包络",
      envelopeFull: "PECS-Full 包络",
      fitsLite: "符合 PECS-Lite",
      needsFull: "需要 PECS-Full",
      exceedsFull: "超出 PECS-Full 包络",
      reset: "恢复默认",
      headerTitle: "popopx_config.h",
      note: "估算条件：arm-none-eabi-gcc 14，-Os，newlib-nano，软件实现 ChaCha20-Poly1305；不含无线协议栈。",
      totalLabel: "估算合计",
    },
    footnote:
      "代码仅作示例，但与 API 逐字一致；完整源码随 SDK 发布于 examples/ 目录。",
  },
  quickstart: {
    eyebrow: "15 分钟快速接入",
    title: "四次调用，发出第一个签名数据包。",
    lead: "无需账号、无需控制台、无需证书颁发机构：创建上下文、建立 Noise 会话、发布封装帧、注册回调。",
    stepsLabel: "C API",
    steps: [
      {
        id: "init",
        api: "popopx_init",
        title: "创建上下文",
        description:
          "所有缓冲区由你提供；核心默认不分配内存，也不启动任何线程。",
        note: "若缓冲区小于配置的包络，返回 POPX_E_NOMEM。",
      },
      {
        id: "connect",
        api: "popopx_connect",
        title: "授权并连接",
        description:
          "加载已配置的授权，本地验签，然后与边缘网关或兄弟节点执行 3 次飞行握手。",
        note: "被撤销的设备在此处以 POPX_E_REVOKED 失败——数据尚未发出。",
      },
      {
        id: "publish",
        api: "popopx_publish",
        title: "发布封装帧",
        description:
          "核心使用 ChaCha20-Poly1305 加密、分配序列号，并在断链时自动入队。",
        note: "标志位可选择存储转发或 D2D 直投。",
      },
      {
        id: "subscribe",
        api: "popopx_subscribe",
        title: "订阅并轮询",
        description:
          "回调只在范围、有效期与 CRL 校验通过后执行；一个轮询循环驱动重试、会话与队列。",
        note: "默认单线程轮询；适配层也可运行专用任务。",
      },
    ],
    guidesTitle: "三种集成方式",
    guidesLead:
      "同一核心，三套构建系统；每个指南都以一致性冒烟测试收尾。",
    guides: [
      {
        id: "espidf",
        label: "ESP-IDF",
        title: "ESP-IDF",
        description:
          "组件管理器依赖 + 一处 CMake 注册。量产配置前建议启用 Secure Boot v2。",
      },
      {
        id: "stm32cube",
        label: "STM32Cube",
        title: "STM32Cube",
        description:
          "把移植加入生成的工程，启用 RNG 与一个链路外设，并写入 OBKey 种子。",
      },
      {
        id: "cmake",
        label: "CMake",
        title: "通用 CMake",
        description:
          "适用于 Zephyr 模块、裸机 Makefile 或自定义构建——链接 popopx::embedded 即可。",
      },
    ],
    timeLabel: "典型耗时",
    timeValue: "9–15 分钟",
    provisioning: {
      badge: "本地优先配置 · 实时演示",
      title: "不经过云端的节点配对。",
      lead: "此面板完全在浏览器内通过 Web Crypto API 运行：生成真实的 Ed25519 设备密钥与机主密钥，签发真实的 POPOPX_AUTHORIZATION，并在本页完成全部校验。没有任何数据上传。",
      deviceLabel: "设备名称",
      devicePlaceholder: "STM32H5 · 电机控制器",
      generate: "生成设备密钥",
      regenerate: "新建设备",
      runAll: "运行完整演示",
      sign: "签发授权",
      verify: "验证",
      tamper: "篡改载荷",
      revoke: "通过 CRL 撤销",
      reset: "重置",
      working: "处理中…",
      terminalTitle: "popopx-provision · 本地会话",
      terminalIdle: "就绪。生成设备密钥即可开始——不会发起任何网络请求。",
      qrTitle: "配对二维码",
      qrHint:
        "生产环境中，POPOPX Chat 扫描此码，并用 Secure Enclave / Keystore 中的机主密钥签发授权。",
      qrWaiting: "生成设备密钥后，二维码会显示在这里。",
      tokenTitle: "POPOPX_AUTHORIZATION",
      tokenWaiting: "机主签名后，将显示已签名令牌。",
      checksTitle: "校验",
      checks: {
        signature: "机主签名（Ed25519）",
        binding: "主体公钥绑定",
        possession: "设备持有证明",
        crl: "CRL 纪元 · 未撤销",
      },
      checkState: {
        pending: "待定",
        pass: "通过",
        fail: "失败",
        revoked: "已撤销",
      },
      status: {
        idle: "尚未配置",
        generated: "密钥已生成",
        authorized: "授权已签发",
        verified: "已授权 · 验证通过",
        tampered: "已拒绝 · 签名不匹配",
        revoked: "已撤销 · 命中 CRL",
        unsupported: "当前浏览器不支持 Web Crypto Ed25519",
      },
      statusNote: "演示密钥仅存在于当前标签页，刷新即丢弃。",
      scopesLabel: "权限范围",
      tableLabel: "CRL",
      tableWaiting: "暂无 CRL 记录。",
      note: "生产流程中，设备私钥留在设备上，机主私钥留在手机安全元件中；网络中只传输公钥与签名。",
      unsupported:
        "当前浏览器未通过 Web Crypto 提供 Ed25519。请使用较新的 Chrome、Edge、Firefox 或 Safari 运行实时演示。",
      copyToken: "复制令牌",
      viewRaw: "签名正文",
    },
    footnote:
      "配置演示使用真实 Web Crypto 原语，但仅模拟手机钱包，并非生产级密钥库。",
  },
  docs: {
    eyebrow: "开发者文档",
    title: "完整设计，连同每一个可调参数。",
    lead: "架构、PECS 规范、API 参考、密钥存储指南与实测基准；中英双语、可离线阅读，并随 SDK 版本更新。",
    sidebarLabel: "章节",
    searchPlaceholder: "搜索章节…",
    noResults: "没有匹配的章节。",
    chaptersLabel: "章",
    onThisPage: "本页目录",
    prev: "上一篇",
    next: "下一篇",
    backToTop: "回到顶部",
    updatedLabel: "更新于",
    readTimeLabel: "阅读",
    introLabel: "文档",
    chapterLabel: "章节",
    tocEmpty: "本章没有小节。",
    mobileSelect: "选择章节",
    note: "文档对应 PECS v1.0 / SDK 1.0.x；所有代码示例均在 CI 中编译。",
  },
  footer: {
    tagline:
      "跨平台嵌入式数字身份与安全通信——永久免费、本地优先、零云端依赖、用户主权。",
    statusLabel: "网络状态",
    statusValue: "所有系统正常",
    statusNote: "popopx.chat 生态",
    columns: [
      {
        title: "产品",
        links: [
          { label: "生态概览", href: "#overview" },
          { label: "PECS 标准", href: "#pecs" },
          { label: "硬件样例", href: "#examples" },
          { label: "快速接入", href: "#quickstart" },
          { label: "开发文档", href: "#docs" },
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
            label: "GitHub 仓库",
            href: "https://github.com/popopx-chat/popopx-embedded-web",
            external: true,
          },
          { label: "PECS 规范", href: "#docs/pecs" },
          { label: "API 参考", href: "#docs/api" },
          { label: "安全指南", href: "#docs/security" },
          { label: "资源基准", href: "#docs/benchmarks" },
        ],
      },
    ],
    builtWith: "由 Vite、React、Tailwind CSS 与 Glisse 构建。",
    license: "本站源码以 AGPL-3.0-only 许可发布。",
    copyright: "© 2026 POPOPX。保留所有权利。",
    motto: "无 broker，无账号，无云端。",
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
