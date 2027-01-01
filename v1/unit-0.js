// cashback-rewards
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      cashback:{"title":"Advanced cashback rewards planner","intro":"Compare eligible spending, reward rate, cashback cap and other card charges.","fields":[["spendchg","Annual spending change (+/-)",0,1000000000000,-1000000000000],["eligible","Eligible share of spending (%)",100,100],["ratechg","Reward rate change (percentage points)",0,100,-100],["cap","Annual cashback cap (0 = no modeled cap)",0,1000000000000],["charges","Additional annual card costs",0,1000000000000]]},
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
case 'cashback': {
        let [sc,eligible,rc,cap,cost]=z,spending=p+sc,rate=r+rc;if(spending<0||r>100||rate<0||rate>100)throw Error('Use nonnegative spending and reward rates from 0 to 100%.');let gross=p*r/100,raw=check(spending*eligible/100*rate/100),rewards=cap?Math.min(cap,raw):raw,net=check(rewards-y-cost);
        stats=[['Original annual net cashback',fmt(gross-y)],['Scenario eligible annual spending',fmt(spending*eligible/100)],['Scenario annual cashback',fmt(rewards)],['Scenario net rewards',fmt(net)],['Rewards limited by modeled cap',fmt(raw-rewards)],['Scenario monthly-equivalent net reward',fmt(net/12)]];
        compare100('Annual cashback comparison',[['Spending',p,spending],['Gross reward',gross,rewards],['Card fees and costs',y,y+cost],['Net reward',gross-y,net]],[['Original net rewards',gross-y,color2],['Scenario gross cashback',rewards,color3],['Scenario net rewards',net,color1]],'Net rewards may be negative after card fees.');foot='Cap zero means no modeled cap. Interest and excluded purchases are not counted; use other costs to reflect eligible separate charges.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/cashback-rewards-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="cashback-rewards-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-cap');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#cashdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==3)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=`
