# POPOPX Embedded — `embedded.popopx.chat`

Official portal and developer documentation for **POPOPX Embedded**, the cross-platform embedded identity and secure networking SDK.

> Cross-Platform Embedded Identity & Secure Networking SDK — Free. Local-First. Zero Cloud. User-Owned.

**English** · [简体中文](#简体中文)

---

## English

### What this site is

A bilingual (English / 简体中文) product portal and documentation center covering:

- **Three-layer trust model** — phone identity wallet → POPOPX Edge verifier → device nodes, with an interactive topology that plays the `Noise_XX_25519 + ChaCha20-Poly1305` handshake and the `POPOPX_AUTHORIZATION` signed-grant flow.
- **Capabilities & comparison** — Ed25519 identity, end-to-end encryption with replay protection, phone-local signing with CRL, direct device-to-device links (Wi-Fi / BLE / UART / CAN), offline queueing, zero cloud; objective matrix against ESP-MQTT, AWS IoT Core, ThingsBoard and Zephyr.
- **PECS v1.0** — the `PECS-Lite` / `PECS-Full` profiles, layered architecture (C API → C11 core → OS adapters → silicon families), envelope budgets and chip support table.
- **Hardware examples** — ESP32-S3 thermostat, STM32H5 motor controller, ESP32 ↔ STM32 offline D2D link, ARM64 edge gateway, plus an interactive resource-budget macro previewer.
- **Quickstart & provisioning demo** — the four-call C API, ESP-IDF / STM32Cube / CMake integration guides, and a **real in-browser Ed25519 demo**: device and owner keypairs are generated with Web Crypto, the authorization grant is canonically serialized, signed, verified against four checks, tampered with, and revoked through a signed CRL. Keys never leave the tab.
- **Documentation center** — five chapters: architecture whitepaper, PECS conformance specification, C / Rust API reference, cryptography & secure-storage guide, troubleshooting & benchmarks.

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

- **Nothing is mocked in the provisioning demo.** Ed25519 keygen, raw public-key export, SHA-256 device-ID derivation (Crockford base32), canonical (sorted-key) JSON, signature verification, possession challenge and signed CRL are all computed with Web Crypto in the browser. Browsers without Ed25519 support get an explicit "unsupported" state.
- Technical claims on the site are intentionally scoped: silicon support is labelled `reference`, `guide` or `planned`, and Zephyr is presented as complementary rather than replaced.
- Accessibility: keyboard-operable topology nodes, skip link, focus-visible rings, ARIA tab/panel wiring, `prefers-reduced-motion` fallbacks, semantic tables and labels on all controls.

### License

The site source in this repository is licensed **AGPL-3.0-only** (see [`LICENSE`](./LICENSE)). `glisse` is MIT-licensed; Vite, React, Tailwind CSS and `qrcode` retain their own licenses.

---

## 简体中文

### 站点定位

**POPOPX Embedded** 的官方门户与开发者文档站，中英双语，覆盖：

- **三层信任模型** — 手机身份钱包 → POPOPX Edge 验证层 → 设备节点；可交互拓扑可播放 `Noise_XX_25519 + ChaCha20-Poly1305` 握手与 `POPOPX_AUTHORIZATION` 本地签名授权流程。
- **核心优势与对比矩阵** — Ed25519 身份、端到端加密与防重放、手机本地签名 + CRL、Wi-Fi / BLE / UART / CAN 设备直连、离线队列与恢复、零云端；并与 ESP-MQTT、AWS IoT Core、ThingsBoard、Zephyr 做客观技术维度对比。
- **PECS v1.0** — `PECS-Lite` / `PECS-Full` 规格、统一 C API → 纯 C11 核心 → OS 适配层 → 芯片家族的分层架构、资源包络与芯片支持表。
- **实战硬件样例** — ESP32-S3 温控传感器、STM32H5 电机控制器、ESP32 ↔ STM32 断网 D2D 联动、ARM64 边缘网关，附交互式资源裁剪宏预览器。
- **快速接入与配对授权演示** — 4 步 C API、ESP-IDF / STM32Cube / CMake 集成指南，以及**真实运行的浏览器内 Ed25519 演示**：Web Crypto 生成设备与所有者密钥对，对授权凭证做规范化序列化、签名与四项校验，支持篡改演示与签名 CRL 吊销。私钥始终只存在于当前标签页。
- **文档中心** — 五章：架构白皮书、PECS v1.0 兼容认证规范、C / Rust API 参考、加密与安全存储指南、常见错误排查与资源基准。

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
src/content/      # 中英文案、五章双语文档、共享代码语料与类型契约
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

- 配对授权演示**没有任何模拟数据**：密钥生成、公钥导出、SHA-256 设备 ID（Crockford base32）、排序键规范化 JSON、签名验证、持有性挑战与 CRL 签名全部由 Web Crypto 在浏览器内完成；不支持 Ed25519 的浏览器会显示明确的不可用状态。
- 芯片支持状态标注为 `reference` / `guide` / `planned`；Zephyr 定位为互补而非替代，不虚构认证结论。
- 无障碍：拓扑节点可键盘操作、跳过导航链接、焦点环、ARIA tab/panel、`prefers-reduced-motion` 降级、语义化表格与控件标签。
- 本仓库站点源码采用 **AGPL-3.0-only**（见 [`LICENSE`](./LICENSE)）；`glisse` 为 MIT，Vite / React / Tailwind CSS / `qrcode` 各自遵循其许可证。
