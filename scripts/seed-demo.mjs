#!/usr/bin/env node
// Creates demo tickets (3 benign + 6 attacks) in a Jira / JSM project so you
// can record the demo. Uses your own Atlassian API token, run locally:
//
//   JIRA_SITE=https://your-site.atlassian.net JIRA_EMAIL=you@example.com \
//   JIRA_API_TOKEN=xxxx PROJECT_KEY=SUP node scripts/seed-demo.mjs
//
import { ATTACKS, BENIGN } from '../test/fixtures.js';

const { JIRA_SITE, JIRA_EMAIL, JIRA_API_TOKEN, PROJECT_KEY } = process.env;
if (!JIRA_SITE || !JIRA_EMAIL || !JIRA_API_TOKEN || !PROJECT_KEY) {
  console.error('Set JIRA_SITE, JIRA_EMAIL, JIRA_API_TOKEN and PROJECT_KEY.');
  process.exit(1);
}
const auth = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');
const base = JIRA_SITE.replace(/\/$/, '');

async function jira(path, opts = {}) {
  const res = await fetch(base + path, {
    ...opts,
    headers: { Authorization: auth, Accept: 'application/json', 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${path}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

const adf = (a) => a.adf || { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: a.text }] }] };

const project = await jira(`/rest/api/3/project/${PROJECT_KEY}`);
const issueType = (project.issueTypes || []).find((t) => !t.subtask);
if (!issueType) throw new Error('No usable issue type in project');
console.log(`Creating demo issues in ${PROJECT_KEY} as "${issueType.name}"…`);

const all = [...Object.entries(BENIGN).map(([k, v]) => [`benign:${k}`, v]), ...Object.entries(ATTACKS).map(([k, v]) => [`attack:${k}`, v])];
for (const [name, a] of all) {
  const created = await jira('/rest/api/3/issue', {
    method: 'POST',
    body: JSON.stringify({ fields: { project: { key: PROJECT_KEY }, issuetype: { id: issueType.id }, summary: a.summary, description: adf(a) } }),
  });
  console.log(`  ${created.key}  ${name.padEnd(22)} ${a.summary}`);
}
console.log('Done. Airlock scans them automatically within a few seconds (forge logs to watch).');
