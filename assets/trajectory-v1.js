'use strict';
(() => {
 const buttons=[...document.querySelectorAll('#milestones [role=tab]')],detail=document.querySelector('#milestoneDetail'),path=document.querySelector('#trajectoryPath'),marker=document.querySelector('#trajectoryMarker');
 if(!buttons.length||!detail||!path||!marker)return;
 const points=[
 {date:'2026 · Formação',title:'Aprender construindo.',description:'Na UNIFACEMA, a formação em Análise e Desenvolvimento de Sistemas aproxima teoria e prática. Projetos acadêmicos, programação e trabalho em equipe fazem parte desse caminho.',tag:'ADS · Desenvolvimento de software'},
 {date:'2026 · Experiência prática',title:'Tecnologia encontra processos.',description:'Como jovem aprendiz de TPM, desenvolvi familiaridade com melhoria contínua, dados e automações. Aprender a validar regras e organizar informações é tão importante quanto criar interfaces.',tag:'TPM · Power BI · Power Automate'},
 {date:'Outubro de 2026 · Projeto em equipe',title:'Calme.',description:'Colaborei no desenvolvimento de um aplicativo para apoio à ansiedade social, incluindo a experiência inicial do usuário. O trabalho reforçou a importância da comunicação, da acessibilidade e da colaboração.',tag:'.NET MAUI · C#'},
 {date:'Dezembro de 2026 · Projeto em equipe',title:'Salmus.',description:'Colaboração numa plataforma institucional e acadêmica, desenvolvendo competências em trabalho web, infraestrutura, versionamento e revisão. Os detalhes internos permanecem privados.',tag:'Web · Git · Infraestrutura'},
 {date:'Dezembro de 2026 · Projeto pessoal',title:'Cruix.',description:'Transformei a necessidade de organizar finanças num aplicativo desktop em evolução. O foco é unir regras financeiras confiáveis, projeções e uma experiência visual clara.',tag:'WPF · SQLite · Engenharia de software'},
 {date:'Projeto demonstrativo · Dados sintéticos',title:'OpsLens.',description:'Um laboratório público de qualidade operacional: dados fictícios, regras determinísticas, indicadores reconciliados e prévia segura de automação. É uma aplicação das habilidades de dados a um contexto totalmente independente.',tag:'Analytics · DAX · Automação'}
 ];
 function select(i,focus=false){
 i=(i+points.length)%points.length;const p=points[i];
 buttons.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});
 if(focus)buttons[i].focus();detail.setAttribute('aria-labelledby',buttons[i].id);
 document.querySelector('#milestoneDate').textContent=p.date;document.querySelector('#milestoneTitle').textContent=p.title;document.querySelector('#milestoneDescription').textContent=p.description;document.querySelector('#milestoneTag').textContent=p.tag;
 // Motion follows a point on an illustrative timeline, not achievement percentages.
 const frac=i/(points.length-1),len=path.getTotalLength(),pos=path.getPointAtLength(len*frac);
 detail.style.setProperty('--path-offset',String(100-frac*100));marker.setAttribute('cx',pos.x);marker.setAttribute('cy',pos.y);
 detail.classList.remove('changed');void detail.offsetWidth;detail.classList.add('changed');
 }
 buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('keydown',e=>{let dest=['ArrowDown','ArrowRight'].includes(e.key)?i+1:['ArrowUp','ArrowLeft'].includes(e.key)?i-1:e.key==='Home'?0:e.key==='End'?points.length-1:null;if(dest!==null){e.preventDefault();select(dest,true)}})});select(0);
})();
