// interest-only-mortgage
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      interestonly:{"title":"Advanced interest-only and repayment planner","intro":"Explore a fixed interest-only period followed by full mortgage amortization, using a separate subsequent annual rate and repayment duration.","fields":[["intro","Interest-only period (months)",60,600,1],["ratechange","Repayment rate change (percentage points)",0,100,-100],["term","Later repayment term (years)",25,100,0.083333333333],["extra","Separate monthly ownership costs",0,1000000000000]]},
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
case 'interestonly': {
        let [intro,change,term,other]=z,rate=r+change,n=wholeMonths(term);if(r>100||rate<0||rate>100||!Number.isInteger(intro)||intro+n>1200)throw Error('Use whole months, valid rates and a total term of at most 1,200 months.');let io=p*r/1200,phase=loanProjection(p,rate,n,0),initialInterest=check(io*intro),total=check(initialInterest+phase.totalInterest),after=phase.pay;
        stats=[['Original monthly interest-only payment',fmt(io)],['Later monthly principal & interest payment',fmt(after)],['Monthly loan payment change',fmt(after-io)],['Later monthly housing cash outflow',fmt(after+other)],['Total interest during both phases',fmt(total)],['Principal still owed when intro ends',fmt(p)]];
        let bal=Array(intro).fill(p).concat(phase.balances),interests=Array.from({length:intro},(_,k)=>k*io).concat(phase.interest.map(x=>x+initialInterest));
        chart=graph([['Outstanding mortgage balance',color1,bal]],intro+n,'During the interest-only phase the balance remains unchanged; the later phase pays down principal.');
        headers=['Month','Phase','Scheduled loan payment','Outstanding principal','Cumulative interest'];rows=bal.map((b,k)=>[k,k===0?'Start':k<=intro?'Interest only':'Amortizing',num(k===0?0:k<=intro?io:Math.min(after,bal[k-1]*(1+rate/1200))),num(b),num(interests[k])]);let marks=Array.from(new Set([...intervals(intro+n),intro])).sort((a,b)=>a-b);table=details('Interest-only and repayment schedule',headers,marks.map(k=>[k,rows[k][1],...rows[k].slice(2).map(fmt)]));foot='Assumes unchanged loan principal until the interest-only period ends, followed by immediate amortization at the entered later rate. Actual products may require a balloon payment or use variable rates.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/interest-only-mortgage-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="interest-only-mortgage-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-intro');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#iomdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==2)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'iom');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='iomdesk';card.id='iom-tool';more.id='iom-more';
