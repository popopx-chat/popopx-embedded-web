# POPOPX Embedded — `embedded.popopx.chat`

Official portal and developer documentation for **POPOPX Embedded**, the cross-platform embedded identity and secure networking SDK.

> Cross-Platform Embedded Identity & Secure Networking SDK — Free. Local-First. Zero Cloud. User-Owned.

**English** · [简体中文](#简体中文)

---

## English

### What this site is

A bilingual (English / 简体中文) product portal and documentation center covering:

- **Three roles, not three tiers** — owner identity wallet → **optional** local Edge relay → device nodes, with an interactive topology for Direct D2D, relay forwarding and phone-signed authorization. The Edge is never a trust anchor.
- **Capabilities & comparison** — Ed25519 identity, `Noise_XX_25519_ChaChaPoly_SHA256` sessions, PC credentials, signed CRLs, 34-byte D2D frames and a 64-frame replay window; direct device-to-device links (Wi-Fi / BLE / UART / CAN), bounded 8 KiB RX ring, no cloud requirement.
- **PECS v1.2** — Core vs Core+Router build shapes, the frozen 34-byte frame, 32/80/48-byte Noise messages, 97-byte identity bind, PC credential, PR revocation list, pairing offer, session deadlines and rekey, multi-publisher OTA with progress callbacks, route adverts, layered architecture and a silicon status matrix.
- **Hardware examples** — in-tree, CI-built firmware for ESP32-S3 (ESP-IDF), STM32F407/H563 (CMSIS), nRF52840 (Zephyr) and RP2040 (Pico SDK), plus a Direct D2D seal/open example and an interactive PECS budget generator.
- **Quickstart & provisioning demo** — the five-step `popopx.h` flow (init, pair, connect, publish, poll), ESP-IDF / STM32 / Zephyr build guides, and a **real in-browser Ed25519 demo**: a 0xB8 pairing offer and a binary PC credential are signed with Web Crypto, verified against issuer, subject, possession and validity-window checks, then tampered or expired on demand. Keys never leave the tab.
- **Documentation center** — six chapters: architecture whitepaper, PECS v1.2 wire format, C API and integration, security model and storage, the mobile profile (BLE GATT / UART pairing and revocation with POPOPX Chat), benchmarks and platform notes.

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
npm run build      # typecheck + production build to dist/
npm run preview    # preview the build on http://localhost:4173
```

The build must finish with **zero warnings and zero errors**. Vendor code is split into `vendor-react`, `vendor-glisse` and `vendor-qrcode` chunks to stay under the size warning threshold.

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

#### Cloudflare Pages

1. Connect the `popopx-chat/popopx-embedded-web` repository.
2. Framework preset: **Vite**; build command `npm run build`; output directory `dist`.
3. `wrangler.toml` is included (`pages_build_output_dir = "dist"`). You can also deploy with `npx wrangler pages deploy dist`.
4. Add the custom domain **`embedded.popopx.chat`** in *Pages → Custom domains*. Cloudflare creates the DNS record automatically when the zone is on the same account.

#### Vercel

1. Import the repository; `vercel.json` pins the Vite framework, build command and `dist` output, with an SPA rewrite and immutable asset caching.
2. Add **`embedded.popopx.chat`** under *Project → Settings → Domains* and point DNS as instructed (`CNAME` to `cname.vercel-dns.com`).

#### GitHub Pages

- `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`.
- Enable *Settings → Pages → Source: GitHub Actions* once.
- `public/CNAME` binds **`embedded.popopx.chat`**; configure the DNS record (`CNAME embedded.popopx.chat → <user>.github.io`) at your DNS provider.

### Engineering notes

- **Nothing is mocked in the provisioning demo.** Ed25519 keygen, the 121-byte 0xB8 offer, the binary PC credential (97-byte header + label + signature), ownership, possession and validity-window checks, tampering and expiry are computed with Web Crypto in the browser. Browsers without Ed25519 support get an explicit "unsupported" state.
- Technical claims on the site are intentionally scoped: board targets are labelled `reference` (in-tree, CI-built) or `planned`, and Zephyr is presented as complementary rather than replaced.
- Accessibility: keyboard-operable topology nodes, skip link, focus-visible rings, ARIA tab/panel wiring, `prefers-reduced-motion` fallbacks, semantic tables and labels on all controls.

### License

The **POPOPX Embedded SDK** is licensed **MIT** (see the [SDK repository](https://github.com/popopx-chat/popopx-embedded)). The **website source in this repository** is licensed **AGPL-3.0-only** (see [`LICENSE`](./LICENSE)); the two licenses are independent. `glisse` is MIT-licensed; Vite, React, Tailwind CSS and `qrcode` retain their own licenses.

---

## 简体中文

### 站点定位

**POPOPX Embedded** 的官方门户与开发者文档站，中英双语，覆盖：

- **三种角色，而非三个层级** — 所有者身份钱包 → **可选**本地 Edge 中继 → 设备节点；交互式拓扑覆盖 Direct D2D、中继转发与手机签名授权。Edge 永远不是信任锚。
- **核心优势与对比矩阵** — Ed25519 身份、`Noise_XX_25519_ChaChaPoly_SHA256` 会话、PC 凭证、签名 CRL、34 字节 D2D 帧与 64 帧重放窗口；Wi-Fi / BLE / UART / CAN 设备直连、8 KiB 有界接收环、不依赖云端。
- **PECS v1.2** — Core 与 Core+Router 两种构建形态、冻结的 34 字节帧、32/80/48 字节 Noise 消息、97 字节身份 bind、PC 凭证、PR 撤销列表、配对 offer、会话期限与 rekey、带进度回调的多发布者 OTA、路由通告、分层架构与芯片状态矩阵。
- **实战硬件样例** — 仓库内、由 CI 构建的 ESP32-S3（ESP-IDF）、STM32F407/H563（CMSIS）、nRF52840（Zephyr）与 RP2040（Pico SDK）固件示例，附 Direct D2D 密封/解封示例与交互式 PECS 预算生成器。
- **快速接入与配对授权演示** — `popopx.h` 五步流程（init、pair、connect、publish、poll）、ESP-IDF / STM32 / Zephyr 构建指南，以及**真实运行的浏览器内 Ed25519 演示**：Web Crypto 签名 0xB8 配对 offer 与二进制 PC 凭证，执行签发者、subject、持有性与有效期四项校验，并可现场篡改或过期。私钥始终只存在于当前标签页。
- **文档中心** — 六章：架构白皮书、PECS v1.2 线格式、C API 与集成、安全模型与存储、移动端档案（与 POPOPX Chat 的 BLE GATT / UART 配对与撤销闭环）、基准与平台说明。

### 技术栈

Vite 8（Rolldown）+ React 19 + TypeScript 7（strict）+ Tailwind CSS 4（`@theme` 设计令牌）+ [`glisse`](https://github.com/0kzh/glisse)（iOS 26 Liquid Glass）。强制深色主题、品牌靛蓝 `#5856D6` / `#7D7AFF`、环境渐变与玻璃拟态、滚动揭示、滚动监听导航，以及基于 hash 的深链（无需路由库）。

### 常用命令

需要 Node.js ≥ 22.12。

```bash
npm install        # 安装依赖
npm run dev        # 开发服务器 http://localhost:5173
npm run typecheck  # 类型检查（tsc --noEmit）
npm run build      # 类型检查 + 生产构建（输出 dist/）
npm run preview    # 本地预览构建产物 http://localhost:4173
```

构建要求**零警告、零错误**；React、glisse、qrcode 已拆分为独立 vendor chunk。

### 目录结构

```text
src/components/   # 导航、Hero、拓扑、优势/对比、PECS、样例/裁剪器、
                  # 快速接入、配对演示、文档阅读器、页脚、代码块、图标、UI 原语
src/content/      # 中英文案、六章双语文档、共享代码语料与类型契约
src/i18n.tsx      # 语言上下文：无刷新切换、<html lang> / 标题 / 描述同步
public/           # favicon、og.png、robots.txt、sitemap.xml、CNAME、_redirects
```

所有文案由同一 `SiteContent` 类型约束，中英文结构不会漂移；两种语言共享同一份代码语料与技术数字。

### 部署

纯静态 SPA，构建产物为 `dist/`。

- **Cloudflare Pages**：连接仓库，框架选 Vite，构建命令 `npm run build`，输出目录 `dist`；仓库已含 `wrangler.toml`。在 *Pages → Custom domains* 绑定 **`embedded.popopx.chat`**。
- **Vercel**：导入仓库即可，`vercel.json` 已固定框架、构建命令、输出目录、SPA 重写与静态资源缓存；在 *Settings → Domains* 添加 **`embedded.popopx.chat`**。
- **GitHub Pages**：`.github/workflows/deploy.yml` 会在每次推送到 `main` 时构建并发布；首次需在 *Settings → Pages* 选择 **GitHub Actions**。`public/CNAME` 绑定域名，DNS 添加 `CNAME embedded.popopx.chat → <user>.github.io`。

### 工程与合规

- 配对授权演示**没有任何模拟数据**：密钥生成、121 字节 0xB8 offer、二进制 PC 凭证（97 字节头 + label + 签名）、所有者/subject/持有性/有效期校验、篡改与过期全部由 Web Crypto 在浏览器内完成；不支持 Ed25519 的浏览器会显示明确的不可用状态。
- 芯片支持状态标注为 `reference`（仓库内、CI 构建）或 `planned`；Zephyr 定位为互补而非替代，不虚构认证结论。
- 无障碍：拓扑节点可键盘操作、跳过导航链接、焦点环、ARIA tab/panel、`prefers-reduced-motion` 降级、语义化表格与控件标签。
- **POPOPX Embedded SDK** 采用 **MIT** 许可证（见 [SDK 仓库](https://github.com/popopx-chat/popopx-embedded)）；**本仓库站点源码**采用 **AGPL-3.0-only**（见 [`LICENSE`](./LICENSE)），两者互相独立。`glisse` 为 MIT，Vite / React / Tailwind CSS / `qrcode` 各自遵循其许可证。
