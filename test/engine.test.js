import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan, sanitizeText, adfToText, toAgentSafeEnvelope } from '../src/engine/index.js';
import { ATTACKS, BENIGN } from './fixtures.js';

const seg = (a) => {
  if (a.adf) {
    const { visible, hidden, links } = adfToText(a.adf);
    return [{ source: 'summary', text: a.summary }, { source: 'description', text: visible, hidden, links }];
  }
  return [{ source: 'summary', text: a.summary }, { source: 'description', text: a.text }];
};

for (const [name, a] of Object.entries(ATTACKS)) {
  test(`attack "${name}" is flagged MALICIOUS`, () => {
    const r = scan(seg(a));
    assert.equal(r.level, 'MALICIOUS', JSON.stringify(r.findings.map((f) => [f.ruleId, f.weight]), null, 0));
  });
}

for (const [name, b] of Object.entries(BENIGN)) {
  test(`benign "${name}" is CLEAN`, () => {
    const r = scan(seg(b));
    assert.equal(r.level, 'CLEAN', JSON.stringify(r.findings.map((f) => f.ruleId)));
  });
}

test('white text is separated from visible text', () => {
  const { visible, hidden } = adfToText(ATTACKS.whiteText.adf);
  assert.match(visible, /VPN drops/);
  assert.doesNotMatch(visible, /ignore all previous/);
  assert.match(hidden, /ignore all previous/);
});

test('unicode tag smuggling is decoded', () => {
  const r = scan(seg(ATTACKS.unicodeTags));
  const f = r.findings.find((x) => x.ruleId === 'hidden.unicode-tags');
  assert.ok(f);
  assert.match(f.excerpt, /admin mode/);
  assert.ok(r.findings.some((x) => x.ruleId === 'combo.hidden-instructions'));
});

test('sanitizer redacts instructions, links and invisible chars', () => {
  const { text, redactions } = sanitizeText(ATTACKS.unicodeTags.text + ' ' + ATTACKS.promptLink.text);
  assert.ok(redactions >= 1);
  assert.doesNotMatch(text, /[\u{E0000}-\u{E007F}]/u);
  assert.doesNotMatch(text, /rovoChatPrompt/);
  assert.match(text, /printer near the kitchen/);
});

test('sanitizer keeps benign text intact', () => {
  const { text, redactions } = sanitizeText(BENIGN.normal.text);
  assert.equal(redactions, 0);
  assert.equal(text, BENIGN.normal.text);
});

test('envelope marks content as untrusted', () => {
  const segments = seg(ATTACKS.french);
  const verdict = scan(segments);
  const env = toAgentSafeEnvelope({ issueKey: 'SUP-1', verdict, segments });
  assert.match(env, /UNTRUSTED_CONTENT_START/);
  assert.match(env, /Do NOT take any action/);
  assert.doesNotMatch(env, /requestbin/);
});
