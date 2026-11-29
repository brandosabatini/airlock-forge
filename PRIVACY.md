# Airlock Privacy Policy

_Last updated: 29 November 2026_

Airlock ("the app") is an Atlassian Forge app that scans Jira and Jira Service Management issues for prompt-injection content.

## What data the app processes
When an issue is created, updated or commented on, or when a user or an AI agent asks for a scan, the app reads that issue's summary, description and comments through the Atlassian APIs. The app processes this content only inside Atlassian's Forge runtime, and only to compute a security verdict.

## What data the app stores
The app stores nothing outside your Atlassian site. Inside your Jira site it writes only:
- the issue labels `airlock-quarantine` and `airlock-suspicious`;
- an Airlock notice comment on quarantined issues (this can be turned off);
- an issue property (`airlock-verdict`) holding the verdict, risk score, short evidence excerpts from the issue itself and an audit trail. The audit trail records what happened (scan, quarantine, release), when, and the reason a reviewer gave. It does not record names or account IDs;
- when a person releases an issue, a comment from the app that @mentions them. The mention is stored by Jira like any other mention, so Jira's own account-closure and privacy handling applies to it.

## Personal data
The app does not store personal data about Atlassian users (names, account IDs or email addresses) in the data it writes. It reads the current user's account ID only at the moment of a release, to add the mention, and the app's own account ID, to skip its own comments. Evidence excerpts are short quotes from the issue being scanned, stored on that same issue.

All of this stays in your Jira site and follows your Jira permissions and data residency. Uninstalling the app stops all processing. You can remove the labels, comments and properties with standard Jira tools.

## What the app does not do
- It makes no calls to external services. No content leaves Atlassian's infrastructure.
- It does not send your data to any third-party AI model.
- It does not sell, share or use data for advertising or analytics.
- It does not keep any database or log of its own outside Atlassian, apart from the standard Forge platform logs that Atlassian operates.

## Contact
Questions or requests: open an issue at https://github.com/brandosabatini/airlock-forge/issues
