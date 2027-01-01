// home-appreciation
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      homegrowth:{"title":"Advanced home value and appreciation planner","intro":"Compare annual appreciation assumptions, modeled inflation, sale charges and the value path over time.","fields":[["ratechange","Annual appreciation change (percentage points)",0,100,-100],["inflation","Assumed annual inflation (%)",2,100],["selling","Selling costs (% of scenario value)",0,100]]},
    }[typ];
    let panel=E('section',undefined,'mc-p10-panel');panel.id='mc-p10-advanced';panel.append(E('h2',spec.title),E('p',spec.intro));
    let fields=E('div',undefined,'mc-p10-fields'),ins=spec.fields.map(([id,label,value,max,min])=>{let i=field(fields,id,label,value,max);if(min!==undefined)i.min=String(min);return i});panel.append(fields,E('p',m.note,'mc-p10-help'));
    let actions=E('div',undefined,'mc-p10-actions'),update=E('button','Update projection'),reset=E('button','Reset advanced inputs'),exp=E('button','Download detailed CSV');[update,reset,exp].forEach(el=>{el.type='button';actions.append(el)});panel.append(actions);let status=E('p','', 'mc-p10-help'),out=E('div');status.setAttribute('role','status');panel.append(status,out);calcBox.after(panel);
    let csv=null;const fmt=x=>money(x),pct=x=>x.toFixed(2)+'%',num=x=>Math.round(x*100)/100,color1='#17b890',color2='#dc9a42',color3='#8a9ef5';
    function intervals(n){let a=[0];for(let i=12;i<n;i+=12)a.push(i);a.push(n);return a}
    function details(title,headers,rows){let d=E('details');d.append(E('summary',title),makeTable(headers,rows));return d}
    function chartBars(items,caption){let w=E('div',undefined,'mc-p10-chart'),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),H=58+items.length*45;svg.setAttribute('viewBox','0 0 720 '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',caption);const add=(tag,atts,txt)=>{let e=document.createElementNS(ns,tag);Object.entries(atts).forEach(([k,v])=>e.setAttribute(k,v));if(txt!==undefined)e.textContent=txt;svg.append(e)};let max=Math.max(1,...items.map(a=>Math.abs(a[1]))),zero=395;
      add('line',{x1:zero,x2:zero,y1:12,y2:H-16,stroke:'currentColor','stroke-opacity':'.4'});items.forEach(([label,value,color],i)=>{let y=28+i*45,q=value/max*200;add('text',{x:8,y:y+8,fill:'currentColor','font-size':14},label);add('rect',{x:zero+Math.min(0,q),y:y-8,width:Math.max(1,Math.abs(q)),height:23,rx:4,fill:color});add('text',{x:710,y:y+8,fill:'currentColor','font-size':12,'text-anchor':'end'},new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(value))});w.append(svg,E('small',caption));return w}
    function run(){try{
      let count=['payfreq','rule72','retmonth','weekbudget','annualexpense'].includes(typ)?1:['lifeins','mortdown','extrapay','ratecompare','remainloan','stockprofit','dca','matchsave'].includes(typ)?4:['simple','goal','cardpay','loanint','cgtax','hourly','annualreturn','inflpower','beunits','cryptoprofit','depmat','reqsave','savtime','depfee','overdraft','bonus','deptax','morttotal','netrent','rentflow','homegrowth','loanafford','loantime','flatfee','cashback','transferpay','cardtarget','portreturn','fundfees','zerobond','presentval','futureval','infltarget','retreal','coinsure','stockbreakeven','retspendinfl'].includes(typ)?3:2;let basic=Array.from(form.querySelectorAll('input[type=number]')).slice(0,count),v=basic.map(x=>Number(x.value)),z=ins.map(x=>Number(x.value)),[p,r,y]=v;let currency=keys[document.querySelector('#country')?.value]||'USD';
      if(basic.length!==count||basic.some(i=>!i.value.trim())||v.some((t,j)=>!Number.isFinite(t)||(t<0&&typ!=='realreturn'&&!((['caprate','homegrowth','peratio','pbratio','zerobond'].includes(typ)&&j===1)||(typ==='earnyield'&&j===0)||(typ==='portreturn'&&j>0)||(typ==='aftertaxprofit'&&j===0)||(['roassets','roequity'].includes(typ)&&j===0)||(typ==='operatingmargin'&&j===1)||(typ==='roequity'&&j===1)))||Math.abs(t)>1e12)||ins.some((i,j)=>!i.value.trim()||!Number.isFinite(z[j])||z[j]<Number(i.min)||z[j]>Number(i.max)))throw Error('Enter valid amounts within the supported ranges.');
      const check=x=>{if(!Number.isFinite(x)||Math.abs(x)>=1e18)throw Error('Result is outside the supported calculation range.');return x};
      const wholeMonths=yr=>{let n=Math.round(yr*12);if(n<1||n>1200||Math.abs(n-yr*12)>1e-6)throw Error('Use a term of 1 to 1,200 whole months (years × 12).');return n};
      const loanProjection=(principal,annual,n,extra)=>{let pay=payment(principal,annual,n),rate=annual/1200,b=principal,totalInterest=0,end=0,balances=[principal],interest=[0];check(pay);for(let k=1;k<=n;k++){if(b>0){let accrued=b*rate,amt=Math.min(b+accrued,pay+extra);totalInterest=check(totalInterest+accrued);b=Math.max(0,b+accrued-amt);if(b<=Math.max(1e-9,principal*1e-12))b=0;end=k;}balances.push(check(b));interest.push(totalInterest);}return {pay,balances,interest,totalInterest,end};};
      const fixedProjection80=(principal,annual,monthly,n)=>{let rate=annual/1200,b=principal,totalInterest=0,end=principal===0?0:null,balances=[principal],interest=[0];if(principal>0&&monthly<=principal*rate)return {nonamort:true,balances,interest,end:null,totalInterest:null};for(let k=1;k<=n;k++){if(b>0){let accrued=b*rate,amt=Math.min(b+accrued,monthly);totalInterest=check(totalInterest+accrued);b=Math.max(0,b+accrued-amt);if(b<=Math.max(1e-9,principal*1e-12)){b=0;end=k}}balances.push(check(b));interest.push(totalInterest)}return {nonamort:false,balances,interest,end,totalInterest};};
      function compare100(title,items,bars,caption){headers=['Metric','Original','Scenario'];let display=(a,u)=>a===null?'N/A':u==='p'?pct(a):u==='n'?num(a).toLocaleString('en'):u==='x'?a.toFixed(2)+'×':fmt(a);rows=items.map(([label,a,b])=>[label,a===null?'N/A':num(check(a)),b===null?'N/A':num(check(b))]);table=details(title,headers,items.map(([label,a,b,u])=>[label,display(a,u),display(b,u)]));chart=chartBars(bars,caption)}
      function schedule100(n,series,h,records,caption,selected){headers=h;rows=records;let marks=Array.from(new Set([...intervals(n),...(selected===undefined?[]:[selected])])).sort((a,b)=>a-b);table=details('Detailed annual balance schedule',headers,marks.map(k=>[k,...rows[k].slice(1).map(fmt)]));chart=graph(series,n,caption)}
      function annual120(n,series,h,records,caption){headers=h;rows=records;table=details('Year-by-year projection',headers,rows.map(a=>[a[0],...a.slice(1).map(fmt)]));let interp=v=>Array.from({length:n*12+1},(_,k)=>{let i=Math.floor(k/12),f=k%12/12;return f===0?v[i]:v[i]+(v[i+1]-v[i])*f});chart=graph(series.map(([l,c,v])=>[l,c,interp(v)]),n*12,caption+' Lines connect annual estimates.');}
      const format150=(x,u)=>x===null?'N/A':u==='p'?pct(check(x)):u==='n'?num(check(x)).toLocaleString('en'):u==='x'?check(x).toFixed(2)+'×':u==='m'?check(x).toFixed(2)+' months':fmt(check(x));
      function report150(title,it,bars,caption,note){stats=[['Original '+it[0][0].toLowerCase(),format150(it[0][1],it[0][3])],['Scenario '+it[0][0].toLowerCase(),format150(it[0][2],it[0][3])],...it.slice(1,5).map(([l,a,b,u])=>['Scenario '+l.toLowerCase(),format150(b,u)])];compare100(title,it,bars,caption);foot=note;}
      let stats,chart,table,headers,rows,foot;
      switch(typ){
case 'homegrowth': {
        let [ratechange,inflation,selling]=z,rate=r+ratechange,n=wholeMonths(y);if(r< -100||r>100||rate< -100||rate>100)throw Error('Use growth rates between -100% and 100%.');let base=Array.from({length:n+1},(_,k)=>check(k===0?p:p*Math.pow(1+r/100,k/12))),comp=base.map((_,k)=>check(k===0?p:p*Math.pow(1+rate/100,k/12))),real=comp.map((b,k)=>b/Math.pow(1+inflation/100,k/12)),fee=comp[n]*selling/100;
        stats=[['Original future home value',fmt(base[n])],['Scenario future home value',fmt(comp[n])],['Scenario change in nominal value',fmt(comp[n]-p)],['Scenario inflation-adjusted value',fmt(real[n])],['Modeled selling costs',fmt(fee)],['Scenario value after sale costs (before debt)',fmt(comp[n]-fee)]];
        chart=graph([['Original estimated value',color3,base],['Scenario estimated value',color1,comp],['Scenario real value',color2,real]],n,'Hypothetical property values under constant annual assumptions; real value expressed in starting-period purchasing power.');
        headers=['Month','Original nominal value','Scenario nominal value','Scenario real value'];rows=base.map((a,k)=>[k,num(a),num(comp[k]),num(real[k])]);table=details('Annual home value projection',headers,intervals(n).map(k=>[k,...rows[k].slice(1).map(fmt)]));foot='Sale costs are applied once to the final scenario value; loan repayment, repairs, tax and other charges are excluded. Appreciation may be negative.';
 break;
}
default:throw Error('Unavailable planner type');
      }
      out.replaceChildren(statGrid(stats),E('h3','Scenario comparison'),chart,table,E('p',foot,'mc-p10-help'));status.classList.remove('mc-p10-error');status.textContent='Based on your inputs and selected currency. Educational estimates only.';
      csv=[['Calculator',m.title],['Currency',currency],...spec.fields.map((f,i)=>[f[1],z[i]]),...stats,[...headers],...rows];exp.disabled=false;
    }catch(err){out.replaceChildren();status.textContent=err.message;status.classList.add('mc-p10-error');csv=null;exp.disabled=true}}
    let timer;const schedule=()=>{clearTimeout(timer);timer=setTimeout(run,100)};form.addEventListener('input',schedule);form.addEventListener('submit',schedule);document.querySelector('#country')?.addEventListener('change',schedule);fields.addEventListener('input',schedule);update.addEventListener('click',run);reset.addEventListener('click',()=>{ins.forEach((x,i)=>x.value=String(spec.fields[i][2]));run()});
    exp.addEventListener('click',()=>{if(!csv)return;const q=s=>'"'+String(s).replace(/"/g,'""')+'"';let blob=new Blob([csv.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=E('a');a.href=u;a.download=m.slug+'-advanced-projection.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
    addSource(panel,m);run();
  }
return specialPlanner;
});

