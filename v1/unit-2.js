// foreign-transaction-fee
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      foreignfee:{"title":"Advanced foreign transaction fee planner","intro":"Compare an alternate card rate, converted purchase amount, purchase count and fixed charges.","fields":[["amountchg","Converted purchase amount change (+/-)",0,1000000000000,-1000000000000],["ratechg","Fee rate change (percentage points)",0,100,-100],["count","Number of same-sized purchases",1,1200,1],["fixed","Other fixed fee per purchase",0,1000000000000]]},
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
case 'foreignfee': {
        let [ac,rc,count,fixed]=z,amount=p+ac,rate=r+rc;if(amount<0||r>100||rate<0||rate>100||!Number.isInteger(count))throw Error('Use nonnegative converted amount, valid fee rate and whole purchase count.');let original=p*r/100+Number(ins[0].dataset.fixedA||0),fee=amount*rate/100+fixed,total=check(fee*count),purchase=check(amount*count);
        stats=[['Original fee per purchase',fmt(original)],['Scenario fee per purchase',fmt(fee)],['Scenario total converted purchases',fmt(purchase)],['Scenario total fees',fmt(total)],['Scenario total billed estimate',fmt(purchase+total)],['Fees difference at same purchase count',fmt((fee-original)*count)]];
        compare100('Foreign purchase fee comparison',[['Purchase count',count,count,'n'],['Purchase amount',p,amount],['Fee per purchase',original,fee],['Total fees',original*count,total],['Total billed estimate',(p+original)*count,purchase+total]],[['Original total fees',original*count,color2],['Scenario total fees',total,color1]],'Fee amounts only; amounts already converted to billing currency.');foot='Original = Card A. Scenario = Card B. Converted purchase values include any entered exchange markup. Fixed charges apply per purchase.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/foreign-transaction-fee-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="foreign-transaction-fee-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-amountchg');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#fxdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==2)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'fx');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='fxdesk';card.id='fx-tool';more.id='fx-more';
