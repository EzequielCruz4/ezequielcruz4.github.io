(function(root) {
'use strict';
const REF='2027-01-15';
const STATUSES=['Aberta','Em andamento','Concluída','Cancelada'];
const OPEN=['Aberta','Em andamento'];
const FIELDS=['id','incidentId','version','updatedAt','area','responsible','title','openedAt','dueAt','status','closedAt'];
function validDate(x){return typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x}
function validateRow(r){
 if(!r||typeof r.id!=='string'||!/^AC-\d+$/.test(r.id)||typeof r.incidentId!=='string'||!r.incidentId||!Number.isInteger(r.version)||r.version<1||typeof r.updatedAt!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(r.updatedAt)||!Number.isFinite(Date.parse(r.updatedAt))||new Date(r.updatedAt).toISOString()!==r.updatedAt.replace('Z','.000Z')||!STATUSES.includes(r.status)||!validDate(r.openedAt)||!(r.dueAt===''||validDate(r.dueAt))||!(r.closedAt===''||validDate(r.closedAt))||(r.status==='Concluída'&&r.closedAt==='')||(r.status!=='Concluída'&&r.closedAt!=='')||(r.closedAt&&r.closedAt<r.openedAt)||(r.dueAt&&r.dueAt<r.openedAt)||r.updatedAt.slice(0,10)<r.openedAt||(r.closedAt&&r.closedAt>r.updatedAt.slice(0,10))||typeof r.area!=='string'||!r.area||typeof r.responsible!=='string'||typeof r.title!=='string'||!r.title)throw new Error('Registro inválido: '+(r?.id||'sem ID')); 
}
function equal(a,b){return FIELDS.every(k=>a[k]===b[k])}
function canonicalize(rows,ref=REF){
 if(!Array.isArray(rows)||!validDate(ref))throw new Error('Base ou referência inválida');
 const byId=new Map(), byRevision=new Map();let eligible=0;
 for(const row of rows){validateRow(row);if(row.openedAt>ref||row.updatedAt.slice(0,10)>ref)continue;eligible++;
  const key=row.id+'|'+row.version, priorRevision=byRevision.get(key);
  if(priorRevision&&!equal(priorRevision,row))throw new Error('Revisões conflitantes para '+row.id);
  byRevision.set(key,row);
  const prior=byId.get(row.id);
  if(!prior||row.updatedAt>prior.updatedAt||(row.updatedAt===prior.updatedAt&&row.version>prior.version))byId.set(row.id,row);
 }
 const records=[...byId.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(r=>({...r}));
 return {records,rawCount:rows.length,eligible,excludedFuture:rows.length-eligible,collapsed:eligible-records.length}
}
function classify(r,ref=REF){
 if(r.status==='Concluída')return 'Concluída';
 if(r.status==='Cancelada')return 'Cancelada';
 if(!r.dueAt)return 'Sem prazo';
 if(r.dueAt<ref)return 'Em atraso';
 if(r.dueAt===ref)return 'Vence hoje';
 return 'No prazo'
}
function matches(r,f={},ref=REF){
 const cls=classify(r,ref);
 return (!f.from||r.openedAt>=f.from)&&(!f.to||r.openedAt<=f.to)&&(!f.area||r.area===f.area)&&(!f.status||r.status===f.status)&&(!f.timing||cls===f.timing)
}
function filter(rows,f={},ref=REF){
 if((f.from&&!validDate(f.from))||(f.to&&!validDate(f.to))||(f.from&&f.to&&f.from>f.to))throw new Error('Período inválido: a data inicial deve ser anterior ou igual à final.');
 return rows.filter(r=>matches(r,f,ref))
}
function metrics(rows,ref=REF){
 const open=rows.filter(r=>OPEN.includes(r.status)),closed=rows.filter(r=>r.status==='Concluída'),canceled=rows.filter(r=>r.status==='Cancelada');
 const overdue=open.filter(r=>r.dueAt&&r.dueAt<ref),today=open.filter(r=>r.dueAt===ref),future=open.filter(r=>r.dueAt>ref),noDue=open.filter(r=>!r.dueAt),noResponsible=open.filter(r=>!r.responsible),closedWithDue=closed.filter(r=>r.dueAt),onTime=closedWithDue.filter(r=>r.closedAt<=r.dueAt);
 return {total:rows.length,incidents:new Set(rows.map(r=>r.incidentId)).size,open:open.length,closed:closed.length,canceled:canceled.length,overdue:overdue.length,today:today.length,future:future.length,noDue:noDue.length,noResponsible:noResponsible.length,closedWithDue:closedWithDue.length,onTime:onTime.length,onTimeRate:closedWithDue.length?onTime.length/closedWithDue.length:null}
}
function groupArea(rows,ref=REF){
 const groups=new Map();
 rows.forEach(r=>{if(!groups.has(r.area))groups.set(r.area,{area:r.area,total:0,overdue:0,today:0,future:0,noDue:0,closed:0,canceled:0});const g=groups.get(r.area);g.total++;
  const k={'Em atraso':'overdue','Vence hoje':'today','No prazo':'future','Sem prazo':'noDue','Concluída':'closed','Cancelada':'canceled'}[classify(r,ref)];g[k]++;
 });return [...groups.values()].sort((a,b)=>a.area.localeCompare(b.area,'pt-BR'))
}
function draftGroups(rows,ref=REF){
 const blocked=[], map=new Map();
 rows.filter(r=>classify(r,ref)==='Em atraso').forEach(r=>{if(!r.responsible){blocked.push(r);return}if(!map.has(r.responsible))map.set(r.responsible,[]);map.get(r.responsible).push(r)});
 const groups=[...map].sort(([a],[b])=>a.localeCompare(b,'pt-BR')).map(([responsible,actions])=>{
  actions=actions.sort((a,b)=>a.dueAt.localeCompare(b.dueAt)||a.id.localeCompare(b.id));
  const lines=actions.map(r=>'- '+r.id+' | '+r.title+' | '+r.area+' | prazo '+formatDate(r.dueAt));
  return {responsible,actions,text:'RASCUNHO — NÃO ENVIADO\nPara: '+responsible+' (identificador fictício, sem endereço)\nAssunto: Ações em atraso — '+formatDate(ref)+'\n\n'+responsible+',\nNo recorte selecionado, '+actions.length+' ação(ões) possuem prazo vencido e continuam abertas.\n\n'+lines.join('\n')+'\n\nRevise os registros antes de qualquer comunicação.'}
 });
 return {groups,blocked,total:groups.reduce((s,g)=>s+g.actions.length,0)+blocked.length}
}
function formatDate(s){return validDate(s)?s.split('-').reverse().join('/'):'—'}
function csvCell(value){
 let s=String(value??''); // neutraliza fórmulas mesmo com espaços ou caracteres de controle iniciais
 if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"'
}
function csv(rows,ref=REF,derived=true){
 const header=derived?[...FIELDS,'prazo']:FIELDS;
 return [header.map(csvCell).join(','),...rows.map(r=>header.map(k=>csvCell(k==='prazo'?classify(r,ref):r[k])).join(','))].join('\r\n')+'\r\n'
}
const api={REF,STATUSES,OPEN,FIELDS,validDate,canonicalize,classify,filter,metrics,groupArea,draftGroups,formatDate,csvCell,csv};
if(typeof module==='object'&&module.exports){module.exports=api;return}root.OpsLens=api
})(typeof window==='object'?window:globalThis);