(function(){
if(new URLSearchParams(location.search).get('page')!='/calculators/home-appreciation-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="home-appreciation-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-ratechange');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#hadesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==3)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'ha');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='hadesk';card.id='ha-tool';more.id='ha-more';
card.innerHTML=`<h2>Home value planner</h2><div id="cbregion"></div>
<label>Current home value<input type="number" required min="0.01" max="1000000000000" step="any" value="400000"></label>
<details id="haPast"><summary>Calculate appreciation since purchase</summary>
<div class="cashgrid"><label>Purchase price<input type="number" min="0.01" max="1000000000000" step="any" placeholder="Original price"></label><label>Years owned<input type="number" min="0.01" max="150" step="any" placeholder="e.g. 5"></label></div>
<p role="status" id="haHistory"></p><button type="button" id="haUse" hidden>Use historical rate in projection</button><small style="display:block">Price changes include any improvements. Past growth does not predict future returns.</small></details>
<div class="cashgrid"><label>Annual growth (%)<input type="number" required min="-100" max="100" step="any" value="3"></label><label>Years ahead<input type="number" required min="1" max="100" step="1" value="10"></label></div>
<details><summary>Compare rates &amp; inflation</summary><div class="cashgrid"><label>Other growth (%)<input type="number" min="-100" max="100" step="any" placeholder="Same rate"></label><label>Inflation (%)<input type="number" min="0" max="100" step="any" value="2" required></label></div></details>
<details><summary>Selling costs &amp; loan payoff</summary><div class="cashgrid"><label>Selling costs (%)<input type="number" min="0" max="100" step="any" value="0" required></label><label>Loan owed at sale<input type="number" min="0" max="1000000000000" step="any" value="0" required></label></div><small>Use the projected payoff amount at sale, not the original loan. Include any other secured debt to be cleared.</small></details>
<div class="cashout" role="status" aria-live="polite"></div>
<div class="cashbuttons"><button type="button">Share calculator</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">Illustrative values, not an appraisal. No taxes, maintenance or renovation costs are deducted.</div><a href="#ha-more">Value chart, annual table &amp; CSV</a>`;
more.innerHTML='<summary>Value chart, annual table &amp; exports</summary><p>Original uses your main growth rate. Scenario uses the other rate if supplied. The detailed CSV compares property values before selling costs and debt. See the table above for sale proceeds.</p>';
style.textContent+='#hadesk #haUse{background:#047857;color:white;border:none;border-radius:10px;padding:10px;cursor:pointer;margin:4px 0 10px}#hadesk #haHistory{font-weight:650}#hadesk .cashcard details{margin:6px 0}';
style.textContent+=window.mcCalcCommon.css(1,'ha');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Home appreciation guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,4,5,6,7].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Home Appreciation Calculator';
hero.querySelector('p').textContent='Measure annual growth since purchase, project future home value and estimate cash left after selling costs and loan payoff.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#ha-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#ha-more';jump.textContent='Chart & schedule'}
desk.querySelectorAll('a[href="#ha-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('.cashbuttons button'),msg=card.querySelector('small[role=status]'),use=q('#haUse'),past=q('#haHistory');
old[1].min='-100';cap.min='-200';cap.max='200';
const steps=guide.querySelector('ol');if(steps)steps.innerHTML='<li>Start with a current market estimate. To measure historical growth, enter the actual purchase price and years owned. For 18 months enter 1.5 years.</li><li>Choose an annual growth assumption and a projection horizon. Try a decline or a flat price as a second scenario.</li><li>Enter selling costs as a percentage of the sale price and the loan payoff expected at that time. A negative result indicates a funding gap, not a negative house price.</li><li>For example, a home rising from 300,000 to 363,000 over two years gained 21% in total, or 10% compounded annually. Selling at 363,000 with 5% costs and a 200,000 payoff leaves 144,850 before tax.</li>';
function render(){
more.hidden=true;box.textContent='';msg.textContent='';use.hidden=true;
const [p,paid,held,r,y,x,inf,cost,debt]=inputs.map(x=>Number(x.value)),alt=inputs[5].value===''?r:x;
const currency=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',fmt=new Intl.NumberFormat('en',{style:'currency',currency}),money=n=>fmt.format(Math.abs(n)<0.000001?0:n),pct=n=>n.toLocaleString('en',{maximumFractionDigits:2,minimumFractionDigits:2})+'%';
past.textContent='Enter a positive current value, purchase price and time owned to find annual growth.';
if(p>0&&paid>0&&held>0&&inputs.slice(0,3).every(i=>i.validity.valid)){
const cagr=100*Math.expm1(Math.log(p/paid)/held);
past.textContent='Change: '+money(p-paid)+' ('+pct(100*(p/paid-1))+'). Annualised growth: '+(Number.isFinite(cagr)&&cagr<1e9?pct(cagr):'outside range')+'.';
if(cagr>=-100&&cagr<=100){use.hidden=false;use.onclick=()=>{inputs[3].value=Number(cagr.toFixed(8));render()}}else past.textContent+=' Enter a forecast rate separately.';
}
if(inputs.some((v,i)=>i!==1&&i!==2&&!v.validity.valid)){out.textContent='Check the amounts. Use positive current value, 1–100 whole years, growth from −100% to 100%, and costs and inflation from 0% to 100%.';return}
const value=g=>p*Math.pow(1+g/100,y),a=value(r),b=value(alt),real=v=>v/Math.pow(1+inf/100,y),proceeds=v=>v*(1-cost/100)-debt;
if(!Number.isFinite(a+b)||Math.max(a,b)>=1e18){out.textContent='Reduce the growth rate, value or horizon to compare these figures.';return}
out.innerHTML='Projected value in '+y+(y===1?' year':' years')+'<strong>'+money(a)+'</strong>Price change: '+money(a-p)+' ('+pct(100*(a/p-1))+')<br>In today’s money: '+money(real(a))+'<br>'+(proceeds(a)<0?'Shortfall at sale: ':'Cash after sale costs and loan: ')+money(Math.abs(proceeds(a)))+(r!==alt?'<br>Alternative value: '+money(b):'');
const rows=[['Annual growth',pct(r),pct(alt)],['Future price',money(a),money(b)],['Change in price',money(a-p),money(b-p)],['Today’s purchasing power',money(real(a)),money(real(b))],['Equity before costs',money(a-debt),money(b-debt)],['Selling costs',money(a*cost/100),money(b*cost/100)],['Loan payoff',money(debt),money(debt)],['Net sale proceeds',money(proceeds(a)),money(proceeds(b))]];
box.innerHTML='<h2>From home value to sale proceeds</h2><table><thead><tr><th>Estimate</th><th>Main</th>'+(alt===r?'':'<th>Alternative</th>')+'</tr></thead><tbody>'+rows.map(([k,l,t])=>'<tr><th scope="row">'+k+'</th><td>'+l+'</td>'+(alt===r?'':'<td>'+t+'</td>')+'</tr>').join('')+'</tbody></table><p>'+(alt!==r?'The alternative changes estimated sale proceeds by '+money(proceeds(b)-proceeds(a))+'.':'Enter another growth rate to compare two outcomes side by side.')+'</p><small>Sale proceeds are not profit. The calculation subtracts the loan payoff and selling costs from the sale price, not your original purchase price. A negative amount is a shortfall.</small>';
more.hidden=false;[p,r,y].forEach((v,i)=>old[i].value=v);cap.value=alt-r;q('#mc-p10-inflation').value=inf;q('#mc-p10-selling').value=cost;form.requestSubmit()
}
inputs.forEach(x=>x.oninput=render);country.addEventListener('change',render);reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);card.querySelectorAll('details').forEach(x=>x.open=false);more.open=false;render()};
share.onclick=async()=>{const url=location.origin+'/?page=/calculators/home-appreciation-calculator/';try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);msg.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=url}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
