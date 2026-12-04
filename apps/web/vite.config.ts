import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Development only: forward API calls to FastAPI and attach the local demo token
// inside the Vite server. The token is not bundled into browser JavaScript.
export default defineConfig(({ mode }) => {
  const local = loadEnv(mode, ".", "NODICA_");
  const token = local.NODICA_DEMO_TOKEN;
  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: "127.0.0.1",
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8000",
          changeOrigin: true,
          configure(proxy) {
            proxy.on("proxyReq", (request) => {
              if (token) request.setHeader("X-Nodica-Demo-Token", token);
            });
          },
        },
      },
    },
  };
});
