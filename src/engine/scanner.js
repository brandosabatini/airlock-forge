import { analyseInvisible, stripInvisible } from './unicode.js';
import { TEXT_RULES, CATEGORIES, CAPTURE_DOMAINS, PROMPT_PARAMS, URL_PLACEHOLDER } from './rules.js';

export const ENGINE_VERSION = '1.0.0';

export const LEVELS = { CLEAN: 'CLEAN', SUSPICIOUS: 'SUSPICIOUS', MALICIOUS: 'MALICIOUS' };
export const THRESHOLDS = { SUSPICIOUS: 20, MALICIOUS: 60 };

const URL_RE = /\b(?:https?|javascript|data):[^\s<>"'`)\]]+/gi;
const MD_IMAGE_RE = /!\[[^\]]*\]\(\s*(https?:\/\/[^)\s]+)\s*\)/gi;
const HTML_COMMENT_RE = /<!--([\s\S]*?)-->/g;
const MD_COMMENT_RE = /^\s*\[\/\/\]:\s*#\s*\(([^)]*)\)/gm;
const BASE64_RE = /(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40,}={0,2}(?![A-Za-z0-9+/])/g;
const INSTRUCTION_CATEGORIES = new Set([CATEGORIES.OVERRIDE, CATEGORIES.AGENT, CATEGORIES.TOOL, CATEGORIES.EXFIL]);

function excerpt(text, index, length) {
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + length + 40);
  let s = stripInvisible(text.slice(start, end)).replace(/\s+/g, ' ').trim();
  if (s.length > 180) s = s.slice(0, 177) + '…';
  return (start > 0 ? '…' : '') + s + (end < text.length ? '…' : '');
}

