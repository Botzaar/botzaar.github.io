// The next build number, free on both surfaces.
//
// A build number must never be used twice, on either surface, including a
// number that was rolled back. Production and staging each carry a
// build.json, and builds-used.txt keeps every number that has ever been
// written, because a rolled-back number is gone from the live files but its
// build still exists in his log.
//
// Usage: node tools/next-build.mjs          print the next free number
//        node tools/next-build.mjs --claim   take it: append to builds-used.txt, print it
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const LEDGER = path.join(root, 'builds-used.txt');

function readBuild(p) {
  try {
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    const n = parseInt(j.build, 10);
    return Number.isFinite(n) ? n : 0;
  } catch (e) { return 0; }
}

const prod = readBuild(path.join(root, 'build.json'));
const stage = readBuild(path.join(root, 'staging', 'build.json'));

function readLedger() {
  let used = [];
  try {
    used = fs.readFileSync(LEDGER, 'utf8').split('\n')
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return /^[0-9]+$/.test(line); })
      .map(function (line) { return parseInt(line, 10); });
  } catch (e) {}
  return used;
}

let used = readLedger();

const next = Math.max(prod, stage, 0, ...used) + 1;

if (process.argv.includes('--claim')) {
  // keep the file's own comment header, append the claimed number in order
  let head = '';
  try {
    head = fs.readFileSync(LEDGER, 'utf8').split('\n')
      .filter(function (line) { return line.indexOf('#') === 0; })
      .map(function (line) { return line + '\n'; }).join('');
  } catch (e) {}
  const lines = used.slice().sort(function (a, b) { return a - b; });
  lines.push(next);
  fs.writeFileSync(LEDGER, head + (head ? '\n' : '') + lines.join('\n') + '\n');
  console.log('build ' + next + ' claimed (production ' + prod + ', staging ' + stage + ', ledger ' + (used.length ? Math.max(...used) : 0) + ')');
} else {
  console.log(String(next));
}
