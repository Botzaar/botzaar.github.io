// Pins every local module version in the page to the build number, so a stale
// device is forced to fetch fresh modules on its next load. Usage: node pin-assets.mjs <page.html> <build>
import fs from 'fs';
const [page, build] = process.argv.slice(2);
if (!page || !build) {
  console.error('usage: node pin-assets.mjs <page.html> <build>');
  process.exit(1);
}
let s = fs.readFileSync(page, 'utf8');
const before = s;
s = s.replace(/((?:src|href)=")([^"?]+\.(?:js|css))\?v=[^"&]*/g, (m, pre, file) => pre + file + '?v=' + build);
fs.writeFileSync(page, s);
const n = (before.match(/\?v=[^"&]*/g) || []).length;
console.log(`${page}: pinned ${n} version strings to ${build}`);
