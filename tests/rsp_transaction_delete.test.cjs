const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const htmlPath=process.env.RSP_TEST_HTML||path.join(__dirname,'../android/app/src/main/assets/index.html');
const html=fs.readFileSync(htmlPath,'utf8');
const a=html.indexOf('/* Rizerie Service Pro V27 — actions par onglet');
const b=html.indexOf("document.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]')",a);
assert(a>=0&&b>a,'transaction action helper block not found');
const helper=html.slice(a,b);
function base(){return {
 sales:[],consumptions:[],payments:[],prestations:[],openingStocks:[],purchaseOrders:[],attendance:[],employees:[],movements:[],
 magasins:[{id:'m1',name:'Mag1',siteId:'site1'},{id:'m2',name:'Mag2',siteId:'site1'}],
 articles:[{id:'a1',name:'GO',unit:'L',status:'Actif',buyPrice:10,category:'Carburants'}],
 caisses:[{id:'c1',name:'Cash1',siteId:'site1',solde:100},{id:'c2',name:'Cash2',siteId:null,solde:0}],
 sites:[{id:'site1',name:'Site1',tarif:10}],stocks:{m1:{a1:10},m2:{a1:0}},stockValues:{m1:{a1:100},m2:{a1:0}},seasons:[],nextOperation:1
}}
function make(seed){
 const notices=[];const c={console,structuredClone,Date,Math,Number,String,Object,Array,Map,Set,Error,
  document:{head:{append(){}},body:{append(){}},createElement(){return {textContent:''}},addEventListener(){},getElementById(){return null}},
  MENU:[],current:'magasins',CAT:['Carburants'],state:seed,postRender(){},
  putMvt(type,label,extra={}){seed.movements.unshift({ref:'NEW-'+(seed.movements.length+1),type,label,date:extra.date||'2026-12-16',...extra})},
  $(){return null},render(){},notify(...args){notices.push(args)},canSave(){return true},confirm(){return true},
  round2(n){return Math.round((Number(n)+Number.EPSILON)*100)/100},fmt(n){return String(Number(n))},money(n){return Number(n)+' Ar'},
  mgBy(id){return seed.magasins.find(x=>x.id===id)},artBy(id){return seed.articles.find(x=>x.id===id)},cashBy(id){return seed.caisses.find(x=>x.id===id)},siteBy(id){return seed.sites.find(x=>x.id===id)},
  stock(m,a){return Number(seed.stocks[m]?.[a]||0)},inventoryValue(m,a){let v=seed.stockValues[m]?.[a];return v===null?null:Number.isFinite(v)?v:0},
  unitCost(m,a){let q=Number(seed.stocks[m]?.[a]||0),v=seed.stockValues[m]?.[a];return q>0?(Number.isFinite(v)?v/q:null):(seed.articles.find(x=>x.id===a)?.buyPrice??null)},
  stockAdd(m,a,q,v){seed.stocks[m]??={};seed.stockValues[m]??={};seed.stocks[m][a]=Number(seed.stocks[m][a]||0)+q;seed.stockValues[m][a]=Number(seed.stockValues[m][a]||0)+v},
  stockMove(f,t,a,q){let oq=Number(seed.stocks[f]?.[a]||0),ov=Number(seed.stockValues[f]?.[a]||0),u=oq>0?ov/oq:(seed.articles.find(x=>x.id===a)?.buyPrice??null);if(!Number.isFinite(u)||oq<q)return null;let cost=q*u;seed.stocks[f][a]=oq-q;seed.stockValues[f][a]=ov-cost;seed.stocks[t]??={};seed.stockValues[t]??={};seed.stocks[t][a]=Number(seed.stocks[t][a]||0)+q;seed.stockValues[t][a]=Number(seed.stockValues[t][a]||0)+cost;return cost},
  today(){return '2026-12-16'},dateFR(x){return x},seasonFor(){return {status:'active',id:'ss1'}},siteCash(id){return seed.caisses.find(x=>x.siteId===id)},siteMg(id){return seed.magasins.find(x=>x.siteId===id)},isEmployeeActiveOn(e){return !!e&&e.status==='Actif'},poStatus(o){return o.status||'À recevoir'}
 };
 vm.runInContext(helper,vm.createContext(c));return {ctx:c,notices};
}
function checkOk(t,kind,id){assert.strictEqual(t.ctx.rspDeleteTransaction(kind,id),true,t.notices.at(-1)?.join(' '));}
// UI helpers provide Modifier and Supprimer together.
{
 const s=base();s.movements=[{ref:'M1',type:'Transfert stock',magSourceId:'m1',magDestId:'m2',articleId:'a1',quantity:1,cost:10}];const t=make(s),html=t.ctx.rspEditButton('sale','s1');
 assert.match(html,/Modifier/);assert.match(html,/Supprimer/);assert.match(html,/data-rsp-delete="sale"/);
 const m=t.ctx.rspMoveEditButton({ref:'M1'});assert.match(m,/data-rsp-delete-mvt="M1"/);
}
// Removing a sale restores both quantity/value to stock and the collected cash.
{
 const s=base();s.sales=[{id:'s1',date:'2026-12-10',magId:'m1',articleId:'a1',qty:2,price:25,total:50,cost:20,cashId:'c1'}];s.stocks.m1.a1=8;s.stockValues.m1.a1=80;s.caisses[0].solde=150;
 const m={ref:'SALE1',type:'Vente magasin',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:2,amount:50,cost:20,cashDestId:'c1'};s.movements=[m];const t=make(s);checkOk(t,'sale','s1');
 assert.equal(s.sales.length,0);assert.equal(s.movements.length,0);assert.equal(s.stocks.m1.a1,10);assert.equal(s.stockValues.m1.a1,100);assert.equal(s.caisses[0].solde,100);
}
// Refuse a sale deletion when newer stock operations depend on it.
{
 const s=base();s.sales=[{id:'s1',date:'2026-12-10',magId:'m1',articleId:'a1',qty:2,price:25,total:50,cost:20,cashId:'c1'}];s.stocks.m1.a1=8;s.stockValues.m1.a1=80;s.caisses[0].solde=150;
 s.movements=[{ref:'LATER',type:'Consommation article',magSourceId:'m1',articleId:'a1',quantity:1},{ref:'SALE1',type:'Vente magasin',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:2,amount:50,cost:20,cashDestId:'c1'}];
 const t=make(s);assert.strictEqual(t.ctx.rspDeleteTransaction('sale','s1'),false);assert.equal(s.sales.length,1);assert.equal(s.stocks.m1.a1,8);assert.equal(s.caisses[0].solde,150);
}
// Removing a consumption restores its stock cost and quantity.
{
 const s=base();s.consumptions=[{id:'u1',date:'2026-12-10',magId:'m1',articleId:'a1',qty:2,cost:20,motif:'Usage'}];s.stocks.m1.a1=8;s.stockValues.m1.a1=80;
 const m={ref:'USE1',type:'Consommation article',date:'2026-12-10',magSourceId:'m1',articleId:'a1',quantity:2,cost:20};s.movements=[m];const t=make(s);checkOk(t,'consumption','u1');assert.equal(s.stocks.m1.a1,10);assert.equal(s.stockValues.m1.a1,100);assert.equal(s.consumptions.length,0);
}
// Removing a stock transfer reverses source/destination stock and values.
{
 const s=base();s.stocks={m1:{a1:8},m2:{a1:2}};s.stockValues={m1:{a1:80},m2:{a1:20}};
 s.movements=[{ref:'TR1',type:'Transfert stock',magSourceId:'m1',magDestId:'m2',articleId:'a1',quantity:2,cost:20}];const t=make(s);checkOk(t,'transfer','TR1');
 assert.equal(s.stocks.m1.a1,10);assert.equal(s.stocks.m2.a1,0);assert.equal(s.stockValues.m1.a1,100);assert.equal(s.stockValues.m2.a1,0);assert.equal(s.movements.length,0);
}
// Removing a prestation reverses the service receipt, linked versement and linked GO transfer together.
{
 const s=base();s.prestations=[{id:'p1',date:'2026-12-10',siteId:'site1',kg:10,recette:100,go:2,goMagId:'m1',versement:20}];
 s.caisses[0].solde=80;s.caisses[1].solde=20;s.stocks={m1:{a1:8},m2:{a1:2}};s.stockValues={m1:{a1:80},m2:{a1:20}};
 s.movements=[{ref:'V1',type:'Versement',date:'2026-12-10',siteId:'site1',amount:20,cashSourceId:'c1',cashDestId:'c2'},
  {ref:'G1',type:'GO reçu',date:'2026-12-10',siteId:'site1',quantity:2,cost:20,magSourceId:'m1',magDestId:'m2',articleId:'a1'},
  {ref:'P1',type:'Prestation',date:'2026-12-10',siteId:'site1',amount:100,cashDestId:'c1',label:'10 kg · Rizerie Site1'}];
 const t=make(s);checkOk(t,'prestation','p1');assert.equal(s.prestations.length,0);assert.equal(s.movements.length,0);assert.equal(s.caisses[0].solde,0);assert.equal(s.caisses[1].solde,0);assert.equal(s.stocks.m1.a1,10);assert.equal(s.stocks.m2.a1,0);
}
// Removing a payment credits its originating cashbox.
{
 const s=base();s.employees=[{id:'e1',ref:'EMP-1',name:'Agent'}];s.payments=[{id:'pay1',date:'2026-12-10',employeeId:'e1',cashId:'c1',amount:30,period:'2026-12'}];s.caisses[0].solde=70;
 s.movements=[{ref:'PAY1',type:'Paiement personnel',date:'2026-12-10',employeeId:'e1',cashSourceId:'c1',amount:30}];const t=make(s);checkOk(t,'payment','pay1');assert.equal(s.caisses[0].solde,100);assert.equal(s.payments.length,0);assert.equal(s.movements.length,0);
}
// Simple cash operations are reversed appropriately.
{
 const s=base();s.caisses[0].solde=80;s.movements=[{ref:'OUT1',type:'Sortie caisse',cashSourceId:'c1',amount:20}];const t=make(s);checkOk(t,'cash','OUT1');assert.equal(s.caisses[0].solde,100);
}
{
 const s=base();s.caisses[0].solde=120;s.movements=[{ref:'IN1',type:'Entrée caisse',cashDestId:'c1',amount:20}];const t=make(s);checkOk(t,'cash','IN1');assert.equal(s.caisses[0].solde,100);
}
{
 const s=base();s.caisses[0].solde=80;s.caisses[1].solde=20;s.movements=[{ref:'CT1',type:'Transfert caisse',cashSourceId:'c1',cashDestId:'c2',amount:20}];const t=make(s);checkOk(t,'cash','CT1');assert.equal(s.caisses[0].solde,100);assert.equal(s.caisses[1].solde,0);
}
// Opening stock can be deleted only when the pre-opening stock was known to be zero.
{
 const s=base();s.openingStocks=[{ref:'SI-001',date:'2026-12-01',magId:'m1',articleId:'a1',qty:10,price:10,value:100,replacedDemoQty:0}];
 s.movements=[{ref:'OPEN1',type:'Stock initial',magDestId:'m1',articleId:'a1',quantity:10,label:'SI-001 · Mag1 · GO'}];const t=make(s);checkOk(t,'opening','SI-001');assert.equal(s.openingStocks.length,0);assert.equal(s.stocks.m1.a1,0);assert.equal(s.stockValues.m1.a1,0);
}
// A site creation gasoil opening can be removed only while the initial stock is untouched.
{
 const s=base();s.sites.push({id:'r1',name:'Rizerie X'});s.magasins.push({id:'mr1',name:'Magasin Rizerie X',siteId:'r1'});s.stocks.mr1={a1:5};s.stockValues.mr1={a1:50};
 s.movements=[{ref:'GOPEN',type:'Stock initial',siteId:'r1',magDestId:'mr1',articleId:'a1',quantity:5,label:'Gasoil ouverture 5 L · Rizerie X'}];
 const t=make(s);assert.equal(t.ctx.rspCanMoveDelete(s.movements[0]),true);const buttons=t.ctx.rspMoveEditButton(s.movements[0]);assert.match(buttons,/Supprimer/);assert.doesNotMatch(buttons,/Modifier/);
 checkOk(t,'site-gas-opening','GOPEN');assert.equal(s.stocks.mr1.a1,0);assert.equal(s.stockValues.mr1.a1,0);assert.equal(s.movements.length,0);
}
// A purchase removal reverses its cash outflow and stock entry.
{
 const s=base();s.stocks.m1.a1=10;s.stockValues.m1.a1=100;s.caisses[0].solde=0;
 s.movements=[{ref:'BUY1',type:'Sortie caisse',cashSourceId:'c1',magDestId:'m1',articleId:'a1',quantity:10,amount:100,isInventoryPurchase:true}];const t=make(s);checkOk(t,'purchase','BUY1');assert.equal(s.caisses[0].solde,100);assert.equal(s.stocks.m1.a1,0);assert.equal(s.stockValues.m1.a1,0);assert.equal(s.movements.length,0);
}
// Unreceived orders may be removed; received orders are blocked.
{
 const s=base();s.purchaseOrders=[{id:'o1',status:'À recevoir',lines:[]}];const t=make(s);checkOk(t,'order','o1');assert.equal(s.purchaseOrders.length,0);
}
{
 const s=base();s.purchaseOrders=[{id:'o1',status:'Reçu',receipts:[{id:'r1'}],lines:[{received:2}]}];const t=make(s);assert.strictEqual(t.ctx.rspDeleteTransaction('order','o1'),false);assert.equal(s.purchaseOrders.length,1);
}
// Presence removal is blocked once the same employee/month has been paid.
{
 const s=base();s.attendance=[{id:'a1',date:'2026-12-10',employeeId:'e1',siteId:'site1',status:'Présent'}];s.payments=[{id:'p1',employeeId:'e1',period:'2026-12'}];const t=make(s);assert.strictEqual(t.ctx.rspDeleteTransaction('attendance','a1'),false);assert.equal(s.attendance.length,1);
}
{
 const s=base();s.employees=[{id:'e1',name:'Agent'}];s.attendance=[{id:'a1',date:'2026-12-10',employeeId:'e1',siteId:'site1',status:'Présent'}];const t=make(s);checkOk(t,'attendance','a1');assert.equal(s.attendance.length,0);assert.equal(s.movements[0].type,'Suppression présence');
}
console.log('OK: safe delete transactions (stock, cash, prestation, attendance, orders) and history action buttons');
