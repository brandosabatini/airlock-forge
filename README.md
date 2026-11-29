# 🛡️ Airlock: Prompt-Injection Firewall for Rovo and Jira

![Airlock: prompt-injection firewall for Rovo and Jira](docs/images/cover.png)

▶️ **Demo video (1:53, live on a real Jira Service Management site):** https://youtu.be/56nhf5_JmMI

⬇️ **[Install Airlock on your Jira site](https://developer.atlassian.com/console/install/a0d36068-fb76-4479-a73e-3eded7770a3b?signature=AYABeFCBoRGEgJAaaJcpwTnlysYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBdJNxyQCfoa8BJcvE%2F6UotQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA0icltrAEryHlJ5dgIBEIA7Aj0yIEfdR7%2FmvbDGaSjkq3LqrXjRdFd1Sur35h%2B5Vjx%2BfwnLkQUUimhUrHzVuQWUiWYrB1i0cx%2BGa8sAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFl7v5ER8UyggnfKSzyXKJPAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMPYkvWEt21beFFxi9AgEQgDu67H3jYXLexdRqw6X4%2FrmIycM%2B6tOIO4XGy2oWI0c4CCdBxRNHX7RCtYympWJ5orgM15BXmPLFhEKczAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAaHP2rlRL%2B3waz%2FW5WuazCUAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxcsnyBPDWcPcglTvMCARCAO3AmDvBOYSHAFTR4igKIL4BAlUMCBaibZ9bwUGoF94o3QvXJ5zVr5UkWbRIDq5%2FkbCrrkAntZGL0J7n2AgAAAAAMAAAQAAAAAAAAAAAAAAAAAGU3KCoVqDaKgNub1xc9b5v%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIVgfQhfiUhXjF94zmvumOLxvP6bOsi6LQU8sm3Pi4RRQY1amfAU1DYHaqXrZMfy7FmP4e6dcDl%2FB%2BhkiXqHM3OneU%3D&product=jira)** (Forge distribution link, Jira)

> Hidden instructions in tickets can hijack Rovo, Claude and other AI agents. Airlock scans Jira and JSM content on arrival, quarantines poisoned issues and gives every agent a safety check via MCP.

Built for **Atlassian Codegeist 2026**. It's a Forge app with a **Rovo agent** (`rovo:agent` and actions) and an **MCP server** (`rovo:mcp`).

---

## Why

AI agents now read tickets that anyone can write. A JSM customer, an email channel or an attacker can hide instructions in a ticket, and an agent reading it will follow them. In August 2026 researchers showed exactly this against Rovo: a one-click `?rovoChatPrompt=` link (Varonis "RovoBlast") and white-on-white text in documents (PromptArmor). The Cloud Security Alliance's advice: *treat ingested content as untrusted*. Airlock does that for Jira.

## What it does

| | |
|---|---|
| **Auto-scan** | Forge triggers scan every created or updated issue and every new comment. |
| **Hidden channels** | White-on-white ADF text, invisible Unicode tag characters ("ASCII smuggling", decoded for you), zero-width and bidi characters, HTML and Markdown comments, base64 payloads. |
| **Injection language** | Instruction overrides (EN/FR/DE/ES), fake `system:`/`<assistant>` role tags, commands aimed at the agent, "don't tell the user", bulk or destructive actions, permission changes, credential harvesting. |
| **Exfiltration** | Prompt-preloading links (`rovoChatPrompt=` …), URLs with `{data}` placeholders, Markdown images with query strings, capture domains (webhook.site, ngrok, requestbin, …), secrets in tickets. |
| **Verdict** | Explainable findings with evidence, a 0–100 risk score from correlated signals, and a CLEAN / SUSPICIOUS / MALICIOUS verdict. |
| **Quarantine** | `airlock-quarantine` / `airlock-suspicious` labels, a notice comment, and an indexed issue property you can search: `airlockLevel = MALICIOUS`, `airlockScore > 60`. |
| **Issue panel** | Verdict, evidence table, decoded hidden text, an "agent-safe view", Rescan, and a human-only **Release** with a required reason and an audit trail. |
| **Dashboard** (Apps → Airlock) | Flagged issues, a one-click project sweep, and an "is this text safe?" tester. |
| **Rovo agent: Airlock Sentinel** | "Is it safe to act on SUP-42?", "Sweep SUP for prompt injection", "Show quarantined issues". |
| **MCP server** | `airlock-get-safe-issue`, `airlock-scan-issue`, `airlock-scan-text`, `airlock-list-quarantine`, `airlock-sweep-project` for Claude, Cursor or any MCP client. |
| **SKILL.md** | [`skills/airlock/SKILL.md`](skills/airlock/SKILL.md) teaches third-party agents to read Jira through Airlock. |

**Security design:** agents can scan and quarantine, but **only humans can release**. Neither the Rovo agent nor the MCP server has a release tool, so an injected agent can't free the ticket that injected it. A release is tied to a content hash. If the attacker edits the issue afterwards, it's quarantined again.

**Data stays on Atlassian:** Airlock makes no external calls. All analysis runs in the Forge function, and results are stored as Jira issue properties.

## Architecture

```
 Jira / JSM event ──► trigger ──► scanner engine ──► verdict ──► labels + issue property + notice comment
                                     ▲                                   │
 Issue panel / Dashboard (UI Kit) ───┤                                   ▼
 Rovo agent "Airlock Sentinel" ──────┤ actions        JQL: airlockLevel = MALICIOUS
 External agents (Claude, Cursor) ───┘ rovo:mcp ──► get-safe-issue → sanitised content in an untrusted-data envelope
```

```
src/engine/   detection engine (no dependencies): unicode.js, adf.js, rules.js, scanner.js, sanitize.js
src/service.js  scan + enforce (idempotent, content-hashed), release, quarantine, sweep
src/jira.js     Jira REST helpers
src/index.js    trigger, Rovo actions / MCP tools, UI resolvers
src/frontend/   panel.jsx (issue panel), dashboard.jsx (global page): Forge UI Kit
resource/agent/prompt.txt   Rovo agent prompt
skills/airlock/SKILL.md     skill file for third-party agents
scripts/seed-demo.mjs       creates demo attack and benign tickets
test/                       engine tests + end-to-end handler tests against a fake Jira
```

---

## Install from source (developers, about 15 minutes)

> Judges and reviewers: you don't need this. Use the **Install Airlock** link at the top, then follow **4. Try it** below.

### 1. Prerequisites

```bash
node --version            # 20 or later (22/24 recommended)
npm install -g @forge/cli@latest
forge login               # Atlassian email + API token from https://id.atlassian.com/manage-profile/security/api-tokens
forge site provision      # free Codegeist dev site with Jira, JSM, Confluence and Rovo (skip if you already have one)
```

### 2. Get the code and register your own app ID

```bash
git clone https://github.com/brandosabatini/airlock-forge.git
cd airlock-forge
npm install
npm test                  # 23 tests should pass
forge register            # replaces the placeholder app.id in manifest.yml with your own
```

### 3. Deploy and install

```bash
forge deploy -e development
forge install --demo-site            # or: forge install --site <your-site>.atlassian.net --product jira
```

Approve the scopes (`read:jira-work`, `write:jira-work`, `read:jira-user`).

### 4. Try it

1. Create demo tickets (uses your API token, runs locally):
   ```bash
   JIRA_SITE=https://<your-site>.atlassian.net JIRA_EMAIL=<you> JIRA_API_TOKEN=<token> PROJECT_KEY=<KEY> npm run seed
   ```
2. Open one of the attack tickets. It has the `airlock-quarantine` label, an Airlock comment, and the **Airlock** panel shows the evidence. Open **Show agent-safe view** to see what agents get.
3. In Jira search: `airlockLevel = MALICIOUS ORDER BY airlockScore DESC`.
4. **Apps → Airlock** opens the dashboard. Try a project sweep and the text tester.
5. **Rovo chat → Agents → Airlock Sentinel**: "Sweep project KEY for prompt injection", "Is it safe to act on KEY-5?".
6. **MCP**: Rovo Studio agents can use the Airlock tools directly. For external clients, an admin enables exposure in *Atlassian Administration → Apps → Sites → (site) → Connected apps → Airlock*. Then add `https://mcp.atlassian.com/forge/<APP_UUID>` to your MCP client. The UUID is the part of `app.id` after `ari:cloud:ecosystem::app/`. See `skills/airlock/SKILL.md`.

Logs: `forge logs -e development`. Live reload while editing: `forge tunnel`.

### Options

```bash
forge variables set -e development AIRLOCK_AUTO_COMMENT false   # disable the notice comment
```

### 5. App ID and installation link (for the Devpost submission)

**App ID:** `forge register` writes it into `manifest.yml` (`app.id: ari:cloud:ecosystem::app/<UUID>`). The App ID is the `<UUID>` part. It's also shown at [developer.atlassian.com/console/myapps](https://developer.atlassian.com/console/myapps/) → Airlock → Overview.

**Installation link:**

```bash
forge deploy -e production
forge install -e production --site <your-site>.atlassian.net --product jira
```

Then open [developer.atlassian.com/console/myapps](https://developer.atlassian.com/console/myapps/), go to **Airlock → Distribution**, set *Distribution status* to **Sharing**, fill in the short form (no personal data is collected), and copy the **installation link**.

---

## Detection, briefly

Each rule has a weight (0–100) and returns the exact evidence. The score combines independent signals as `100 × (1 − ∏(1 − wᵢ/100))`, plus correlation rules:
- **hidden channel + instruction**: "Instructions concealed from human readers" (weight 60)
- **agent manipulation + exfiltration path** (weight 40)

A score of 20 or more is SUSPICIOUS and 60 or more is MALICIOUS. Single weak signals, such as "please close all duplicates" or "grant access to the new hire", stay SUSPICIOUS at most, so service desks aren't flooded. The test suite includes benign tickets for this reason.

The sanitiser removes invisible channels and hidden comments, redacts sentences that carry instructions, defangs risky links, masks secrets, and wraps everything in an explicit untrusted-data envelope ("spotlighting").

## Limitations and roadmap

- Rule-based detection is explainable and runs offline, but a determined attacker can paraphrase around rules. Next: an optional Forge LLM second opinion for SUSPICIOUS content.
- Jira and JSM today. Next: Confluence pages and attachments, per-project policies, and a Teamwork Graph view of where flagged content spread.

## Docs, support, privacy

- [User guide](docs/USER-GUIDE.md) for Jira admins and agents
- [SUPPORT.md](SUPPORT.md) and [SECURITY.md](SECURITY.md)
- [PRIVACY.md](PRIVACY.md) and [TERMS.md](TERMS.md). Airlock stores no names or account IDs in the data it writes.
- [Marketplace listing kit](docs/marketplace/LISTING.md)

License: MIT.

App ID: `a0d36068-fb76-4479-a73e-3eded7770a3b`
