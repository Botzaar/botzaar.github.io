#!/usr/bin/env node
/* Copy production files into stage-gsi, leaving only the files listed in overrides.txt alone.
   Refuses to run (and exits non-zero) if any file stage-gsi carries is neither identical to
   production nor listed as an override, so drift cannot happen by accident.

   node tools/stage-gsi-sync/sync.mjs --check    report only, change nothing
   node tools/stage-gsi-sync/sync.mjs            copy, then verify
*/
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
/* which staging folder to sync, and its own override list: stage-gsi and stage-gsi2 are separate
   builds with separate reasons to differ, so neither list can excuse the other. */
const dirArg = process.argv.indexOf('--dir');
const DIR = dirArg > -1 ? process.argv[dirArg + 1] : 'stage-gsi';
const STAGE = join(ROOT, DIR);
const OVERRIDES = join(ROOT, 'tools', 'stage-gsi-sync', DIR === 'stage-gsi' ? 'overrides.txt' : 'overrides-' + DIR + '.txt');
const checkOnly = process.argv.includes('--check');

function overrides() {
  const out = new Set();
  for (const line of readFileSync(OVERRIDES, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    out.add(t);
  }
  return out;
}

function walk(dir, base = dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === '.git') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, base));
    else out.push(relative(ROOT, p));
  }
  return out;
}

const allow = overrides();
const staged = walk(STAGE);
const same = [], differing = [], drift = [], missingAtRoot = [], copied = [];

for (const rel of staged) {
  const rootPath = join(ROOT, rel.replace(new RegExp('^' + DIR + '/'), ''));
  if (!existsSync(rootPath)) { missingAtRoot.push(rel); continue; }
  const a = readFileSync(rootPath), b = readFileSync(join(ROOT, rel));
  if (a.equals(b)) { same.push(rel); continue; }
  if (allow.has(rel)) { differing.push(rel); continue; }
  drift.push(rel);
}

if (drift.length) {
  console.error('REFUSING: these files differ from production and are not on the override list:');
  for (const f of drift) console.error('  ' + f);
  console.error('Either re-run with the sync (which copies production over them) or add them to ' + relative(ROOT, OVERRIDES) + ' with a reason.');
  if (checkOnly) process.exit(1);
}

if (!checkOnly) {
  for (const rel of drift) {
    const rootPath = join(ROOT, rel.replace(new RegExp('^' + DIR + '/'), ''));
    writeFileSync(join(ROOT, rel), readFileSync(rootPath));
    copied.push(rel);
  }
}

const leftovers = drift.filter((rel) => {
  const rootPath = join(ROOT, rel.replace(new RegExp('^' + DIR + '/'), ''));
  return !readFileSync(rootPath).equals(readFileSync(join(ROOT, rel)));
});

console.log('staging files: ' + staged.length);
console.log('identical to production: ' + same.length);
console.log('on the override list: ' + (differing.length ? differing.join(', ') : 'none'));
console.log('copied from production: ' + (copied.length ? copied.join(', ') : 'none'));
if (missingAtRoot.length) console.log('only in staging, no production counterpart: ' + missingAtRoot.join(', '));
if (leftovers.length) { console.error('STILL DIFFERENT after sync: ' + leftovers.join(', ')); process.exit(1); }
console.log(checkOnly ? 'check passed: nothing is drifting off the list' : 'sync done: every file is identical to production or listed as an override');
