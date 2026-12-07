import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SDK_MANIFEST } from "./src/content/generated/sdk-manifest.ts";

const V = SDK_MANIFEST.sdk.version;

function sdkSeoPlugin(): Plugin {
  const tokens: Record<string, string> = {
    "%SDK_VERSION%": V,
    "%SDK_TITLE%": `POPOPX Embedded — PECS v${V} embedded identity and direct D2D networking SDK`,
    "%SDK_DESCRIPTION%":
      `MIT-licensed C11 SDK for local-first device identity and secure networking: Ed25519 device identities, Noise XX sessions, owner-signed authorization and direct device-to-device links. Reference builds for ESP32-S3, STM32, nRF52840, RP2040 and POSIX; BLE, Wi-Fi LAN and CAN-FD carry whole frames through adapter contracts you implement. No cloud required.`,
    "%SDK_SOCIAL_TITLE%": `POPOPX Embedded — PECS v${V} embedded identity and secure networking`,
    "%SDK_SOCIAL_DESCRIPTION%":
      `PECS v${V}: Ed25519 device identity, Noise-encrypted direct links, owner-signed authorization and a three-tier transport model — local-first, zero cloud, user-owned.`,
    "%SDK_TWITTER_DESCRIPTION%":
      `Free. Local-first. Zero cloud. User-owned. PECS v${V} wire contract, five board budgets and a 15-minute quickstart.`,
  };
  return {
    name: "popopx-sdk-seo",
    transformIndexHtml(html) {
      let out = html;
      for (const [token, value] of Object.entries(tokens)) out = out.replaceAll(token, value);
      return out;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sdkSeoPlugin()],
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    target: "es2022",
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: "vendor-glisse",
              test: /node_modules[\\/]glisse[\\/]/,
            },
            {
              name: "vendor-qrcode",
              test: /node_modules[\\/](qrcode|dijkstrajs|pngjs|encode-utf8)[\\/]/,
            },
            {
              name: "content-docs",
              test: /src[\\/]content[\\/]docs-(en|zh)\.ts/,
            },
          ],
        },
      },
    },
  },
});
