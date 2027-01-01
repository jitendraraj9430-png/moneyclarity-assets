// zero-coupon-bond-value
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
  function specialPlanner(m,form,calcBox){
    const typ=m.kind, spec={
      zerobond:{"title":"Advanced zero coupon bond value","intro":"Compare its discount at a changed nominal rate and compounding frequency.","fields":[["ratechg","Annual nominal yield change (percentage points)",0,100,-100],["frequency","Compounds per year (1, 2, 4 or 12)",2,12,1],["facechg","Maturity face amount change (+/-)",0,1000000000000,-1000000000000]]},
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
case 'zerobond': {
        let [change,freq,amountchg]=z,rate=r+change,amount=p+amountchg,n=wholeMonths(y);if((typ==='zerobond'?(r<=-100||r>200||rate< -50.000001||rate>100.000001):(r>100||rate<0||rate>100))||amount<0||![1,2,4,12].includes(freq))throw Error('Use nonnegative amounts, rates from 0 to 100%, and frequency 1, 2, 4 or 12.');let B=Array.from({length:n+1},(_,k)=>check(p*Math.exp(-(n-k)/12*Math.log1p(r/100)))),A=B.map((_,k)=>check(amount*Math.exp(-freq*(n-k)/12*Math.log1p(rate/100/freq))));
        stats=[['Original present value',fmt(B[0])],['Scenario present value',fmt(A[0])],['Scenario future amount',fmt(amount)],['Scenario difference from future amount',fmt(amount-A[0])],['Change in current value',fmt(A[0]-B[0])],['Scenario effective annual discount rate',pct(Math.expm1(freq*Math.log1p(rate/100/freq))*100)]];
        schedule100(n,[['Original discounted value',color2,B],['Scenario discounted value',color1,A]],['Month','Original discounted value','Scenario discounted value'],B.map((k,i)=>[i,num(k),num(A[i])]),'The modeled value converges to the entered future amount as time to payment shortens.');foot='Nominal annual discount rate divided by compounding frequency; intermediate values are mathematical equivalents, not actual market prices.';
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
if(new URLSearchParams(location.search).get('page')!='/calculators/zero-coupon-bond-value-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="zero-coupon-bond-value-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-ratechg');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('#refs'))return false;
if(q('#zbdesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==3)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'zb');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='zbdesk';card.id='zb-tool';more.id='zb-more';
card.innerHTML=`<h2>Zero-coupon bond calculator</h2><div id="cbregion"></div>
<label>Calculate<select id="zmode"><option>Bond price</option><option>Yield to maturity</option><option>Face value at maturity</option></select></label>
<div class="cashgrid"><label>Face value<input type="number" min="0.000001" max="1000000000000" value="10000" step="any" required></label><label>Nominal yield (%)<input type="number" min="-50" max="100" value="4" step="any" required></label><label>Bond price<input type="number" min="0.000001" max="1000000000000" value="8000" step="any" required></label>
<label>Years left<input type="number" min="0" max="100" step="1" required value="5"></label><label>Extra months<input type="number" min="0" max="11" step="1" required value="0"></label></div>
<label>Compounding<select id="zfreq"><option value="1">Annual</option><option value="2">Semiannual</option><option value="4">Quarterly</option><option value="12">Monthly</option></select></label>
<details><summary>Compare another bond or yield</summary><div class="cashgrid"><label>Other yield (%)<input type="number" min="-50" max="100" step="any" placeholder="Same yield"></label><label>Other face value<input type="number" min="0.000001" max="1000000000000" step="any" placeholder="Same amount"></label></div><small>Both use the same time to maturity and compounding frequency.</small></details>
<div class="cashout" role="status" aria-live="polite"></div><div class="cashbuttons"><button type="button">Share calculator</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">One payment at maturity. No coupons, fees, taxes, calls or default. Calculated prices are not market quotes.</div><a href="#zb-more">Value chart, schedule &amp; CSV</a>`;
more.innerHTML='<summary>Value chart, schedule &amp; exports</summary><p>The original calculation uses the equivalent effective annual yield. The scenario uses the chosen nominal yield and compounding. With unchanged assumptions the curves coincide.</p>';
style.textContent+=window.mcCalcCommon.css(1,'zb');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','Zero-coupon bond guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,4,5,6,7].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent='Zero Coupon Bond Calculator: Price & Yield';
hero.querySelector('p').textContent='Find the price, yield to maturity or redemption amount of a zero-coupon bond. See how a one-point yield change affects its value.';
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#zb-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#zb-more';jump.textContent='Chart & schedule'}
desk.querySelectorAll('a[href="#zb-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('button'),msg=card.querySelector('small[role=status]'),mode=q('#zmode'),freq=q('#zfreq');
old[1].min='-100';old[1].max='200';cap.min='-300';cap.max='300';
const steps=guide.querySelector('ol');if(steps)steps.innerHTML='<li>Choose a price, yield or maturity value calculation. Use the same currency and face amount convention for all prices.</li><li>Enter whole years plus any extra months. For 18 months, enter 1 year and 6 months.</li><li>Match the compounding choice to the yield quote. A 4% nominal yield compounded twice a year means 2% per half year, not two cash payments.</li><li>Check the price table for a one-percentage-point change in yield, or enter your own comparison. The schedule assumes a constant yield.</li>';
function render(){
msg.textContent='';more.hidden=true;box.textContent='';
const k=mode.selectedIndex,m=+freq.value;
inputs.slice(0,3).forEach((v,i)=>{v.disabled=i===2-k;v.parentElement.hidden=v.disabled});
if(inputs.some(x=>!x.disabled&&!x.validity.valid)){out.textContent='Use positive amounts, a nominal yield from −50% to 100%, whole years and 0–11 extra months.';return}
let [face,r,price,years,months,other,amount]=inputs.map(i=>Number(i.value)),t=years+months/12;
if(t<=0||t>100){out.textContent='Enter between 1 and 1,200 months until maturity.';return}
const factor=y=>Math.exp(t*m*Math.log1p(y/(100*m))),annual=y=>100*Math.expm1(m*Math.log1p(y/(100*m)));
if(k===0)price=face/factor(r);else if(k===1)r=100*m*Math.expm1(Math.log(face/price)/(t*m));else face=price*factor(r);
if(Math.abs(r)<1e-10)r=0;
if(!inputs[5].value)other=r;if(!inputs[6].value)amount=face;
const alt=amount/factor(other),eff=annual(r);
if(![r,price,face,alt,eff].every(Number.isFinite)||r< -50.0000001||r>100.0000001||face>1e12||Math.max(price,alt)>=1e18||Math.min(price,face,alt)<1e-8){out.textContent='Outside the supported range. Check the term, price and face value. Nominal yield must be between −50% and 100%.';return}
const code=({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',IN:'INR',DE:'EUR',FR:'EUR',JP:'JPY',NZ:'NZD',SG:'SGD'})[country.value]||'USD',fmt=new Intl.NumberFormat('en',{style:'currency',currency:code}),money=n=>fmt.format(Math.abs(n)<1e-8?0:n),pct=n=>n.toFixed(4)+'%';
const values=[money(price),pct(r),money(face)];
out.innerHTML=mode.value+'<strong>'+values[k]+'</strong>'+['Bond price','Nominal YTM','Face value'].map((v,i)=>i===k?'':v+': '+values[i]+'<br>').join('')+'Effective annual yield: '+pct(eff)+'<br>'+(face>=price?'Discount: ':'Premium: ')+money(Math.abs(face-price))+(inputs[5].value||inputs[6].value?'<br>Other bond price: '+money(alt):'');
box.innerHTML='<h2>How yield changes the price</h2><p>Same face value of '+money(face)+' and '+(years*12+months)+' months to maturity. Only the nominal yield changes.</p><table><thead><tr><th>Yield</th><th>Price</th><th>Change</th></tr></thead><tbody>'+[r-1,r,r+1].map(y=>{const v=face/factor(y);return '<tr><th scope="row">'+pct(y)+'</th><td>'+money(v)+'</td><td>'+money(v-price)+'</td></tr>'}).join('')+'</tbody></table><p>Price per 100 of face value: <b>'+(100*price/face).toFixed(4)+'</b>. Total return if redeemed in full: '+pct(100*(face/price-1))+'.</p><small>Each step is 100 basis points. A zero coupon means no interim interest payments, not a zero yield. The holding-period return is not an annual rate.</small>';
more.hidden=false;[face,eff,t].forEach((v,i)=>old[i].value=v);cap.value=other-eff;q('#mc-p10-frequency').value=m;q('#mc-p10-facechg').value=amount-face;form.requestSubmit()
}
inputs.forEach(x=>x.oninput=render);mode.onchange=freq.onchange=render;country.addEventListener('change',render);reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);mode.selectedIndex=freq.selectedIndex=0;card.querySelector('details').open=false;more.open=false;render()};
share.onclick=async()=>{const url=location.origin+'/?page=/calculators/zero-coupon-bond-value-calculator/';try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);msg.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=url}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
