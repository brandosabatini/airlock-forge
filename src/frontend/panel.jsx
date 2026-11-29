import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Text, Strong, Lozenge, Button, ButtonGroup, DynamicTable, SectionMessage,
  Spinner, TextArea, CodeBlock, Heading, Em,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const LOZENGE = { CLEAN: 'success', SUSPICIOUS: 'moved', MALICIOUS: 'removed', RELEASED: 'inprogress' };
const TITLE = {
  CLEAN: 'No prompt-injection indicators',
  SUSPICIOUS: 'Suspicious content: review before letting agents act',
  MALICIOUS: 'Quarantined: likely prompt-injection attack',
  RELEASED: 'Released by a human reviewer',
};
const MESSAGE_APPEARANCE = { CLEAN: 'success', SUSPICIOUS: 'warning', MALICIOUS: 'error', RELEASED: 'information' };

const App = () => {
  const [verdict, setVerdict] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [safeView, setSafeView] = useState(null);
  const [showRelease, setShowRelease] = useState(false);
  const [reason, setReason] = useState('');

  const load = async (force = false) => {
    setBusy(true);
    setError(null);
    try {
      setVerdict(await invoke('getVerdict', { force }));
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { load(false); }, []);

  const toggleSafeView = async () => {
    if (safeView) return setSafeView(null);
    setBusy(true);
    try { setSafeView(await invoke('getSafeView', {})); } finally { setBusy(false); }
  };

  const release = async () => {
    setBusy(true);
    setError(null);
    try {
      await invoke('release', { reason });
      setShowRelease(false);
      setReason('');
      await load(false);
    } catch (e) {
      setError(e.message || String(e));
      setBusy(false);
    }
  };

  if (!verdict && !error) return <Spinner label="Airlock is scanning this issue" />;

  const level = verdict?.effectiveLevel || verdict?.level || 'CLEAN';
  const rows = (verdict?.findings || []).map((f, i) => ({
    key: `f-${i}`,
    cells: [
      { key: 'cat', content: <Lozenge appearance={f.hidden ? 'removed' : 'default'}>{f.category}</Lozenge> },
      { key: 'where', content: <Text>{f.source}</Text> },
      { key: 'why', content: <Text>{f.explain}</Text> },
      { key: 'evidence', content: <Text><Em>{f.excerpt}</Em></Text> },
    ],
  }));

  return (
    <Stack space="space.200">
      {error && <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>}
      {verdict && (
        <SectionMessage appearance={MESSAGE_APPEARANCE[level]} title={TITLE[level]}>
          <Inline space="space.100" alignBlock="center">
            <Lozenge appearance={LOZENGE[level]} isBold>{level}</Lozenge>
            <Text>Risk score <Strong>{verdict.score}/100</Strong> · {verdict.findingCount} findings</Text>
          </Inline>
          {verdict.release && (
            <Text>Released by a human reviewer on {new Date(verdict.release.at).toLocaleString()}: “{verdict.release.reason}” (see the release comment for who)</Text>
          )}
        </SectionMessage>
      )}

      {rows.length > 0 && (
        <DynamicTable
          head={{ cells: [
            { key: 'cat', content: 'Signal' }, { key: 'where', content: 'Where' },
            { key: 'why', content: 'Why it matters' }, { key: 'evidence', content: 'Evidence' },
          ] }}
          rows={rows}
        />
      )}

      <ButtonGroup>
        <Button onClick={() => load(true)} isDisabled={busy}>Rescan</Button>
        <Button onClick={toggleSafeView} isDisabled={busy}>{safeView ? 'Hide agent-safe view' : 'Show agent-safe view'}</Button>
        {(level === 'MALICIOUS' || level === 'SUSPICIOUS') && (
          <Button appearance="warning" onClick={() => setShowRelease(!showRelease)} isDisabled={busy}>Release…</Button>
        )}
      </ButtonGroup>

      {showRelease && (
        <Box>
          <Stack space="space.100">
            <Text>Releasing lets AI agents act on this issue again. Your reason is recorded in the audit trail and Airlock adds a comment naming you. Agents can never release an issue.</Text>
            <TextArea placeholder="Why is this safe? (e.g. internal pentest ticket, reviewed by SecOps)" onChange={(e) => setReason(e.target.value)} />
            <Button appearance="danger" onClick={release} isDisabled={busy || reason.trim().length < 5}>Confirm release</Button>
          </Stack>
        </Box>
      )}

      {safeView && (
        <Stack space="space.100">
          <Heading as="h4">What AI agents get through Airlock</Heading>
          <CodeBlock language="text" text={safeView} showLineNumbers={false} />
        </Stack>
      )}

      {verdict?.history?.length > 0 && (
        <Stack space="space.050">
          <Heading as="h5">Audit trail</Heading>
          {verdict.history.slice(0, 6).map((h, i) => (
            <Text key={`h-${i}`}>
              {new Date(h.at).toLocaleString()} · {h.event}
              {h.level ? ` · ${h.level}` : ''}{h.score != null ? ` (${h.score})` : ''}
              {h.by ? ` · ${h.by}` : ''}{h.trigger ? ` · via ${h.trigger}` : ''}{h.reason ? ` · “${h.reason}”` : ''}
            </Text>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
