import api, { route } from '@forge/api';

export const PROPERTY_KEY = 'airlock-verdict';
export const LABEL_QUARANTINE = 'airlock-quarantine';
export const LABEL_SUSPICIOUS = 'airlock-suspicious';

const client = (asApp) => (asApp ? api.asApp() : api.asUser());

async function json(res, what) {
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`${what} failed: ${res.status} ${body.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

let appAccountId;
/** Account ID of the app's own bot user, used to skip our own comments. */
export async function getAppAccountId() {
  if (appAccountId) return appAccountId;
  try {
    const me = await json(await api.asApp().requestJira(route`/rest/api/3/myself`), 'myself');
    appAccountId = me?.accountId;
  } catch {
    appAccountId = undefined;
  }
  return appAccountId;
}

export async function getMyself() {
  return json(await api.asUser().requestJira(route`/rest/api/3/myself`), 'myself');
}

export async function getIssue(issueKey, { asApp = false } = {}) {
  return json(
    await client(asApp).requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,comment,labels,status,project,reporter,issuetype,updated`
    ),
    `get issue ${issueKey}`
  );
}

export async function getAllComments(issueKey, { asApp = false } = {}) {
  const out = [];
  let startAt = 0;
  for (let page = 0; page < 10; page++) {
    const res = await json(
      await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}/comment?startAt=${startAt}&maxResults=100`),
      `comments ${issueKey}`
    );
    out.push(...(res?.comments || []));
    startAt += res?.comments?.length || 0;
    if (!res || startAt >= res.total || !res.comments?.length) break;
  }
  return out;
}

export async function getVerdictProperty(issueKey, { asApp = false } = {}) {
  const res = await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}/properties/${PROPERTY_KEY}`);
  if (res.status === 404) return null;
  const body = await json(res, 'get property');
  return body?.value || null;
}

export async function setVerdictProperty(issueKey, value, { asApp = false } = {}) {
  await json(
    await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}/properties/${PROPERTY_KEY}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value),
    }),
    'set property'
  );
}

export async function updateLabels(issueKey, { add = [], remove = [] }, { asApp = false } = {}) {
  const ops = [...add.map((l) => ({ add: l })), ...remove.map((l) => ({ remove: l }))];
  if (!ops.length) return;
  await json(
    await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ update: { labels: ops } }),
    }),
    'update labels'
  );
}

export async function addComment(issueKey, adfBody, { asApp = false } = {}) {
  return json(
    await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: adfBody }),
    }),
    'add comment'
  );
}

export async function deleteComment(issueKey, commentId, { asApp = true } = {}) {
  await json(
    await client(asApp).requestJira(route`/rest/api/3/issue/${issueKey}/comment/${commentId}`, { method: 'DELETE' }),
    'delete comment'
  );
}

export async function searchIssues(jql, { asApp = false, maxResults = 50, fields = ['summary', 'labels', 'status', 'updated'] } = {}) {
  const res = await json(
    await client(asApp).requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jql, maxResults, fields, properties: [PROPERTY_KEY] }),
    }),
    'search'
  );
  return res?.issues || [];
}
