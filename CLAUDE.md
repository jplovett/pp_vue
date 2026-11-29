# Power Pages Vue SPA — project brief

## Context
- Personal Power Platform environment (NOT the client's GCC tenant). Never point pac/az at a GCC environment from this folder.
- Framework: **Vue 3 + Vite + TypeScript**, built with the Microsoft Power Pages plugin (`power-pages@power-platform-skills`).
- Source repo: `github.com/jplovett/pp_vue` (public: never commit anything sensitive). Power Platform Git integration doesn't support SPA sites, so GitHub is the only real source control.

## Rules for Claude Code in this folder
- Before any deploy: run `pac auth list` and confirm the active (*) profile is the personal environment.
- Commit to git after each plugin skill finishes (`/create-site`, `/setup-datamodel`, `/setup-auth`, `/deploy-site`), with a clear message.
- Never commit `node_modules/`, `dist/`, `.env*`, or anything holding tokens or keys.
- Keep `powerpages.config.json` `bundleFilePatterns` in sync with the Vite output names so stale hashed bundles get cleaned up on upload.
- Vue Router: a server-side refresh always serves the root page, so deep links must resolve on the client side.
- Data access goes through the Power Pages Web API (`/_api/...`). Every table used needs table permissions and web roles, and Web API site settings enabled.
- Local dev: proxy `/_api` to the site URL in `vite.config.ts` to avoid CORS.
- Don't suggest deprecated features. If Microsoft docs call for something legacy (e.g. ADAL for localhost bearer auth), say so and flag it.
