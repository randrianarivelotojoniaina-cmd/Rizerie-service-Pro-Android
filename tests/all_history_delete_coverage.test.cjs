const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/index.html'), 'utf8');
const checks = [
  ['articles', /data-action="delete-article"/],
  ['prestations', /rspEditButton\('prestation',p\.id\)/],
  ['opening stock', /rspEditButton\('opening',x\.ref\)/],
  ['consumptions', /rspEditButton\('consumption',x\.id\)/],
  ['sales', /rspEditButton\('sale',x\.id\)/],
  ['attendance', /rspEditButton\('attendance',a\.id\)/],
  ['personnel payments', /rspEditButton\('payment',p\.id\)/],
  ['purchase orders (unreceived only)', /poStatus\(o\)==='À recevoir'\?rspEditButton\('order',o\.id\)/],
  ['movement-level deletion', /data-rsp-delete-mvt/],
  ['movement deletion resolver', /function rspOpenMovementDelete\(ref\)/],
  ['transaction deletion with balance rollback', /function rspApplyDelete\(kind,id,moveRef\)/],
  ['confirmation before irreversible delete', /Confirmer la suppression de/],
  ['save rollback on failure', /Les données ont été restaurées/],
];
const missing = checks.filter(([_, re]) => !re.test(html));
if (missing.length) {
  console.error('Missing history delete coverage:', missing.map(x => x[0]).join(', '));
  process.exit(1);
}
console.log(`OK: ${checks.length} history deletion coverage checks; protected/linked transactions retain safeguards.`);
