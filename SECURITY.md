# Security policy

Airlock is a security app, so reports about it are especially welcome.

## Reporting a vulnerability

Report it privately through GitHub: open the **Security** tab of this repository and select **Report a vulnerability**. Please don't open a public issue.

Include what you found, how to reproduce it and the impact. You'll get an acknowledgement within 5 working days. Fixes are released through the Forge platform, which updates every installation automatically.

## Scope

In scope: the Airlock Forge app in this repository, including detection bypasses that let a prompt-injection payload reach an AI agent unflagged, ways for an agent to release a quarantined issue, and any path that exposes ticket content outside the customer's Atlassian site.

Out of scope: vulnerabilities in Atlassian products or the Forge platform itself. Report those to Atlassian's bug bounty program.

## How Airlock is built to be safe

- It runs entirely on Atlassian Forge and makes no external network calls.
- It requests three scopes: `read:jira-work`, `write:jira-work` and `read:jira-user`.
- Agents and MCP clients can scan and quarantine but can't release. Release is human-only and tied to a hash of the reviewed content.
- Airlock skips its own comments by account ID, not by a text marker that an attacker could copy.
