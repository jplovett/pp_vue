# Power Platform dev setup for Claude Code

How to set up Claude Code on a Windows machine to build Power Pages sites and work with Dataverse.
Every step runs on your own machine. A cloud Claude session can't do the interactive sign-ins or run `pac` against your tenant.

Checked against Microsoft Learn on 2026-12-02. Products change, so follow the linked docs if a step no longer matches.

## Prerequisites

- Claude Code (CLI or desktop app) running locally.
- Node.js 18 or later.
- Power Platform CLI (`pac`). The quick installer below installs it if it's missing.
- Admin rights in the dev tenant and in the target environment. Never point this setup at a client or GCC tenant.
- PowerShell allowed to run local scripts. If `npm` fails with "running scripts is disabled", run:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```

## 1. Power Pages plugin for Claude Code

The plugin provides the site-building skills: `/create-site`, `/deploy-site`, `/activate-site`, `/setup-datamodel`,
`/add-sample-data`, `/integrate-webapi`, `/setup-auth`, `/create-webroles`, `/add-server-logic`, `/add-cloud-flow`,
`/integrate-backend` and `/security-review`.

**Option A: quick installer.** It installs `pac` if needed, adds all Power Platform plugins and turns on auto-update. Run it in PowerShell:

```powershell
iwr https://raw.githubusercontent.com/microsoft/power-platform-skills/main/scripts/install.js -OutFile install.js; node install.js; del install.js
```

**Option B: Power Pages plugin only.** Run these inside Claude Code:

```
/plugin marketplace add microsoft/power-platform-skills
/plugin install power-pages@power-platform-skills
```

Restart Claude Code afterwards. To turn on auto-update later, open `/plugin`, go to **Marketplaces**, choose `power-platform-skills` and turn it on.

Source: [Get started with the Power Pages plugin for GitHub Copilot CLI and Claude Code](https://learn.microsoft.com/power-pages/configure/create-code-site-using-claude-code)

## 2. Dataverse MCP server

Lets Claude list, describe, query and change Dataverse tables. It uses the local proxy from the `@microsoft/dataverse` npm package.

1. **Admin consent, once per tenant.** Open this URL with your tenant ID filled in, sign in as a tenant admin, and accept:
   `https://login.microsoftonline.com/{tenant-id}/adminconsent?client_id=0c412cc3-0dd6-449b-987f-05b053db9457`
2. **Allow MCP clients.** In the [Power Platform admin center](https://admin.powerplatform.microsoft.com/), go to **Manage** → **Environments** → your environment → **Settings** → **Product** → **Features** → **Dataverse Model Context Protocol**. Turn on **Allow MCP clients to interact with Dataverse MCP server**.
3. **Enable the Dataverse CLI client.** In the same place, select **Advanced Settings**, set **Dataverse CLI** (app ID `0c412cc3-0dd6-449b-987f-05b053db9457`) to **Is Enabled = Yes**, then **Save & Close**. If it isn't listed, add a client entry with that app ID and enable it.
4. **Get the environment's Dataverse URL**, which looks like `https://<org>.crm.dynamics.com`:
   ```powershell
   pac org who
   ```
5. **Add the server to Claude Code:**
   ```powershell
   claude mcp add dataverse -t stdio -- npx -y @microsoft/dataverse mcp https://<org>.crm.dynamics.com
   ```
   To use the preview endpoint instead, append `--preview`. The preview endpoint must also be enabled in the environment.
6. Restart Claude Code and sign in when prompted. Test it by asking: *show me the tables in Dataverse*.

Source: [Connect to Dataverse with MCP in non-Microsoft clients](https://learn.microsoft.com/power-apps/maker/data-platform/data-platform-mcp-other-clients)

## 3. Microsoft Learn docs (optional)

The Microsoft Learn docs plugin gives Claude current Microsoft documentation. Install it from Claude Code's plugin
marketplace if it isn't already installed, so answers can be checked against the docs instead of memory.

## 4. Build a site

1. Start Claude Code in a **new, empty folder**, for example `C:\dev\pp-site`, and copy this repo's `CLAUDE.md` into it.
2. Confirm the active `pac` profile is the personal dev environment:
   ```powershell
   pac auth list
   ```
3. Run `/create-site`, then `/deploy-site` (and `/activate-site` if the site isn't live yet).
4. Add data, then auth: `/setup-datamodel` → `/integrate-webapi` → `/setup-auth`.
5. Run `/security-review` before anyone else uses the site.

## Lessons from the first attempt

- Uploading a Vue build with `pac pages upload-code-site` into a site that had been created from the Blank (design studio)
  template didn't produce a working site. The record stayed **Single Page Application: No**, and every URL returned
  "Page Not Found". A fresh upload under a new name made a new record, but that site didn't render either.
- `pac` writes `.powerpages-site/` into the project, and its `website.yml` ties later uploads to that website record.
  The folder also contains site settings that can hold secrets, so it's git-ignored in this repo.
- Two leftover sites in the PowerDev environment, `pp-vue-spa` (`abdevpp.powerappsportals.com`) and `pp-vue-code`, can be
  deactivated or deleted once the plugin-built site works.
