'use strict';
/* Standalone illustrative workflow; no network, localStorage or user account. */
const Demo = (() => {
  function cents(raw) {
    if (typeof raw !== 'string' && typeof raw !== 'number') return null;
    const m = String(raw).trim().replace(',', '.').match(/^(\d{1,6})(?:\.(\d{0,2}))?$/);
    if (!m) return null;
    const n = Number(m[1]) * 100 + Number((m[2] || '').padEnd(2, '0'));
    return n <= 10000000 ? n : null;
  }
  function scenario(income, bill, expense, goal) {
    const values = [income,bill,expense,goal];
    if (values.some(n => !Number.isInteger(n) || n < 0 || n > 10000000)) throw new RangeError('Valores inválidos');
    const reserve = bill + expense + goal;
    const cash = income - reserve;
    return { reserve, cash, available: Math.max(0,cash), deficit: Math.max(0,-cash), balances:[0,income,income-bill,income-bill-expense,cash] };
  }
  function phaseAt(ms, skipHold = false) {
    const seconds = Math.max(0,ms)/1000;
    const pos = seconds % (skipHold ? 10 : 12);
    if(pos < 4) return {name:'Inspirar',remaining:Math.ceil(4-pos),duration:4,progress:pos/4,scale:.64+.36*pos/4};
    if(!skipHold && pos < 6) return {name:'Pausa',remaining:Math.ceil(6-pos),duration:2,progress:(pos-4)/2,scale:1};
    const passed=pos-(skipHold?4:6);
    return {name:'Expirar',remaining:Math.ceil(6-passed),duration:6,progress:passed/6,scale:1-.36*passed/6};
  }
  return { cents, scenario, phaseAt };
})();
if(typeof module !== 'undefined' && module.exports) module.exports=Demo;
if(typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const money = cents => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
  const chartSvg = 'http://www.w3.org/2000/svg';
  function el(name, attrs, content) {
    const node=document.createElementNS(chartSvg,name);
    Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
    if(content!==undefined)node.textContent=content;
    return node;
  }
  const fields=['income','bill','expense','goal'];
  function chart(balances) {
    const x=[40,109,219,306,400], min=Math.min(0,...balances),max=Math.max(1,...balances),span=Math.max(100,max-min),low=min-span*.1,high=max+span*.1;
    const y=v=>22+(high-v)/(high-low)*142;
    const grid=$('grid'); grid.replaceChildren();
    for(let i=0;i<=3;i++){
      const val=Math.round(low+(high-low)*i/3),gy=y(val);
      grid.append(el('path',{d:'M40 '+gy+'H400',stroke:'#353c57','stroke-width':'.8'}));
    }
    if(min<0)grid.append(el('path',{d:'M40 '+y(0)+'H400',stroke:'#d79a9a','stroke-width':'1.2','stroke-dasharray':'3 4'}));
    const path=balances.map((v,i)=>[x[i],y(v)]).map(([a,b],i)=>(i?'L':'M')+a+' '+b).join(' ');
    $('line').setAttribute('d',path);
    $('area').setAttribute('d',path+' L400 '+y(0)+' L40 '+y(0)+' Z');
    $('dots').replaceChildren(...balances.map((v,i)=>el('circle',{cx:x[i],cy:y(v),r:4,stroke:'#171b30','stroke-width':1.5,fill:i===1?'#88e8cf':i===0?'#b9bfff':'#ffd081'})));
    const labels=['Hoje','01','05','08','10']; $('chartlabels').replaceChildren(...labels.map((label,i)=>el('text',{x:x[i],y:182,'text-anchor':i===4?'end':i===0?'start':'middle'},label)));
    $('flow').setAttribute('aria-label','Saldo projetado ao longo dos eventos: '+balances.map(money).join('; '));
  }
  function update(){
    const v=fields.map(id=>Demo.cents($(id).value));
    fields.forEach((id,i)=>{$(id+'Out').textContent=v[i]===null?'Inválido':money(v[i]);$(id).setAttribute('aria-invalid',String(v[i]===null));});
    if(v.some(n=>n===null)){
      $('scenarioMessage').textContent='Informe valores positivos ou zero (até R$ 100 mil e 2 casas decimais).';
      $('scenarioMessage').classList.add('negative');
      ['reserve','free','eventIncome','eventBill','eventExpense','eventGoal'].forEach(id=>$(id).textContent='—');
      $('line').removeAttribute('d'); $('area').removeAttribute('d'); $('dots').replaceChildren();
      $('flow').setAttribute('aria-label','Cenário inválido, informe os valores para recalcular.');return;
    }
    const result=Demo.scenario(...v);
    $('reserve').textContent=money(result.reserve);
    $('free').textContent=money(result.available);
    $('free').classList.toggle('negative',result.deficit>0);
    $('scenarioMessage').classList.toggle('negative',result.deficit>0);
    $('scenarioMessage').textContent=result.deficit ? 'Faltam '+money(result.deficit)+' para cobrir compromissos e metas. Disponível para gastar: '+money(0)+'.' : 'Depois de reservar '+money(result.reserve)+', sobram '+money(result.available)+'.';
    ['eventIncome','eventBill','eventExpense','eventGoal'].forEach((id,i)=>$(id).textContent=money(v[i]));
    chart(result.balances);
  }
  const scenarioForm=$('scenario');
  scenarioForm.addEventListener('submit',e=>e.preventDefault());
  scenarioForm.addEventListener('input',update);
  scenarioForm.addEventListener('reset',()=>setTimeout(update,0));
  update();
  let running=false,start=0,base=0,frame=0,lastPhase='',started=false;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  $('reduce').checked=media.matches;
  let elapsed=()=>base+(running?performance.now()-start:0);
  function display(){
    const total=elapsed(),phase=Demo.phaseAt(total,$('skipHold').checked),seconds=Math.floor(total/1000);
    $('elapsed').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    $('phase').textContent=started?phase.name:'Preparar';$('count').textContent=phase.remaining+' s';
    $('breathOrb').style.transform='scale('+(($('reduce').checked||media.matches) ? .82 : phase.scale)+')';
    const status=!started?'Pronto para iniciar':running?phase.name:'Pausado';
    if(status!==lastPhase){$('phaseStatus').textContent=status;lastPhase=status;}
    $('toggle').textContent=running?'Pausar':started?'Continuar':'Iniciar';
  }
  function tick(){display();if(running)frame=requestAnimationFrame(tick);}
  function pause(){if(running){base=elapsed();running=false;}cancelAnimationFrame(frame);display();}
  function reset(){pause();base=0;started=false;display();}
  $('continue').addEventListener('click',()=>{$('welcome').hidden=true;$('breath').hidden=false;reset();$('toggle').focus();});
  $('backWelcome').addEventListener('click',()=>{reset();$('breath').hidden=true;$('welcome').hidden=false;$('continue').focus();});
  $('toggle').addEventListener('click',()=>{if(running){pause();return;}start=performance.now();running=started=true;tick();});
  $('resetBreath').addEventListener('click',reset);
  $('skipHold').addEventListener('change',reset);
  $('reduce').addEventListener('change',display);
  media.addEventListener('change',()=>{$('reduce').checked=media.matches;display();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  reset();
}
