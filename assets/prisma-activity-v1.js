(function(root){
'use strict';
const types={PushEvent:'Atualização de código',PullRequestEvent:'Pull request',PullRequestReviewEvent:'Revisão de pull request',IssuesEvent:'Issue',CreateEvent:'Novo repositório ou referência',ReleaseEvent:'Release'};
function normalizeEvents(data){
 if(!Array.isArray(data))return [];
 const seen=new Set();
 return data.filter(e=>e&&e.public===true&&Object.hasOwn(types,e.type)&&typeof e.repo?.name==='string'&&/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(e.repo.name)&&Number.isFinite(Date.parse(e.created_at))).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).filter(e=>{if(seen.has(e.id))return false;seen.add(e.id);return true}).slice(0,6).map(e=>({repo:e.repo.name,action:types[e.type],date:new Date(e.created_at).toISOString(),url:'https://github.com/'+e.repo.name}));
}
if(typeof module==='object'&&module.exports){module.exports={normalizeEvents};return}
root.addEventListener('DOMContentLoaded',async()=>{
 const status=document.querySelector('#activityStatus'),list=document.querySelector('#activityList');if(!status||!list)return;let timeout;
 try{
 const c=new AbortController();timeout=setTimeout(()=>c.abort(),5500);
 const r=await fetch('https://api.github.com/users/EzequielCruz4/events/public?per_page=30',{credentials:'omit',signal:c.signal});
 if(!r.ok)throw new Error('GitHub');const rows=normalizeEvents(await r.json());
 if(!rows.length){status.textContent='Sem eventos recentes disponíveis.';return}
 status.textContent='Eventos públicos recentes · GitHub';
 for(const row of rows){const li=document.createElement('li'),body=document.createElement('div'),a=document.createElement('a'),note=document.createElement('small'),t=document.createElement('time');a.href=row.url;a.target='_blank';a.rel='noopener';a.textContent=row.repo;note.textContent=row.action;t.dateTime=row.date;t.textContent=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}).format(new Date(row.date));body.append(a,note);li.append(body,t);list.append(li)}
 }catch{status.textContent='Atividade indisponível agora. Consulte o perfil.'}finally{clearTimeout(timeout)}
});
})(typeof window==='object'?window:globalThis);
