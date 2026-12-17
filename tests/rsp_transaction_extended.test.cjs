const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
// Use the Android source included in this repository so GitHub Actions does not
// depend on a developer-machine absolute path or the optional Windows bundle.
const htmlPath=process.env.RSP_TEST_HTML||path.join(__dirname,'../android/app/src/main/assets/index.html');
const html=fs.readFileSync(htmlPath,'utf8');
const a=html.indexOf('/* Rizerie Service Pro V27 — actions par onglet');
const b=html.indexOf("document.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]')",a);
assert(a>=0&&b>a,'patch helper block not found'); const helper=html.slice(a,b);
function make(seed){
 let modal={dataset:{},remove(){this.removed=true}};
 const c={console,structuredClone,Date,Math,Number,String,Object,Array,Map,document:{head:{append(){}},body:{append(){}},createElement(){return {textContent:''}},addEventListener(){},getElementById(id){return id==='rsp-edit-modal'?modal:null}},MENU:[],current:'magasins',CAT:['Carburants'],state:seed,
  postRender(){},putMvt(type,label,extra={}){seed.movements.unshift({ref:'NEW-'+(seed.movements.length+1),type,label,date:extra.date||'2026-12-16',...extra})},$(){return null},render(){},notify(...args){console.log('NOTIFY',...args)},canSave(){return true},round2(n){return Math.round((Number(n)+Number.EPSILON)*100)/100},fmt(n){return String(Number(n))},money(n){return Number(n)+' Ar'},
  mgBy(id){return seed.magasins.find(x=>x.id===id)},artBy(id){return seed.articles.find(x=>x.id===id)},cashBy(id){return seed.caisses.find(x=>x.id===id)},siteBy(id){return seed.sites.find(x=>x.id===id)},stock(m,a){return Number(seed.stocks[m]?.[a]||0)},inventoryValue(m,a){let v=seed.stockValues[m]?.[a];return v===null?null:Number.isFinite(v)?v:0},
  unitCost(m,a){let q=Number(seed.stocks[m]?.[a]||0),v=seed.stockValues[m]?.[a];return q>0?(Number.isFinite(v)?v/q:null):(seed.articles.find(x=>x.id===a)?.buyPrice??null)},
  stockAdd(m,a,q,v){seed.stocks[m]??={};seed.stockValues[m]??={};seed.stocks[m][a]=Number(seed.stocks[m][a]||0)+q;seed.stockValues[m][a]=Number(seed.stockValues[m][a]||0)+v},
  stockTake(m,a,q){let oq=Number(seed.stocks[m]?.[a]||0),ov=Number(seed.stockValues[m]?.[a]||0),u=oq>0?ov/oq:(seed.articles.find(x=>x.id===a)?.buyPrice??null);if(!Number.isFinite(u)||oq<q)return null;let cost=q*u;seed.stocks[m][a]=oq-q;seed.stockValues[m][a]=ov-cost;return cost},
  stockMove(f,t,a,q){let oldQ=Number(seed.stocks[f]?.[a]||0),oldV=Number(seed.stockValues[f]?.[a]||0),u=oldQ>0?oldV/oldQ:(seed.articles.find(x=>x.id===a)?.buyPrice??null);if(!Number.isFinite(u)||oldQ<q)return null;let cost=q*u;seed.stocks[f][a]=oldQ-q;seed.stockValues[f][a]=oldV-cost;seed.stocks[t]??={};seed.stockValues[t]??={};seed.stocks[t][a]=Number(seed.stocks[t][a]||0)+q;seed.stockValues[t][a]=Number(seed.stockValues[t][a]||0)+cost;return cost},
  today(){return '2026-12-16'},dateFR(x){return x},seasonFor(){return {status:'active',id:'ss1'}},siteCash(id){return seed.caisses.find(x=>x.siteId===id)},siteMg(id){return seed.magasins.find(x=>x.siteId===id)},isEmployeeActiveOn(e){return !!e&&e.status==='Actif'},poStatus(o){return o.status||'À recevoir'}
 };
 const ctx=vm.createContext(c);vm.runInContext(helper,ctx);return {ctx,setModal(d){modal.dataset=d},modal};
}
function form(values){return {querySelectorAll(){return Object.entries(values).map(([k,v])=>({dataset:{rspField:k},value:String(v)}))}}}
function base(){return {sales:[],consumptions:[],payments:[],prestations:[],openingStocks:[],purchaseOrders:[],attendance:[],employees:[],movements:[],magasins:[{id:'m1',name:'Mag1',siteId:'site1'},{id:'m2',name:'Mag2',siteId:'site1'}],articles:[{id:'a1',name:'GO',unit:'L',status:'Actif',buyPrice:10,category:'Carburants'}],caisses:[{id:'c1',name:'Cash1',siteId:'site1',solde:100},{id:'c2',name:'Cash2',siteId:null,solde:0}],sites:[{id:'site1',name:'Site1',tarif:10}],stocks:{m1:{a1:10},m2:{a1:0}},stockValues:{m1:{a1:100},m2:{a1:0}},seasons:[]}}
// Opening stock modification
{
 let s=base();s.openingStocks=[{ref:'SI-001',date:'2026-12-01',magId:'m1',articleId:'a1',qty:10,price:10,value:100}];s.movements=[{ref:'M1',type:'Stock initial',date:'2026-12-01',magDestId:'m1',articleId:'a1',quantity:10,inventoryValue:100,label:'SI-001 · Mag1 · GO'}];
 let t=make(s);t.setModal({kind:'opening',id:'SI-001',moveRef:'M1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',qty:12}));assert.equal(s.stocks.m1.a1,12);assert.equal(s.stockValues.m1.a1,120);assert.equal(s.openingStocks[0].qty,12);assert.equal(s.movements[0].date,'2026-12-02');
}
// Personnel payment edit across cash accounts
{
 let s=base();s.employees=[{id:'e1',ref:'EMP-1',name:'Agent',siteId:'site1'}];s.payments=[{id:'p1',date:'2026-12-01',employeeId:'e1',cashId:'c1',amount:20,period:'2026-12',note:''}];s.caisses[0].solde=80;s.movements=[{ref:'M1',type:'Paiement personnel',date:'2026-12-01',employeeId:'e1',cashSourceId:'c1',amount:20}];
 let t=make(s);t.setModal({kind:'payment',id:'p1',moveRef:'M1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',employeeId:'e1',cashId:'c2',amount:30,period:'2026-12',note:'fix'}));assert.equal(t.ctx.state.caisses[0].solde,80);assert.equal(t.ctx.state.caisses[1].solde,0);assert.equal(t.ctx.state.payments[0].amount,20); // blocked and rolled back
}
// Payment edit when destination cash can cover the new amount
{
 let s=base();s.employees=[{id:'e1',ref:'EMP-1',name:'Agent',siteId:'site1'}];s.payments=[{id:'p1',date:'2026-12-01',employeeId:'e1',cashId:'c1',amount:20,period:'2026-12',note:''}];s.caisses[0].solde=80;s.caisses[1].solde=100;s.movements=[{ref:'M1',type:'Paiement personnel',date:'2026-12-01',employeeId:'e1',cashSourceId:'c1',amount:20}];
 let t=make(s);t.setModal({kind:'payment',id:'p1',moveRef:'M1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',employeeId:'e1',cashId:'c2',amount:30,period:'2026-12',note:'fix'}));assert.equal(s.caisses[0].solde,100);assert.equal(s.caisses[1].solde,70);assert.equal(s.payments[0].cashId,'c2');assert.equal(s.movements[0].amount,30);
}
// Cash transfer edit with sufficient destination balance
{
 let s=base();s.caisses[0].solde=80;s.caisses[1].solde=20;s.movements=[{ref:'M1',type:'Transfert caisse',date:'2026-12-01',cashSourceId:'c1',cashDestId:'c2',amount:20,label:'20 Ar : Cash1 → Cash2'}];
 let t=make(s);t.setModal({kind:'cash',id:'M1',moveRef:'M1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',sourceId:'c1',destId:'c2',amount:30}));assert.equal(s.caisses[0].solde,70);assert.equal(s.caisses[1].solde,30);assert.equal(s.movements[0].amount,30);
}
// Cash entry edit restores the original entry before applying the new amount
{
 let s=base();s.caisses[0].solde=120;s.movements=[{ref:'M1',type:'Entrée caisse',date:'2026-12-01',cashDestId:'c1',amount:20,label:'20 Ar · recap'}];
 let t=make(s);t.setModal({kind:'cash',id:'M1',moveRef:'M1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',cashId:'c1',amount:30,motif:'correction'}));assert.equal(s.caisses[0].solde,130);assert.equal(s.movements[0].amount,30);
}
// Attendance correction creates an audit movement and updates the same record
{
 let s=base();s.employees=[{id:'e1',ref:'EMP-1',name:'Agent',siteId:'site1',status:'Actif'}];s.attendance=[{id:'att1',date:'2026-12-10',employeeId:'e1',siteId:'site1',status:'Absent',note:'old'}];
 let t=make(s);t.setModal({kind:'attendance',id:'att1',moveRef:''});t.ctx.rspSubmitEdit(form({status:'Présent',note:'Correction'}));assert.equal(s.attendance[0].status,'Présent');assert.equal(s.movements[0].type,'Correction présence');assert.equal(s.movements[0].module,'personnel');
}
// Prestation correction reverses the original recipe and versement, then applies updated values
{
 let s=base();s.prestations=[{id:'p1',date:'2026-12-10',siteId:'site1',kg:10,recette:100,go:0,versement:20}];s.caisses[0].solde=80;s.caisses[1].solde=20;s.movements=[{ref:'V1',type:'Versement',date:'2026-12-10',siteId:'site1',amount:20,cashSourceId:'c1',cashDestId:'c2',label:'20 Ar'}, {ref:'P1',type:'Prestation',date:'2026-12-10',siteId:'site1',amount:100,cashDestId:'c1',label:'10 kg · Rizerie Site1'}];
 let t=make(s);t.setModal({kind:'prestation',id:'p1',moveRef:'P1'});t.ctx.rspSubmitEdit(form({date:'2026-12-11',siteId:'site1',kg:12,go:0,goMagId:'m1',versement:30,versementCashId:'c2',note:'maj'}));assert.equal(s.prestations[0].recette,120);assert.equal(s.caisses[0].solde,90);assert.equal(s.caisses[1].solde,30);assert.equal(s.movements.find(m=>m.ref==='P1').amount,120);assert.equal(s.movements.find(m=>m.ref==='V1').amount,30);
}
// Prestation GO edit reverses and reapplies the original stock transfer at recorded cost.
{
 let s=base();s.magasins=[{id:'m1',name:'Central',siteId:null},{id:'m2',name:'Site store',siteId:'site1'}];s.stocks={m1:{a1:8},m2:{a1:2}};s.stockValues={m1:{a1:80},m2:{a1:20}};s.prestations=[{id:'p1',date:'2026-12-10',siteId:'site1',kg:10,recette:100,go:2,goMagId:'m1',versement:20}];s.caisses[0].solde=80;s.caisses[1].solde=20;
 s.movements=[{ref:'V1',type:'Versement',date:'2026-12-10',siteId:'site1',amount:20,cashSourceId:'c1',cashDestId:'c2',label:'20 Ar'}, {ref:'G1',type:'GO reçu',date:'2026-12-10',siteId:'site1',quantity:2,cost:20,magSourceId:'m1',magDestId:'m2',articleId:'a1',label:'2 L'}, {ref:'P1',type:'Prestation',date:'2026-12-10',siteId:'site1',amount:100,cashDestId:'c1',label:'10 kg · Rizerie Site1'}];
 let t=make(s);t.setModal({kind:'prestation',id:'p1',moveRef:'P1'});t.ctx.rspSubmitEdit(form({date:'2026-12-11',siteId:'site1',kg:12,go:3,goMagId:'m1',versement:30,versementCashId:'c2',note:'maj'}));let st=t.ctx.state;assert.equal(st.prestations[0].recette,120);assert.equal(st.caisses[0].solde,90);assert.equal(st.caisses[1].solde,30);assert.equal(st.stocks.m1.a1,7);assert.equal(st.stocks.m2.a1,3);assert.equal(st.stockValues.m1.a1,70);assert.equal(st.stockValues.m2.a1,30);assert.equal(st.movements.find(m=>m.ref==='G1').cost,30);assert.equal(st.movements.find(m=>m.ref==='V1').amount,30);
}
// Movement ownership separates the prestation's GO/versement from Magasin and Caisse totals.
{
 let s=base();let t=make(s);let owner=t.ctx.rspMoveOwner;assert.equal(owner({type:'GO reçu'}),'prestations');assert.equal(owner({type:'Versement'}),'prestations');assert.equal(owner({type:'Vente magasin'}),'magasins');assert.equal(owner({type:'Transfert caisse'}),'caisses');assert.equal(owner({type:'Correction présence'}),'personnel');
}

