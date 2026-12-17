const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','android','app','src','main','assets','index.html'),'utf8');
const a=html.indexOf('/* Rizerie Service Pro V27 — actions par onglet');
const b=html.indexOf("document.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]')",a);
assert(a>=0&&b>a,'helper block not found');
const helper=html.slice(a,b);
function makeCtx(seed){
 let modal={dataset:{},remove(){this.removed=true}};
 const context={
  console,structuredClone,Date,Math,Number,String,Object,Array,Map,
  document:{head:{append(){}},body:{append(){}},createElement(){return {textContent:'',append(){}}},addEventListener(){},getElementById(id){return id==='rsp-edit-modal'?modal:null}},
  MENU:[],current:'magasins',CAT:['Carburants'],
  state:seed,
  postRender(){},putMvt(type,label,extra={}){seed.movements.unshift({ref:'MVT-'+(seed.movements.length+1),type,label,date:new Date().toISOString(),...extra})},
  $(){return null},render(){},notify(...x){console.log('notify',...x)},canSave(){return true},
  round2(n){return Math.round((Number(n)+Number.EPSILON)*100)/100},fmt(n){return String(Number(n))},money(n){return Number(n)+' Ar'},
  mgBy(id){return seed.magasins.find(x=>x.id===id)},artBy(id){return seed.articles.find(x=>x.id===id)},cashBy(id){return seed.caisses.find(x=>x.id===id)},siteBy(id){return seed.sites.find(x=>x.id===id)},
  stock(m,a){return Number(seed.stocks[m]?.[a]||0)}, inventoryValue(m,a){const v=seed.stockValues[m]?.[a];return v===null?null:Number.isFinite(v)?v:0},
  unitCost:(m,a)=>{const q=Number(seed.stocks[m]?.[a]||0),v=seed.stockValues[m]?.[a];return q>0?(Number.isFinite(v)?v/q:null):(seed.articles.find(x=>x.id===a)?.buyPrice??null)},
  stockAdd:(m,a,q,v)=>{seed.stocks[m]??={};seed.stockValues[m]??={};seed.stocks[m][a]=Number(seed.stocks[m][a]||0)+q;const ov=seed.stockValues[m][a]??0;seed.stockValues[m][a]=ov+v},
  stockTake:(m,a,q)=>{const oldQ=Number(seed.stocks[m]?.[a]||0),oldV=Number(seed.stockValues[m]?.[a]||0),u=oldQ>0?oldV/oldQ:(seed.articles.find(x=>x.id===a)?.buyPrice??null);if(!Number.isFinite(u)||oldQ+1e-8<q)return null;const cost=q*u;seed.stocks[m][a]=oldQ-q;seed.stockValues[m][a]=Math.max(0,oldV-cost);return cost},
  stockMove(from,to,a,q){const src=Number(seed.stocks[from]?.[a]||0),val=Number(seed.stockValues[from]?.[a]||0),unit=src>0?val/src:(seed.articles.find(x=>x.id===a)?.buyPrice??null);if(!Number.isFinite(unit)||src<q)return null;const c=q*unit;seed.stocks[from][a]=src-q;seed.stockValues[from][a]=val-c;seed.stocks[to]??={};seed.stockValues[to]??={};seed.stocks[to][a]=Number(seed.stocks[to][a]||0)+q;seed.stockValues[to][a]=Number(seed.stockValues[to][a]||0)+c;return c},
  today(){return '2026-12-16'},dateFR(x){return x},seasonFor(){return {status:'active',id:'season1'}},siteCash(id){return seed.caisses.find(x=>x.siteId===id)},siteMg(id){return seed.magasins.find(x=>x.siteId===id)}
 };
 const ctx=vm.createContext(context);vm.runInContext(helper,ctx);return {ctx,setModal(data){modal.dataset=data},modal};
}
function form(values){return {querySelectorAll(){return Object.entries(values).map(([k,v])=>({dataset:{rspField:k},value:String(v)}))}}}
// Sale: restore old stock/cash, apply new quantity/price, preserve the same transaction row.
{
 const state={sales:[{id:'s1',date:'2026-12-10',magId:'m1',siteId:'r1',articleId:'a1',qty:10,price:20,total:200,cost:100,cashId:'c1'}],consumptions:[],payments:[],prestations:[],openingStocks:[],movements:[{ref:'MVT-1',type:'Vente magasin',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:10,amount:200,cost:100,cashDestId:'c1',label:'vente'}],magasins:[{id:'m1',name:'M1',siteId:'r1'}],articles:[{id:'a1',name:'Rice',unit:'kg',status:'Actif',buyPrice:10}],caisses:[{id:'c1',name:'C1',siteId:'r1',solde:200}],sites:[],stocks:{m1:{a1:90}},stockValues:{m1:{a1:900}}};
 const t=makeCtx(state);t.setModal({kind:'sale',id:'s1',moveRef:'MVT-1'});t.ctx.rspSubmitEdit(form({date:'2026-12-11',magId:'m1',articleId:'a1',qty:12,price:25,cashId:'c1'}));
 assert.strictEqual(state.sales[0].qty,12);assert.strictEqual(state.sales[0].total,300);assert.strictEqual(state.stocks.m1.a1,88);assert.strictEqual(state.stockValues.m1.a1,880);assert.strictEqual(state.caisses[0].solde,300);assert.strictEqual(state.movements[0].quantity,12);
}
// Consumption: return recorded cost to stock, then charge the new CMUP cost.
{
 const state={sales:[],consumptions:[{id:'u1',date:'2026-12-10',magId:'m1',siteId:'r1',articleId:'a1',qty:5,cost:50,motif:'old'}],payments:[],prestations:[],openingStocks:[],movements:[{ref:'MVT-1',type:'Consommation article',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:5,cost:50,label:'old'}],magasins:[{id:'m1',name:'M1',siteId:'r1'}],articles:[{id:'a1',name:'Grease',unit:'kg',status:'Actif',buyPrice:10,category:'other'}],caisses:[],sites:[],stocks:{m1:{a1:5}},stockValues:{m1:{a1:50}}};
 const t=makeCtx(state);t.setModal({kind:'consumption',id:'u1',moveRef:'MVT-1'});t.ctx.rspSubmitEdit(form({date:'2026-12-12',magId:'m1',articleId:'a1',qty:7,motif:'new'}));
 assert.strictEqual(state.consumptions[0].qty,7);assert.strictEqual(state.stocks.m1.a1,3);assert.strictEqual(state.stockValues.m1.a1,30);assert.strictEqual(state.movements[0].quantity,7);
}
// Transfer: exact cost is reversed from destination and re-applied to the edited destination.
{
 const state={sales:[],consumptions:[],payments:[],prestations:[],openingStocks:[],movements:[{ref:'MVT-1',type:'Transfert stock',date:'2026-12-10',magSourceId:'m1',magDestId:'m2',articleId:'a1',quantity:10,cost:100,label:'old'}],magasins:[{id:'m1',name:'M1'},{id:'m2',name:'M2'},{id:'m3',name:'M3'}],articles:[{id:'a1',name:'Rice',unit:'kg',status:'Actif',buyPrice:10}],caisses:[],sites:[],stocks:{m1:{a1:90},m2:{a1:60},m3:{a1:0}},stockValues:{m1:{a1:900},m2:{a1:600},m3:{a1:0}}};
 const t=makeCtx(state);t.setModal({kind:'transfer',id:'MVT-1',moveRef:'MVT-1'});t.ctx.rspSubmitEdit(form({date:'2026-12-12',sourceId:'m1',destId:'m3',articleId:'a1',qty:12}));
 assert.strictEqual(state.movements[0].magDestId,'m3');assert.strictEqual(state.stocks.m1.a1,88);assert.strictEqual(state.stockValues.m1.a1,880);assert.strictEqual(state.stocks.m2.a1,50);assert.strictEqual(state.stockValues.m2.a1,500);assert.strictEqual(state.stocks.m3.a1,12);assert.strictEqual(state.stockValues.m3.a1,120);
}
// Later stock movement must block an edit instead of silently corrupting CMUP.
{
 const state={sales:[{id:'s1',date:'2026-12-10',magId:'m1',articleId:'a1',qty:10,price:20,total:200,cost:100,cashId:'c1'}],consumptions:[],payments:[],prestations:[],openingStocks:[],movements:[{ref:'MVT-2',type:'Consommation article',date:'2026-12-12',magSourceId:'m1',articleId:'a1',quantity:2,cost:20},{ref:'MVT-1',type:'Vente magasin',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:10,amount:200,cost:100,cashDestId:'c1'}],magasins:[{id:'m1',name:'M1'}],articles:[{id:'a1',name:'Rice',unit:'kg',status:'Actif',buyPrice:10}],caisses:[{id:'c1',name:'C1',solde:200}],sites:[],stocks:{m1:{a1:88}},stockValues:{m1:{a1:880}}};
 const t=makeCtx(state);t.setModal({kind:'sale',id:'s1',moveRef:'MVT-1'});t.ctx.rspSubmitEdit(form({date:'2026-12-11',magId:'m1',articleId:'a1',qty:12,price:25,cashId:'c1'}));
 assert.strictEqual(state.sales[0].qty,10,'blocked edit must preserve record');assert.strictEqual(state.stocks.m1.a1,88,'blocked edit must preserve stock');
}
console.log('OK: transaction edit regression checks (sale, consumption, transfer, later-stock guard)');
