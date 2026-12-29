const fs = require('fs');
const assert = require('assert');
const path = require('path');

const htmlPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

// The Android Prestation screen must not put the action selector inside
// the collapsed "Voir les indicateurs" details element.
assert(!html.includes('Voir les indicateurs'), 'Obsolete Prestation indicators toggle is still present');
assert(!html.includes('class="mobile-optional prest-summary"'), 'Collapsed Prestation KPI details still exist');
assert(!html.includes('Afficher le formulaire') && !html.includes('mobile-form-toggle') && !html.includes('mobile-form-folded'), 'Per-form reveal toggle must be removed so action buttons open the form directly');

// The action menu must be anchored to visible KPI cards only; otherwise use
// the page heading so buttons remain visible even when a card was in <details>.
assert(html.includes("const visibleCards=[...page.querySelectorAll('.cards')].find(el=>!el.closest('details:not([open])')&&!el.closest('[hidden]'));"),
  'Visible-card anchor guard is missing');
assert(html.includes("const anchor=visibleCards||page.querySelector('.heading');"),
  'Action menu does not fall back to the page heading');
assert(html.includes("rspActivePanel=current==='prestations'?null:"),
  'Prestation must reset to the open action-buttons menu when the page is entered');
assert(html.includes("if(has('historique'))return 'workflow-prestation-history';"),
  'Prestation history must have its own direct action button');
assert(html.includes("if(has('nouvelle prestation','calculs automatiques','règles de saisie'))return 'workflow-prestation-entry';"),
  'New Prestation must have its own direct action button');
assert(html.includes("'workflow-prestation-entry':'＋ Nouvelle prestation'"),
  'New Prestation action button label is missing');
assert(html.includes("'workflow-prestation-history':'▤ Historique des prestations'"),
  'Prestation history action button label is missing');
assert(html.includes("p.classList.remove('mobile-panel-collapsed')"), 'Selecting an action must expand its form panel immediately');
assert(html.includes('data-rsp-delete=') && html.includes('data-rsp-delete-mvt='), 'History delete controls are missing');

const start = html.indexOf('function prestationsPage()');
const end = html.indexOf('function calcPrestation()', start);
assert(start >= 0 && end > start, 'Prestation page function could not be located');
const pageFn = html.slice(start, end);
assert(pageFn.includes("panel('⊕ Nouvelle prestation'"), 'Prestation form panel is missing');
assert(pageFn.includes("panel('▤ Historique des prestations'"), 'Prestation history panel is missing');

console.log('OK: Android Prestation opens with action buttons visible; obsolete indicators toggle removed.');