// Purchase edit reverses and reapplies both inventory value and cash, preserving the same movement.
{
 let s=base();s.articles[0].buyPrice=10;s.stocks={m1:{a1:15},m2:{a1:0}};s.stockValues={m1:{a1:125},m2:{a1:0}};s.caisses[0].solde=900;s.caisses[1].solde=200;
 s.movements=[{ref:'BUY1',type:'Sortie caisse',date:'2026-12-01',amount:100,cashSourceId:'c1',magDestId:'m1',articleId:'a1',quantity:10,isInventoryPurchase:true,label:'100 Ar · Achat GO',module:'caisses'}];
 let t=make(s);assert.equal(t.ctx.rspResolveMovement('BUY1').kind,'purchase');t.setModal({kind:'purchase',id:'BUY1',moveRef:'BUY1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',cashId:'c2',amount:120,motif:'Achat corrigé',magId:'m2',qty:8}));
 assert.equal(s.caisses[0].solde,1000);assert.equal(s.caisses[1].solde,80);assert.equal(s.stocks.m1.a1,5);assert.equal(s.stockValues.m1.a1,25);assert.equal(s.stocks.m2.a1,8);assert.equal(s.stockValues.m2.a1,120);assert.equal(s.articles[0].buyPrice,15);assert.equal(s.movements[0].ref,'BUY1');assert.equal(s.movements[0].quantity,8);assert.equal(s.movements[0].amount,120);assert.equal(s.movements[0].magDestId,'m2');
}
// A later movement for the same article blocks purchase editing without changing anything.
{
 let s=base();s.articles[0].buyPrice=10;s.stocks={m1:{a1:14},m2:{a1:0}};s.stockValues={m1:{a1:115},m2:{a1:0}};s.caisses[0].solde=900;
 s.movements=[{ref:'LATER',type:'Consommation article',date:'2026-12-02',magSourceId:'m1',articleId:'a1',quantity:1,cost:10},{ref:'BUY1',type:'Sortie caisse',date:'2026-12-01',amount:100,cashSourceId:'c1',magDestId:'m1',articleId:'a1',quantity:10,isInventoryPurchase:true,label:'100 Ar · Achat GO'}];
 let t=make(s);t.setModal({kind:'purchase',id:'BUY1',moveRef:'BUY1'});t.ctx.rspSubmitEdit(form({date:'2026-12-02',cashId:'c1',amount:120,motif:'Achat corrigé',magId:'m1',qty:12}));
 assert.equal(s.caisses[0].solde,900);assert.equal(s.stocks.m1.a1,14);assert.equal(s.stockValues.m1.a1,115);assert.equal(s.movements[1].amount,100);
}

console.log('OK: extended transaction checks (opening, purchase, payment, cash, attendance, prestation)');
