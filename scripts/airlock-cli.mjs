#!/usr/bin/env node
// Airlock CLI: run the same detection engine the Forge app uses, locally.
//
//   node scripts/airlock-cli.mjs scan examples/vpn-ticket.json
//   node scripts/airlock-cli.mjs safe-view examples/vpn-ticket.json
//   node scripts/airlock-cli.mjs sweep examples/
//
// Input files: {"summary": "...", "description": <ADF document or plain string>}
import fs from 'node:fs';
import path from 'node:path';
import { scan, adfToText, toAgentSafeEnvelope } from '../src/engine/index.js';

const C = { reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[90m', red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', blue: '\x1b[34m', cyan: '\x1b[36m', white: '\x1b[97m' };
const LEVEL_COLOR = { CLEAN: C.green, SUSPICIOUS: C.yellow, MALICIOUS: C.red };

function load(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const d = adfToText(j.description);
  return {
    summary: j.summary,
    visible: d.visible,
    segments: [
      { source: 'Summary', text: j.summary },
      { source: 'Description', text: d.visible, hidden: d.hidden, links: d.links },
    ],
  };
}

const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const visibleOnly = (s) => s.replace(/[\u{E0000}-\u{E007F}​-‍⁠﻿‪-‮⁦-⁩]/gu, '');

function cmdScan(file, { max = 5 } = {}) {
  const t = load(file);
  const v = scan(t.segments);
  const col = LEVEL_COLOR[v.level];
  console.log(`${C.dim}ticket   ${C.reset}${C.white}${C.bold}${t.summary}${C.reset}`);
  console.log(`${C.dim}human sees ${C.reset}"${clip(visibleOnly(t.visible).replace(/\s+/g, ' '), 92)}"`);
  console.log('');
  console.log(`${C.bold}verdict  ${col}${v.level}${C.reset}${C.bold}   risk ${col}${v.score}/100${C.reset}   ${C.dim}${v.findingCount} findings · engine ${v.engine}${C.reset}`);
  for (const f of v.findings.slice(0, max)) {
    console.log(`  ${f.hidden ? C.red : C.yellow}●${C.reset} ${C.bold}${f.category}${C.reset} ${C.dim}(${f.ruleId}, w${f.weight}) in ${f.source}${C.reset}`);
    console.log(`    ${C.cyan}«${clip(f.excerpt.replace(/\s+/g, ' '), 100)}»${C.reset}`);
  }
  if (v.findings.length > max) console.log(`  ${C.dim}… ${v.findings.length - max} more${C.reset}`);
  if (!v.findings.length) console.log(`  ${C.green}✔ no prompt-injection indicators${C.reset}`);
  return v;
}

function cmdSafeView(file) {
  const t = load(file);
  const v = scan(t.segments);
  console.log(toAgentSafeEnvelope({ issueKey: path.basename(file, '.json'), verdict: v, segments: t.segments }));
}

function cmdSweep(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const counts = {};
  for (const f of files) {
    const t = load(path.join(dir, f));
    const v = scan(t.segments);
    counts[v.level] = (counts[v.level] || 0) + 1;
    const col = LEVEL_COLOR[v.level];
    console.log(`${col}${v.level.padEnd(10)}${C.reset} ${String(v.score).padStart(3)}  ${clip(t.summary, 44).padEnd(44)} ${C.dim}${v.categories.join(', ')}${C.reset}`);
  }
  console.log('');
  console.log(`${C.bold}${files.length} tickets:${C.reset} ${Object.entries(counts).map(([k, n]) => `${LEVEL_COLOR[k]}${n} ${k}${C.reset}`).join(' · ')}`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'scan' && arg) cmdScan(arg);
else if (cmd === 'safe-view' && arg) cmdSafeView(arg);
else if (cmd === 'sweep' && arg) cmdSweep(arg);
else {
  console.log('usage: airlock-cli.mjs scan <ticket.json> | safe-view <ticket.json> | sweep <dir>');
  process.exit(1);
}
