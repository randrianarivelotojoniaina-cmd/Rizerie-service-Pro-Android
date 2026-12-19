const fs=require('fs'),path=require('path'),assert=require('assert');
const root='android/app/src/main/';
const adapter=fs.readFileSync(root+'assets/android_adapter.js','utf8');
const html=fs.readFileSync(root+'assets/index.html','utf8');
const manifest=fs.readFileSync(root+'AndroidManifest.xml','utf8');
const gradle=fs.readFileSync('android/app/build.gradle','utf8');
const main=fs.readFileSync(root+'java/mg/rizerie/servicepro/MainActivity.java','utf8');
assert(!adapter.includes('mobile-scan-qr'),'QR scan UI remains in adapter');
assert(!adapter.includes('scanPairQr'),'QR bridge remains in adapter');
assert(!manifest.includes('android.permission.CAMERA'),'Camera permission should be removed');
assert(!manifest.includes('.QrScannerActivity'),'QR scanner activity remains registered');
assert(!gradle.includes('zxing'),'QR scanner dependency remains');
assert(!main.includes('QrScannerActivity'),'QR scanner native code remains');
assert(adapter.includes("rpc('export'"),'rpsync export missing');
assert(adapter.includes("rpc('import'"),'rpsync import missing');
assert(adapter.includes('.rpsync'),'rpsync extension missing');
assert(html.includes('ANDROID MOBILE COMPACT V1'),'mobile compact CSS missing');
assert(!html.includes('mobile-form-toggle'),'per-form fold control must be removed; action selection opens its form directly');
assert(html.includes('mobile-panel-collapsed'),'panel collapse support missing');
assert(gradle.includes('2.7.3-compact-no-qr'),'combined version name missing');
console.log('OK: no QR scanner; .rpsync export/import retained; compact mobile UI present (static contract only).');

assert(!html.includes('mobileFormVisibility'),'obsolete per-form visibility state remains');
assert(!html.includes('Afficher le formulaire')&&!html.includes('Masquer le formulaire'),'manual form reveal/hide controls must be absent');

assert(html.includes('FIX PERSONNEL MOBILE OVERLAP'),'mobile grid overlap fix missing');
assert(html.includes('grid-template-columns:minmax(0,1fr)!important'),'mobile one-column override missing');

const loginHtml=fs.readFileSync(root+'assets/login.html','utf8');
assert(loginHtml.includes('data-password-toggle=\"password\"'),'password visibility toggle missing');
assert(loginHtml.includes('input.type=show?\'text\':\'password\''),'password toggle behavior missing');
assert(loginHtml.includes('aria-pressed'),'password toggle accessible state missing');
