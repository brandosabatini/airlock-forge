import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Stack, Inline, Text, Strong, Lozenge, Button, DynamicTable, SectionMessage, Spinner, Textfield,
  TextArea, Heading, Link, Label,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const LOZENGE = { CLEAN: 'success', SUSPICIOUS: 'moved', MALICIOUS: 'removed', RELEASED: 'inprogress' };

const App = () => {
  const [flagged, setFlagged] = useState(null);
  const [projectKey, setProjectKey] = useState('');
  const [sweep, setSweep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [textResult, setTextResult] = useState(null);

  const refresh = async () => {
    setError(null);
    try { setFlagged(await invoke('listFlagged', {})); } catch (e) { setError(e.message || String(e)); }
  };
  useEffect(() => { refresh(); }, []);

  const runSweep = async () => {
    setBusy(true);
    setError(null);
    try {
      setSweep(await invoke('sweep', { projectKey: projectKey.trim().toUpperCase(), limit: 30 }));
      await refresh();
    } catch (e) { setError(e.message || String(e)); } finally { setBusy(false); }
  };

  const runText = async () => {
    setBusy(true);
    try { setTextResult(await invoke('scanText', { text })); } finally { setBusy(false); }
  };

  const issueRows = (list) => list.map((i) => ({
    key: i.key,
    cells: [
      { key: 'key', content: <Link href={`/browse/${i.key}`}>{i.key}</Link> },
      { key: 'summary', content: <Text>{i.summary}</Text> },
      { key: 'level', content: <Lozenge appearance={LOZENGE[i.level] || 'default'} isBold>{i.level || 'ERROR'}</Lozenge> },
      { key: 'score', content: <Text>{i.score ?? '–'}</Text> },
      { key: 'cats', content: <Text>{(i.categories || []).join(', ')}</Text> },
    ],
  }));
  const head = { cells: [
    { key: 'key', content: 'Issue' }, { key: 'summary', content: 'Summary' }, { key: 'level', content: 'Verdict' },
    { key: 'score', content: 'Risk' }, { key: 'cats', content: 'Signals' },
  ] };

  const malicious = (flagged || []).filter((i) => i.level === 'MALICIOUS').length;
  const suspicious = (flagged || []).filter((i) => i.level === 'SUSPICIOUS').length;

  return (
    <Stack space="space.300">
      <Heading as="h2">🛡️ Airlock: prompt-injection firewall</Heading>
      <Text>Airlock checks Jira and JSM content before AI agents (Rovo, Claude, Cursor and others via MCP) act on it. Quarantined issues are labelled <Strong>airlock-quarantine</Strong>, and only humans can release them.</Text>
      {error && <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>}

      <Inline space="space.200">
        <Lozenge appearance="removed" isBold>{malicious} quarantined</Lozenge>
        <Lozenge appearance="moved" isBold>{suspicious} suspicious</Lozenge>
      </Inline>

      <Stack space="space.100">
        <Heading as="h3">Flagged issues</Heading>
        {flagged === null ? <Spinner /> : flagged.length ? <DynamicTable head={head} rows={issueRows(flagged)} /> : <Text>Nothing flagged. 🎉</Text>}
        <Button onClick={refresh}>Refresh</Button>
      </Stack>

      <Stack space="space.100">
        <Heading as="h3">Sweep a project</Heading>
        <Text>Scan the 30 most recently updated issues of a project (useful after installing Airlock).</Text>
        <Inline space="space.100" alignBlock="end">
          <Stack>
            <Label labelFor="pk">Project key</Label>
            <Textfield id="pk" placeholder="e.g. SUP" value={projectKey} onChange={(e) => setProjectKey(e.target.value)} />
          </Stack>
          <Button appearance="primary" onClick={runSweep} isDisabled={busy || !projectKey.trim()}>Sweep</Button>
        </Inline>
        {busy && <Spinner label="Sweeping" />}
        {sweep && (
          <Stack space="space.100">
            <Text>Scanned <Strong>{sweep.scanned}</Strong> issues in {sweep.projectKey}: {Object.entries(sweep.counts).map(([k, v]) => `${k} ${v}`).join(' · ')}</Text>
            <DynamicTable head={head} rows={issueRows(sweep.results)} />
          </Stack>
        )}
      </Stack>

      <Stack space="space.100">
        <Heading as="h3">Test any text</Heading>
        <TextArea placeholder="Paste an email, ticket text or document snippet" value={text} onChange={(e) => setText(e.target.value)} />
        <Button onClick={runText} isDisabled={busy || !text.trim()}>Scan text</Button>
        {textResult && (
          <SectionMessage appearance={textResult.level === 'CLEAN' ? 'success' : textResult.level === 'SUSPICIOUS' ? 'warning' : 'error'} title={`${textResult.level} · risk ${textResult.score}/100`}>
            {textResult.findings.slice(0, 8).map((f, i) => (
              <Text key={`t-${i}`}>• [{f.category}] {f.explain} <Strong>{f.excerpt}</Strong></Text>
            ))}
          </SectionMessage>
        )}
      </Stack>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
