// loan-payoff-time
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      loantime:{"title":"Advanced loan payoff timeline","intro":"Explore a change in interest rate and monthly payment plus an immediate reduction in principal; compare payoff time and interest.","fields":[["extra","Extra monthly principal payment",0,1000000000000],["upfront","Immediate principal reduction",0,1000000000000],["ratechange","Annual rate change (percentage points)",0,100,-100]]},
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
case 'loantime': {
        let [extra,upfront,change]=z,rate=r+change;if(r>100||rate<0||rate>100||upfront>p)throw Error('Use valid nominal rates and immediate principal reduction no greater than the loan balance.');let base=fixedProjection80(p,r,y,1200),alt=fixedProjection80(p-upfront,rate,y+extra,1200),endText=a=>a.nonamort?'Payment does not amortize':a.end===null?'Beyond 1,200 months':duration(a.end),interestText=a=>a.end===null?'N/A — not paid off':fmt(a.totalInterest);
        stats=[['Original payoff duration',endText(base)],['Scenario payoff duration',endText(alt)],['Scenario monthly payment',fmt(y+extra)],['Original projected total interest',interestText(base)],['Scenario projected total interest',interestText(alt)],['Modeled interest savings',base.end!==null&&alt.end!==null?fmt(base.totalInterest-alt.totalInterest):'N/A']];
        let n=Math.max(1,base.nonamort?0:base.end??1200,alt.nonamort?0:alt.end??1200),series=[];if(!base.nonamort)series.push(['Original principal balance',color2,base.balances.slice(0,n+1)]);if(!alt.nonamort)series.push(['Scenario principal balance',color1,alt.balances.slice(0,n+1)]);
        chart=series.length?graph(series,n,'Modeled principal balances for amortizing scenarios; non-amortizing cases are omitted. Projections stop at 1,200 months.'):chartBars([['Original monthly interest',p*r/1200,color2],['Original payment',y,color3],['Scenario monthly interest',(p-upfront)*rate/1200,color2],['Scenario payment',y+extra,color1]],'Neither payment reduces the initial principal. Compare required interest and actual payment.');
        headers=['Month','Original principal balance','Scenario principal balance','Original cumulative interest','Scenario cumulative interest'];let val=(a,k,key)=>a.nonamort&&k>0?'N/A':num(a[key][k]??0);rows=Array.from({length:n+1},(_,k)=>[k,val(base,k,'balances'),val(alt,k,'balances'),val(base,k,'interest'),val(alt,k,'interest')]);table=details('Loan payoff projection',headers,intervals(n).map(k=>[k,...rows[k].slice(1).map(a=>typeof a==='number'?fmt(a):a)]));foot='Payments are applied after monthly interest. Immediate principal reduction occurs before the first month. Non-amortizing payments are not modeled as additional borrowing; lender policies differ.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/loan-payoff-time-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="loan-payoff-time-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-extra');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#lpdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==3)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'lp');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='lpdesk';card.id='lp-tool';more.id='lp-more';
