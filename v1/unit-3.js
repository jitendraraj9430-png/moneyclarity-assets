// effective-tax-rate
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      effectivetax:{"title":"Advanced effective tax rate comparison","intro":"Compare income and tax changes, then apply a separate eligible credit if appropriate.","fields":[["incomechg","Taxable income change (+/-)",0,1000000000000,-1000000000000],["taxchg","Tax amount change before separate credit (+/-)",0,1000000000000,-1000000000000],["credits","Separate credit reducing modeled tax",0,1000000000000]]},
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
case 'effectivetax': {
        let [ic,tc,credit]=z,income=r+ic,before=p+tc;if(r<=0||income<=0||before<0||credit>before)throw Error('Use a positive income basis and a credit no greater than modeled tax before credit.');let net=before-credit,base=check(p/r*100),alt=check(net/income*100);
        stats=[['Original effective tax rate',pct(base)],['Scenario effective tax rate',pct(alt)],['Scenario tax before separate credit',fmt(before)],['Scenario tax after separate credit',fmt(net)],['Scenario income basis less tax',fmt(income-net)],['Effective rate change',(alt-base).toFixed(2)+' pp']];
        compare100('Effective tax comparison',[['Selected income basis',r,income],['Tax before separate credit',p,before],['Separate credit',0,credit],['Modeled tax',p,net],['Effective rate (%)',base,alt,'p']],[['Original effective rate (%)',base,color2],['Scenario effective rate (%)',alt,color1]],'Ratio of user-entered tax to income.');foot='A separate credit reduces the entered modeled tax amount. Do not count credits already reflected in the original or adjusted tax figures.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/effective-tax-rate-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="effective-tax-rate-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-incomechg');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#txdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==2)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'tx');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='txdesk';card.id='tx-tool';more.id='tx-more';