card.innerHTML=`<h2>Foreign transaction fee</h2><div id="cbregion"></div>
<div class="cashgrid"><label>Purchase currency<select id="fxfrom"><option value="">Already converted</option></select></label><label>Purchase amount<input type="number" min="0.000001" max="1000000000000" step="any" value="500" required></label></div>
<div id="fxrate" hidden><label><span></span><input type="number" min="0.000000000001" step="any" required></label><button type="button" id="fxget">Get reference rate</button> <small role="status" id="fxinfo"></small><div style="font-size:12px">Frankfurter daily reference, not your card rate. Lookup requests the currency pair only.</div></div>
<div class="cashgrid"><label>Card A fee (%)<input type="number" min="0" max="100" step="any" value="3" required></label><label>Card B fee (%)<input type="number" min="0" max="100" step="any" value="0" required></label></div>
<details><summary>Fixed fees, FX markups &amp; purchases</summary><div class="cashgrid"><label>A fixed fee<input type="number" min="0" step="any" max="1000000" value="0"></label><label>B fixed fee<input type="number" min="0" step="any" max="1000000" value="0"></label><label>A markup (%)<input type="number" min="0" step="any" max="100" value="0"></label><label>B markup (%)<input type="number" min="0" step="any" max="100" value="0"></label><label>Purchase count<input type="number" min="1" step="1" max="1200" required value="1"></label></div><small>Fixed fees are per purchase in billing currency. Do not add a markup already included in the rate.</small></details>
<details><summary>Merchant conversion offer (DCC)</summary><label>All-in billing amount per purchase<input type="number" min="0.000001" max="1000000000000" step="any" placeholder="Optional"></label><small>Include any card charges that still apply when the merchant converts the price.</small></details>
<div class="cashout" role="status" aria-live="polite"></div><div class="cashbuttons"><button type="button">Share result</button><button type="button">Reset</button></div><small id="fxmsg" role="status"></small><div style="font-size:13px;margin:8px 0">Examples only. Both cards use the same billing currency. Fees depend on issuer terms.</div><a href="#fx-more">Fee chart &amp; exports</a>`;
more.innerHTML='<summary>Fee chart &amp; exports</summary><p>Basic result: Card A percentage charge on one converted purchase, excluding fixed fees. Detailed comparison: both cards including fixed fees. Merchant offers are shown separately above.</p>';
style.textContent+=`#fxdesk #fxget{border:0;border-radius:9px;background:#047857;color:white;font-weight:bold;padding:9px;margin:8px 0;cursor:pointer}#fxdesk #fxrate[hidden]{display:none!important}#fxdesk .cashcard details{margin:6px 0}#fxdesk .mc-global-sliders,#fxdesk #mc-p10-advanced .mc-p10-fields,#fxdesk #mc-p10-advanced .mc-p10-actions button:nth-child(-n+2){display:none!important}#fxdesk .io-compare{border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0;overflow:auto}#fxdesk .io-compare table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#fxdesk .io-compare :is(th,td){padding:10px 5px;border-bottom:1px solid var(--line);text-align:right;font-size:14px}#fxdesk .io-compare tr>:first-child{text-align:left}#fxdesk .cashout .cashbar{background:#ffffff30;margin:5px 0 9px}#fxdesk .cashout .cashbar i{display:block}#fxdesk .cashcard summary{padding-top:0}#fxdesk .cashcard .mc-region-control small{display:none!important}`;
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Foreign fee guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,4,5,6,7].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Foreign Transaction Fee Calculator';
hero.querySelector('p').textContent='Compare two cards and a merchant conversion offer. See what the exchange rate, markup and transaction fees add to your bill.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#fx-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#fx-more';jump.textContent='Chart & exports'}
desk.querySelectorAll('a[href="#fx-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const instructions=guide.querySelector('ol');if(instructions)instructions.innerHTML='<li>Choose the billing currency on your card statement. Select Already converted if the price is already in that currency.</li><li>For a foreign price, select its currency and enter the rate or request the latest dated reference rate.</li><li>Enter the percentage fees for both cards. Use the optional fields for markups, fixed charges and identical purchases.</li><li>Compare the final totals with a merchant quote. See <a href="https://www.visa.com/en-us/personal/travel/dynamic-currency-conversion">Visa on DCC</a> and <a href="https://frankfurter.dev/">Frankfurter rate methodology</a>.</li>';const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('.cashbuttons button'),msg=q('#fxmsg'),from=q('#fxfrom'),lookup=q('#fxget'),info=q('#fxinfo'),rate=inputs[1];
'USD EUR GBP CAD AUD INR JPY NZD SGD CHF THB AED HKD MXN CNY KRW BRL ZAR SEK NOK DKK PLN IDR MYR PHP TRY VND TWD SAR CZK HUF'.split(' ').forEach(x=>from.add(new Option(x,x)));
region.querySelector('label').textContent='Card billing currency';
const home=()=>({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD';
let report='',ticket=0;
function render(){
report='';share.disabled=true;msg.textContent='';more.hidden=true;box.textContent='';
const code=home(),baseCode=from.value||code,need=baseCode!==code;
q('#fxrate').hidden=!need;rate.disabled=!need;q('#fxrate span').textContent='1 '+baseCode+' equals how many '+code+'?';
if(inputs.some(x=>!x.validity.valid)){out.textContent=need&&!rate.value?'Enter a conversion rate or get a reference rate.':'Check amounts and rates. Use 0–100% and 1–1,200 whole purchases.';return}
const [amount,fx,a,b,fa,fb,ma,mb,n,d]=inputs.map(x=>+x.value),net=amount*(need?fx:1),pa=net*(1+ma/100),pb=net*(1+mb/100);
if(!Number.isFinite(net)||Math.max(pa,pb)>1e12){out.textContent='Check the exchange rate and purchase amount.';return}
const ca=pa*a/100+fa,cb=pb*b/100+fb,A=(pa+ca)*n,B=(pb+cb)*n,D=d*n;
const fmt=new Intl.NumberFormat('en',{style:'currency',currency:code}),money=v=>fmt.format(v),places=fmt.resolvedOptions().maximumFractionDigits,round=v=>Number(v.toFixed(places));
const choices=[['Card A',A],['Card B',B]];if(d)choices.push(['Merchant',D]);
choices.sort((x,y)=>x[1]-y[1]);const best=choices.filter(x=>round(x[1])===round(choices[0][1])).map(x=>x[0]).join(' / '),high=choices[choices.length-1][1];
out.innerHTML='Lowest estimate · '+best+'<strong>'+money(choices[0][1])+'</strong>'+choices.map(([name,v])=>name+' · '+money(v)+'<div class="cashbar" aria-hidden="true"><i style="width:'+100*v/high+'%"></i></div>').join('')+'Card A fees: '+money(ca*n)+' · Card B fees: '+money(cb*n)+'<br>Card difference: '+money(Math.abs(A-B));
box.innerHTML='<h2>What will the purchase cost?</h2><p>'+n+' × '+amount.toLocaleString('en',{maximumFractionDigits:6})+' '+baseCode+' at '+(need?fx:1)+' '+code+' per '+baseCode+'.</p><table><thead><tr><th>All purchases</th><th>Card A</th><th>Card B</th></tr></thead><tbody>'+[['Base cost',net,net],['FX markup',pa-net,pb-net],['Percentage fee',pa*a/100,pb*b/100],['Fixed fees',fa,fb],['Total billed',pa+ca,pb+cb]].map(([k,v,w])=>'<tr><th scope="row">'+k+'</th><td>'+money(v*n)+'</td><td>'+money(w*n)+'</td></tr>').join('')+'</tbody></table><p>'+(d?'Merchant total: '+money(D)+'. Compared with the lower card estimate, the merchant offer is '+(round(D)===round(Math.min(A,B))?'the same.':money(Math.abs(D-Math.min(A,B)))+(D<Math.min(A,B)?' lower.':' higher.')):'The merchant would need to quote less than '+money(Math.min(A,B)/n)+' per purchase, including any remaining fees, to beat both cards.')+'</p><small>Totals use unrounded estimates. A card issuer may round each transaction separately. Annual fees and rewards are excluded.</small>';
report=amount+' '+baseCode+' × '+n+' | '+choices.map(([k,v])=>k+': '+money(v)).join(' | ')+' ('+code+', estimated)';
more.hidden=false;share.disabled=false;old[0].value=pa;old[1].value=a;cap.dataset.fixedA=String(fa);cap.value=pb-pa;q('#mc-p10-ratechg').value=b-a;q('#mc-p10-count').value=n;q('#mc-p10-fixed').value=fb;form.requestSubmit();
}
function changePair(){ticket++;rate.value='';info.textContent='';lookup.disabled=false;render()}
inputs.forEach(x=>x.oninput=()=>{if(x===rate){info.textContent='Manual rate';ticket++;lookup.disabled=false}render()});country.addEventListener('change',()=>{inputs[4].value=inputs[5].value='0';inputs[9].value='';changePair()});from.onchange=changePair;
lookup.onclick=async()=>{const id=++ticket,src=from.value,dst=home();lookup.disabled=true;info.textContent='Getting rate…';try{
const res=await fetch('https://api.frankfurter.dev/v2/rate/'+src+'/'+dst,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});if(!res.ok)throw Error();const data=await res.json();if(id!==ticket)return;if(data.base!==src||data.quote!==dst||!(data.rate>0)||!Number.isFinite(data.rate)||!data.date)throw Error();rate.value=data.rate;info.textContent='Reference · '+data.date;render()
}catch(e){if(id===ticket)info.textContent='Rate unavailable. Enter a rate manually.'}finally{if(id===ticket)lookup.disabled=false}};
reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);from.value='';card.querySelectorAll('details').forEach(x=>x.open=false);more.open=false;changePair()};
share.onclick=async()=>{if(!report)return;const text=report+' — MoneyClarity '+location.href.split('#')[0];try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg.textContent='Result and calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=text}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