#cashdesk{display:grid;grid-template-columns:minmax(0,1fr) minmax(370px,43%);gap:clamp(16px,3vw,38px);align-items:start;margin:15px 0 25px;line-height:1.5}
#cashdesk>*{min-width:0}#cashdesk .mc-p10-hero{display:block;padding:20px;margin:0 0 16px}#cashdesk .mc-p10-hero-img{display:none}#cashdesk h1{font-size:clamp(25px,3vw,39px);line-height:1.14}
#cashdesk .cashcard{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:clamp(14px,2vw,24px);box-shadow:0 12px 32px #032e3012;scroll-margin-top:95px}
#cashdesk .cashcard h2{font-size:22px;margin:0 0 10px;color:var(--ink)}
#cashdesk .cashcard label{display:block;font-weight:650;font-size:14px;color:var(--ink);min-width:0;margin:0}
#cashdesk .cashcard :is(input,select){width:100%;background:var(--card);color:var(--ink);border:1px solid var(--line);padding:10px;border-radius:10px;font:inherit;font-size:16px;box-sizing:border-box;margin:4px 0 0;min-width:0}
#cashdesk .cashcard :is(input,select):focus{outline:2px solid #10b981}
#cashdesk .cashgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
#cashdesk .cashcard [hidden]{display:none!important}
#cashdesk .mc-region-control{padding:0!important;margin:0 0 12px!important;border:0!important;display:block!important}
#cashdesk .mc-region-control small{display:none}
#cashdesk .cashout{padding:18px;border-radius:16px;background:linear-gradient(125deg,#10253f,#07534d);color:#f8ffff;overflow-wrap:anywhere;font-size:14px}
#cashdesk .cashout strong{display:block;font-size:30px;color:#80f5cb;line-height:1.3;margin:3px 0 8px}
#cashdesk .cashbar{display:flex;height:9px;background:#faad63;margin:12px 0;border-radius:10px;overflow:hidden}
#cashdesk .cashbar i{background:#45e6b3}
#cashdesk .cashbuttons{display:flex;gap:10px;margin:14px 0 4px}
#cashdesk .cashbuttons button{flex:1;border-radius:10px;padding:11px 6px;font-weight:700;background:#047857;color:white;border:0;cursor:pointer}
#cashdesk .cashbuttons button+button{background:transparent;color:var(--ink);border:1px solid var(--line)}
#cashdesk summary{cursor:pointer;font-weight:700;padding:10px 0}
#cashdesk .cashnav a{display:block;padding:6px 0;color:var(--ink);text-decoration:underline;text-decoration-color:#10b981;text-underline-offset:4px}
#cashdesk .cashnav{border-left:3px solid #10b981;padding:0 16px;margin:22px 0}
#cashdesk :is(h3,details){scroll-margin-top:105px}
#cashdesk .calc{display:block!important}#cashdesk #calc{display:none!important}
#cashdesk .mc-p10-fields{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))!important}
#cashdesk .cashmore{margin:16px 0;border:1px solid var(--line);padding:8px 14px;border-radius:14px;overflow-wrap:anywhere}
@media(min-width:901px) and (min-height:790px){#cashdesk .cashcard{position:sticky;top:85px;max-height:calc(100vh - 110px);overflow:auto}}
@media(max-width:900px){#cashdesk{display:flex;flex-direction:column}#cashdesk>*{width:100%;box-sizing:border-box}#cashdesk .cashcard{order:-1}#cashdesk .mc-p10-hero{padding:12px}}
@media(max-width:420px){#cashdesk .cashgrid{gap:8px}#cashdesk .cashcard label{font-size:13px}}
@media print{#cashdesk{display:block}#cashdesk .cashcard{position:static;max-height:none;overflow:visible}}
#cashdesk .cbtry{font:inherit;font-size:14px;font-weight:650;cursor:pointer;color:var(--ink);background:var(--card);border:1px solid #149a77;border-radius:10px;padding:9px 12px}#cashdesk .cbtry:hover,#cashdesk .cbtry:focus-visible{background:#047857;color:white}#cashdesk .cbtable td{padding:7px 4px;white-space:nowrap}#cashdesk .cbtable caption{font-weight:700;text-align:left;padding:10px 0}
`;document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='cashdesk';card.id='cash-tool';more.id='cash-more';
card.innerHTML=`<h2>Cash back calculator</h2><div id="cbregion"></div><label>Find<select id="cbmode"><option>Cash back amount</option><option>Cash back percentage</option><option>Purchase amount</option></select></label>
<div class="cashgrid"><label>Eligible spending<input type="number" required min="0" max="1000000000000" step="any" value="250"></label><label>Reward rate (%)<input type="number" required min="0" max="100" step="any" value="2"></label><label>Gross cash back<input type="number" required min="0" max="1000000000000" step="any" value="5"></label></div>
<details><summary>Cash back limit &amp; fees</summary><div class="cashgrid"><label>Reward cap<input type="number" min="0" max="1000000000000" step="any" value="0"></label><label>Card fee<input type="number" min="0" max="1000000000000" step="any" value="0"></label></div><small>0 means no cap. Match the cap and fee to the spending period. For annual comparisons use yearly totals.</small></details>
<div class="cashout" role="status" aria-live="polite"></div>
<div class="cashbuttons"><button type="button">Share result</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin-top:8px">Flat rate, before interest. Use rewards before caps and fees for reverse calculations. Currency changes display only.</div><a href="#cash-more" style="display:inline-block;margin-top:10px;text-decoration:underline">Advanced comparison &amp; exports</a>`;
more.innerHTML='<summary>Advanced annual comparison &amp; exports</summary><p>Enter annual totals in the calculator. The original result and basic CSV exclude the cap. The scenario includes your cap and any adjustments below. Use the detailed CSV for that comparison.</p>';
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Cash back guide');
const chs=Array.from(guide.querySelectorAll('h3'));
const copy=(node,text)=>{if(node)node.textContent=text};
copy(guide.querySelector('h2'),'How to calculate cash back percentage');
copy(guide.querySelector('h2')?.nextElementSibling,'Divide cash back earned by eligible spending, then multiply by 100. If your statement shows $9 earned on $450, your cash back rate is 2%. Use the rewards earned during the same period, even if you redeemed them later.');
if(chs[0]?.nextElementSibling?.tagName==='OL'){
chs[0].textContent='How to use the cash back calculator';
chs[0].nextElementSibling.innerHTML='<li><b>Cash back amount</b> — enter eligible spending and your reward rate. Enter 2 for 2%. Open Cash back limit &amp; fees to include a reward cap or card fee.</li><li><b>Cash back percentage</b> — enter spending and gross cash back. Use the reward before fees. If you only know the amount credited after a cap, leave the cap and fee blank to measure the actual credited rate.</li><li><b>Purchase amount</b> — enter a positive rate and the gross reward. The result assumes one flat rate. A capped payout alone cannot tell you exactly how much you spent.</li><li>Results update as you type. Select Reset to return to the sample values. Changing currency changes the display only.</li>';
}
if(chs[1]?.nextElementSibling?.tagName==='P'){
chs[1].textContent='Cash back formulas for purchases and statements';
chs[1].nextElementSibling.innerHTML='<b>Reward</b> = spending × rate ÷ 100<br><b>Rate (%)</b> = reward ÷ spending × 100<br><b>Spending</b> = reward × 100 ÷ rate<br><b>Net cash back</b> = reward after the cap − fee<br><b>Effective rate (%)</b> = net cash back ÷ eligible spending × 100';
}
if(chs[2]?.nextElementSibling?.tagName==='P'){
chs[2].textContent='Cash back examples at 1%, 1.5%, 2%, 3% and 5%';
const ex=chs[2].nextElementSibling;
ex.textContent='Compare the same purchases at five flat rates before caps, fees and interest. Choose a row to try it in the calculator using your selected currency.';
const panel=el('div','cbtable');
panel.style.overflowX='auto';
panel.innerHTML='<table style="width:100%;text-align:left"><caption>Cash back on eligible spending</caption><thead><tr><th>Rate</th><th>$100</th><th>$500</th><th>$1,000</th></tr></thead><tbody>'+[1,1.5,2,3,5].map(n=>'<tr><td><button type="button" class="cbtry" data-rate="'+n+'" aria-label="Try '+n+'% on 500">'+n+'%</button></td>'+[100,500,1000].map(v=>'<td>$'+(v*n/100).toFixed(2)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p>Try $500 at 5% with a $15 reward cap and a $3 fee for the same period. The $25 gross reward falls to $15, leaving $12 net. Your effective rate is $12 ÷ $500 × 100 = 2.4%.</p><button type="button" class="cbtry" data-cap="15">Try the cap and fee example</button>';
ex.after(panel);
const sub=el('h4','');sub.textContent='Annual fee example at 2%';panel.after(sub);
const result=chs[3]?.previousElementSibling;
if(result?.tagName==='DIV'&&result.innerText.includes('145'))result.textContent='12,000 × 2% − 95 = 145 net cash back for the year.';
}
how.innerHTML='<h2>How much cash back will I earn?</h2><p>At 2%, each $100 of eligible purchases earns $2. A $250 purchase earns $5, leaving an effective cost of $245 if you redeem the full reward and pay no fees or interest.</p><p>Use the same period for spending, reward caps and fees. A $20 monthly cap limits rewards to $20 for that month. A $1,000 spending limit at 2% is equivalent to a $20 reward cap only if further purchases earn nothing.</p><div id="refs"><a href="/?page=/guides/credit-cards/">Credit card guides</a> · <a href="/2026/12/how-credit-card-interest-works-apr.html">How credit card interest affects rewards</a></div>';
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,6,8,9].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Cash Back Calculator & Cash Back Percentage';
hero.querySelector('p').textContent='Find how much cash back you earn, what percentage you received or how much you spent. See what you keep after reward caps and fees.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#cash-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump)jump.href='#cash-more';
desk.querySelectorAll('a[href="#cash-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const mode=q('#cbmode'),nums=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('button'),msg=card.querySelector('small[role=status]');
const context=el('p','');context.id='mc9cash';context.style.cssText='font-size:14px;line-height:1.45;margin:8px 0';mode.closest('label').after(context);
function tryCash(k,amount,rate,reward,limit,fee){
mode.selectedIndex=k;
[amount,rate,reward,limit,fee].forEach((v,i)=>nums[i].value=String(v));
card.querySelector('details').open=!!(limit||fee);
render();card.scrollIntoView({block:'start'});mode.focus({preventScroll:true});
}
guide.querySelectorAll('.cbtry').forEach(btn=>btn.onclick=()=>{if(btn.dataset.cap)tryCash(0,500,5,25,15,3);else tryCash(0,500,Number(btn.dataset.rate),5*Number(btn.dataset.rate),0,0)});
const quick=el('div','');quick.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:10px 0';
for(const [label,args] of [['Find the rate on 9 earned from 450',[1,450,2,9,0,0]],['Find spending for 15 at 3%',[2,500,3,15,0,0]]]){
const btn=el('button','cbtry');btn.type='button';btn.textContent=label;btn.onclick=()=>tryCash(...args);quick.append(btn)}
how.prepend(quick);
let report='';
function render(){
const k=mode.selectedIndex;msg.textContent='';report='';share.disabled=true;more.hidden=true;context.textContent=['Enter a purchase and rate, or choose Cash back percentage above to check a statement.','Cash back percentage = reward ÷ spending × 100. For example, 9 earned on 450 is 2%.','Spending = gross reward ÷ rate as a decimal. For example, 15 at 3% requires 500.'][k];
nums.forEach((x,i)=>{x.disabled=i===2-k;x.parentElement.hidden=x.disabled});
if(nums.some(x=>!x.disabled&&!x.validity.valid)){out.textContent='Enter nonnegative amounts and a rate from 0 to 100%.';return}
let [a,r,b,c,f]=nums.map(x=>Number(x.value)||0);
if(k===1&&(!a||b>a)){out.textContent='Use positive spending and rewards no greater than spending.';return}
if(k===2&&!r){out.textContent='Enter a rate above zero to find the purchase amount.';return}
if(k===0)b=a*r/100;else if(k===1)r=b/a*100;else a=b/r*100;
if(!Number.isFinite(a)||a>1e12){out.textContent='Purchase amount exceeds the supported range.';return}
const currency=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',money=x=>x.toLocaleString('en',{style:'currency',currency}),pct=r.toLocaleString('en',{maximumFractionDigits:4})+'%',earned=c?Math.min(c,b):b,net=earned-f;
const heading=['Net cash back','Cash back percentage','Purchase amount'][k],value=[money(net),pct,money(a)][k];
const effective=a>0?(100*net/a).toLocaleString('en',{maximumFractionDigits:4})+'%':'Not defined for zero spending';
const step=k===1?money(b)+' ÷ '+money(a)+' × 100 = '+pct:k===2?money(b)+' ÷ '+pct+' = '+money(a):money(a)+' × '+pct+' = '+money(b)+' gross';
out.innerHTML=heading+'<strong>'+value+'</strong>'+step+'<div class="cashbar" aria-hidden="true"><i style="width:'+(b?100*Math.min(1,Math.max(0,net)/b):0)+'%"></i></div>Cap reduction: '+money(b-earned)+' · Fee: '+money(f)+'<br>Net rewards: '+money(net)+'<br><b>Effective cash back rate: '+effective+'</b>'+(k===0?'<br>Cost after rewards and fee: '+money(a-net):'')+(net<0?'<br>Fees exceed the rewards for this period.':'');
report=money(a)+' at '+pct+' | Gross: '+money(b)+' | Cap: '+(c?money(c):'none')+' | Fees: '+money(f)+' | Net: '+money(net)+' | Effective rate: '+effective+' ('+currency+')';
share.disabled=false;more.hidden=false;
[a,r,f].forEach((v,i)=>old[i].value=String(v));cap.value=String(c);form.requestSubmit();
}
card.addEventListener('input',render);mode.onchange=render;country.addEventListener('change',render);
reset.onclick=()=>{mode.selectedIndex=0;nums.forEach(x=>x.value=x.defaultValue);card.querySelector('details').open=false;more.open=false;adv.querySelectorAll('input').forEach(x=>x.value=x.defaultValue||'0');const elig=q('#mc-p10-eligible');if(elig)elig.value='100';render()};
share.onclick=async()=>{if(!report)return;const text=report+' — MoneyClarity '+location.href.split('#')[0];try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg.textContent='Result and calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=text}};
cap.addEventListener("input",()=>{nums[3].value=cap.value;render()});adv.querySelectorAll("button")[1]?.addEventListener("click",()=>{nums[3].value=cap.value;render()});render();return true
}
window.mcCalcCommon.launch(start)
})();
