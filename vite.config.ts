import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";
import vinext from "vinext";

export default defineConfig({
  define: { __BUILD_HAS_INQUIRY_RECIPIENT__: Boolean(process.env.INQUIRY_EMAIL_TO?.trim()) },
  plugins: [
    vinext(),
    cloudflare({
      config: { main: "./worker/index.ts" },
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      inspectorPort: false,
    }),
  ],
});
