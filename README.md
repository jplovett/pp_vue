# pp_vue

Vue 3 + Vite + TypeScript single-page app for Power Pages (personal environment).

To set up Claude Code with the Power Pages plugin and the Dataverse MCP server, see [SETUP.md](SETUP.md).

## Get started

```bash
npm install
cp env.example .env.local   # set VITE_SITE_URL to your site
npm run dev
```

`npm run build` writes the site to `dist/`.

## Layout

| Path | Purpose |
| --- | --- |
| `src/router/index.ts` | Vue Router with web history. Power Pages serves the root page on a refresh, so deep links resolve on the client. A catch-all route handles unknown paths. |
| `src/api/webApi.ts` | Helper for `/_api/...` calls. Adds the `__RequestVerificationToken` header (from `/_layout/tokenhtml`) on writes. |
| `vite.config.ts` | Proxies `/_api` and `/_layout` to `VITE_SITE_URL` in dev. Fixes output names to `index-*.js`, `index-*.css` and `chunk-*.js` (under `dist/assets/`). |
| `powerpages.config.json` | Code-site config. Keep `bundleFilePatterns` in sync with the output names in `vite.config.ts`. |

## Deploy

```powershell
npm run build
pac pages upload-code-site --rootPath .
```

`upload-code-site` reads `siteName`, `compiledPath` and `defaultLandingPage` from `powerpages.config.json`. Before
uploading, it deletes web files that match `bundleFilePatterns`, which removes stale hashed bundles.

After the first upload, the site is listed under **Inactive sites** in [Power Pages](https://make.powerpages.microsoft.com/).
Select **Reactivate**. Later uploads update the active site automatically.

Prerequisites: PAC CLI 1.44.x or later, site version 9.7.4.x or later, and `js` removed from **Blocked Attachments** in
the environment's Privacy + Security settings.

Source: [Create and deploy a single-page application in Power Pages](https://learn.microsoft.com/power-pages/configure/create-code-sites).

## Local dev limits

Local `/_api` calls through the proxy run as an anonymous user, so they only work for tables whose permissions allow
anonymous access. Microsoft's documented route for authenticated localhost calls uses ADAL.js with Entra v1 bearer
tokens. ADAL is retired, so it isn't set up here.
