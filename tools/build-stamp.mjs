// One stamp for a staging build, written in one place so the page and build.json cannot drift.
// Usage: node tools/build-stamp.mjs 267      (set both to 267)
//        node tools/build-stamp.mjs --next   (take the highest of the two, add one)
import fs from 'node:fs';
const PAGE = 'staging/index.html';
const JSONF = 'staging/build.json';
const page = fs.readFileSync(PAGE, 'utf8');
const m = page.match(/data-build="(\d+)"/);
if (!m) { console.error('no data-build stamp found in ' + PAGE); process.exit(1); }
let jb = 0;
try { jb = parseInt(JSON.parse(fs.readFileSync(JSONF, 'utf8')).build, 10) || 0; } catch (e) {}
const pageBuild = parseInt(m[1], 10);
const arg = process.argv[2];
if (arg === '--check') {
  // The gate: a release whose page stamp and build.json disagree is refused here.
  if (!m) { console.error('no data-build stamp in ' + PAGE); process.exit(1); }
  if (!jb) { console.error('no usable build number in ' + JSONF); process.exit(1); }
  if (parseInt(m[1], 10) !== jb) {
    console.error('data-build ' + m[1] + ' in ' + PAGE + ' disagrees with build.json ' + jb);
    process.exit(1);
  }
  console.log('stamp agrees: data-build ' + m[1] + ' = build.json ' + jb);
  process.exit(0);
}
let next;
if (arg === '--next') {
  // a number already used on production, or ever used at all, is not free:
  // take the highest of the page, staging json, production json and the ledger
  var prod = 0, ledger = [];
  try { prod = parseInt(JSON.parse(fs.readFileSync('build.json', 'utf8')).build, 10) || 0; } catch (e) {}
  try { ledger = fs.readFileSync('builds-used.txt', 'utf8').split(/\s+/).map(function (s) { return parseInt(s, 10); }).filter(function (n) { return Number.isFinite(n); }); } catch (e) {}
  next = Math.max(pageBuild, jb, prod, 0, ...ledger) + 1;
}
else if (arg && /^\d+$/.test(arg)) next = parseInt(arg, 10);
else { console.error('usage: node tools/build-stamp.mjs <number>|--next'); process.exit(1); }
// 2271: the script tags keep their own version, and it has to move with the build or a
// browser serves the previous ext.js from cache and the member runs old code after a deploy.
const out = page.replace(/data-build="\d+"/, 'data-build="' + next + '"').replace(/\?v=\d+/g, '?v=' + next);
if (out !== page) fs.writeFileSync(PAGE, out);
fs.writeFileSync(JSONF, JSON.stringify({ build: String(next) }) + '\n');
const after = fs.readFileSync(PAGE, 'utf8').match(/data-build="(\d+)"/)[1];
const afterJson = String(JSON.parse(fs.readFileSync(JSONF, 'utf8')).build);
if (after !== afterJson) { console.error('stamp still disagrees: page ' + after + ' json ' + afterJson); process.exit(1); }
console.log('build ' + next + ' written to ' + PAGE + ' and ' + JSONF + ' (was page ' + pageBuild + ', json ' + jb + ')');
