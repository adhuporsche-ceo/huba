# The Inkline Editorial

Frontend-only editorial site for CSE articles, event reports, and campus stories. Backend features are paused; the public showcase runs without environment variables.

## Run locally

Prerequisite: Node.js 20.19+.

```sh
npm install
npm run dev
```

## Validate and preview a production build

```sh
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

Import this repository as a Vite project. The included `vercel.json` configures the build command and `dist` output directory. No environment variables are required for the frontend showcase.

The backend source is retained but is not part of the static Vercel deployment. Enable backend features only after the backend has been approved and deployed.
