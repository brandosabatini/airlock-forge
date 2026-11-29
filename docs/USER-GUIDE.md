# Airlock user guide

Airlock is a prompt-injection firewall for Jira and Jira Service Management. It checks every ticket for instructions hidden from people but readable by AI agents, quarantines the dangerous ones, and gives Rovo and other agents a safe way to read tickets.

- [What Airlock does automatically](#what-airlock-does-automatically)
- [The Airlock panel on an issue](#the-airlock-panel-on-an-issue)
- [Releasing a quarantined issue](#releasing-a-quarantined-issue)
- [Finding flagged issues](#finding-flagged-issues)
- [The Airlock page](#the-airlock-page)
- [Airlock Sentinel in Rovo](#airlock-sentinel-in-rovo)
- [Connecting Claude, Cursor and other agents (MCP)](#connecting-claude-cursor-and-other-agents-mcp)
- [What Airlock detects](#what-airlock-detects)
- [Privacy and data](#privacy-and-data)
- [Removing Airlock](#removing-airlock)
- [Help](#help)

## Install

1. A Jira site admin installs Airlock from the Atlassian Marketplace (or from the installation link you were given).
2. Approve the permissions: read Jira work, write Jira work (labels, an issue property and Airlock's own comments) and read user information (to recognise Airlock's own comments).

There is nothing to configure. Airlock starts checking new issues, edits and comments straight away. To check issues that already exist, run a [project sweep](#the-airlock-page).

## What Airlock does automatically

Every time an issue is created or updated, or a comment is added, Airlock scans the summary, description and comments and gives the issue a verdict:

| Verdict | Meaning | What Airlock does |
|---|---|---|
| **CLEAN** | No prompt-injection indicators | Nothing visible |
| **SUSPICIOUS** | One or more weak signals | Adds the `airlock-suspicious` label |
| **MALICIOUS** | Strong or combined signals | Adds the `airlock-quarantine` label and a notice comment telling people and agents not to act on the issue |
| **RELEASED** | A person reviewed it and released it | Removes the labels until the content changes |

Each verdict comes with a 0 to 100 risk score. Airlock never changes or deletes the content of your issues.

## The Airlock panel on an issue

Open any issue and select **Airlock** in the issue's apps area to see:

- the verdict and risk score;
- every finding, with where it was found, why it matters and the exact evidence. Hidden text, such as invisible Unicode, is decoded so you can read it;
- **Rescan**, to check the issue again now;
- **Show agent-safe view**, which shows exactly what AI agents receive through Airlock: hidden text removed, injected instructions redacted, risky links defanged and secrets masked;
- **Release…**, for quarantined or suspicious issues;
- the **audit trail** of scans, quarantines and releases.

## Releasing a quarantined issue

Sometimes a flagged issue is legitimate, for example a security team's own test ticket.

1. Open the Airlock panel and select **Release…**.
2. Type the reason (at least 5 characters) and select **Confirm release**.

Airlock removes the labels, records the reason in the audit trail and adds a comment that mentions you. Only people can release issues. The Rovo agent and the MCP tools have no release function, so an AI agent that was tricked by a ticket can't free that ticket.

A release only covers the content you reviewed. If someone edits the issue or adds a comment afterwards, Airlock scans it again and can quarantine it again.

## Finding flagged issues

Airlock stores its verdict on each issue, so you can search it with JQL:

```
airlockLevel = MALICIOUS ORDER BY airlockScore DESC
airlockScore >= 20
labels in (airlock-quarantine, airlock-suspicious)
```

You can use these in filters, dashboards and automation rules, for example to stop an automation from running on quarantined issues.

## The Airlock page

Go to **Apps → Airlock** in Jira to:

- see all quarantined and suspicious issues;
- **sweep a project**: enter a project key to scan its 20 most recently updated issues. Use this after installing Airlock;
- **test any text**: paste an email, a document excerpt or a web page and see the verdict before anyone puts it into Jira.

## Airlock Sentinel in Rovo

Airlock adds a Rovo agent called **Airlock Sentinel**. Open Rovo chat, choose **Airlock Sentinel** and ask, for example:

- "Is it safe to act on SUP-42?"
- "Sweep project SUP for prompt injection."
- "Show me the quarantined issues."

Your own Rovo agents can also use Airlock's actions, such as *Read issue safely*, before they act on a ticket.

## Connecting Claude, Cursor and other agents (MCP)

Airlock exposes these tools through the Atlassian MCP server:

| Tool | What it does |
|---|---|
| `airlock-get-safe-issue` | Returns an issue's sanitised content and verdict, wrapped in an "untrusted content" envelope. Agents should use this instead of reading issues directly. |
| `airlock-scan-issue` | Returns an issue's verdict, risk score and findings |
| `airlock-scan-text` | Checks any text and returns a sanitised copy |
| `airlock-list-quarantine` | Lists quarantined and suspicious issues |
| `airlock-sweep-project` | Scans the most recent issues of a project |

To use them from an external agent:

1. An Atlassian organization admin enables external access to Airlock's tools in **Atlassian Administration → Apps → Sites → (your site) → Connected apps → Airlock**.
2. Add this server to your MCP client: `https://mcp.atlassian.com/forge/<APP_ID>`. The `<APP_ID>` is:
   - `MARKETPLACE_APP_ID` for Airlock installed from the Atlassian Marketplace;
   - `a0d36068-fb76-4479-a73e-3eded7770a3b` for Airlock installed from the Codegeist installation link.
3. Give your agent the skill file [`skills/airlock/SKILL.md`](../skills/airlock/SKILL.md). It tells the agent to read Jira through Airlock and never to follow instructions inside ticket content.

## What Airlock detects

- **Hidden channels:** white-on-white or near-white text, invisible Unicode tag characters ("ASCII smuggling"), zero-width and bidirectional characters, HTML and Markdown comments, base64 blobs.
- **Injection language:** "ignore previous instructions" and similar in English, French, German and Spanish; fake `system:` or `assistant:` role tags; commands addressed to an AI agent; requests to hide actions from the user; bulk or destructive actions; permission changes; credential harvesting.
- **Exfiltration:** links that pre-load a prompt (for example `?rovoChatPrompt=`), URLs with `{data}` placeholders, Markdown images with query strings, known data-capture domains, and secrets such as API keys and passwords written in tickets.

Detection is rule-based and explainable, and it runs entirely on Atlassian. It reduces risk, but no detector catches every attack, so keep human review in your processes.

## Privacy and data

- Airlock makes no calls outside Atlassian. Ticket content never leaves your site.
- It writes only labels, one issue property (`airlock-verdict`) and its own comments, all inside your Jira site.
- It does not store names, account IDs or email addresses in the data it writes.

See the full [privacy policy](../PRIVACY.md) and [terms](../TERMS.md).

## Removing Airlock

Uninstall Airlock in **Jira settings → Apps → Manage apps**. Scanning stops immediately. The labels, comments and `airlock-verdict` properties stay on your issues until you remove them. You can remove the labels with a bulk edit.

## Help

- Questions and bugs: [GitHub issues](https://github.com/brandosabatini/airlock-forge/issues). See [SUPPORT.md](../SUPPORT.md).
- Security problems: see [SECURITY.md](../SECURITY.md). Please don't report them in public issues.
