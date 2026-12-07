# POPOPX Embedded — `embedded.popopx.chat`

Official portal and developer documentation for **POPOPX Embedded**, the cross-platform embedded identity and secure networking SDK.

> Cross-Platform Embedded Identity & Secure Networking SDK — Free. Local-First. Zero Cloud. User-Owned.

**English** · [简体中文](#简体中文)

---

## English

### What this site is

A bilingual (English / 简体中文) product portal and documentation center covering:

- **Three roles, not three tiers** — owner identity wallet → **optional** self-hosted Edge relay → device nodes, with an interactive topology for Direct D2D, relay forwarding and phone-signed authorization. The Edge is never a trust anchor, and the site makes no NAT-traversal claim.
- **Three transport layers, honestly labelled** — Local Direct (UART / BLE host / Wi-Fi LAN), Device-to-Device, and an optional self-hosted relay. A status matrix distinguishes **reference implementation** (UART / POSIX; BLE GATT Mobile Profile v0.3 bridges, CI-built with hardware pending) from **adapter contract** (Wi-Fi LAN, CAN-FD — integration required).
- **Capabilities & comparison** — Ed25519 identity, `Noise_XX_25519_ChaChaPoly_SHA256` sessions, PC credentials, signed CRLs, 34-byte D2D frames and a 64-frame replay window; bounded 8 KiB RX ring, no cloud requirement, compile-time macro scaling with no per-device licence fees.
- **PECS v1.2.1** — the frozen wire format plus the security closure: pairing replay persistence, identity-provider ABI 2, CRL two-slot atomicity, the authorization chain gate, signed v2 route adverts, and the concurrency contract with schema-2 size tiers. Core vs Core+Router build shapes, session deadlines and rekey, multi-publisher OTA, layered architecture and a silicon status matrix.
- **Mobile Profile v0.3** — one GATT service with five characteristics; CRL fragmentation (`BEGIN → CHUNK → COMPLETE → VERIFY → COMMIT`) that works down to ATT MTU 23, a five-state Auth read that survives reconnects, and the adapter TX state machine with a 5 s notify-complete deadline. The interactive walkthrough is a 6-step chain (offer → scan → sign → deliver → session → enforce) with real/simulated attributes labelled per step.
- **Evidence, not adjectives** — a Releases & CI section renders three independent identifiers (SDK release v1.2.1 at `28366e4`, the upstream `HEAD`, the budget baseline `28366e4`), the manifest SHA-256, the six-architecture CI runs and the 93% coverage floor from the manifest; a device verification matrix shows five boards across four verification levels (compile / host-simulated / phone interop / long-run) exactly as the SDK ledger records them.
- **Single source of truth** — `scripts/sync-from-sdk.mjs` imports the SDK's `generated/web-manifest.json` and generates `src/content/generated/sdk-manifest.ts`; homepage version pills, SEO tokens, protocol constants, the transport matrix and the five dev-board CI budgets (minimal / recommended / full) all render from it. `src/content/ecosystem-status.json` records the upstream commit, release commit and manifest SHA-256; `build` runs the offline `sync:sdk:check` gate, and `sync:sdk:from-sdk` / `sync:sdk:verify` enforce provenance against the SDK checkout.
- **Hardware examples** — in-tree, CI-built firmware for ESP32-S3 (ESP-IDF), STM32F407/H563 (CMSIS), nRF52840 (Zephyr) and RP2040 (Pico SDK), plus a Direct D2D seal/open example and an interactive PECS budget generator.
- **Quickstart & interactive cryptographic walkthrough** — lab (bench demo) and production (hardware integration) tabs for the `popopx.h` flow (init, pair, connect, publish, poll), a verification ladder that states what each rung proves, and a **real in-browser Ed25519 walkthrough**: a 0xB8 pairing offer and a binary PC credential are signed with Web Crypto, verified against issuer, subject, possession and validity-window checks, then tampered or expired on demand. A disclosure panel separates real cryptography, real PECS wire bytes, the simulated environment and what the tab does not exercise; keys never leave the tab.
- **Documentation center** — twelve chapters: architecture whitepaper, PECS v1.2.1 wire format, C API and integration, security model and storage, the mobile profile, mobile integration, benchmarks with CI size tiers, getting started, porting, conformance, the v1.2.1 security closure, and self-hosted edge relay deployment.

### Stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 (Rolldown) |
| UI | React 19 + TypeScript 7 (strict) |
| Styling | Tailwind CSS 4 with `@theme` tokens |
| Glass components | [`glisse`](https://github.com/0kzh/glisse) — iOS 26 Liquid Glass design language |
| Icons / diagrams | hand-built SVG |
| QR pairing demo | `qrcode` (loaded on demand) |

Forced dark theme, brand indigo `#5856D6` / `#7D7AFF`, ambient gradients, custom glass utilities, scroll-reveal, scrollspy navigation and hash-based deep links (no router required).

### Commands

Requires Node.js ≥ 22.12.

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:5173
npm run typecheck  # tsc --noEmit
npm run sync:sdk   # regenerate src/content/generated/sdk-manifest.ts from public/web-manifest.json
npm run sync:sdk:check  # offline gate: manifest ↔ ecosystem status ↔ generated TS
npm run sync:sdk:from-sdk  # import ../popopx-embedded/generated/web-manifest.json and record provenance
npm run sync:sdk:verify  # re-check the committed copy against the SDK checkout (git HEAD + SHA-256 + upstream freshness gate)
npm run sync:sdk:gate  # sync:sdk:verify + build — the release gate before deploying
npm run build      # sync:sdk:check + typecheck + production build to dist/
npm run preview    # preview the build on http://localhost:4173
```

The build must finish with **zero warnings and zero errors**. Vendor code is split into `vendor-react`, `vendor-glisse` and `vendor-qrcode` chunks to stay under the size warning threshold.

`sync:sdk:from-sdk` expects the SDK repository as a sibling checkout (`../popopx-embedded/generated/web-manifest.json`); pass `--manifest PATH` / `--out PATH` to override either side. Import requires the manifest to be committed byte-for-byte at the upstream `HEAD`, records the full commit and SHA-256 in `src/content/ecosystem-status.json`, and proves the release commit is an ancestor of `HEAD`. `npm run build` then succeeds without the SDK tree, because the offline check only reads the committed manifest, status file and generated module.

`sync:sdk:verify` is the online half of the gate and needs the sibling checkout. It re-hashes `public/web-manifest.json`, re-derives `sdk-manifest.ts` and `ecosystem-status.json` in memory and compares them byte for byte, then checks the checkout: the manifest must still be the committed version at `HEAD`, the release commit must be an ancestor, and the hardware matrix must be pinned at the measured commit. The upstream freshness check fails with `upstream freshness gate failed — re-run \`npm run sync:sdk:from-sdk\` and redeploy` as soon as SDK `HEAD` moves past the imported manifest, so a stale import cannot ship silently. Successful output ends with `sync-from-sdk: release gate ok — SDK 1.2.1 at 28366e4, source HEAD <sha7>, manifest <sha12>…, hardware matrix at 28366e4 (5 boards, 4 phone combinations).`

### Project structure

```text
src/
  components/        # Navbar, Hero, Topology, Capabilities/Comparison, Pecs,
                     # Examples/Configurator, Quickstart, ProvisioningDemo, Docs,
                     # Footer, CodeBlock, Icons, ui primitives
  content/
    types.ts         # shared content types — both locales must satisfy them
    code.ts          # shared code corpus (examples, quickstart, guides, budgets)
    site-en.ts       # English site copy
    site-zh.ts       # Chinese site copy
    docs-en.ts       # English docs chapters
    docs-zh.ts       # Chinese docs chapters
    index.ts         # locale → fully assembled SiteContent
  i18n.tsx           # locale provider, instant no-reload switch, <html lang> sync
  lib/site.ts        # GitHub URL, section scrolling, helpers
  index.css          # Tailwind v4 theme, glisse dark overrides, glass utilities
public/              # favicon, og.png, robots.txt, sitemap.xml, CNAME, _redirects
```

Content is typed by a single `SiteContent` contract, so English and Chinese cannot drift structurally; both locales share one code corpus and the same technical literals.

### Language switching

Instant client-side switch between `English` and `简体中文`, persisted in `localStorage` (`popopx-embedded-locale`). Initial locale follows the browser (`navigator.language` starting with `zh`). The provider also updates `<html lang>`, the document title and the meta description — no reload, no route change.

### Deployment

The site is a fully static SPA. Build output is `dist/`. Deep links use hashes (`#docs/security`, …), so no server-side rewrite is strictly required, but a catch-all to `index.html` is included for convenience.

#### Direct server deployment (canonical)

The canonical origin **`https://embedded.popopx.chat`** is a static directory on the `popopx.chat` server:

```bash
npm run sync:sdk:verify   # release gate: provenance + upstream freshness, needs ../popopx-embedded
npm run build
rsync -avz --delete dist/ root@popopx.chat:/var/www/embedded.popopx.chat/
```

Run `sync:sdk:verify` immediately before the build. It covers the SDK release check the offline `sync:sdk:check` cannot see: the committed manifest must be the one at the SDK checkout's current `HEAD`, the recorded release commit must be an ancestor of it, and `sdk-manifest.ts` / `ecosystem-status.json` must re-derive byte for byte. If the SDK has moved on, the gate stops with `upstream freshness gate failed — re-run \`npm run sync:sdk:from-sdk\` and redeploy`; import the new manifest, commit, and repeat. `npm run sync:sdk:gate` chains the verify and the build for CI-style use.

Verify the live bundle: fetch `index.html`, read the hashed `assets/index-*.js` name, compare its SHA-256 with the local `dist/` copy, then grep both languages in the deployed bundle (for example the CRC-32 section title and the transport legend). The GitHub Pages workflow and `public/CNAME` were removed; there is no second deploy path to keep in sync.

#### Alternate static hosts

- **Cloudflare Pages**: framework preset **Vite**, build command `npm run build`, output directory `dist`. `wrangler.toml` is included (`pages_build_output_dir = "dist"`); bind **`embedded.popopx.chat`** under *Pages → Custom domains*.
- **Vercel**: import the repository; `vercel.json` pins the Vite framework, build command, `dist` output, SPA rewrite and immutable asset caching. Add **`embedded.popopx.chat`** under *Project → Settings → Domains*.

Any alternate host must run `npm run build` as-is so the `sync:sdk:check` gate and the SEO tokens stay authoritative.

### Engineering notes

- **The walkthrough discloses its own boundary.** Ed25519 keygen, the 121-byte 0xB8 offer, the binary PC credential (97-byte header + label + signature), ownership, possession and validity-window checks, tampering and expiry are computed with Web Crypto in the browser. The 6-step chain (offer → scan → sign → deliver → session → enforce) labels each step's real/simulated attributes: the GATT writes and the five-state Auth read timing are simulated, the session step replays the profile's Noise XX unit sizes (32 / 80 / 48 B) without deriving keys, and the disclosure panel splits the tab into real cryptography, real PECS wire bytes, the simulated environment and what it does not exercise (Noise key derivation, secure-element isolation, CRL persistence). Browsers without Ed25519 support get an explicit "unsupported" state.
- Technical claims on the site are intentionally scoped: transports are labelled **reference** (UART / POSIX, and the BLE GATT Mobile Profile v0.3 bridges — in-tree and CI-built, hardware pending), **adapter contract** (Wi-Fi LAN, CAN-FD — integration required) or **planned**, and Zephyr is presented as complementary rather than replaced. Scaling is described as compile-time macros with no per-device licence fee.
- Accessibility: keyboard-operable topology nodes, skip link, focus-visible rings, ARIA tab/panel wiring, `prefers-reduced-motion` fallbacks, semantic tables and labels on all controls.

### License

The **POPOPX Embedded SDK** is licensed **MIT** (see the [SDK repository](https://github.com/popopx-chat/popopx-embedded)). The **website source in this repository** is licensed **AGPL-3.0-only** (see [`LICENSE`](./LICENSE)); the two licenses are independent. `glisse` is MIT-licensed; Vite, React, Tailwind CSS and `qrcode` retain their own licenses.

---

## 简体中文

### 站点定位

**POPOPX Embedded** 的官方门户与开发者文档站，中英双语，覆盖：

- **三种角色，而非三个层级** — 所有者身份钱包 → **可选**自托管 Edge 中继 → 设备节点；交互式拓扑覆盖 Direct D2D、中继转发与手机签名授权。Edge 永远不是信任锚，站点不对 NAT 穿透做任何承诺。
- **三层传输，如实标注** — Local Direct（UART / BLE 主机 / Wi-Fi 局域网）、Device-to-Device 与可选的自托管中继。状态矩阵明确区分**参考实现**（UART / POSIX；BLE GATT Mobile Profile v0.3 桥接，CI 构建、硬件待测）与**适配器契约**（Wi-Fi 局域网、CAN-FD——需集成）。
- **核心优势与对比矩阵** — Ed25519 身份、`Noise_XX_25519_ChaChaPoly_SHA256` 会话、PC 凭证、签名 CRL、34 字节 D2D 帧与 64 帧重放窗口；8 KiB 有界接收环、不依赖云端，编译期宏配置规模化、无按设备授权费。
- **PECS v1.2.1** — 冻结的线格式加上安全闭环：配对重放持久化、身份提供者 ABI 2、CRL 双槽原子性、授权链门禁、签名 v2 路由通告，以及并发契约与 schema-2 尺寸档位。Core 与 Core+Router 两种构建形态、会话期限与 rekey、多发布者 OTA、分层架构与芯片状态矩阵。
- **Mobile Profile v0.3** — 一个 GATT 服务、五个特征；CRL 分片（`BEGIN → CHUNK → COMPLETE → VERIFY → COMMIT`）低至 ATT MTU 23 也能工作，五态 Auth 读在重连后仍可读回，适配器 TX 状态机带 5 秒通知完成期限。交互演练升级为 6 步完整链路（offer → scan → sign → deliver → session → enforce），逐步标注真实/模拟属性。
- **看证据，不看形容词** — 「发布与 CI」区块渲染三项独立标识（SDK 发布 v1.2.1 @ `28366e4`、上游 `HEAD`、预算基线 `28366e4`）、清单 SHA-256、六架构 CI 运行与来自清单的 93% 覆盖率下限；设备验证矩阵按 SDK 台账原样呈现五款板卡在四个验证层级（编译 / 主机模拟 / 手机互操作 / 长期运行）上的真实状态。
- **单一事实来源** — `scripts/sync-from-sdk.mjs` 导入 SDK 的 `generated/web-manifest.json`，生成 `src/content/generated/sdk-manifest.ts`；首页版本、SEO 令牌、协议常量、传输矩阵与五款开发板的 CI 预算（minimal / recommended / full）全部由它渲染。`src/content/ecosystem-status.json` 记录上游提交、发布提交与清单 SHA-256；`build` 先运行离线 `sync:sdk:check` 门禁，`sync:sdk:from-sdk` / `sync:sdk:verify` 则对照 SDK 检出校验 provenance。
- **实战硬件样例** — 仓库内、由 CI 构建的 ESP32-S3（ESP-IDF）、STM32F407/H563（CMSIS）、nRF52840（Zephyr）与 RP2040（Pico SDK）固件示例，附 Direct D2D 密封/解封示例与交互式 PECS 预算生成器。
- **快速接入与交互式密码学协议演练** — `popopx.h` 流程提供「台架演示」与「硬件集成」双标签，附逐级说明「验证了什么」的验收阶梯；浏览器内 Ed25519 演练用 Web Crypto 签名 0xB8 配对 offer 与二进制 PC 凭证，执行签发者、subject、持有性与有效期校验，并可现场篡改或过期。披露面板分为四组：真实密码学、真实 PECS 线格式字节、模拟环境与本标签页未演练的内容；私钥始终只存在于当前标签页。
- **文档中心** — 十二章：架构白皮书、PECS v1.2.1 线格式、C API 与集成、安全模型与存储、移动端档案、手机端集成、基准与 CI 尺寸档位、快速开始、移植指南、一致性、v1.2.1 安全闭环，以及自托管边缘中继部署。

### 技术栈

Vite 8（Rolldown）+ React 19 + TypeScript 7（strict）+ Tailwind CSS 4（`@theme` 设计令牌）+ [`glisse`](https://github.com/0kzh/glisse)（iOS 26 Liquid Glass）。强制深色主题、品牌靛蓝 `#5856D6` / `#7D7AFF`、环境渐变与玻璃拟态、滚动揭示、滚动监听导航，以及基于 hash 的深链（无需路由库）。

### 常用命令

需要 Node.js ≥ 22.12。

```bash
npm install        # 安装依赖
npm run dev        # 开发服务器 http://localhost:5173
npm run typecheck  # 类型检查（tsc --noEmit）
npm run sync:sdk   # 从 public/web-manifest.json 重新生成 src/content/generated/sdk-manifest.ts
npm run sync:sdk:check  # 离线门禁：清单 ↔ ecosystem status ↔ 生成模块
npm run sync:sdk:from-sdk  # 导入 ../popopx-embedded/generated/web-manifest.json 并记录 provenance
npm run sync:sdk:verify  # 对照 SDK 检出复核已提交副本（git HEAD + SHA-256 + 上游新鲜度门禁）
npm run sync:sdk:gate  # sync:sdk:verify + build——部署前的发布门禁
npm run build      # sync:sdk:check + 类型检查 + 生产构建（输出 dist/）
npm run preview    # 本地预览构建产物 http://localhost:4173
```

构建要求**零警告、零错误**；React、glisse、qrcode 已拆分为独立 vendor chunk。

`sync:sdk:from-sdk` 期望 SDK 仓库以兄弟目录检出（`../popopx-embedded/generated/web-manifest.json`），可用 `--manifest PATH` / `--out PATH` 覆盖两端。导入要求清单与上游 `HEAD` 逐字节一致，并把完整提交与 SHA-256 记入 `src/content/ecosystem-status.json`，同时证明发布提交是 `HEAD` 的祖先。随后 `npm run build` 无需 SDK 树也能通过：离线门禁只读取已提交的清单、状态文件与生成模块。

`sync:sdk:verify` 是门禁的在线一半，需要兄弟 SDK 检出。它对 `public/web-manifest.json` 重新取哈希，在内存中重新推导 `sdk-manifest.ts` 与 `ecosystem-status.json` 并逐字节比对，再核对检出：清单必须仍是 `HEAD` 处提交的那一份、发布提交必须是祖先、硬件矩阵必须钉在实测提交上。SDK `HEAD` 一旦越过已导入的清单，上游新鲜度检查立即失败并输出 `upstream freshness gate failed — re-run \`npm run sync:sdk:from-sdk\` and redeploy`——过期的导入无法静默上线。成功输出以 `sync-from-sdk: release gate ok — SDK 1.2.1 at 28366e4, source HEAD <sha7>, manifest <sha12>…, hardware matrix at 28366e4 (5 boards, 4 phone combinations).` 结尾。

### 目录结构

```text
src/components/   # 导航、Hero、拓扑、优势/对比、PECS、样例/裁剪器、
                  # 快速接入、配对演示、文档阅读器、页脚、代码块、图标、UI 原语
src/content/      # 中英文案、十二章双语文档、共享代码语料与类型契约
src/i18n.tsx      # 语言上下文：无刷新切换、<html lang> / 标题 / 描述同步
public/           # favicon、og.png、robots.txt、sitemap.xml、CNAME、_redirects
```

所有文案由同一 `SiteContent` 类型约束，中英文结构不会漂移；两种语言共享同一份代码语料与技术数字。

### 部署

纯静态 SPA，构建产物为 `dist/`。

- **直连服务器部署（规范路径）**：规范源站 **`https://embedded.popopx.chat`** 是 `popopx.chat` 服务器上的静态目录：

  ```bash
  npm run sync:sdk:verify   # 发布门禁：provenance + 上游新鲜度，需要 ../popopx-embedded
  npm run build
  rsync -avz --delete dist/ root@popopx.chat:/var/www/embedded.popopx.chat/
  ```

  部署前先运行 `sync:sdk:verify`：它覆盖离线 `sync:sdk:check` 看不到的 SDK 发布检查——已提交清单必须是 SDK 检出当前 `HEAD` 处的那一份、记录的发布提交必须是其祖先、`sdk-manifest.ts` / `ecosystem-status.json` 必须逐字节重新推导一致。SDK 已前进时门禁会以 `upstream freshness gate failed — re-run \`npm run sync:sdk:from-sdk\` and redeploy` 停止；重新导入清单、提交，再重复。CI 式用法可执行 `npm run sync:sdk:gate`（verify + build 串联）。

  线上核验：抓取 `index.html`，读取带哈希的 `assets/index-*.js` 文件名，把它的 SHA-256 与本地 `dist/` 副本比对，再在已部署 bundle 中 grep 中英两种语言的新文案（例如 CRC-32 章节标题与传输图例）。GitHub Pages 工作流与 `public/CNAME` 已移除，不再存在第二条需要同步的部署路径。
- **其他静态托管（备选）**：Cloudflare Pages（框架选 Vite，构建命令 `npm run build`，输出目录 `dist`；仓库含 `wrangler.toml`）或 Vercel（`vercel.json` 已固定构建、输出、SPA 重写与缓存）。任选其一都必须在 *Domains* 中绑定 **`embedded.popopx.chat`**，并原样执行 `npm run build`，以保留 `sync:sdk:check` 门禁与 SEO 令牌。

### 工程与合规

- 演练**披露自身边界**：密钥生成、121 字节 0xB8 offer、二进制 PC 凭证（97 字节头 + label + 签名）、所有者/subject/持有性/有效期校验、篡改与过期全部由 Web Crypto 在浏览器内完成。6 步链路（offer → scan → sign → deliver → session → enforce）逐步标注真实/模拟属性：GATT 写入与五态 Auth 读的时序为模拟，会话步骤按 profile 的 Noise XX 单元尺寸（32 / 80 / 48 B）回放而不派生密钥；披露面板把标签页分为真实密码学、真实 PECS 线格式字节、模拟环境与本标签页未演练的内容（Noise 密钥派生、安全元件隔离、CRL 持久化）；不支持 Ed25519 的浏览器会显示明确的不可用状态。
- 芯片与传输状态如实标注：`reference`（UART / POSIX，以及 BLE GATT Mobile Profile v0.3 桥接——仓库内、CI 构建、硬件待测）、`adapter contract`（Wi-Fi 局域网、CAN-FD——需集成）或 `planned`；Zephyr 定位为互补而非替代。规模化为编译期宏配置，无按设备授权费，不虚构认证结论。
- 无障碍：拓扑节点可键盘操作、跳过导航链接、焦点环、ARIA tab/panel、`prefers-reduced-motion` 降级、语义化表格与控件标签。
- **POPOPX Embedded SDK** 采用 **MIT** 许可证（见 [SDK 仓库](https://github.com/popopx-chat/popopx-embedded)）；**本仓库站点源码**采用 **AGPL-3.0-only**（见 [`LICENSE`](./LICENSE)），两者互相独立。`glisse` 为 MIT，Vite / React / Tailwind CSS / `qrcode` 各自遵循其许可证。
