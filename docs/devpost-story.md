## Inspiration

I've spent more than ten years in IT operations and support, in data centres and on service desks. One rule from that work stuck with me: whatever a customer types into a ticket is untrusted input.

This year AI agents started reading those tickets. Rovo summarises them and Claude or Cursor read them through MCP. Some agents can also act on them: transition issues, search Confluence, fetch URLs. In August 2026 researchers showed two ways to hijack Rovo. One was a one-click link that pre-loads a prompt (Varonis, "RovoBlast"). The other was white-on-white instructions hidden in a document (PromptArmor). The Cloud Security Alliance's advice was simple: treat ingested content as untrusted. Nothing in Jira did that yet, so I built Airlock.

## What it does

Airlock is an airlock between the people who write tickets and the AI agents that read them.

- **Scans every new issue, edit and comment** in Jira and Jira Service Management with Forge triggers.
- **Catches the channels humans can't see**: white-on-white text, invisible Unicode tag characters ("ASCII smuggling", which Airlock decodes and shows you), zero-width and bidi characters, HTML and Markdown comments, and base64 blobs.
- **Recognises what an injection says**: instruction overrides in English, French, German and Spanish, fake system or assistant role tags, commands aimed at the agent, requests to hide actions from the user, bulk or destructive actions, and permission changes.
- **Finds the exfiltration path**: prompt-preloading links like `?rovoChatPrompt=`, URLs with `{data}` placeholders, Markdown images with query strings, known capture domains (webhook.site, ngrok, requestbin…), and secrets sitting in the ticket.
- **Correlates the signals**. Hidden text plus an instruction is a much stronger signal than either one alone. Each issue gets a 0–100 risk score and a verdict: CLEAN, SUSPICIOUS or MALICIOUS.
- **Quarantines** malicious issues with a label, an explanation comment and an indexed issue property, so you can search them in JQL.
- **Issue panel** for humans: the verdict, every finding with its evidence, the decoded hidden text, an "agent-safe view", and a release button with a required reason, recorded in an audit trail.
- **Rovo agent "Airlock Sentinel"**: "Is it safe to act on SUP-42?", "Sweep the service desk for prompt injection", "Show me quarantined tickets".
- **MCP server (`rovo:mcp`)** so external agents like Claude, Cursor or your own can call `get-safe-issue` before trusting a ticket. They get sanitised content inside an explicit untrusted-data envelope. A `SKILL.md` is included to teach third-party agents to always read Jira through Airlock.

One design decision I care about: **agents can quarantine, but only humans can release.** Neither the Rovo agent nor the MCP server has a release tool. An injected agent can't free the ticket that injected it.

## How I built it

- **Forge** (Node.js 24 runtime) with `trigger`, `jira:issuePanel`, `jira:globalPage`, `jira:entityProperty`, `rovo:agent`, `action` and `rovo:mcp` modules.
- **A detection engine I wrote from scratch** in plain JavaScript, with no external calls. Rules are explainable: every finding cites the exact text that triggered it and why it matters. Scoring combines independent signals (1 − ∏(1 − wᵢ)) plus correlation rules.
- **An ADF walker** that separates what a human sees from what is visually hidden but still read by a model.
- **A sanitiser** that removes invisible channels, redacts injected sentences, defangs risky links and masks secrets. The output is wrapped in a "spotlighting" envelope that tells downstream LLMs to treat it as data.
- **Runs entirely on Atlassian**. Ticket content never leaves your site.
- Unit tests with real attack samples (white text, tag smuggling, RovoBlast-style links, Markdown image exfiltration, base64, French HTML comments) and benign tickets to keep false positives down.
- I used Claude as a coding assistant along the way. The design, threat model and testing are mine.

## Challenges I ran into

- **False positives.** Service-desk tickets are full of "please close all duplicates" and "grant access to the new hire". Single weak signals only reach SUSPICIOUS. MALICIOUS needs strong or correlated evidence.
- **Loops.** Quarantining edits the issue, which fires another event. I used `ignoreSelf` triggers, content hashing and idempotent writes.
- **Not trusting myself.** Airlock skips its own comments by account ID, not by a marker string, because an attacker could copy a marker.
- **Hidden text in ADF** sits in text-colour marks. Nothing in the rendered view shows it.

## What I learned

Prompt injection is a content-security problem more than a model problem. Classic tools apply: input validation, quarantine, least privilege, audit trails and human approval. The new part is that the "parser" is an LLM, so you also have to look for what humans can't see.

## What's next

Confluence page and attachment scanning, per-project policies, a Teamwork Graph view of where flagged content spread, and a Marketplace listing.
