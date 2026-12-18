const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('android/app/src/main/assets/index.html', 'utf8');

for (const id of ['p-go', 'p-versement', 'r-go', 'emp-rate']) {
  const match = source.match(new RegExp(`<input\\b[^>]*\\bid=["']${id}["'][^>]*>`, 'i'));
  assert.ok(match, `Android: input ${id} exists`);
  assert.doesNotMatch(match[0], /\bvalue=["']0(?:\.0*)?["']/i, `Android: ${id} must not start with zero`);
}

assert.match(source, /data-po-receive="\$\{i\}"/);
assert.doesNotMatch(source, /data-po-receive="\$\{i\}"[^>]*value=["']0["']/);
assert.match(source, /go=num\(\$\('r-go'\)\.value\|\|0\)/);
assert.match(source, /qty:num\(el\.value\|\|0\)/);
assert.match(source, /go=num\(\$\('p-go'\)\.value\|\|0\)/);
assert.match(source, /versement=num\(\$\('p-versement'\)\.value\|\|0\)/);
console.log('OK: optional numeric inputs start blank; empty optional values are treated as zero.');
