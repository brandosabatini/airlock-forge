# Listing Airlock on the Atlassian Marketplace

This is the full checklist for putting Airlock on the Marketplace, with every field ready to paste. Steps marked **(you)** need your Atlassian account, so only you can do them.

Codegeist's "Best Marketplace published app" bonus counts an app that's **submitted for listing**. Approval isn't needed. Submit before **22 December 2026, 9:00 PM Paris time**, then put the review ticket link on Devpost.

## Why there are two copies of the app

Atlassian's docs say that once an app is listed on the Marketplace, it can no longer be shared through the developer console's installation link. The judges use that installation link. So:

- **Airlock** (App ID `a0d36068-fb76-4479-a73e-3eded7770a3b`) stays as it is, for the judges' installation link. Don't link it to a Marketplace listing.
- **Airlock for Jira** is a second registration of the same code, made for the Marketplace (step 2).

---

## Step 1. Become a Marketplace partner (you, about 15 minutes, then a wait)

This is the slow part, so start it first.

1. Open your [Developer Space settings](https://developer.atlassian.com/console/developer-space/b1eaa4bb-8daf-4267-8d1c-7bdaf9e549de).
2. Add a billing account if it asks for one. A free app isn't billed.
3. Rename the space from "brando-dev" to the vendor name customers should see, for example "Brando Sabatini".
4. Select **Make public on Marketplace**, then **Review & publish**, then accept the Marketplace Partner Agreement. **Publishing can't be undone.** The space name and its contact email become public.
5. Complete partner verification. Atlassian sends an identity form through a support ticket: business name, registration or tax number, address. A community report says individuals can answer "sole proprietor" and give a personal tax number.
6. Make sure at least one contact on your partner profile has an [Atlassian Developer Community](https://community.developer.atlassian.com/) account. The approval guidelines require it.

Partner profile text, if asked:

- **Partner name** (40 characters max): `Brando Sabatini`
- **Partner logo:** [`images/logo-144.png`](images/logo-144.png)
- **Partner description** (750 characters max):

```text
Brando Sabatini builds security and operations apps for Atlassian Cloud, drawing on more than ten years in IT operations, data centres and service desks. Apps run on Atlassian Forge, keep customer data on Atlassian and are open source.
```

## Step 2. Register the Marketplace copy (you, about 5 minutes)

On your Fedora machine:

```bash
cd ~/projects/codegeist
git clone https://github.com/brandosabatini/airlock-forge.git airlock-marketplace
cd airlock-marketplace
npm install
forge register            # name it: Airlock for Jira  (this writes a NEW App ID into manifest.yml)
forge deploy -e production
grep "id:" manifest.yml   # send me this new App ID, I'll put it in the user guide
```

Don't `git push` from this folder, because its `manifest.yml` has the Marketplace App ID. To update it later: `git stash && git pull && git stash pop && forge deploy -e production`.

Then open [developer.atlassian.com/console/myapps](https://developer.atlassian.com/console/myapps/), select **Airlock for Jira**, go to **Distribution** and turn on **Sharing**. When asked, use the privacy policy and terms links from step 3.

## Step 3. Create the listing (you paste, about 20 minutes)

In the Marketplace partner portal, create a new **Cloud** app listing, choose **Forge**, and select **Airlock for Jira** from your Developer Space. The exact button names may differ slightly. Then fill in:

### App details

| Field | Value |
|---|---|
| App name (60 max) | `Airlock: Prompt-Injection Firewall for Jira` |
| Payment model | **Free** |
| Hosting | Cloud |
| Product | Jira (it works in Jira Service Management too) |
| Category | **Security** as the main one. Add IT support / service management and AI if they're offered. |
| Keywords, if asked | prompt injection, AI security, Rovo, MCP, quarantine, Jira Service Management |
| Logo (144 × 144) | [`images/logo-144.png`](images/logo-144.png) |
| Banner (1120 × 548) | [`images/banner-1120x548.png`](images/banner-1120x548.png) |
| Video | `https://youtu.be/56nhf5_JmMI` |

**Tagline** (130 max, 108 used):

```text
Stop hidden prompt-injection attacks in Jira tickets before Rovo, Claude or any other AI agent acts on them.
```

**Summary** (250 max, 224 used):

```text
Airlock scans Jira and JSM issues and comments for prompt injection: white-on-white text, invisible Unicode, agent hijack commands and exfiltration links. It quarantines poisoned tickets and gives AI agents a sanitised view.
```

**More details** (1000 max, 965 used):

```text
AI agents now read tickets that anyone can write. A customer, an email channel or an attacker can hide instructions in a ticket, and an agent that reads it may follow them: close tickets, change permissions or send data to an outside URL.

Airlock treats ticket content as untrusted input:
• Scans every new issue, edit and comment automatically
• Finds hidden text: white-on-white, invisible Unicode (decoded for you), zero-width characters, HTML comments, base64
• Spots override commands in 4 languages, fake role tags, exfiltration links and leaked secrets
• Gives each issue a 0-100 risk score and a CLEAN, SUSPICIOUS or MALICIOUS verdict, with the exact evidence
• Quarantines malicious issues with a label, a notice and a JQL-searchable verdict
• Includes a Rovo agent, Airlock Sentinel, and an MCP server, so other agents read sanitised content

Agents can quarantine, but only humans can release. Everything runs on Atlassian, and no data leaves your site.
```

### Highlights (exactly three)

**Highlight 1**

- Title: `Catch what humans can't see`
- Screenshot: [`images/highlight-1-1840x900.png`](images/highlight-1-1840x900.png)
- Cropped screenshot: [`images/highlight-1-cropped-580x330.png`](images/highlight-1-cropped-580x330.png)
- Summary:

```text
Airlock decodes white-on-white text, invisible Unicode, hidden comments and base64, and flags hijack commands, exfiltration links and leaked secrets. Every finding shows the exact evidence.
```

- Caption:

```text
The Airlock issue panel decodes an invisible "ASCII smuggling" payload and explains each finding.
```

**Highlight 2**

- Title: `One safety check for every AI agent`
- Screenshot: [`images/highlight-2-1840x900.png`](images/highlight-2-1840x900.png)
- Cropped screenshot: [`images/highlight-2-cropped-580x330.png`](images/highlight-2-cropped-580x330.png)
- Summary:

```text
Ask the Airlock Sentinel Rovo agent whether a ticket is safe, or sweep a whole project. Claude, Cursor and other MCP clients read issues through Airlock and get sanitised content.
```

- Caption:

```text
A project sweep on the Airlock page, and Airlock Sentinel in Rovo chat explaining why a ticket is unsafe.
```

**Highlight 3**

- Title: `Agents quarantine. Humans release.`
- Screenshot: [`images/highlight-3-1840x900.png`](images/highlight-3-1840x900.png)
- Cropped screenshot: [`images/highlight-3-cropped-580x330.png`](images/highlight-3-cropped-580x330.png)
- Summary:

```text
Malicious issues get a label, a notice comment and a verdict you can search in JQL. No agent or MCP tool can release an issue. A person releases it with a reason, recorded in the audit trail.
```

- Caption:

```text
Release needs a written reason, and JQL finds every quarantined ticket: airlockLevel = MALICIOUS.
```

### Links

| Field | URL |
|---|---|
| Documentation | `https://github.com/brandosabatini/airlock-forge/blob/main/docs/USER-GUIDE.md` |
| Support / issue tracker | `https://github.com/brandosabatini/airlock-forge/issues` |
| Privacy policy | `https://github.com/brandosabatini/airlock-forge/blob/main/PRIVACY.md` |
| End user terms (EULA) | `https://github.com/brandosabatini/airlock-forge/blob/main/TERMS.md`. You can pick Atlassian's standard end-user agreement instead if it's offered. |
| Source code (open source, MIT) | `https://github.com/brandosabatini/airlock-forge` |
| Security policy | `https://github.com/brandosabatini/airlock-forge/blob/main/SECURITY.md` |

### Release (first version)

**Release summary** (80 max, 70 used):

```text
First public release: detection, quarantine, Rovo agent and MCP server
```

**Release notes** (1000 max, 608 used):

```text
• Automatic scanning of new issues, edits and comments in Jira and Jira Service Management
• Detection of hidden text, invisible Unicode, override commands (EN, FR, DE, ES), exfiltration links and secrets
• 0-100 risk score with CLEAN, SUSPICIOUS and MALICIOUS verdicts and evidence for every finding
• Quarantine label, notice comment and JQL fields airlockLevel and airlockScore
• Issue panel with agent-safe view and human-only release with an audit trail
• Airlock page with flagged issues, project sweep and a text tester
• Airlock Sentinel Rovo agent, Rovo actions and an MCP server for external agents
```

## Step 4. Privacy & Security tab

Atlassian pre-fills some answers. For the rest:

| Question | Answer |
|---|---|
| Stores End-User Data outside Atlassian (excluding logs)? | **No** |
| Processes End-User Data outside Atlassian or the user's browser? | **No**. All processing runs in Atlassian Forge functions. |
| Logs End-User Data? | **Yes, minimal**: issue keys and verdicts only, never issue content, in Forge logs operated by Atlassian. |
| Stores or processes End-User Data in logs outside Atlassian? | **No** |
| Shares logs with third parties? | **No** |
| Exposes remote REST APIs? | **No**. Its tools are exposed only through Atlassian's own Rovo and MCP platform. |
| Shares End-User Data with third parties or sub-processors? | **No** |
| Data residency | **Yes, data is stored exclusively within Atlassian products that support data residency, including the Forge platform.** Airlock writes only labels, issue properties and comments in Jira. |
| Supports migrating data between residency locations? | **Yes**. The data lives in Jira, so it moves with the Jira site. |
| Stores End-User Data after uninstall? | **No** on Airlock's side. Labels, comments and issue properties it wrote stay in the customer's Jira until the customer removes them. |
| Custom retention period on request? | **No** |
| Privacy-enhancing technologies? | **Yes**: data minimisation. No names, account IDs or emails in data it writes; evidence excerpts are capped at 200 characters; secrets are masked in agent-facing output. |
| GDPR data controller? | **No** |
| GDPR data processor? | **No**. No End-User Data leaves Atlassian or reaches the partner. |
| CCPA business / service provider? | **No** / **No** |
| DPA available? | **No** |
| Transfers EEA data outside the EEA? | **No** |
| Security contact email | An address you're happy to publish. |
| Security policy link | `https://github.com/brandosabatini/airlock-forge/blob/main/SECURITY.md` |
| CAIQ Lite | **No** |
| Full disk encryption for data stored outside Atlassian | Not applicable, nothing is stored outside Atlassian. Answer **No** if it must be Yes or No. |
| Accesses PATs, passwords or shared secrets? | **No** |
| Compliance certifications | **No** |
| Privacy policy link | `https://github.com/brandosabatini/airlock-forge/blob/main/PRIVACY.md` |

**Scope justification** (paste into the scopes field):

```text
read:jira-work: read the summary, description and comments of issues to scan them for prompt injection, read Airlock's own airlock-verdict issue property, and run JQL searches for the flagged-issue list and project sweeps.
write:jira-work: add and remove the airlock-quarantine and airlock-suspicious labels, write the airlock-verdict issue property, and add or delete Airlock's own notice and release comments.
read:jira-user: identify Airlock's own account so its comments are never scanned, and identify the person releasing an issue so the release comment can mention them. No user data is stored by the app.
Airlock makes no external network calls (no egress) and stores nothing outside Jira.
```

## Step 5. Submit and update Devpost (you, about 5 minutes)

1. In the partner portal, select **Submit for review**. Atlassian creates a review ticket. The usual review time is 10 to 15 business days, and several rounds are common.
2. Copy the review ticket's link.
3. On Devpost, edit your submission. Tick **Best Marketplace published app**, keep the Rovo and MCP boxes ticked, and paste the ticket link where the form asks for Marketplace proof.
4. In the Devpost story, replace the last sentence of "What's next" with this, pasting your link:

```text
Airlock is submitted to the Atlassian Marketplace as "Airlock: Prompt-Injection Firewall for Jira" (review ticket: <link>). Next: Confluence page and attachment scanning, per-project policies and a Teamwork Graph view of where flagged content spread.
```

5. Send me the link and I'll add it to the README.

## Before you submit: last checks

- [ ] GitHub private vulnerability reporting is on, so [SECURITY.md](../../SECURITY.md) works: repository **Settings → Code security → Private vulnerability reporting → Enable**.
- [ ] The judges' app was redeployed after the privacy fix (`git pull && forge deploy -e production && forge deploy -e development` in `~/projects/codegeist/airlock-forge`).
- [ ] On a fresh site, install **Airlock for Jira** and check that a demo attack ticket gets quarantined. Reviewers test on clean sites.