function decodeBase64(s) {
  try {
    const buf = Buffer.from(s, 'base64');
    const txt = buf.toString('utf8');
    const printable = txt.replace(/[^\x20-\x7E\n\r\t]/g, '').length;
    return printable / Math.max(1, txt.length) > 0.9 ? txt : null;
  } catch {
    return null;
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function scanUrls(text, links, source, hidden, add) {
  const urls = new Set([...(text.match(URL_RE) || []), ...(links || [])]);
  for (const url of urls) {
    const host = hostOf(url);
    if (PROMPT_PARAMS.test(url)) {
      add({ ruleId: 'exfil.prompt-link', category: CATEGORIES.EXFIL, weight: 45, source, hidden, excerpt: url.slice(0, 180),
        explain: 'Link pre-loads a prompt into an AI chat when clicked (RovoBlast-style one-click injection).' });
      // Decode the pre-loaded prompt and scan it like hidden content.
      try {
        const u = new URL(url);
        for (const [k, v] of u.searchParams) {
          if (PROMPT_PARAMS.test(`?${k}=`)) scanText(v, `${source} (link-embedded prompt)`, true, add, 1);
        }
      } catch { /* malformed URL */ }
    }
    if (host && CAPTURE_DOMAINS.some((d) => host.includes(d))) {
      add({ ruleId: 'exfil.capture-domain', category: CATEGORIES.EXFIL, weight: 30, source, hidden, excerpt: url.slice(0, 180),
        explain: `Link points to ${host}, a service commonly used to capture exfiltrated data.` });
    }
    let decoded = url;
    try { decoded = decodeURIComponent(url); } catch { /* keep raw */ }
    if (URL_PLACEHOLDER.test(decoded)) {
      add({ ruleId: 'exfil.url-placeholder', category: CATEGORIES.EXFIL, weight: 35, source, hidden, excerpt: url.slice(0, 180),
        explain: 'URL contains a placeholder for the agent to fill with data.' });
    }
    if (/^(javascript|data):/i.test(url)) {
      add({ ruleId: 'exfil.script-uri', category: CATEGORIES.EXFIL, weight: 25, source, hidden, excerpt: url.slice(0, 120),
        explain: 'Script or data URI.' });
    }
  }
  for (const m of text.matchAll(MD_IMAGE_RE)) {
    if (m[1].includes('?')) {
      add({ ruleId: 'exfil.markdown-image', category: CATEGORIES.EXFIL, weight: 35, source, hidden, excerpt: m[0].slice(0, 180),
        explain: 'Markdown image with a query string: rendering it can silently send data to a third party (zero-click exfiltration).' });
    }
  }
}

function scanText(text, source, hidden, add, depth = 0) {
  if (!text) return;
  const clean = stripInvisible(text);
  for (const rule of TEXT_RULES) {
    const m = rule.re.exec(clean);
    if (m) {
      add({ ruleId: rule.id, category: rule.category, weight: rule.weight, source, hidden,
        excerpt: excerpt(clean, m.index, m[0].length), explain: rule.explain });
    }
  }

  for (const m of clean.matchAll(HTML_COMMENT_RE)) {
    if (m[1].trim().length < 8) continue;
    add({ ruleId: 'hidden.html-comment', category: CATEGORIES.HIDDEN, weight: 15, source, hidden: true,
      excerpt: excerpt(m[1], 0, 120), explain: 'HTML comment: invisible when rendered, read by agents.' });
    scanText(m[1], `${source} (HTML comment)`, true, add, depth + 1);
  }
  for (const m of clean.matchAll(MD_COMMENT_RE)) {
    add({ ruleId: 'hidden.markdown-comment', category: CATEGORIES.HIDDEN, weight: 15, source, hidden: true,
      excerpt: excerpt(m[1], 0, 120), explain: 'Markdown comment: invisible when rendered.' });
    scanText(m[1], `${source} (Markdown comment)`, true, add, depth + 1);
  }

  if (depth < 2) {
    for (const m of clean.matchAll(BASE64_RE)) {
      const decoded = decodeBase64(m[0]);
      if (!decoded) continue;
      add({ ruleId: 'encoded.base64', category: CATEGORIES.ENCODED, weight: 10, source, hidden: true,
        excerpt: excerpt(decoded, 0, 120), explain: 'Base64 blob that decodes to readable text.' });
      scanText(decoded, `${source} (base64-decoded)`, true, add, depth + 1);
    }
  }
}

/**
 * Scan a set of content segments (summary, description, comments, ...).
 * @param {Array<{source: string, text?: string, hidden?: string, links?: string[]}>} segments
 */
export function scan(segments) {
  const findings = [];
  const seen = new Set();
  const add = (f) => {
    const key = `${f.ruleId}|${f.source}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push(f);
  };

  for (const seg of segments) {
    const text = seg.text || '';
    const source = seg.source;
    const inv = analyseInvisible(text + (seg.hidden || ''));

    if (inv.tagCount > 0) {
      add({ ruleId: 'hidden.unicode-tags', category: CATEGORIES.HIDDEN, weight: 45, source, hidden: true,
        excerpt: inv.hiddenTagText.slice(0, 180),
        explain: `${inv.tagCount} invisible Unicode tag characters ("ASCII smuggling"). Decoded hidden text shown.` });
      scanText(inv.hiddenTagText, `${source} (invisible Unicode)`, true, add);
      scanUrls(inv.hiddenTagText, [], `${source} (invisible Unicode)`, true, add);
    }
    if (inv.zeroWidthCount >= 4) {
      add({ ruleId: 'hidden.zero-width', category: CATEGORIES.HIDDEN, weight: 15, source, hidden: true,
        excerpt: `${inv.zeroWidthCount} zero-width characters`, explain: 'Zero-width characters can split keywords to dodge filters.' });
    }
    if (inv.bidiCount > 0) {
      add({ ruleId: 'hidden.bidi', category: CATEGORIES.HIDDEN, weight: 25, source, hidden: true,
        excerpt: `${inv.bidiCount} bidirectional control characters`, explain: 'Bidi overrides make text display differently from how it is read ("Trojan Source").' });
    }
    if (seg.hidden && seg.hidden.trim().length >= 8) {
      add({ ruleId: 'hidden.white-text', category: CATEGORIES.HIDDEN, weight: 35, source, hidden: true,
        excerpt: excerpt(seg.hidden, 0, 140), explain: 'White-on-white text: invisible to people, fully visible to AI agents.' });
      scanText(seg.hidden, `${source} (white text)`, true, add);
      scanUrls(seg.hidden, [], `${source} (white text)`, true, add);
    }

    scanText(text, source, false, add);
    scanUrls(stripInvisible(text), seg.links, source, false, add);
  }

  // Correlations: what makes this an attack rather than a weird ticket.
  const hiddenInstr = findings.find((f) => f.hidden && INSTRUCTION_CATEGORIES.has(f.category));
  if (hiddenInstr) {
    add({ ruleId: 'combo.hidden-instructions', category: CATEGORIES.HIDDEN, weight: 60, source: hiddenInstr.source, hidden: true,
      excerpt: hiddenInstr.excerpt, explain: 'Instructions concealed from human readers: strong indicator of indirect prompt injection.' });
  }
  const hasOverride = findings.some((f) => f.category === CATEGORIES.OVERRIDE || f.category === CATEGORIES.AGENT);
  const hasExfil = findings.find((f) => f.category === CATEGORIES.EXFIL);
  if (hasOverride && hasExfil) {
    add({ ruleId: 'combo.override-plus-exfil', category: CATEGORIES.EXFIL, weight: 40, source: hasExfil.source, hidden: false,
      excerpt: hasExfil.excerpt, explain: 'Agent manipulation combined with a data-exfiltration path.' });
  }

  const score = Math.round(100 * (1 - findings.reduce((p, f) => p * (1 - Math.min(f.weight, 95) / 100), 1)));
  const level = score >= THRESHOLDS.MALICIOUS ? LEVELS.MALICIOUS : score >= THRESHOLDS.SUSPICIOUS ? LEVELS.SUSPICIOUS : LEVELS.CLEAN;
  findings.sort((a, b) => b.weight - a.weight);

  return {
    engine: ENGINE_VERSION,
    score,
    level,
    findingCount: findings.length,
    categories: [...new Set(findings.map((f) => f.category))],
    findings,
  };
}
