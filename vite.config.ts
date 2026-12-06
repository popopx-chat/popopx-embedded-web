import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
          ],
        },
      },
    },
  },
});
