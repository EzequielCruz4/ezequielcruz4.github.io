'use strict';
(()=>{
const E=window.OpsLens,$=s=>document.querySelector(s),data=window.OPS_DATA;
const text=(id,v)=>{$('#'+id).textContent=v};const format=new Intl.NumberFormat('pt-BR');
let c;
try{c=E.canonicalize(data)}catch(error){$('main').replaceChildren(Object.assign(document.createElement('p'),{textContent:'Cálculo bloqueado: '+error.message}));return}
const options=(id,values)=>values.forEach(v=>{$('#'+id).append(Object.assign(document.createElement('option'),{value:v,textContent:v}))});
options('area',[...new Set(c.records.map(r=>r.area))].sort((a,b)=>a.localeCompare(b,'pt-BR')));options('status',E.STATUSES);
text('qRaw',c.rawCount);text('qCollapsed',c.collapsed);text('qUnique',c.records.length);
const parts=[['overdue','Em atraso'],['today','Hoje'],['future','No prazo'],['noDue','Sem prazo'],['closed','Concluídas'],['canceled','Canceladas']];
const classes={'Em atraso':'overdue','Vence hoje':'today','No prazo':'future','Sem prazo':'nodue','Concluída':'closed','Cancelada':'canceled'};
let filtered=[],draftData={groups:[],blocked:[],total:0},selected='';
const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n};
const selectors=['from','to','area','status','timing'];
function renderChart(rows){
 const container=$('#chart');container.replaceChildren();const groups=E.groupArea(rows),max=Math.max(1,...groups.map(x=>x.total));text('chartTotal',rows.length+' ações');
 if(!groups.length){container.append(el('p','empty','Sem dados para visualizar.'));return}
 groups.forEach(g=>{const row=el('div','bar-row'),track=el('div','bar-track'),detail=parts.filter(([k])=>g[k]>0).map(([k,n])=>n+': '+g[k]).join(' · ');
  track.setAttribute('role','img');track.setAttribute('aria-label',g.area+', '+g.total+' ações. '+detail);
  for(const [k,n] of parts){if(!g[k])continue;const seg=el('div','bar-segment '+(k==='noDue'?'nodue':k),g[k]);seg.style.width=(g[k]/max*100)+'%';seg.title=n+': '+g[k];seg.setAttribute('aria-hidden','true');track.append(seg)}
  row.append(el('span','',g.area),track,el('span','total',g.total),el('span','bar-details',detail));container.append(row)
 });
}
function renderTable(rows){const body=$('#tableBody');body.replaceChildren();$('#tableEmpty').hidden=rows.length>0;text('tableInfo',rows.length+' ação(ões) únicas no recorte. Exportação usa as mesmas linhas e colunas de origem.');
 rows.forEach(r=>{const tr=document.createElement('tr'),first=document.createElement('td');first.append(el('strong','',r.id),el('span','incident',r.incidentId),el('span','title',r.title));tr.append(first,...[r.area,r.responsible||'Não definido',E.formatDate(r.openedAt),E.formatDate(r.dueAt),r.status].map(v=>el('td','',v)));const cls=E.classify(r);const cell=el('td','status '+classes[cls],cls);tr.append(cell);body.append(tr)})
}
function selectDraft(name){selected=name;const g=draftData.groups.find(g=>g.responsible===name);$('#draftText').value=g?.text||'Nenhum rascunho disponível para este recorte.';$('#copy').disabled=!g;text('copyStatus','');Array.from($('#draftGroups').querySelectorAll('button')).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===name)))}
function renderDraft(rows){draftData=E.draftGroups(rows);const groups=$('#draftGroups'),blocked=$('#draftBlocked');groups.replaceChildren();blocked.replaceChildren();
 if(!draftData.groups.length)groups.append(el('p','sub','Nenhuma ação vencida com responsável definido.'));
 draftData.groups.forEach(g=>{const b=el('button','draft-choice');b.type='button';b.dataset.name=g.responsible;b.append(el('span','',g.responsible),el('small','',g.actions.length+' ação(ões)'));b.addEventListener('click',()=>selectDraft(g.responsible));groups.append(b)});
 if(draftData.blocked.length){blocked.append(el('strong','',draftData.blocked.length+' ação(ões) bloqueada(s): sem responsável.'));const ul=document.createElement('ul');draftData.blocked.forEach(r=>ul.append(el('li','',r.id+' · '+r.title)));blocked.append(ul)}
 selectDraft(draftData.groups.some(g=>g.responsible===selected)?selected:draftData.groups[0]?.responsible||'')
}
function render(){
 const f=Object.fromEntries(selectors.map(k=>[k,$('#'+k).value]));
 try{filtered=E.filter(c.records,f);$('#filterError').hidden=true}catch(err){filtered=[];text('filterError',err.message);$('#filterError').hidden=false}
 const m=E.metrics(filtered);text('scope',m.total+' / '+c.records.length+' ações no recorte · '+m.incidents+' incidente(s) distintos');
 text('kTotal',m.total);text('kIncident','Incidentes distintos: '+m.incidents);text('kOpen',m.open);text('kOverdue',m.overdue);text('kToday','Vence hoje: '+m.today);text('kOnTime',m.onTimeRate===null?'—':format.format(Math.round(m.onTimeRate*100))+'%');text('kOnTimeDesc',m.onTime+' de '+m.closedWithDue+' concluídas com prazo');
 const consistent=m.total===m.open+m.closed+m.canceled&&m.open===m.overdue+m.today+m.future+m.noDue&&E.groupArea(filtered).reduce((s,g)=>s+g.total,0)===m.total&&E.draftGroups(filtered).total===m.overdue;
 text('qCheck',consistent?'OK':'DIVERGÊNCIA');text('qNoDue',m.noDue);text('qOwner',m.noResponsible);const q=$('#qBadge');q.classList.toggle('problem',!consistent||m.noDue+m.noResponsible>0);q.textContent=!consistent?'Totais divergentes — bloqueado':m.noDue+m.noResponsible?'Totais conferidos · lacunas na base':'Totais conferidos';
 renderChart(filtered);renderTable(filtered);renderDraft(filtered);$('#export').disabled=!consistent||!filtered.length||!$('#filterError').hidden;
 if(!consistent)$('#copy').disabled=true;
}
$('#filters').addEventListener('input',render);$('#filters').addEventListener('submit',e=>e.preventDefault());$('#reset').addEventListener('click',()=>{selectors.forEach(s=>$('#'+s).value='');render()});
$('#export').addEventListener('click',()=>{if(!filtered.length)return;const blob=new Blob(['\uFEFF',E.csv(filtered)],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='opslens-acoes-2027-01-15.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('#copy').addEventListener('click',async()=>{try{if(!navigator.clipboard)throw new Error('Sem clipboard');await navigator.clipboard.writeText($('#draftText').value);text('copyStatus','Rascunho copiado. Nenhuma mensagem enviada.')}catch{$('#draftText').focus();$('#draftText').select();text('copyStatus','Texto selecionado; use copiar no seu dispositivo.')}});
render();
})();
