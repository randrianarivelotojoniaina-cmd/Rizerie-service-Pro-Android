const fs = require('fs');
const assert = require('assert');
const path = require('path');

const htmlPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

// The Android Prestation screen must not put the action selector inside
// the collapsed "Voir les indicateurs" details element.
assert(!html.includes('Voir les indicateurs'), 'Obsolete Prestation indicators toggle is still present');
assert(!html.includes('class="mobile-optional prest-summary"'), 'Collapsed Prestation KPI details still exist');

// The action menu must be anchored to visible KPI cards only; otherwise use
// the page heading so buttons remain visible even when a card was in <details>.
assert(html.includes("const visibleCards=[...page.querySelectorAll('.cards')].find(el=>!el.closest('details:not([open])')&&!el.closest('[hidden]'));"),
  'Visible-card anchor guard is missing');
assert(html.includes("const anchor=visibleCards||page.querySelector('.heading');"),
  'Action menu does not fall back to the page heading');

const start = html.indexOf('function prestationsPage()');
const end = html.indexOf('function calcPrestation()', start);
assert(start >= 0 && end > start, 'Prestation page function could not be located');
const pageFn = html.slice(start, end);
assert(pageFn.includes("panel('⊕ Nouvelle prestation'"), 'Prestation form panel is missing');
assert(pageFn.includes("panel('▤ Historique des prestations'"), 'Prestation history panel is missing');

console.log('OK: Android Prestation opens with action buttons visible; obsolete indicators toggle removed.');
