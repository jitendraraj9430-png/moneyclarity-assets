(function(){
'use strict';
const rpm=['Google AdSense · Page RPM','https://support.google.com/adsense/answer/112030'],ftc=['FTC · Disclosures for social media influencers','https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers'],nyu=['NYU Stern · Approaches to valuation','https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/approach.html'];
const cash=(name,value)=>[name,value,'money'],count=(n,v)=>[n,v,'count'],pct=(n,v)=>[n+' (%)',v,'pct'],f=(a,b)=>b===0?null:a/b;
const models=[
['adsense-earnings','Google AdSense Earnings','Estimate monthly ad income from page views and page RPM. Find the traffic needed to reach a monthly revenue target.',
[count('Monthly page views',75000),cash('Page RPM',4),cash('Monthly revenue target',500),cash('Monthly publishing costs',90)],
([v,r,t,c])=>{let g=v*r/1000;return [['Monthly ad revenue',g],['After publishing costs',g-c],['Annual revenue at this pace',g*12],['Views needed for target',!t?0:r?Math.ceil(t*1000/r):null,'#'],['Revenue shortfall',Math.max(t-g,0)]]},
'Page views × page RPM ÷ 1,000. Divide your revenue goal by page RPM and multiply by 1,000 to estimate required page views. Round up to a whole view.',
'Use page views and page RPM from the same reporting period. Page RPM already reflects estimated earnings. Applying a click rate again would count part of the calculation twice.',
'At $4 page RPM, 75,000 page views yield $300. After $90 in publishing costs, $210 remains. Reaching $500 requires 125,000 views at that RPM.',
'Can I enter ad impressions instead?|Use a page-based RPM with page views. One page can contain several ads.',
'Why can page RPM fall as traffic rises?|A different mix of visitors, countries or devices can change revenue per page.',
'Is my target a profit target?|It is a gross revenue target. Add expected costs to a profit goal before entering it.',rpm,[1,5,8],1],
['website-revenue','Website Revenue','Combine display ads, product sales and sponsorships to estimate monthly website revenue, operating profit and revenue per session.',
[count('Monthly sessions',20000),['Pages per session',1.8,'decimal'],cash('Page RPM',5),pct('Sessions converting to sales',1),cash('Average sale',20),pct('Variable cost per sale',40),cash('Monthly sponsorships',300),cash('Monthly fixed costs',600)],
([v,p,r,k,a,c,s,h])=>{const ad=v*p*r/1000,sales=v*k*a/100,g=ad+sales+s;return [['Monthly revenue',g],['Ad income',ad],['Product sales',sales],['Monthly operating profit',g-sales*c/100-h],['Revenue per session',f(g,v)]]},
'Sessions × pages per session × page RPM ÷ 1,000 gives ad revenue. Add sessions × conversion rate × average sale and sponsorships. Subtract sales costs and fixed expenses for operating profit.',
'Use order values net of discounts and refunds. Put transaction costs in the variable cost percentage and hosting in fixed costs. Keep sponsored placements separate from ad network earnings.',
'20,000 sessions at 1.8 pages each produce $180 in ads at $5 RPM. Add $4,000 in sales and $300 in sponsorships for $4,480 revenue. Costs of $2,200 leave $2,280.',
'Which conversion rate should I use?|Divide orders by sessions for the same month. The model assumes one order per converting session.',
'How do I model an ad-only publisher?|Set sales conversion and sponsorships to zero and use actual page RPM.',
'Why does revenue per session include sponsors?|It spreads total income over visits. A sponsor may pay a fixed amount regardless of traffic.',['Google Analytics · Ecommerce measurement','https://developers.google.com/analytics/devguides/collection/ga4/ecommerce'],[0,5,9],0],
['instagram-earnings','Instagram Earnings','Estimate sponsored post income, affiliate commissions and net earnings per hour for an Instagram creator business.',
[count('Sponsored posts per month',4),cash('Agreed fee per post',250),cash('Monthly affiliate commissions',150),pct('Agency share of sponsorships',15),cash('Monthly production costs',200),['Hours worked per month',32,'decimal']],
([n,p,a,s,c,h])=>{let g=n*p,v=g*(1-s/100)+a-c;return [['Monthly net earnings',v],['Gross sponsorships',g],['Agency fees',g*s/100],['Net per hour',f(v,h)],['Annual net at this pace',v*12]]},
'Multiply sponsored posts by the negotiated fee. Subtract the agency percentage from sponsorships only. Add confirmed affiliate commissions and subtract production costs.',
'Use signed campaign fees. Include editing, revisions and admin time in hours worked. Estimate usage rights separately if the brand pays extra for them.',
'Four posts at $250 earn $1,000. After a $150 agency fee, $150 in commissions and $200 of costs, net earnings are $800 or $25 per hour over 32 hours.',
'Does a follower count set my fee?|No. Enter a negotiated rate that reflects deliverables and the rights you grant.',
'Should I include gifted items?|Exclude noncash products when estimating cash receipts.',
'What if the agency also takes affiliate fees?|Use affiliate commissions after those fees. The percentage field affects sponsorships only.',ftc,[3,4,5],1],
['tiktok-earnings','TikTok Earnings','Model creator rewards using qualified views and your own RPM. Compare sponsorship income, costs and net earnings per upload.',
[count('Monthly qualified views',400000),cash('Estimated RPM',0.55),cash('Monthly sponsor income',300),cash('Monthly production costs',120),count('Monthly uploads',16)],
([v,r,s,c,n])=>{let p=v*r/1000,g=p+s;return [['Monthly net earnings',g-c],['View-based estimate',p],['Gross income',g],['Net per upload',f(g-c,n)],['Sponsor share',f(s*100,g),'%']]},
'Qualified views × your estimated revenue per 1,000 qualified views ÷ 1,000, plus sponsorship income, less monthly production costs.',
'Use views from the relevant earnings dashboard. If you have no program revenue, set RPM to zero. The tool treats sponsored income separately and assumes no bonus unless included in your RPM.',
'400,000 qualified views at $0.55 per thousand generate $220. Add $300 from sponsors and subtract $120 of costs for $400 monthly or $25 per upload.',
'Can I use total profile views?|Only enter the views covered by the RPM you supply. Check the reporting definition before estimating.',
'What does sponsor share tell me?|It measures the fraction of gross income that depends on brand payments.',
'How can I model a month without a campaign?|Set sponsor income to zero and keep all other fields unchanged for comparison.',ftc,[2,4,5],1],
['youtube-shorts-earnings','YouTube Shorts Earnings','Calculate estimated Shorts income from engaged views and creator RPM. Check break-even views and profit per Short.',
[count('Monthly engaged views',1500000),cash('Creator RPM',0.08),count('Shorts published',20),cash('Cost per Short',4),cash('Fixed monthly costs',20)],
([v,r,n,c,h])=>{let g=v*r/1000,b=n*c+h;return [['Monthly net earnings',g-b],['Shorts revenue',g],['Production and fixed costs',b],['Break-even views',!b?0:r?Math.ceil(b*1000/r):null,'#'],['Net per new Short',f(g-b,n)]]},
'Engaged views × creator RPM ÷ 1,000 gives estimated revenue. Subtract the number of uploads times production cost per Short and monthly overhead.',
'Use an effective creator RPM after any platform allocation. Applying a revenue split a second time would understate earnings. Older Shorts may generate part of this month’s revenue.',
'1.5 million engaged views at $0.08 RPM earn $120. Twenty Shorts at $4 plus $20 overhead cost $100. The resulting $20 profit equals $1 per new upload.',
'Does this estimate use raw starts?|It uses engaged views corresponding to your reported creator RPM.',
'How many views cover my costs?|At the example RPM, 1,250,000 engaged views cover $100. With zero RPM a positive cost cannot be covered by views.',
'How do I include longer videos?|Use the separate YouTube Earnings Calculator for a blended channel estimate.',['YouTube Help · Shorts monetization','https://support.google.com/youtube/answer/12504220'],[3,2,0],1],
['affiliate-marketing-profit','Affiliate Marketing Profit','Estimate approved commissions, profit per click and the maximum click cost your affiliate campaign can afford.',
[count('Monthly affiliate clicks',5000),pct('Conversion rate',3),cash('Average order value',80),pct('Commission rate',8),pct('Reversed orders',10),cash('Cost per click',0.1),cash('Monthly fixed costs',64)],
([v,r,o,p,b,c,h])=>{let n=v*r/100*(1-b/100),g=n*o*p/100,a=g-v*c-h;return [['Monthly profit',a],['Expected approved orders',n,'n'],['Approved commissions',g],['Profit per click',f(a,v)],['Break-even cost per click',g<h?null:f(g-h,v)]]},
'Clicks × conversion rate × retained order share gives approved orders. Multiply by average order value and commission rate. Deduct paid traffic and fixed costs.',
'Match click and conversion windows. A campaign can have positive commission revenue while losing money after advertising. If fixed costs exceed commissions, even free clicks at that volume do not break even.',
'5,000 clicks generate 150 orders at 3%. After 10% reversals, 135 orders pay $6.40 each. Commissions of $864 less $500 traffic and $64 overhead leave $300.',
'Why can approved orders be fractional?|Conversion estimates are averages across repeated campaigns. Actual orders are whole numbers.',
'How do I enter organic traffic?|Enter zero for cost per click and include content production in fixed costs.',
'How do I handle flat commissions?|Enter the flat amount as the order value and use a 100% commission rate.',ftc,[1,0,6],1],
['amazon-seller-profit','Amazon Seller Profit','Estimate contribution per unit, monthly operating profit and break-even sales after marketplace fees, fulfillment and advertising.',
[count('Units sold per month',200),cash('Sale price per unit',30),cash('Landed cost per unit',12),pct('Referral fee rate',15),cash('Fulfillment per unit',5),cash('Advertising per unit',2),cash('Other costs per unit',1),cash('Monthly fixed costs',100)],
([n,p,l,r,s,a,c,h])=>{const u=p*(1-r/100)-l-s-a-c,v=n*u-h;return [['Monthly operating profit',v],['Sales revenue',p*n],['Contribution per unit',u],['Operating margin',f(100*v,n*p),'%'],['Break-even units',u>0?Math.ceil(h/u):h?null:0,'#']]},
'Unit contribution equals sale price less the percentage referral fee, landed cost, fulfillment, advertising and other unit expenses. Monthly profit equals contribution times units sold less fixed costs.',
'Use the fee schedule for the product category and marketplace. Enter a blended percentage if minimum or tiered fees apply. Add expected returns and storage costs once. Include a monthly selling plan in fixed costs.',
'At a $30 sale price, a 15% fee takes $4.50. After $20 of other unit costs, $5.50 remains. At 200 units, deduct $100 fixed costs for $1,000 operating profit.',
'Can I use merchant fulfillment?|Yes. Enter packing, postage and handling per unit instead of an outsourced fulfillment fee.',
'Is landed cost just the supplier price?|Include freight, import costs and preparation allocated to each unit where applicable.',
'Why is break-even unavailable?|Positive fixed costs require positive unit contribution before any sales volume can cover them.',['Amazon · Selling fees and plans','https://sell.amazon.com/pricing'],[7,5,1],1],
['shopify-profit','Shopify Profit','Calculate online store profit per order, contribution margin and monthly net operating income after processing and acquisition costs.',
[count('Monthly paid orders',150),cash('Average order value',60),cash('Product cost per order',25),cash('Shipping cost per order',6),pct('Combined payment fee',3),cash('Fixed fee per order',0.3),cash('Acquisition cost per order',10),cash('Monthly plan, apps and overhead',135)],
([n,p,c,s,r,t,a,h])=>{let k=p*r/100+t,u=p-c-s-k-a,m=n*u-h;return [['Monthly operating profit',m],['Payment fees',n*k],['Contribution margin',f(100*u,p),'%'],['Net profit per order',f(m,n)],['Break-even acquisition cost',!n||u+a<h/n?null:u+a-h/n]]},
'Payment fees per order equal order value times the percentage fee plus the flat charge. Subtract product, shipping, payment and acquisition costs from each order, then deduct monthly overhead once.',
'Enter order value after discounts, excluding taxes collected for others. Include any customer-paid shipping in order value if you also include the carrier cost. Use your own payment provider and plan rates.',
'On $60 orders, 3% plus $0.30 costs $2.10. Products, shipping and acquisition cost another $41. That leaves $16.90 per order. At 150 orders less $135 overhead, monthly profit is $2,400.',
'Should I use customer or order acquisition cost?|Divide marketing spend by paid orders for this model. Customer acquisition cost can differ when customers reorder.',
'Can I include app fees?|Add fixed subscriptions to overhead. Spread per-order app charges across the fixed fee per order.',
'How should I model refunds?|Use a consistent net order value and allocate nonrefundable costs once. Check your payment provider’s fee treatment.',['Shopify · Pricing and payment fees','https://www.shopify.com/pricing'],[6,1,5],1],
['blog-valuation','Blog Valuation','Estimate a profit-based blog value range after accounting for owner time, recurring expenses and possible selling costs.',
[cash('Average monthly revenue',2500),cash('Monthly cash expenses',650),['Owner hours per month',20,'decimal'],cash('Replacement cost per hour',25),['Low multiple · months',24,'decimal'],['High multiple · months',36,'decimal'],pct('Selling costs',5)],
([g,c,h,w,l,u,s])=>{if(u<l)throw Error('High multiple must be at least the low multiple.');const p=g-c-h*w,b=p>0?p:null;return [['Midpoint value',b===null?null:b*(l+u)/2],['Adjusted monthly profit',p],['Low valuation',b===null?null:b*l],['High valuation',b===null?null:b*u],['Midpoint after selling costs',b===null?null:b*(l+u)/2*(1-s/100)]]},
'Adjusted monthly profit equals revenue less recurring costs and replacement labor. Multiply positive profit by each monthly multiple. The midpoint uses the average multiple. Deduct selling costs only for the proceeds estimate.',
'Average several representative months. Check comparable completed sales and the transferability of traffic, contracts and content rights. Example multiples are assumptions. If adjusted profit is zero or negative, this method cannot support a positive price.',
'$2,500 less $650 of expenses and $500 of replacement labor leaves $1,350. At 24 to 36 months of profit, the range is $32,400 to $48,600. Midpoint proceeds after 5% costs are $38,475.',
'Should I count my own unpaid time?|Estimate what a buyer would pay to replace your work. Avoid counting wages already included in expenses.',
'Are multiples in years or months?|These inputs are months of adjusted monthly profit. A two-year multiple is 24 months.',
'Can a loss-making blog have value?|Content rights or an audience may have separate value. This model shows an unavailable profit-based estimate in that case.',nyu,[9,1,0],0],
['website-worth','Website Worth','Estimate website value from projected annual cash flows and a discounted exit price. Explore how growth and risk change the result.',
[cash('Current annual free cash flow',12000),['Annual cash flow growth (%)',5,'growth'],pct('Annual discount rate',15),['Forecast years',5,'years'],['Exit multiple · annual cash flow',3,'decimal'],cash('Debt at purchase',2000)],
([c,g,r,n,m,d])=>{let pv=0,x=c;for(let i=1;i<=n;i++){x*=1+g/100;pv+=x/(1+r/100)**i}const end=x*m/(1+r/100)**n;return [['Estimated equity value',pv+end-d],['Present value of cash flows',pv],['Discounted exit value',end],['Business value before debt',pv+end],['Exit share of business value',f(end*100,pv+end),'%']]},
'Grow current annual free cash flow once per year. Discount each year-end payment by (1 + discount rate) raised to that year. Discount the exit amount at the last year, add all present values and subtract debt.',
'Use sustainable annual cash available before debt service, after required reinvestment. This simplified model assumes no excess cash. If most value comes from the exit, test a much lower multiple and a flat-growth case.',
'For a one-year example, start with $12,000, zero growth and a 20% discount rate. One cash payment is worth $10,000 today. A 3× exit is worth another $30,000 today. After $2,000 debt, equity value is $38,000.',
'How is this different from Blog Valuation?|This tool discounts future annual cash flows. Blog Valuation uses a multiple of adjusted historical monthly profit.',
'What if I expect no sale?|Set the exit multiple to zero. The estimate will cover only cash flows in the selected horizon, minus debt.',
'Why can equity value be negative?|Modeled debt may exceed business value. A negative residual is a warning to examine liabilities, not a suggested sale price.',nyu,[8,1,5],0]
];
const slug=t=>t.toLowerCase().replaceAll(' ','-')+'-calculator',route=m=>'/calculators/'+m[0]+'-calculator/',url=m=>'/?page='+route(m);
const specific=[
['Should I enter unique visitors?|Use counted page views. Three viewed pages in one visit contribute three page views.','Could higher traffic miss my earnings goal?|Yes. A fall in average page RPM can outweigh additional page views. Compare two periods separately.','Why might my payout differ?|Finalized earnings, adjustments and payment timing can differ from an estimate generated from traffic.'],
['Can revenue rise while operating profit falls?|Yes. A greater share of low-margin orders or higher acquisition costs can consume the increase.','Where do subscriptions go?|Include recurring sales in your average sale and conversion inputs only if they are attributable to those sessions.','How do I account for shipping?|Include amounts billed to buyers and shipping expense consistently. Do not count them again in fixed costs.'],
['What if I publish mixed formats?|Divide total fees for the month by the number of sponsored deliverables for a weighted average.','How should I handle content usage rights?|Include paid usage in contracted fees. Check whether your agency commission covers those rights.','Is income per hour my billing rate?|It is an effective rate after the stated costs. Include time spent on outreach and revisions.'],
['Should I enter a sponsorship twice if a post also earns rewards?|Enter the fee once. Use only views your reporting dashboard includes in the rewards calculation.','Why is there no estimate for a month without uploads?|Net per upload needs at least one upload. Monthly totals can still include earnings from older posts.','Is an RPM quoted by another creator reliable for me?|Use it only as a hypothetical assumption. Your own reporting period and content mix are more relevant.'],
['Does adding more Shorts always raise estimated profit?|At fixed views it increases costs. Adjust the views as well to model more reach.','Where should I put editing software?|A recurring subscription belongs in fixed costs. Editing labor priced per upload belongs in cost per Short.','Can I forecast from a viral month?|Compare the viral period with a typical one before committing to recurring expenses.'],
['What counts as a reversed order?|An attributed purchase that ultimately earns no commission, for example after cancellation.','How do I compare two merchants?|Compare net profit per click with the same click volume and consistent traffic costs.','Should I count gross merchandise value as income?|Only the approved commission is your revenue in this calculation.'],
['What if my category charges a minimum fee?|Divide the fee you expect to pay by your item price and enter that effective percentage.','How do returns change margin?|Allocate expected unrecoverable return expenses per sale under other costs. Do not charge them twice.','How do I compare supplier quotes?|Set a baseline, then change the landed cost with freight included and check the profit change.'],
['Can I include a percentage platform surcharge?|Combine percentage charges only if they apply to the same amount. Otherwise calculate an effective rate.','Why is the acquisition ceiling higher at greater volume?|The same monthly overhead is allocated across more orders. Other unit costs are assumed constant.','Can contribution be positive while net profit is negative?|Yes. Contribution must also cover the fixed monthly plan and operating expenses.'],
['How should I handle seasonal peaks?|Use the latest full year of revenue and costs divided by 12 if that period is representative.','Does the multiple account for dependence on one search engine?|Only if your multiple reflects that risk. Compare a lower multiple if traffic sources are concentrated.','Are the proceeds after taxes?|Only the entered selling cost is deducted. Taxes, liabilities and deal terms are outside the calculation.'],
['Why discount future earnings?|A payment received later has a different present value. The selected rate reflects your assumed required return.','When does the model assume the sale happens?|At the end of the last forecast year, after that year’s cash flow.','Can I model declining traffic?|Use negative cash-flow growth when your assumptions imply a decline. Revenue and cash flow may change at different rates.']
];
const page=new URLSearchParams(location.search).get('page'),index=models.findIndex(m=>route(m)===page);
if(index<0)return;
const M=models[index],title=M[1]+' Calculator',fields=M[3],calc=M[4],primary=M[13],source=M[11];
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
const hero=make(root,'div','ecHero');make(hero,'small','','BUSINESS   /   ONLINE EARNINGS');make(hero,'h1','',title);make(hero,'p','',M[2]);
const grid=make(root,'div','ecGrid'),left=make(grid,'section','ecBox'),right=make(grid,'section','ecBox');
make(left,'h2','','Your inputs');make(left,'p','ecSub','Start with the example or enter your own figures. Rates are illustrative. Changing currency only relabels amounts.');
const form=make(left,'form');form.noValidate=true;const fs=make(form,'div','ecFields');
const sel=make(make(fs,'label','','Currency'),'select');for(const code of ['USD','INR','GBP','EUR','CAD','AUD','JPY','CHF','NZD','SGD','AED'])sel.append(new Option(code,code));
const controls=fields.map(([name,val,type])=>{const l=make(fs,'label','',name),i=make(l,'input');i.type='number';i.step=['count','years'].includes(type)?'1':'any';i.min=type==='years'?1:type==='growth'?-100:0;i.max=type==='years'?30:['pct','growth'].includes(type)?100:type==='decimal'?100000:1e12;i.required=true;i.value=val;i.setAttribute('aria-label',name);return i});
const acts=make(form,'div','ecActions'),btn=(p,t,fn,minor=false)=>{const b=make(p,'button',minor?'ecMinor':'',t);b.type='button';b.onclick=fn;return b};
const apply=make(acts,'button','','Calculate');apply.type='submit';const message=make(left,'div','ecError');message.setAttribute('role','alert');
make(right,'h2','','Your results');const report=make(right,'div');report.setAttribute('aria-live','polite');
const chart=make(right,'div','ecChart'),compare=make(right,'div'),tools=make(right,'div','ecActions'),state=make(right,'div','ecSub');state.setAttribute('role','status');
let rows=[],values=[],baseline=null;
function fmt(x,type){if(x===null||!Number.isFinite(x))return 'N/A';return new Intl.NumberFormat('en-US',type?{maximumFractionDigits:type==='#'?0:2}:{style:'currency',currency:sel.value,maximumFractionDigits:2}).format(x)+(type==='%'?'%':'')}
function recalc(){
 report.replaceChildren();chart.replaceChildren();compare.replaceChildren();rows=[];message.textContent='';state.textContent='';
 try{
 values=controls.map((i,j)=>{if(!i.validity.valid||!Number.isFinite(i.valueAsNumber))throw Error('Check '+fields[j][0]+'. Use '+(i.step==='1'?'a whole number':'a number')+' from '+i.min+' to '+i.max+'.');return i.valueAsNumber});
 const results=calc(values);if(results.some(r=>r[1]!==null&&(!Number.isFinite(r[1])||Math.abs(r[1])>1e15)))throw Error('Try smaller figures to keep results readable.');
 rows=results.map(([k,v,t])=>[k,fmt(v,t)]);
 rows.forEach(([k,v],i)=>{const line=make(report,'div',i?'ecPair':'ecResult');make(line,'span','',k);make(line,i?'b':'strong','',v)});
 if(rows.some(x=>x[1]==='N/A'))make(report,'p','ecSub','N/A means the rate is undefined or the target cannot be reached under these assumptions.');
 const test=fields[primary][0],series=[0.8,1,1.2].map(f=>{const inputs=values.slice();let y=inputs[primary]*f;if(fields[primary][2]==='count')y=Math.round(y);if(fields[primary][2]==='pct')y=Math.min(100,y);inputs[primary]=y;return [y,calc(inputs)[0][1]]});
 make(chart,'h3','','What if '+test.toLowerCase()+' changes?');const peak=Math.max(0.00001,...series.map(s=>Math.abs(s[1]||0)));
 for(const [j,[x,y]] of series.entries()){const div=make(chart,'div');div.style.marginTop='10px';const label=make(div,'div','ecPair');make(label,'span','',(j===1?'Base · ':'')+fmt(x,fields[primary][2]==='money'?undefined:fields[primary][2]==='pct'?'%':'n'));make(label,'b','',fmt(y));const bar=make(make(div,'span','ecBar'),'i');bar.style.width=(100*Math.abs(y||0)/peak)+'%';if(y<0)bar.style.background='#d58041'}
 make(chart,'small','ecSub','Bars compare the size of '+rows[0][0].toLowerCase()+' with one input varied by ±20%. Orange indicates a loss.');
 if(baseline!==null&&results[0][1]!==null)make(compare,'p','','Baseline '+fmt(baseline)+' · Change '+fmt(results[0][1]-baseline));
 }catch(e){rows=[];message.textContent=e.message}
}
form.onsubmit=e=>{e.preventDefault();recalc();if(rows.length&&matchMedia('(max-width:800px)').matches)right.scrollIntoView({block:'start'})};
form.addEventListener('input',recalc);sel.onchange=()=>{baseline=null;recalc()};
btn(acts,'Reset',()=>{controls.forEach((i,j)=>i.value=fields[j][1]);baseline=null;recalc()},true);
btn(tools,'Set baseline',()=>{if(!rows.length)return;const x=calc(values)[0][1];if(x===null)return state.textContent='Choose a scenario with a numeric result.';baseline=x;recalc();state.textContent='Change an input to compare it with this result.'});
btn(tools,'Export CSV',()=>{if(!rows.length)return state.textContent='Correct the inputs before exporting.';const data=[['Field','Value'],['Currency',sel.value],...fields.map(([k],j)=>[k,values[j]]),...calc(values).map(([k,v,t])=>[k+(t==='%'?' (%)':''),v===null?'N/A':+v.toFixed(6)])];const csv=data.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=E('a');a.href=u;a.download=M[0]+'-calculator.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)},true);
btn(tools,'Print / PDF',()=>{if(rows.length)window.print();else state.textContent='Correct the inputs before printing.'},true);
btn(tools,'Share',async()=>{const u=location.origin+url(M);try{if(navigator.share)await navigator.share({title,url:u});else{await navigator.clipboard.writeText(u);state.textContent='Calculator link copied.'}}catch(e){if(e.name!=='AbortError')state.textContent=u}},true);
const saver=make(right,'div','mcp-saver');
const guide=make(root,'section','ecBox');make(guide,'h2','','How the calculation works');make(guide,'p','',M[5]);make(guide,'h3','','Choosing useful inputs');make(guide,'p','',M[6]);make(guide,'h3','','Worked example in USD');make(guide,'p','',M[7]);link(guide,source[0]+' ↗',source[1]);
const faq=make(root,'section','ecBox');make(faq,'h2','','Frequently asked questions');
const qa=M.slice(8,11).map(x=>x.split('|')).concat([
...specific[index].map(x=>x.split('|')),
['How can I test a change in '+fields[primary][0].toLowerCase()+'?','Choose Set baseline, then edit that field. The change is measured against the original '+calc(fields.map(f=>f[1]))[0][0].toLowerCase()+'.'],
['Are the starting figures guaranteed rates?','No. These are illustrative assumptions. Replace them with your records or a documented quote.'],
['Does the currency selector use exchange rates?','No. Enter every amount in one currency and use the selector to label your figures.'],
['Can I keep the inputs and results?','Export CSV includes inputs and results. Use Print / PDF for a printable copy. The shared link opens the calculator without personal inputs.']]);
for(const [question,answer] of qa){const d=make(faq,'details');make(d,'summary','',question);make(d,'p','',answer)}
const related=make(root,'section','ecBox');make(related,'h2','','Related calculators');const ul=make(related,'ul');for(const k of M[12])link(make(ul,'li'),models[k][1]+' Calculator',url(models[k]));
if(index===4)link(make(ul,'li'),'YouTube Earnings Calculator','/?page=/calculators/youtube-earnings-calculator/');
link(make(ul,'li'),'Business guides','/?page=/guides/business/');
make(root,'p','ecSub','Independent educational estimate. Platform terms, fees, actual revenue and tax treatment may differ. Verify your records before making decisions. No platform endorsement is implied.');
main.replaceChildren(root);main.hidden=false;recalc();if(window.mcEarnSave){window.mcEarnSave(saver,()=>rows.map(r=>r.join(': ')).join('\n'),()=>!!rows.length,fs);delete window.mcEarnSave}
document.dispatchEvent(new Event('mc:calculator-ready'));
})();
