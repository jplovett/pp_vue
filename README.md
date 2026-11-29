# pp_vue

Vue 3 + Vite + TypeScript single-page app for Power Pages (personal environment).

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
| `vite.config.ts` | Proxies `/_api` and `/_layout` to `VITE_SITE_URL` in dev. Fixes output names to `assets/index-*`, `assets/chunk-*` and `assets/*.css`. |
| `powerpages.config.json` | Code-site config. Keep `bundleFilePatterns` in sync with the output names in `vite.config.ts`. |

## Not yet verified against Microsoft docs

The fields in `powerpages.config.json` and the anti-forgery token endpoint come from memory. Check them against the
[code sites docs](https://learn.microsoft.com/power-pages/configure/create-code-sites), or let `pac pages upload-code-site`
or the Power Pages plugin's `/create-site` generate the config, before the first deploy.

Local `/_api` calls through the proxy run as an anonymous user. They only work for tables whose permissions allow
anonymous access, until local auth is set up.
