const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const htmlPath=process.env.RSP_INDEX_HTML||path.join(__dirname,'..','android','app','src','main','assets','index.html');
const html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf("// Chaque onglet commence par ses actions; l'action choisie seule reste affichée.");
const end=html.indexOf('function rspPanelGroupKey',start);
assert(start>=0&&end>start,'per-tab state helper block not found');
const actionState=html.slice(start,end);
const initStart=html.indexOf('function rspInitModuleActions(){',end);
const initEnd=html.indexOf('\nconst __rspOriginalPostRender',initStart);
assert(initStart>=0&&initEnd>initStart,'module action initializer not found');
const initFn=html.slice(initStart,initEnd);

const control={id:'s-qty',name:'',tagName:'INPUT',type:'number',value:'12',checked:false,disabled:false,dispatches:0,dispatchEvent(){this.dispatches++}};
const form={id:'sale-form',querySelectorAll(){return [control]}};
const page={querySelectorAll(selector){return selector==='form'?[form]:[]},querySelector(){return null}};
const context=vm.createContext({
  Object,Array,Map,String,Event,
  current:'magasins',
  $(){return page},
  console
});
vm.runInContext(actionState+'\n'+initFn,context);

// Capture the active sale form before leaving the Magasin tab.
vm.runInContext("rspActivePanel='workflow-sale';rspRememberCurrentPage();",context);
control.value='';

// Switching to another tab closes its own action menu but must not erase Magasin state.
vm.runInContext("current='personnel';rspInitModuleActions();",context);
assert.strictEqual(vm.runInContext('rspActivePanel',context),null);

// Returning to Magasin restores the selected action and the unsaved field value.
vm.runInContext("current='magasins';rspInitModuleActions();rspRestorePageDraft('magasins');",context);
assert.strictEqual(vm.runInContext('rspActivePanel',context),'workflow-sale');
assert.strictEqual(control.value,'12');
assert.ok(control.dispatches>=2,'input/change events should refresh dependent form calculations');
console.log('OK: active action and unsaved form fields persist when switching tabs');
