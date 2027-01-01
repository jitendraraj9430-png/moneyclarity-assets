// isa-growth
window.mcStartPlan(function({E,keys,escape,money,duration,valid,payment,amort,grow,makeTable,graph,statGrid,field,addSource}){
return undefined;
});

(function(){
if(new URLSearchParams(location.search).get('page')!='/calculators/isa-growth-calculator/')return;
function start(){
const q=s=>document.querySelector(s),form=q('#calc[data-slug="isa-growth-calculator"]'),guide=q('#mc-calculator-content'),adv=q('#mc-p10-advanced'),hero=q('main .mc-p10-hero'),country=q('#country'),cap=q('#mc-p10-extra');
if(!form||!form.onsubmit||!guide||!adv||!hero||!country||!cap||!q('main .mc-keyword-related')||!q('#refs'))return false;
if(q('#isadesk'))return true;
const base=form.closest('.calc'),region=country.closest('.mc-region-control'),how=q('#refs').closest('section'),old=[...form.querySelectorAll('input')];
if(!base||!region||!how||old.length!==4)return false;
const el=(tag,cls)=>{let n=document.createElement(tag);n.className=cls;return n};
const style=el('style','');style.textContent=window.mcCalcCommon.css(0,'isa');document.head.append(style);
const desk=el('div',''),left=el('div',''),card=el('section','cashcard'),more=el('details','cashmore'),nav=el('nav','cashnav');
desk.id='isadesk';card.id='isa-tool';more.id='isa-more';
card.innerHTML=`<h2>ISA growth in pounds (£)</h2><div id="cbregion" hidden></div>
<label>Rate type<select id="isarate"><option>Nominal · monthly compounding</option><option>Cash ISA · AER</option><option>Stocks &amp; Shares · annual return</option></select></label>
<div class="cashgrid"><label>Starting balance (£)<input type="number" min="0" max="1000000000" step="any" value="1000" required></label><label>Monthly deposit (£)<input type="number" min="0" max="1000000" step="any" value="200" required></label><label>Annual rate (%)<input type="number" min="0" max="30" step="any" value="5" required></label><label>Years<input type="number" min="1" max="50" step="1" value="10" required></label></div>
<details><summary>Fees, inflation &amp; extra deposits</summary><div class="cashgrid"><label>Annual fee drag (%)<input type="number" min="0" max="20" step="any" value="0" required></label><label>Inflation (%)<input type="number" min="0" max="50" step="any" value="2" required></label><label>Extra per month (£)<input type="number" min="0" max="1000000" step="any" value="0" required></label></div><small>Fee drag is subtracted from the equivalent nominal annual rate. Enter zero if already included.</small></details>
<label>Target balance (£) · optional<input type="number" min="0" max="1000000000000" step="any" placeholder="Future pounds"></label>
<div class="cashout" role="status" aria-live="polite"></div>
<div class="cashbuttons"><button type="button">Share calculator</button><button type="button">Reset</button></div><small role="status"></small><div style="font-size:13px;margin:8px 0">Illustrative, not guaranteed. Investments can lose value. Annual subscription limits are not applied to projections.</div><a href="#isa-more">Growth chart, schedule &amp; CSV</a>`;
more.innerHTML='<summary>Growth chart, schedule &amp; CSV</summary><p>The original projection excludes extra deposits and fees. Adjusted figures include both. The detailed CSV uses the equivalent nominal rate.</p>';
style.textContent+=window.mcCalcCommon.css(1,'isa');
nav.innerHTML='<b>On this page</b>';nav.setAttribute('aria-label','ISA growth guide');
for(const [i,h] of [...guide.querySelectorAll('h3')].entries()){if(![0,1,2,3,6,8,9].includes(i))continue;if(!h.id)h.id='cash-section-'+i;const a=el('a','');a.href='#'+h.id;a.textContent=h.innerText;nav.append(a)}
hero.before(desk);desk.append(left,card);left.append(hero,q('main .mc-keyword-related'),nav,more,how,guide);
card.querySelector('#cbregion').append(region);more.append(base,adv);
hero.querySelector('h1').textContent="ISA Growth Calculator UK";
hero.querySelector('p').textContent="How much could £200 a month grow to in an ISA? Compare the balance with your contributions, find the deposit needed for a goal and check your remaining allowance.";
hero.querySelector('a[href="#calc"]')?.setAttribute('href','#isa-tool');
const jump=hero.querySelector('a[href="#mc-p10-advanced"]');if(jump){jump.href='#isa-more';jump.textContent='Chart & schedule'}
desk.querySelectorAll('a[href="#isa-more"]').forEach(a=>a.onclick=()=>{more.open=true});
const box=el('section','io-compare');nav.before(box);
country.value='GB';region.hidden=true;old[1].min='-100';
const refs=q('#refs');refs.innerHTML='<a href="https://www.gov.uk/individual-savings-accounts">GOV.UK: ISA overview</a> · <a href="https://www.gov.uk/individual-savings-accounts/withdrawing-your-money">Flexible ISA withdrawals</a>';
const instructions=guide.querySelector('ol');if(instructions)instructions.innerHTML='<li>Enter the existing pot and your regular month-end deposit in pounds. The old pot is not a new subscription.</li><li>Use AER for a quoted cash savings rate, annual return for an investment scenario, or nominal for a rate compounded monthly.</li><li>Enter charges only once. Try a negative investment return to see a downside scenario. Actual market returns vary from year to year.</li><li>Set a future balance to solve for the total monthly deposit needed. The target is in future pounds, not inflation-adjusted pounds.</li>';
const inputs=[...card.querySelectorAll('input')],out=card.querySelector('.cashout'),[share,reset]=card.querySelectorAll('button'),msg=card.querySelector('small[role=status]'),mode=q('#isarate'),money=x=>x.toLocaleString('en-GB',{style:'currency',currency:'GBP'});
const allowance=el('section','io-compare');box.after(allowance);allowance.id='isa-allowance';const alink=el('a','');alink.textContent='Check 2026/27 allowance';alink.href='#isa-allowance';card.append(document.createElement('br'),alink);
allowance.innerHTML=`<h2>ISA allowance · 2026/27</h2><p>For 6 April 2026 to 5 April 2027, the overall adult ISA limit is £20,000. This check is separate from your growth forecast.</p><label>Allowance already used across adult ISAs (£)<input type="number" min="0" max="1000000000" step="any" placeholder="Enter subscriptions, not balance" style="display:block;width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font-size:16px"></label><label>Planned monthly deposits left this tax year<input type="number" min="0" max="12" step="1" value="1" style="display:block;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font-size:16px;width:100%;box-sizing:border-box"></label><p role="status"></p><small>Count all qualifying subscriptions once, including any new money in your starting balance. Exclude growth and prior-year balances. Check provider records for transfers or flexible withdrawals. This is not a Lifetime ISA, Junior ISA or eligibility check. <a href="https://www.gov.uk/individual-savings-accounts">Check GOV.UK rules</a>.</small>`;
const [used,leftCount]=allowance.querySelectorAll('input'),room=allowance.querySelector('[role=status]');
function checkRoom(){
if(!used.value||!leftCount.value||![used,leftCount,inputs[1],inputs[6]].every(x=>x.validity.valid)){room.textContent='Enter allowance used, even if zero, and 0–12 remaining deposits.';return}
const left=20000-Number(used.value),after=left-leftCount.value*(+inputs[1].value+ +inputs[6].value);
room.textContent=(left>=0?'Remaining now: '+money(left):'Already over by '+money(-left))+(after<-.00001?' · Planned excess: '+money(-after):' · Remaining after deposits: '+money(Math.max(0,after)))
}
used.oninput=leftCount.oninput=checkRoom;
function render(){
msg.textContent='';more.hidden=true;box.textContent='';checkRoom();inputs[2].min=mode.selectedIndex===2?'-50':'0';
if(inputs.some(x=>!x.validity.valid)){out.textContent='Check your inputs: use 1–50 whole years, a rate up to 30% and nonnegative amounts. Investment returns may be as low as −50%.';return}
const [p,m,r,y,fee,inf,extra,target]=inputs.map(x=>+x.value),n=12*y,nom=mode.selectedIndex===0?r:1200*Math.expm1(Math.log1p(r/100)/12),k=(nom-fee)/1200,c=m+extra;
const factor=(i,t)=>i===0?t:Math.expm1(t*Math.log1p(i))/i,future=(i,t,deposit)=>p*Math.pow(1+i,t)+deposit*factor(i,t);
const pot=future(k,n,c),before=future(nom/1200,n,c),real=pot/Math.pow(1+inf/100,y),paid=p+c*n,required=Math.max(0,(target-p*Math.pow(1+k,n))/factor(k,n)),hit=inputs[7].value!=='';
if(!Number.isFinite(pot)||before>1e15){out.textContent='Reduce the rate, term or deposits to keep projections within range.';return}
out.innerHTML='Projected balance · '+y+(y===1?' year':' years')+'<strong>'+money(pot)+'</strong>In today’s pounds: '+money(real)+'<br>Net growth: '+money(pot-paid)+(hit?'<br>Monthly deposit needed: '+money(Math.ceil(required*100-1e-7)/100)+'<br>'+(target>pot+0.000001?'Extra per month: '+money(Math.ceil((required-c)*100-1e-7)/100):'Target reached in this projection.'):'')+(c*12>20000?'<br>12 deposits exceed the 2026/27 overall ISA limit.':'');
box.innerHTML='<h2>What makes up the balance?</h2><table><tbody>'+[['Starting balance',p],['New deposits',c*n],['Growth after fees',pot-paid],['Projected balance',pot],['Value in today’s pounds',real],['Reduction from fees including lost growth',before-pot]].map(([name,v])=>'<tr><th scope="row">'+name+'</th><td>'+money(v)+'</td></tr>').join('')+'</tbody></table><p>'+money(c)+' per month for '+n+' months. The projection without fees, using the same deposits, is '+money(before)+'.</p>'+(hit?'<p>Target: '+money(target)+'. Required deposits over 12 months: '+money(Math.ceil(required*100-1e-7)/100*12)+'. '+(required*12>20000?'That exceeds the 2026/27 overall annual limit.':'Check available allowance before contributing.')+'</p>':'')+'<small>Rates, fees and deposits stay constant. No withdrawals, bonuses or tax outside the ISA are modelled.</small>';
more.hidden=false;[p,nom,y,m].forEach((v,i)=>old[i].value=v);cap.value=extra;q('#mc-p10-fee').value=fee;q('#mc-p10-inflation').value=inf;form.requestSubmit()
}
inputs.forEach(x=>x.oninput=render);mode.onchange=render;reset.onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);mode.selectedIndex=0;used.value='';leftCount.value=1;card.querySelector('details').open=false;more.open=false;render()};
share.onclick=async()=>{const url=location.origin+'/?page=/calculators/isa-growth-calculator/';try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);msg.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')msg.textContent=url}};
render();return true
}
window.mcCalcCommon.launch(start)
})();
