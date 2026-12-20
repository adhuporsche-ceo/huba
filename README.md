# The Inkline Editorial

Static, frontend-only editorial site for CSE articles, event reports, and campus stories. Articles and events are bundled with the site; no server or environment variables are required.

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

Import this repository as a Vite project. The included `vercel.json` configures the build command and `dist` output directory. The deployed site is static and has no authentication, publishing, comments, moderation, newsletter, or other server-backed actions.
