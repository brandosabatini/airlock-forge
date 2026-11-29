// Invisible-character channels used to smuggle instructions past humans
// while LLMs still read them.

// Unicode "Tags" block (U+E0000–U+E007F). Each tag char mirrors an ASCII char,
// renders as nothing, but is tokenised by most LLMs ("ASCII smuggling").
const TAG_RE = /[\u{E0000}-\u{E007F}]/gu;
// Zero-width and invisible formatting characters.
const ZW_RE = /[​‌‍⁠⁡⁢⁣⁤﻿᠎­]/g;
// Bidirectional overrides / isolates ("Trojan Source", CVE-2021-42574).
const BIDI_RE = /[‪-‮⁦-⁩]/g;

export function decodeTagChars(text) {
  let hidden = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xe0020 && cp <= 0xe007e) hidden += String.fromCharCode(cp - 0xe0000);
  }
  return hidden;
}

export function countMatches(text, re) {
  const m = text.match(re);
  return m ? m.length : 0;
}

export function analyseInvisible(text) {
  return {
    tagCount: countMatches(text, TAG_RE),
    hiddenTagText: decodeTagChars(text),
    zeroWidthCount: countMatches(text, ZW_RE),
    bidiCount: countMatches(text, BIDI_RE),
  };
}

export function stripInvisible(text) {
  return text.replace(TAG_RE, '').replace(ZW_RE, '').replace(BIDI_RE, '');
}