card.innerHTML=`<h2>Calculate your effective rate</h2><div id="cbregion"></div>
<div class="cashgrid"><label>Income basis<select id="txbase"><option>Taxable income</option><option>Gross income</option><option>Adjusted gross income</option></select></label><label>Annual income<input type="number" required min="0.01" max="1000000000000" step="any" value="60000"></label>
<label>Tax input<select id="txmode"><option>Total tax</option><option>By component</option></select></label><label id="txone">Tax after credits<input type="number" min="0" required max="1000000000000" step="any" value="10000"></label></div>
<div id="txparts" hidden><div class="cashgrid"><label>National income tax<input type="number" step="any" min="0" max="1000000000000" value="0"></label><label>State / regional<input type="number" step="any" min="0" max="1000000000000" value="0"></label><label>Local income tax<input type="number" step="any" min="0" max="1000000000000" value="0"></label><label>Employee payroll tax<input type="number" step="any" min="0" max="1000000000000" value="0"></label></div><small>Enter non-overlapping taxes after credits. Include payroll only for a combined burden.</small></div>
<label>Marginal rate (%) · optional<input type="number" step="any" min="0" max="100" placeholder="Enter a comparable rate"></label>
<details><summary>Compare another year or scenario</summary><div class="cashgrid"><label>Other income<input type="number" step="any" min="0.01" max="1000000000000"></label><label>Other tax<input type="number" step="any" min="0" max="1000000000000"></label><label>Unused credit to apply<input type="number" step="any" min="0" max="1000000000000" value="0"></label></div><small>Use the same income definition and taxes. Apply only an eligible credit not already included. Clear these fields to stop comparing.</small></details>
<div class="cashout" role="status" aria-live="polite"></div>
<div class="cashbuttons"><button type="button">Share rate only</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">Enter annual tax liability, not withholding, refund or balance due. Currency is for display only. No automatic tax brackets.</div><a href="#tx-more">Chart &amp; exports</a>`;
more.innerHTML='<summary>Rate chart &amp; exports</summary><p>Original = first period. Scenario = comparison inputs, or the same period if blank. The detailed CSV contains amounts. The basic export uses the first period only.</p>';
style.textContent+=window.mcCalcCommon.css(1,'tx');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Effective tax rate guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,4,5,6,7,8].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Effective Tax Rate Calculator';
hero.querySelector('p').textContent='Find the share of income paid in tax. Compare two years and see how your average rate differs from your marginal rate.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#tx-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#tx-more';jump.textContent='Chart & exports'}
desk.querySelectorAll('a[href="#tx-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const instructions=guide.querySelector('ol');if(instructions)instructions.innerHTML='<li>Pick your income definition. Enter annual income and tax for the same period, using the same currency.</li><li>Choose a single liability after credits or add non-overlapping components. Do not add withholding to the amount of tax you owe for the year.</li><li>For a marginal comparison, match the taxes included. A federal marginal rate alone is not comparable to a combined federal, state and payroll rate.</li><li>Compare another year with the same income basis. Tax of 10,000 on 60,000 is 16.67%. Tax of 11,000 on 75,000 is 14.67%: the bill rises by 1,000 while the rate falls by 2 percentage points.</li>';
const source=el('p','');source.innerHTML='U.S. examples: <a href="https://www.irs.gov/filing/federal-income-tax-rates-and-brackets">IRS tax brackets</a> · <a href="https://www.irs.gov/credits-and-deductions-for-individuals">IRS credits and deductions</a>.';how.append(source);
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('button'),msg=card.querySelector('small[role=status]'),basis=q('#txbase'),mode=q('#txmode');
let report='';
function render(){
const split=mode.selectedIndex===1;
q('#txparts').hidden=!split;q('#txone').hidden=split;
inputs[1].disabled=split;inputs.slice(2,6).forEach(x=>x.disabled=!split);
msg.textContent='';share.disabled=true;more.hidden=true;box.textContent='';report='';
if(inputs.some(x=>!x.disabled&&!x.validity.valid)){out.textContent='Use positive income, nonnegative tax amounts and a marginal rate between 0 and 100%.';return}
const [income,total,nat,state,local,pay,marg,inc2,tax2,credit]=inputs.map(x=>Number(x.value)),tax=split?nat+state+local+pay:total,compare=!!(inputs[7].value||inputs[8].value||credit);
if(tax>1e12){out.textContent='Total tax exceeds the supported amount.';return}
if(compare&&(!inputs[7].value||!inputs[8].value)){out.textContent='Enter both other income and other tax to compare periods.';return}
if(credit>tax2){out.textContent='Separate credit cannot exceed other tax in this nonrefundable model.';return}
const b=compare?inc2:income,t=compare?tax2-credit:tax,r=100*tax/income,s=100*t/b,currency=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',money=x=>x.toLocaleString('en',{style:'currency',currency}),pct=x=>x.toFixed(2)+'%',delta=x=>(x>0?'+':'')+x.toFixed(2)+' pp',diff=s-r;
const bar=v=>'<div class="cashbar" aria-hidden="true"><i style="width:'+Math.min(v,100)+'%"></i></div>';
out.innerHTML='Effective rate · '+basis.value+'<strong>'+pct(r)+'</strong>'+money(tax)+' ÷ '+money(income)+' × 100'+bar(r)+(r>100?'Tax exceeds income. Check your figures and basis.':'Tax per 100 of income: '+(r).toFixed(2))+(inputs[6].value?'<br>Marginal minus effective: '+delta(marg-r):'')+(compare?'<br>Other rate: '+pct(s)+' · '+delta(diff)+bar(s)+'Tax change: '+money(t-tax):'');
box.innerHTML='<h2>'+(compare?'Compare two tax periods':'Where does each 100 go?')+'</h2><table><thead><tr><th>Measure</th><th>First period</th>'+(compare?'<th>Other period</th>':'')+'</tr></thead><tbody>'+[[basis.value,money(income),money(b)],['Tax after credits',money(tax),money(t)],['Effective rate',pct(r),pct(s)],['Basis less tax',money(income-tax),money(b-t)]].map(([k,a,v])=>'<tr><th scope="row">'+k+'</th><td>'+a+'</td>'+(compare?'<td>'+v+'</td>':'')+'</tr>').join('')+'</tbody></table><p>'+(compare?'The effective rate changes by '+delta(diff)+' while total tax changes by '+money(t-tax)+'.':'For every 100 of the selected income, '+r.toFixed(2)+' goes to the taxes entered. '+(r<=100?(100-r).toFixed(2)+' remains on this basis.':'Check whether the income and tax definitions match.'))+'</p><small>pp = percentage points. Income minus tax is not necessarily take-home pay. The marginal rate describes the next unit of income, not the average.</small>';
report='Effective tax rate: '+pct(r)+' ('+basis.value+')'+(compare?' · Other rate: '+pct(s):'');share.disabled=false;more.hidden=false;
old[0].value=tax;old[1].value=income;cap.value=b-income;q('#mc-p10-taxchg').value=(compare?tax2:tax)-tax;q('#mc-p10-credits').value=credit;form.requestSubmit();
}
inputs.forEach(x=>x.oninput=render);basis.onchange=render;mode.onchange=()=>{render()};country.addEventListener('change',render);
reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);mode.selectedIndex=basis.selectedIndex=0;card.querySelector('details').open=false;more.open=false;render()};
share.onclick=async()=>{if(!report)return;const text=report+' — MoneyClarity '+location.origin+'/?page=/calculators/effective-tax-rate-calculator/';try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg.textContent='Result and calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=text}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