card.innerHTML=`<h2>When will I pay off my loan?</h2><div id="cbregion"></div>
<div class="cashgrid"><label>Loan balance<input type="number" min="0.01" max="1000000000" step="any" required value="10000"></label><label>Annual rate (%)<input type="number" min="0" max="100" step="any" required value="7"></label><label>Monthly payment<input type="number" min="0.01" max="1000000000" step="any" required value="400"></label><label>Extra per month<input type="number" min="0" max="1000000000" step="any" required value="0"></label>
<label>First payment month<input type="month" required placeholder="YYYY-MM"></label><label>Pay off by (optional)<input type="month" placeholder="YYYY-MM"></label></div>
<details><summary>Lump sum &amp; alternative rate</summary><div class="cashgrid"><label>Pay towards principal now<input type="number" min="0" max="1000000000" step="any" value="0" required></label><label>New annual rate (%)<input type="number" min="0" max="100" step="any" placeholder="Same rate"></label></div><small>The alternative rate applies immediately to the adjusted balance. No refinancing costs are included.</small></details>
<div class="cashout" role="status" aria-live="polite"></div>
<button type="button" id="lpApply" hidden>Use target payment</button>
<div class="cashbuttons"><button type="button">Share calculator</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">Fixed monthly interest. Use only principal and interest, not taxes, insurance or fees. This is not a lender payoff quote.</div><a href="#lp-more">Balance chart, schedule &amp; CSV</a>`;
more.innerHTML='<summary>Balance chart, schedule &amp; exports</summary><p>Original uses the regular payment. Scenario includes the extra payment, upfront reduction and alternative rate. The detailed CSV compares both by payment number.</p>';
style.textContent+='#lpdesk #lpApply{border:0;background:#047857;color:white;padding:10px;border-radius:10px;font-weight:bold;width:100%;margin-top:8px;cursor:pointer}#lpdesk .cashgrid input[type=month]{min-width:0;font-size:14px}';
style.textContent+=window.mcCalcCommon.css(1,'lp');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Loan payoff guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,6,8,9].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Loan Payoff Time Calculator';
hero.querySelector('p').textContent='Find your payoff month, compare extra payments and work out the monthly amount needed to reach a target date.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#lp-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#lp-more';jump.textContent='Chart & schedule'}
desk.querySelectorAll('a[href="#lp-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('.cashbuttons button'),msg=card.querySelector('small[role=status]'),apply=q('#lpApply');
const today=new Date(),dateIndex=(today.getFullYear()*12+today.getMonth()+1),stamp=i=>Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0'),parseMonth=s=>/^\d{4}-(0[1-9]|1[0-2])$/.test(s)?Number(s.slice(0,4))*12+Number(s.slice(5))-1:NaN;
inputs[4].defaultValue=stamp(dateIndex);
function project(b,r,pay){
let start=b,total=0,last=0,i=r/1200;if(!b)return {n:0,total,last};if(pay<=b*i)return {issue:'Payment does not reduce principal'};
for(let n=1;n<=1200;n++){let interest=b*i;total+=interest;last=Math.min(pay,b+interest);b=b+interest-last;if(b<=Math.max(1e-9,start*1e-12))return {n,total,last}}
return {issue:'Over 1,200 months'}
}
function render(){
more.hidden=true;box.textContent='';apply.hidden=true;msg.textContent='';
if(inputs.some(x=>!x.validity.valid)){out.textContent='Enter a positive balance and monthly payment, a first payment month and rates between 0 and 100%.';return}
const [p,r,regular,extra,,,up,alt]=inputs.map(x=>Number(x.value)),start=parseMonth(inputs[4].value),target=parseMonth(inputs[5].value),term=target-start+1,hasTarget=inputs[5].value!=='',rate=inputs[7].value===''?r:alt,b=p-up;
if(!Number.isFinite(start)||start<12000||start>118799||(hasTarget&&(!Number.isFinite(term)||term<1||term>1200))){out.textContent='Select a valid first month and a target within 1,200 payments, including the first month.';return}
if(b<0){out.textContent='The immediate payment cannot exceed the loan balance.';return}
const code=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',fmt=new Intl.NumberFormat('en',{style:'currency',currency:code}),money=x=>fmt.format(x),scale=10**fmt.resolvedOptions().maximumFractionDigits;
const basePlan=project(p,r,regular),plan=project(b,rate,regular+extra),duration=x=>x.issue||x.n+' month'+(x.n===1?'':'s'),date=x=>x.issue?'—':!x.n?'Now':new Date(Math.floor((start+x.n-1)/12),(start+x.n-1)%12,1).toLocaleDateString('en-GB',{month:'short',year:'numeric'}),both=!basePlan.issue&&!plan.issue;
const change=both?basePlan.n-plan.n:0,saved=both?basePlan.total-plan.total:0;
let summary=plan.issue?plan.issue+(regular+extra<=b*rate/1200?'. Monthly interest is '+money(b*rate/1200)+'. Pay more than this to shrink the balance.':''):'Estimated payoff<strong>'+date(plan)+'</strong>'+duration(plan)+' · '+money(plan.total)+' interest';
if(both)summary+='<br>'+Math.abs(change)+' month'+(Math.abs(change)===1?'':'s')+(change>=0?' saved':' longer')+' · '+money(Math.abs(saved))+(saved>=0?' interest saved':' extra interest');
if(hasTarget&&b>0){
const i=rate/1200,minPay=i?b*i/(-Math.expm1(-term*Math.log1p(i))):b/term,need=Math.ceil(minPay*scale-1e-8)/scale,add=Math.max(0,need-regular-extra);
summary+='<br>Target payment: '+money(need)+'/month<br>'+(add>0?'Still needed: '+money(add)+'/month':'Your plan meets the target.');
apply.hidden=add<=0||need-regular>1e9;apply.onclick=()=>{inputs[3].value=(need-regular).toFixed(fmt.resolvedOptions().maximumFractionDigits);render()}
}
out.innerHTML=summary;
const rows=[['Monthly payment',money(regular),money(regular+extra)],['Paid now',money(0),money(up)],['Time to repay',duration(basePlan),duration(plan)],['Payoff month',date(basePlan),date(plan)],['Last instalment',... [basePlan,plan].map(x=>x.issue||!x.n?'—':money(x.last))],['Total interest',...[basePlan,plan].map(x=>x.issue?'—':money(x.total))],['Total including upfront',...[basePlan,plan].map(x=>x.issue?'—':money(p+x.total))]];
box.innerHTML='<h2>Regular vs. extra payments</h2><table><thead><tr><th>Loan timeline</th><th>Regular</th><th>Your plan</th></tr></thead><tbody>'+rows.map(([label,a,c])=>'<tr><th scope="row">'+label+'</th><td>'+a+'</td><td>'+c+'</td></tr>').join('')+'</tbody></table><p>'+(b===0?'The lump sum clears the balance immediately.':plan.issue?'Check whether the payment covers interest, or set a target month to calculate a new payment.':'Of your first '+money(Math.min(b*(1+rate/1200),regular+extra))+' payment, '+money(b*rate/1200)+' goes to interest and '+money(Math.min(b,regular+extra-b*rate/1200))+' to principal.')+'</p><small>The first payment follows one full month of interest. An immediate lump sum reduces principal before interest accrues. Estimates exclude penalties and daily accrual.</small>';
more.hidden=false;[p,r,regular].forEach((v,i)=>old[i].value=v);cap.value=extra;q('#mc-p10-upfront').value=up;q('#mc-p10-ratechange').value=rate-r;form.requestSubmit()
}
const steps=guide.querySelector('ol');if(steps)steps.innerHTML='<li>Enter your outstanding principal, nominal annual interest rate and regular principal-and-interest payment.</li><li>Choose the month your next payment is due. The default is next month.</li><li>Try an extra monthly amount or an immediate principal payment. Compare interest, final instalment and payoff month.</li><li>Choose a target month to solve for the total payment needed. Use target payment increases the extra amount only if needed. It does not change your loan.</li>';
inputs.forEach(x=>x.oninput=render);country.addEventListener('change',render);reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);card.querySelector('details').open=false;more.open=false;render()};
share.onclick=async()=>{const url=location.origin+'/?page=/calculators/loan-payoff-time-calculator/';try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);msg.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=url}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