card.innerHTML=`<h2>Monthly mortgage payments</h2><div id="cbregion"></div>
<div class="cashgrid"><label>Loan amount<input type="number" min="0.01" max="1000000000000" value="300000" step="any" required></label><label>Annual rate (%)<input type="number" min="0" max="100" step="any" required value="6"></label>
<label>Total years<input type="number" min="1" max="100" step="1" required value="30"></label><label>Interest-only months<input type="number" min="1" max="600" step="1" required value="60"></label></div>
<details><summary>Later rate &amp; monthly costs</summary><div class="cashgrid"><label>Later rate (%)<input type="number" min="0" max="100" step="any" placeholder="Same rate"></label><label>Other costs / month<input type="number" min="0" max="1000000000000" step="any" value="0"></label></div><small>Optional taxes, insurance or fees. Not part of loan interest.</small></details>
<div class="cashout" role="status" aria-live="polite"></div><div class="cashbuttons"><button type="button">Share result</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">Monthly model, not a lender quote. Changing currency does not convert values.</div><a href="#iom-more">Balance chart, schedule &amp; CSV</a>`;
more.innerHTML='<summary>Balance chart, schedule &amp; exports</summary><p>Detailed CSV covers the two-phase loan. The basic result and saved comparisons refer only to the initial interest-only payment.</p>';
style.textContent+=window.mcCalcCommon.css(1,'iom');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Interest-only mortgage guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,6,8,9].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Interest-Only Mortgage Calculator';
hero.querySelector('p').textContent='Compare monthly payments before and after the interest-only period. See how much more interest you could pay over the full loan term.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#iom-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#iom-more';jump.textContent='Chart & schedule'}
desk.querySelectorAll('a[href="#iom-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('button'),msg=card.querySelector('small[role=status]');
const factor=(r,n)=>r===0?n:-Math.expm1(-n*Math.log1p(r))/r;
let report='';
function render(){
msg.textContent='';report='';share.disabled=true;more.hidden=true;box.textContent='';
let [p,r,y,m,s,c]=inputs.map(x=>Number(x.value)),n=y*12,h=n-m;
if(inputs.some(x=>!x.validity.valid)){out.textContent='Enter a positive loan, rates from 0 to 100%, 1–100 whole years and 1–600 whole interest-only months.';return}
if(h<1){out.textContent='Leave at least one month of the total term to repay principal.';return}
if(inputs[4].value==='')s=r;
const i=r/1200,j=s/1200,first=p*i,later=p/factor(j,h),standard=p/factor(i,n),balance=standard*factor(i,h),next=balance/factor(j,h),total=first*m+later*h,other=standard*m+next*h,diff=total-other;
const currency=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',money=x=>(Math.abs(x)<0.000001?0:x).toLocaleString('en',{style:'currency',currency}),bar=v=>'<div class="cashbar" aria-hidden="true"><i style="width:'+100*v/Math.max(first,later)+'%"></i></div>';
out.innerHTML='Interest only · months 1–'+m+'<strong>'+money(first)+'</strong>'+bar(first)+'Principal + interest · month '+(m+1)+' onward<strong>'+money(later)+'</strong>'+bar(later)+'Monthly change: '+money(later-first)+(first?' ('+((later/first-1)*100).toFixed(1)+'%)':'')+'<br>Extra interest vs. repayment: '+money(diff)+(c?'<br>Including costs: '+money(first+c)+' → '+money(later+c):'');
const rows=[['First monthly payment',first,standard],['Balance after '+m+' months',p,balance],['Later monthly payment',later,next],['Total interest',total-p,other-p],['Total loan payments',total,other]];
box.innerHTML='<h2>Interest-only vs. repayment mortgage</h2><p>Same loan of '+money(p)+' over '+y+' years. Both start at '+r+'% and use '+s+'% after month '+m+'.</p><table><thead><tr><th>Loan costs</th><th>Interest only first</th><th>Repay from start</th></tr></thead><tbody>'+rows.map(([name,a,b])=>'<tr><th scope="row">'+name+'</th><td>'+money(a)+'</td><td>'+money(b)+'</td></tr>').join('')+'</tbody></table><p>Starting with interest only reduces the initial payment by <b>'+money(standard-first)+'</b> per month. You still owe '+money(p)+' when that period ends. The difference in lifetime interest is <b>'+money(diff)+'</b>.</p><small>Rates are nominal annual percentages divided by 12. Both loans recalculate payments at the switch and end on the same date. No extra payments, refinancing or balloon balance. Other costs are excluded from this table.</small>';
report=money(p)+' over '+y+' years: '+money(first)+'/month for '+m+' months at '+r+'%, then '+money(later)+'/month at '+s+'%. Extra interest vs. repayment: '+money(diff)+' ('+currency+', loan only).';
share.disabled=false;more.hidden=false;
old[0].value=p;old[1].value=r;cap.value=m;q('#mc-p10-ratechange').value=s-r;q('#mc-p10-term').value=h/12;q('#mc-p10-extra').value=c;form.requestSubmit()
}
inputs.forEach(x=>x.oninput=render);country.addEventListener('change',render);
reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);card.querySelector('details').open=false;more.open=false;render()};
share.onclick=async()=>{if(!report)return;const text=report+' — MoneyClarity '+location.href.split('#')[0];try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg.textContent='Result and calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=text}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
