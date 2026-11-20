# NÓDICA Web

React + TypeScript + Vite + Tailwind v4 foundation. The screen is an intentionally limited, accessible pre-MVP workspace that shows real API connectivity and labels unavailable modules. It is not a fully functional onboarding/review application.

```bash
npm install
npm run dev
npm run build
```

Vite proxies `/api` to `http://localhost:8000` locally. `VITE_API_PROXY_TARGET` adjusts the destination in containers. Do not expose secret API keys in Vite environment variables.
