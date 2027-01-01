(function(){
'use strict';
const cash=(k,v)=>[k,v,'money'],pct=(k,v)=>[k+' (%)',v,'pct',0,100],num=(k,v,min,max,t='count')=>[k,v,t,min,max],pick=(k,v,options)=>[k,v,'select',options],requireThat=(x,msg)=>{if(!x)throw Error(msg)}, 
pay=(b,r,n)=>r?b*r/(-Math.expm1(-n*Math.log1p(r))):b/n;
const today=new Date(),iso=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function due(first,n){let [y,m,d]=first.split('-').map(Number);return iso(new Date(y,m+n-2,Math.min(d,new Date(y,m+n-1,0).getDate())))}
function bands(w,[ded,credit,...steps]){
 let taxable=Math.max(0,w-ded),tax=0;
 for(let j=0;j<steps.length;j+=2)tax+=Math.max(0,Math.min(steps[j+2]??Infinity,taxable)-steps[j])*steps[j+1]/100;
 return Math.max(0,tax-credit)
}
const years={'2026':[16100,0,0,10,12400,12,50400,22,105700,24,201775,32,256225,35,640600,37],'2027':[16600,0,0,10,12800,12,52025,22,109125,24,208325,32,264550,35,661375,37]};
const dollars=['IRS · Federal income tax','https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts'];
const stateTable={"Alabama":[4500,0,0,2,500,4,3000,5],"Alaska":[0,0],"Arizona":[8350,0,0,2.5],"Arkansas":[2470,29,0,2,4600,3.9],"California":[5540,153,0,1,11079,2,26264,4,41452,6,57542,8,72724,9.3,371479,10.3,445771,11.3,742953,12.3,1000000,13.3],"Colorado":[16100,0,0,4.4],"Connecticut":[15000,0,0,2,10000,4.5,50000,5.5,100000,6,200000,6.5,250000,6.9,500000,6.99],"Delaware":[3250,110,2000,2.2,5000,3.9,10000,4.8,20000,5.2,25000,5.55,60000,6.6],"Florida":[0,0],"Georgia":[12000,0,0,5.19],"Hawaii":[5544,0,0,1.4,9600,3.2,14400,5.5,19200,6.4,24000,6.8,36000,7.2,48000,7.6,125000,7.9,175000,8.25,225000,9,275000,10,325000,11],"Idaho":[16100,0,4811,5.3],"Illinois":[2925,0,0,4.95],"Indiana":[1000,0,0,2.95],"Iowa":[16100,40,0,3.8],"Kansas":[12765,0,0,5.2,23000,5.58],"Kentucky":[3360,0,0,3.5],"Louisiana":[12875,0,0,3],"Maine":[13650,0,0,5.8,27399,6.75,64849,7.15],"Maryland":[6550,0,0,2,1000,3,2000,4,3000,4.75,100000,5,125000,5.25,150000,5.5,250000,5.75,500000,6.25,1000000,6.5],"Massachusetts":[4400,0,0,5,1083150,9],"Michigan":[5900,0,0,4.25],"Minnesota":[15300,0,0,5.35,33310,6.8,109430,7.85,203150,9.85],"Mississippi":[8300,0,10000,4],"Missouri":[16100,0,1348,2,2696,2.5,4044,3,5392,3.5,6740,4,8088,4.5,9436,4.7],"Montana":[16100,0,0,4.7,47500,5.65],"Nebraska":[8850,176,0,2.46,4130,3.51,24760,4.55],"Nevada":[0,0],"New Hampshire":[0,0],"New Jersey":[1000,0,0,1.4,20000,1.75,35000,3.5,40000,5.53,75000,6.37,500000,8.97,1000000,10.75],"New Mexico":[16100,0,0,1.5,5500,3.2,16500,4.3,33500,4.7,66500,4.9,210000,5.9],"New York":[8000,0,0,3.9,8500,4.4,11700,5.15,13900,5.4,80650,5.9,215400,6.85,1077550,9.65,5000000,10.3,25000000,10.9],"North Carolina":[12750,0,0,3.99],"North Dakota":[16100,0,48475,1.95,244825,2.5],"Ohio":[2400,0,26050,2.75],"Oklahoma":[7350,0,3750,2.5,4900,3.5,7200,4.5],"Oregon":[2910,256,0,4.75,4550,6.75,11400,8.75,125000,9.9],"Pennsylvania":[0,0,0,3.07],"Rhode Island":[16450,0,0,3.75,82050,4.75,186450,5.99],"South Carolina":[8350,0,0,0,3640,3,18230,6],"South Dakota":[0,0],"Tennessee":[0,0],"Texas":[0,0],"Utah":[0,0,0,4.5],"Vermont":[12950,0,0,3.35,49400,6.6,119700,7.6,249700,8.75],"Virginia":[9680,0,0,2,3000,3,5000,5,17000,5.75],"Washington":[0,0],"West Virginia":[2000,0,0,2.22,10000,2.96,25000,3.33,40000,4.44,60000,4.82],"Wisconsin":[14660,0,0,3.5,15110,4.4,51950,5.3,332720,7.65],"Wyoming":[0,0],"Washington DC":[16100,0,0,4,10000,6,40000,6.5,60000,8.5,250000,9.25,500000,9.75,1000000,10.75]};
const models=[
['overtime-pay','Overtime Pay Calculator','Estimate gross pay for one workweek. Split regular hours, overtime earnings and the extra premium, then compare different shift lengths.',
[cash('Regular hourly rate',24),num('Hours worked in one week',46,0,168,'decimal'),num('Overtime starts after (hours)',40,0,168,'decimal'),num('Overtime multiplier',1.5,1,10,'decimal')],
([r,h,t,m])=>{let o=Math.max(0,h-t),base=r*(h-o),extra=r*o*m;return [['Weekly gross pay',base+extra],['Regular hours',h-o,'n'],['Overtime hours',o,'n'],['Regular earnings',base],['Pay for overtime hours',extra],['Extra premium included above',r*o*(m-1)],['Blended hourly earnings',h?(base+extra)/h:null]]},
'Split the week at the threshold. Multiply regular hours by the regular rate and excess hours by that rate times the multiplier. The premium is already part of overtime earnings.',
'Use one workweek at a time. Under the US federal rule, covered nonexempt workers generally earn at least time and a half over 40 hours. Eligibility, daily rules and the regular rate can vary. This model uses one rate and one weekly threshold.',
'At $24 per hour, 40 regular hours earn $960. Six extra hours at $36 add $216 for $1,176 gross, including a $72 premium.',
'What if I work exactly 40 hours?|At a 40-hour threshold all 40 are regular hours.',
'Can I average two weeks?|Calculate them separately. A short second week can hide overtime earned in the first.',
'Does a Sunday shift count twice?|This estimate only uses the weekly threshold. Check your agreement for special premiums.',
['US Department of Labor · Overtime','https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay'],[1,6,5],0,'Personal Finance',
'Do breaks count?|Use the hours treated as worked under the rules that apply to you.',
'Where is income tax?|Results are gross. Use the paycheck tool for a separate net estimate.',
'Can I use half hours?|Yes. For 45 hours and 30 minutes enter 45.5.'],
['paycheck-by-us-state','Paycheck Calculator by US State','Compare average take-home pay across 50 states and DC for a single wage earner. See federal, state and payroll tax estimates per check.',
[pick('State of residence and work','Texas',Object.keys(stateTable)),pick('Federal and FICA year','2027',['2027','2026']),cash('Gross annual wages',78000),pick('Paychecks per year','26',['52','26','24','12']),cash('Other deductions per check',0),pct('Local tax on gross wages',0),pick('State income tax basis','Jan 2026 brackets',['Jan 2026 brackets','My effective rate']),pct('My state rate (manual mode)',0)],
([state,yr,w,f,d,l,basis,rate])=>{
 let fed=bands(w,years[yr]),ss=Math.min(w,yr==='2027'?192300:184500)*.062,med=w*.0145+Math.max(0,w-200000)*.009;
 let table=stateTable[state].slice();
 if(state==='Connecticut')table[0]=Math.max(0,15000-Math.max(0,Math.ceil((w-30000)/1000))*1000);
 let st=basis==='My effective rate'?w*rate/100:bands(w,table)+(state==='Ohio'&&w-table[0]>26050?332:0),local=w*l/100,net=(w-fed-ss-med-st-local)/f-d;
 return [['Average net per check',net],['Gross per check',w/f],['Federal income tax',fed/f],[state+' income tax',st/f],['Social Security',ss/f],['Medicare',med/f],['Local tax',local/f],['Other deductions',d],['Net per month',net*f/12],['Annual take-home',net*f]]},
'We apply the selected federal standard deduction and progressive single brackets, then compute employee Social Security up to the annual cap, Medicare and additional Medicare over $200,000. State estimates use a separate January 2026 reference table or your own effective rate on gross wages. Divide annual totals by check count and subtract after-tax deductions.',
'Single filer, one job, standard deduction, wages only. The state snapshot uses simplified deductions and brackets. It omits many credits, phaseouts, surtaxes, disability premiums and later law changes. For a current comparison use your own effective state rate. Actual withholding varies with Form W-4 and pay dates.',
'With 2027 federal rules, $78,000 of wages in Texas leaves $61,400 of federal taxable income. Federal tax is $8,049.50 and payroll taxes total $5,967. With no other deductions, 26 checks average $2,460.90.',
'Does the year change the state table?|No. It changes federal brackets, the federal deduction and Social Security cap. State presets are a January 2026 snapshot.',
'How do I compare two states?|Set a baseline, then change state in bracket mode while keeping salary and pay frequency constant.',
'Why does the result differ from payroll?|It spreads estimated annual taxes evenly. Payroll uses withholding rules, benefit elections and year-to-date wages.',
['Tax Foundation · January 2026 state tables','https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/'],[0,6,7],2,'Taxes',
'Can I use two different work and home states?|No. Multi-state credits and reciprocity are outside this model.',
'How do I enter local tax?|Use local tax as a share of gross wages. For a fixed deduction use the per-check field instead.',
'Does zero state income tax mean zero deductions?|Federal and payroll taxes can still apply. State paid-leave and similar costs need separate entries.'],
['car-lease-vs-buy','Car Lease vs Buy Calculator','Compare returning a leased car with selling a financed car on the same date. Include fees, excess mileage, resale value and the outstanding loan.',
[num('Comparison and lease months',36,1,120),cash('Lease payment per month',400),cash('Lease upfront excluding first payment',2000),cash('Lease return fees',350),num('Total excess miles',1000,0,1000000),cash('Fee per excess mile',0.25),cash('Purchase price including fees',30000),cash('Down payment on purchase',3000),pct('Loan annual interest rate',6),num('Loan months',60,1,120),cash('Expected resale at comparison date',20000),cash('Extra ownership costs over lease term',0)],
([t,l,u,z,m,x,p,d,a,n,v,c])=>{requireThat(d<=p,'The down payment cannot exceed the purchase price.');let r=a/1200,q=pay(p-d,r,n),b=p-d;for(let i=0;i<Math.min(n,t);i++)b=b*(1+r)-q;b=t>=n?0:Math.max(0,b);let lease=t*l+u+z+m*x,buy=d+q*Math.min(t,n)+b-v+c;
return [['Lease cost minus buy cost',lease-buy],['Lease cost at return',lease],['Net buy cost after sale',buy],['Loan installment',q],['Loan still owed at sale',b],['Equity at sale',v-b],['Break-even resale price',buy+v-lease],['Excess mileage fees',m*x]]},
'A positive difference favors buying on modeled cost. A negative one favors leasing. Purchase cost includes cash down, installments and the payoff balance minus resale proceeds. Lease cost includes every rent payment plus upfront, return and mileage charges.',
'Include taxes in both quotes. Remove the first payment from the upfront amount if already counted. Enter total miles above the allowance for the full term. Costs common to both choices cancel out. This nominal comparison excludes the time value of money.',
'For 36 payments of $400, add $2,000 upfront, $350 at return and $250 for 1,000 extra miles. Leasing costs $17,000. Compare that with the net ownership cost after selling the vehicle.',
'What if I buy in cash?|Set the purchase down payment equal to the full price.',
'What if the car is worth less than the loan?|Negative equity increases your cost at sale. The remaining loan still has to be settled.',
'Can I buy out the lease here?|The lease scenario assumes a return. A buyout needs a separate residual price and ownership horizon.',
['CFPB · Leasing versus buying','https://www.consumerfinance.gov/ask-cfpb/what-should-i-know-about-leasing-versus-buying-a-car-en-815/'],[3,5,6],1,'Loans',
'Where do repairs go?|Enter incremental ownership costs for the entire comparison period.',
'Does the loan need to end with the lease?|No. Any outstanding principal is included at sale.',
'What is break-even resale?|It is the sale amount at which the two nominal costs match.'],
['mortgage-recast','Mortgage Recast Calculator','See how a lump-sum payment changes monthly principal and interest, remaining interest and cash needed for a fixed-rate mortgage recast.',
[cash('Current principal',300000),pct('Fixed annual interest rate',6),num('Remaining months',240,1,600),cash('Principal lump sum',50000),cash('Recast fee',250)],
([b,a,n,s,f])=>{requireThat(s<=b,'The lump sum cannot exceed the principal.');let r=a/1200,q=pay(b,r,n),v=pay(b-s,r,n);
return [['Monthly payment reduction',q-v],['Original principal and interest',q],['New principal and interest',v],['Balance after lump sum',b-s],['Remaining interest before',Math.max(0,q*n-b)],['Remaining interest after',Math.max(0,v*n-b+s)],['Interest savings less fee',(q-v)*n-s-f],['Cash required today',s+f]]},
'Compute a level payment before and after subtracting the lump sum. For monthly rate r, balance B and n remaining payments, payment equals B × r ÷ (1 − (1 + r)⁻ⁿ). At zero interest divide principal by months.',
'Use your current unpaid principal and remaining term. This model holds the rate and end date constant. Savings compare with making no lump sum and exclude returns you could earn elsewhere. Confirm eligibility, fees and minimums with your servicer.',
'On $300,000 at 6% for 240 remaining months, paying $50,000 toward principal lowers monthly principal and interest from about $2,149.29 to $1,791.08. A separate $250 fee makes upfront cash $50,250.',
'Is escrow included?|No. Add taxes, insurance and other escrow charges separately.',
'Is the fee financed?|This calculation pays it in cash up front.',
'Does recasting shorten the term?|This scenario keeps the maturity date and reduces required payments.',
['Fannie Mae · Principal curtailment and recast','https://singlefamily.fanniemae.com/job-aid/loan-delivery/topic/processing_a_principal_curtailment_on_a_recast_loan.htm'],[5,2,6],3,'Mortgage',
'What if I keep paying the old amount?|Extra principal can shorten repayment. That is a separate payoff strategy.',
'Can I use an adjustable rate?|Only as a fixed-rate scenario. Future resets are excluded.',
'Why can savings after fees be negative?|A small payment or a short remaining term may save less interest than the fee.'],
['credit-score-simulator','Credit Score Simulator','Explore the effect of paying down cards, adding purchases or changing limits. Compare utilization and test your own hypothetical score change.',
[cash('Reported card balances',3600),cash('Total reported limits',10000),cash('Planned payment',1600),cash('New purchases',0),cash('Limit added',0),cash('Limit removed',0),num('Starting score (hypothetical)',700,300,850),num('Assumed point change',0,-550,550)],
([b,l,p,c,a,r,s,k])=>{requireThat(p<=b+c,'Payment cannot exceed balances plus purchases.');requireThat(l>0&&l+a>r,'Enter positive limits before and after changes.');requireThat(s+k>=300&&s+k<=850,'Choose an assumed score within 300–850.');
let u=b/l*100,v=(b+c-p)/(l+a-r)*100;
return [['New utilization',v,'%'],['Starting utilization',u,'%'],['Percentage point change',v-u,'n'],['New balance',b+c-p],['New total limits',l+a-r],['Hypothetical score using your points',s+k,'#'],['Payment to restore prior ratio',Math.max(0,b+c-p-b/l*(l+a-r))]]},
'Utilization is reported revolving debt divided by available credit limits, times 100. The hypothetical score simply adds your assumed point change to the starting score. No points are inferred from balances. A lower ratio may support a score, but payment history and other factors also matter.',
'Use revolving accounts from one reporting date. Closing a card can reduce available credit even after you pay off its balance. The comparison only models the combined ratio. It cannot reproduce FICO, VantageScore or a lending decision.',
'Paying $1,600 against $3,600 across $10,000 of credit reduces the ratio from 36% to 20%. Removing a $4,000 limit at the same time would bring the new ratio to 33.33%. Neither calculation predicts a point gain.',
'Does this pull my credit report?|No. The calculator works with example amounts or figures you enter.',
'Why does the score stay the same when I pay debt?|The score changes only when you set a hypothetical point change. The calculated ratio updates automatically.',
'Can utilization exceed 100%?|Yes. A reported balance above the reported limit produces a ratio over 100%.',
['CFPB · Understanding credit scores','https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-score-en-315/'],[5,2,7],2,'Credit Cards',
'Should I include an auto loan?|Leave installment loans out of this revolving balance comparison.',
'Can a new account have other effects?|Yes. Inquiries, account age and credit mix can change alongside utilization.',
'What if I remove all limits?|A ratio with zero credit limit is undefined. The tool asks for a positive remaining limit.'],
['debt-payoff-date','Debt Payoff Date Calculator','Find your last payment date, total interest and months saved with extra monthly payments. Start from your next payment date.',
[cash('Balance today',5000),pct('Fixed annual interest rate',18),cash('Regular monthly payment',200),cash('Extra each month',50),['First payment date',iso(new Date(today.getFullYear(),today.getMonth()+1,1)),'date']],
([b,a,p,e,date])=>{function sim(m){let rem=b,n=0,total=0,last=0;if(rem&&m<=b*a/1200)return null;while(rem>0&&n<1200){const interest=rem*a/1200;last=Math.min(m,rem+interest);total+=interest;rem=rem+interest-last;if(rem<1e-8)rem=0;n++}return rem?null:{n,total,last}}
let x=sim(p+e),y=sim(p);
return [['Payments to payoff',x?.n??null,'#'],['Final payment date',x?.n?due(date,x.n):b?'No payoff within 100 years':'Already paid','text'],['Total interest',x?.total??null],['Last payment',x?.last??null],['Total repaid',x?b+x.total:null],['Months saved vs regular',y?y.n-x.n:null,'#'],['Interest saved vs regular',y?y.total-x.total:null],['First month interest',b*a/1200]]},
'Each month adds interest at the annual rate divided by 12, then applies your payment up to the amount owed. The first payment is month one. The final date is that date plus the remaining payment count minus one month.',
'Use a fixed balance with no new purchases. A full month of interest is assumed before the first payment. Daily accrual, fees, promotional rates and lender rounding can change actual payoff. N/A means the payment does not clear the debt within 1,200 months.',
'With $5,000 at 18%, the first month adds $75 interest. A $250 payment reduces principal by $175. Repayment takes 24 payments, versus 32 at $200. If the first payment is March 15, 2027, the last is February 15, 2029.',
'Does the first date affect interest?|It anchors the calendar only. The first interest period is always one full month.',
'What happens on the 31st?|Short months use their final day. A later month returns to the original day when possible.',
'Why is my last payment smaller?|The model stops at the remaining balance plus that month’s interest.',
['CFPB · Debt worksheet','https://files.consumerfinance.gov/f/documents/cfpb_well-being_debt-worksheet.pdf'],[4,3,0],2,'Loans',
'Can I enter a zero rate?|Yes. The payment then goes entirely to principal.',
'Why are savings missing?|Your regular payment alone may never clear the debt within the simulation horizon.',
'What if I have several loans?|Run each separately with its own rate and payment allocation.'],
['cost-of-living-comparison','Cost of Living Comparison','Compare two locations using your monthly housing, food, transport and other costs. Calculate the net salary needed to preserve savings.',
[cash('Current monthly take-home',5000),cash('Offered monthly take-home',5700),cash('Current housing',1500),cash('New housing',2000),cash('Current groceries',450),cash('New groceries',500),cash('Current transport',350),cash('New transport',250),cash('Current other costs',900),cash('New other costs',1000),cash('One-time moving costs',2400)],
([net,offer,h,H,g,G,t,T,o,O,m])=>{let a=h+g+t+o,b=H+G+T+O,d=b-a,change=offer-net-d;
return [['Monthly net pay needed',net+d],['Current monthly costs',a],['New monthly costs',b],['Cost difference',d],['Change in living costs',a?d/a*100:null,'%'],['Current monthly savings',net-a],['New monthly savings',offer-b],['Annual net pay needed',12*(net+d)],['First-year gain after move',12*change-m],['Months to recover move',!m?0:change>0?Math.ceil(m/change):null,'#']]},
'Add each household budget separately. Add the change in costs to current take-home pay to preserve the same monthly cash surplus. The first-year gain subtracts one-time moving costs from 12 months of improvement.',
'Use rental listings and local quotes for the two places you are comparing. Include utilities, insurance, childcare and medical costs under other costs. This is a personal basket comparison with no automatic city price feed. Compare net pay in the same currency.',
'Moving from $3,200 to $3,750 of monthly costs requires $5,550 take-home to keep saving $1,800. A $5,700 offer improves savings by $150 a month. Recovering $2,400 takes 16 months, so the first year is $600 behind.',
'Does the tool look up city prices?|No. Enter your own local estimates. Regional price data can help cross-check broad differences.',
'Is the target before tax?|It uses after-tax income. Use the pay calculators to translate an offer.',
'Does it maintain my savings rate?|It preserves the monthly amount left over. Your percentage may change.',
['BEA · Regional price parities','https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area'],[1,0,7],3,'Personal Finance',
'What if I currently spend more than I earn?|The target preserves that deficit too. Add the amount you want to save before deciding.',
'Why is there no recovery date?|If savings do not improve, monthly gains cannot repay a positive moving cost.',
'Where should I include a deposit?|Include nonrefundable charges in moving costs. Track refundable deposits separately as cash tied up.'],
['wedding-budget','Wedding Budget Calculator','Estimate the cost of your wedding, price per guest, remaining budget and monthly savings needed. Include vendor fees and a contingency fund.',
[cash('Budget limit',20000),num('Guests',100,0,100000),cash('Food and drink per guest',80),pct('Combined catering fees and taxes',15),cash('Venue',4000),cash('Photography and music',2500),cash('Attire, flowers and other costs',1800),pct('Contingency',10),cash('Already saved or paid',8000),num('Months to save',12,1,600)],
([cap,n,price,t,venue,ent,o,r,s,m])=>{let food=n*price*(1+t/100),subtotal=food+venue+ent+o,total=subtotal*(1+r/100),gap=Math.max(0,total-s);
return [['Estimated wedding total',total],['Catering including fees',food],['Fixed costs',venue+ent+o],['Contingency reserve',subtotal*r/100],['Budget left (negative = over)',cap-total],['Average per guest',n?total/n:null],['Additional guest incl. reserve',price*(1+t/100)*(1+r/100)],['Still to fund',gap],['Monthly savings needed',gap/m]]},
'Multiply guest count by the menu price and apply the combined catering surcharge. Add fixed invoices and then set aside a contingency percentage on that subtotal. Subtract amounts already funded before dividing by the months left.',
'Enter full vendor costs even if a deposit has been paid. Count that deposit once under amounts saved or paid. If your caterer quotes an all-inclusive fee, use zero for the surcharge. Check minimum guest guarantees and payment deadlines.',
'For 100 guests at $80 plus 15%, catering costs $9,200. Fixed costs of $8,300 bring the subtotal to $17,500. A 10% reserve raises the plan to $19,250. After $8,000 funded, save $937.50 per month over 12 months.',
'Is the budget limit a spending target?|It is a ceiling. The estimate is based on your actual planned expenses.',
'What if some guests are children?|Use a weighted average menu cost across the guests you include.',
'Should I include gifts?|Only include funds you already have if you want a conservative savings estimate.',
['Consumer.gov · Making a budget','https://consumer.gov/your-money/making-budget'],[6,0,5],1,'Personal Finance',
'Does one extra guest always cost this amount?|The estimate assumes fixed venue costs and no minimum spend or tier changes.',
'How do I include travel?|Put travel you pay for into other costs. Leave guest-paid travel out.',
'What if payments are due before the wedding?|Use the number of months to the payment deadline and check separate deposits.']
];
const route=m=>'/calculators/'+m[0]+'-calculator/',url=m=>'/?page='+route(m);
const specific=models.map(m=>m.slice(15));
const page=new URLSearchParams(location.search).get('page'),index=models.findIndex(m=>route(m)===page);
if(index<0)return;
const M=models[index],title=M[1],fields=M[3],calc=M[4],primary=M[13],source=M[11];
const main=document.querySelector('main'),E=(tag,cls='',v='')=>{let e=document.createElement(tag);if(cls)e.className=cls;e.textContent=v;return e};
if(!main||document.getElementById('mcearn'))return;
const root=E('section');root.id='mcearn';
const make=(parent,tag,cls,v)=>{const e=E(tag,cls,v);parent.append(e);return e};
const link=(p,t,u)=>{const a=make(p,'a','',t);a.href=u;return a};
const css=E('style','',`
#mcearn{max-width:1160px;margin:18px auto 36px;padding:0 10px;color:var(--ink);line-height:1.58;overflow-wrap:anywhere;min-width:0}
#mcearn *{box-sizing:border-box}
#mcearn .ecHero{background:radial-gradient(ellipse at 90% 0,#15795e,transparent 70%),#0b2940;color:#fff;padding:clamp(20px,4vw,40px);border-radius:20px;margin:14px 0 20px}
#mcearn .ecHero h1{color:white!important;letter-spacing:-.035em;font:800 clamp(27px,4.4vw,49px)/1.1 system-ui;margin:12px 0}
#mcearn .ecHero p{color:#dffdf4!important;max-width:800px;margin-bottom:0}
#mcearn .ecHero small{color:#99f6d9;letter-spacing:1.6px;font-weight:800}
#mcearn .ecGrid{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}
#mcearn .ecBox{min-width:0;padding:clamp(16px,2.5vw,28px);border:1px solid var(--line,#dae5e8);border-radius:18px;margin-bottom:18px;background:var(--card,#fff)}
#mcearn h2{font-size:22px;margin:0 0 13px;letter-spacing:-.03em}#mcearn h3{font-size:16px;margin:18px 0 8px}
#mcearn .ecFields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end}
#mcearn label{display:block;min-width:0;font-size:14px;font-weight:650}
#mcearn input,#mcearn select{display:block;width:100%;max-width:100%;background:var(--bg,#f6f9fa);color:var(--ink);border:1px solid var(--line,#ccd7de);border-radius:9px;min-height:44px;margin:5px 0 0;padding:10px;font:500 16px system-ui}
#mcearn .ecActions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
#mcearn button{cursor:pointer;background:#076a57;color:white;border:0;min-height:43px;border-radius:10px;font-weight:700;font-size:14px;padding:10px 15px}
#mcearn button.ecMinor{background:var(--bg,#e5f1ee);color:var(--ink);border:1px solid var(--line,#c2dbd2)}
#mcearn .ecResult{background:#0c3343;color:#fff;border-radius:13px;padding:18px}
#mcearn .ecResult strong{display:block;color:#91f0d2;font-size:clamp(22px,3vw,36px);line-height:1.3}
#mcearn .ecPair{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;border-bottom:1px solid var(--line,#dae5e8);padding:10px 0;font-size:14px}
#mcearn .ecPair b{font-variant-numeric:tabular-nums}
#mcearn .ecBar{display:block;height:10px;margin:7px 0;border-radius:7px;background:var(--line,#dcebe8)}
#mcearn .ecBar i{display:block;height:100%;background:#15836b;border-radius:7px}
#mcearn .ecChart label{font-size:13px;margin-top:12px}
#mcearn .ecSub,#mcearn .ecBox p{color:var(--muted,#516579);font-size:15px}
#mcearn details{border-top:1px solid var(--line,#d2dee4);padding:13px 0}
#mcearn summary{cursor:pointer;font-weight:700}#mcearn summary:focus-visible,#mcearn button:focus-visible{outline:3px solid #e5a130;outline-offset:3px}
#mcearn .ecError{color:#af401c;font-weight:700}body.dark #mcearn .ecError{color:#ffb19a}
@media(max-width:800px){#mcearn .ecGrid{display:block}}
@media(max-width:480px){#mcearn .ecFields{grid-template-columns:1fr}#mcearn{padding:0 2px}}
@media print{body>header,body>footer,#mcearn button,#mcearn .mcp-saver,#mcearn .ecActions{display:none!important}#mcearn .ecGrid{display:block}#mcearn .ecResult,#mcearn .ecResult strong,#mcearn .ecHero,#mcearn .ecHero h1,#mcearn .ecHero p{background:white!important;color:#111!important}}
`);document.head.append(css);
link(root,'← All calculators','/?page=/calculators/');
const hero=make(root,'div','ecHero');make(hero,'small','',M[14].toUpperCase()+'   /   PLANNING');make(hero,'h1','',title);make(hero,'p','',M[2]);
const grid=make(root,'div','ecGrid'),left=make(grid,'section','ecBox'),right=make(grid,'section','ecBox');
make(left,'h2','','Your inputs');make(left,'p','ecSub',({1:'Single filer with one job in the same state. State brackets use a January 2026 snapshot in both federal years. Choose My effective rate to enter a more recent state rate. This estimates tax, not W-4 withholding.',4:'This tool calculates credit utilization. The point change is your own assumption, not a predicted credit score. No credit check is made.',6:'Use monthly costs from two locations in one currency. The comparison uses your figures, not a live city database.'})[index]||'Start with the example or enter your own figures. Changing currency only relabels amounts.');
const form=make(left,'form');form.noValidate=true;const fs=make(form,'div','ecFields');
const sel=make(make(fs,'label','','Currency'),'select');for(const code of ['USD','INR','GBP','EUR','CAD','AUD','JPY','CHF','NZD','SGD','AED'])sel.append(new Option(code,code));
if(index===1)sel.parentNode.hidden=true;
const controls=fields.map(([name,val,type,min,max])=>{
 const l=make(fs,'label','',name),i=make(l,type==='select'?'select':'input');
 if(type==='select'){for(const opt of min)i.append(new Option(opt,opt))}
 else if(type==='date'){i.type='date';i.min='1900-01-01';i.max='9900-12-31'}
 else{i.type='number';i.step=type==='count'?'1':'any';i.min=min??0;i.max=max??1e12}
 i.required=true;i.value=val;i.setAttribute('aria-label',name);return i});
const acts=make(form,'div','ecActions'),btn=(p,t,fn,minor=false)=>{const b=make(p,'button',minor?'ecMinor':'',t);b.type='button';b.onclick=fn;return b};
const apply=make(acts,'button','','Calculate');apply.type='submit';const message=make(left,'div','ecError');message.setAttribute('role','alert');
make(right,'h2','','Your results');const report=make(right,'div');report.setAttribute('aria-live','polite');
const chart=make(right,'div','ecChart'),compare=make(right,'div'),tools=make(right,'div','ecActions'),state=make(right,'div','ecSub');state.setAttribute('role','status');
let rows=[],values=[],baseline=null;
function fmt(x,type){if(type==='text')return x;if(x===null||!Number.isFinite(x))return 'N/A';return new Intl.NumberFormat('en-US',type?{maximumFractionDigits:type==='#'?0:2}:{style:'currency',currency:sel.value,maximumFractionDigits:2}).format(x)+(type==='%'?'%':'')}
function recalc(){
 report.replaceChildren();chart.replaceChildren();compare.replaceChildren();rows=[];message.textContent='';state.textContent='';
 try{
 if(index===1)controls[7].disabled=controls[6].value!=='My effective rate';
 values=controls.map((i,j)=>{if(i.disabled)return 0;if(['date','select'].includes(fields[j][2])){if(!i.validity.valid||!i.value)throw Error('Check '+fields[j][0]+'.');return i.value}if(!i.validity.valid||!Number.isFinite(i.valueAsNumber))throw Error('Check '+fields[j][0]+'. Use '+(i.step==='1'?'a whole number':'a number')+' from '+i.min+' to '+i.max+'.');return i.valueAsNumber});
 const results=calc(values);if(results.some(r=>r[2]!=='text'&&r[1]!==null&&(!Number.isFinite(r[1])||Math.abs(r[1])>1e15)))throw Error('Try smaller figures to keep results readable.');
 rows=results.map(([k,v,t])=>[k,fmt(v,t)]);
 rows.forEach(([k,v],i)=>{const line=make(report,'div',i?'ecPair':'ecResult');make(line,'span','',k);make(line,i?'b':'strong','',v)});
 if(index===5&&results[0][1]===null)make(report,'p','ecSub','Increase the monthly payment. The current amount does not repay this balance within 1,200 months.');if(rows.some(x=>x[1]==='N/A'))make(report,'p','ecSub','N/A means the rate is undefined or the target cannot be reached under these assumptions.');
 const unit=results[0][2],test=fields[primary][0],series=[0.8,1,1.2].map(f=>{const inputs=values.slice();let y=inputs[primary]*f;if(fields[primary][2]==='count')y=Math.round(y);if(fields[primary][2]==='pct')y=Math.min(100,y);if(index===4)y=Math.min(y,values[0]+values[3]);if(index===3)y=Math.min(y,values[0]);y=Math.min(y,+controls[primary].max);inputs[primary]=y;return [y,calc(inputs)[0][1]]});
 make(chart,'h3','','What if '+test.toLowerCase()+' changes?');const peak=Math.max(0.00001,...series.map(s=>Math.abs(s[1]||0)));
 for(const [j,[x,y]] of series.entries()){const div=make(chart,'div');div.style.marginTop='10px';const label=make(div,'div','ecPair');make(label,'span','',(j===1?'Base · ':'')+fmt(x,fields[primary][2]==='money'?undefined:fields[primary][2]==='pct'?'%':'n'));make(label,'b','',fmt(y,unit));const bar=make(make(div,'span','ecBar'),'i');bar.style.width=(100*Math.abs(y||0)/peak)+'%';if(y<0)bar.style.background='#d58041'}
 make(chart,'small','ecSub','Bars compare the size of '+rows[0][0].toLowerCase()+' with one input varied by up to ±20%. Orange means a negative value.');
 if(baseline!==null&&results[0][1]!==null)make(compare,'p','','Baseline '+fmt(baseline,unit)+' · Change '+fmt(results[0][1]-baseline,unit==='%'?'n':unit)+(unit==='%'?' percentage points':''));
 }catch(e){rows=[];message.textContent=e.message}
}
form.onsubmit=e=>{e.preventDefault();recalc();if(rows.length&&matchMedia('(max-width:800px)').matches)right.scrollIntoView({block:'start'})};
form.addEventListener('input',recalc);sel.onchange=()=>{baseline=null;recalc()};
btn(acts,'Reset',()=>{controls.forEach((i,j)=>i.value=fields[j][1]);baseline=null;recalc()},true);
btn(tools,'Set baseline',()=>{if(!rows.length)return;const x=calc(values)[0][1];if(x===null)return state.textContent='Choose a scenario with a numeric result.';baseline=x;recalc();state.textContent='Change an input to compare it with this result.'});
btn(tools,'Export CSV',()=>{if(!rows.length)return state.textContent='Correct the inputs before exporting.';const data=[['Field','Value'],['Currency',sel.value],...fields.map(([k],j)=>[k,values[j]]),...calc(values).map(([k,v,t])=>[k+(t==='%'?' (%)':''),v===null?'N/A':t==='text'?v:+v.toFixed(6)])];const csv=data.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=E('a');a.href=u;a.download=M[0]+'-calculator.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)},true);
btn(tools,'Print / PDF',()=>{if(rows.length)window.print();else state.textContent='Correct the inputs before printing.'},true);
btn(tools,'Share',async()=>{const u=location.origin+url(M);try{if(navigator.share)await navigator.share({title,url:u});else{await navigator.clipboard.writeText(u);state.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')state.textContent=u}},true);
const saver=make(right,'div','mcp-saver');
const guide=make(root,'section','ecBox');make(guide,'h2','','How the calculation works');make(guide,'p','',M[5]);make(guide,'h3','','Choosing useful inputs');make(guide,'p','',M[6]);make(guide,'h3','','Worked example in USD');make(guide,'p','',M[7]);link(guide,source[0]+' ↗',source[1]);
if(index===1)for(const [k,u] of [dollars,['IRS · 2026 brackets','https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers'],['SSA · Payroll taxes','https://www.ssa.gov/news/en/cola/factsheets/2027.html']])link(make(guide,'p'),k+' ↗',u);
if(index===2)make(right,'p','ecSub','Positive favors buying. Negative favors leasing. Compare the costs over the same number of months.');
if(index===4)make(right,'p','ecSub','A lower utilization ratio can help, but payment history and other factors also matter. No score change is inferred from the ratio.');

const faq=make(root,'section','ecBox');make(faq,'h2','','Frequently asked questions');
const qa=M.slice(8,11).map(x=>x.split('|')).concat([
...specific[index].map(x=>x.split('|')),
['How can I test a change in '+fields[primary][0].toLowerCase()+'?','Choose Set baseline, then edit that field. The change is measured against the original '+calc(fields.map(f=>f[1]))[0][0].toLowerCase()+'.'],
['Are the starting figures guaranteed rates?','No. These are illustrative assumptions. Replace them with your records or a documented quote.'],
index===1?['What currency is supported?','This US wage comparison uses dollars only.']:['Does the currency selector use exchange rates?','No. Enter every amount in one currency and use the selector to label your figures.'],
['Can I keep the inputs and results?','Export CSV includes inputs and results. Use Print / PDF for a printable copy. The shared link opens the calculator without personal inputs.']]);
for(const [question,answer] of qa){const d=make(faq,'details');make(d,'summary','',question);make(d,'p','',answer)}
const related=make(root,'section','ecBox');make(related,'h2','','Related calculators');const ul=make(related,'ul');for(const k of M[12])link(make(ul,'li'),models[k][1],url(models[k]));
if([0,1,6].includes(index)){
link(make(ul,'li'),'Take Home Pay Calculator','/?page=/calculators/take-home-pay-estimate-calculator/');
link(make(ul,'li'),'Hourly to Salary Calculator','/?page=/calculators/hourly-to-annual-salary-calculator/')}
link(make(ul,'li'),M[14]+' guides','/?page=/guides/'+M[14].toLowerCase().replaceAll(' ','-')+'/');
make(root,'p','ecSub','Educational estimates only. Verify amounts, terms and applicable rules with your provider or a qualified professional before making decisions.');
main.replaceChildren(root);main.hidden=false;recalc();if(window.mcEarnSave){window.mcEarnSave(saver,()=>rows.map(r=>r.join(': ')).join('\n'),()=>!!rows.length,fs);delete window.mcEarnSave}
document.dispatchEvent(new Event('mc:calculator-ready'));
})();
