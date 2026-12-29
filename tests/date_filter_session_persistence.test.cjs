const fs = require('fs');
const html = fs.readFileSync('android/app/src/main/assets/index.html', 'utf8');
const checks = [
  ['session-only date cache', /const\s+rspSessionDateValues\s*=\s*new\s+Map\(\)/],
  ['capture date input changes', /document\.addEventListener\('input',e=>\{rspRememberSessionDate\(e\.target\)/],
  ['capture date change events', /document\.addEventListener\('change',e=>\{rspRememberSessionDate\(e\.target\)/],
  ['restore after rerender with startup-safe guard', /function postRender\([\s\S]*?if\(typeof rspRestoreSessionDates===['\"]function['\"]\)rspRestoreSessionDates\(\)\s*;[\s\S]*?\}/],
  ['only date inputs with ids are restored', /querySelectorAll\('#page input\[type=\\"date\\"\]\[id\]'\)/],
  ['no persistent storage for date cache', !/localStorage\.(?:setItem|getItem)\([^\n]*rspSessionDate|sessionStorage\.(?:setItem|getItem)\([^\n]*rspSessionDate/.test(html)],
];
for (const [name, pattern] of checks) {
  const ok = pattern instanceof RegExp ? pattern.test(html) : pattern;
  if (!ok) throw new Error(`FAIL: ${name}`);
  console.log(`OK: ${name}`);
}
