const fs=require('fs');const s=fs.readFileSync('android/app/src/main/assets/index.html','utf8');
function ok(v,m){if(!v)throw new Error(m)}
ok(s.includes('data-action="delete-article"'),'Article history must expose Supprimer');
ok(s.includes("if(action==='delete-article'){deleteArticleSafely(id)}"),'Delete action handler missing');
for(const token of ['usedInStock','usedInValue','usedInMovements','usedInSales','usedInConsumption','usedInOpening','usedInOrder'])ok(s.includes(token),`Safety guard missing: ${token}`);
ok(s.includes("Utilisez Archiver pour le désactiver."),'Blocked-delete guidance missing');
ok(s.includes('state.articles=state.articles.filter(x=>x.id!==id)'),'Article removal missing');
console.log('OK: article delete button, handler, linked-record safeguards and archive fallback');
