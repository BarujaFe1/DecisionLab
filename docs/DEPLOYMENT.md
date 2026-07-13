# Deployment — DecisionLab

## Live demo

- Primary public URL: https://decision-lab-demo.vercel.app
- GitHub homepage field points to the same URL
- Project on Vercel: `decision-lab` with **Root Directory = `apps/web`**

> Note: `decision-lab.vercel.app` may be unavailable/occupied on the Vercel platform. Use the `-demo` alias.

## Deploy steps

1. Push to `main` (Git integration) **or**
2. From repo root (with Vercel CLI logged in):

```bash
vercel --prod --yes
```

Ensure project settings:

- Framework: Next.js
- Root Directory: `apps/web`
- Install: `npm install`
- Build: `npm run build`
- SSO deployment protection: **off** for public portfolio demos

## Environment

Public demo needs **no secrets**. Optional local:

```bash
# apps/web/.env.local (gitignored)
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

The live lab does not call the Python API; `NEXT_PUBLIC_API_URL` is only relevant if you wire the UI back to FastAPI.

## Local parity

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000
