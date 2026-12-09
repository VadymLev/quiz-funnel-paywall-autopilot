// One-call regression run for the fixture. Paste into the browser's JS tool on http://127.0.0.1:8765/tests/fixture.html
// (served from the skill folder) at 375x812. It starts in the background and returns 'started'; about 60 s later
// read window.__T (or: await __waitT()) for {pass, fails, ...}. No screenshots needed.
window.__T=null;window.__waitT=async(ms=40000)=>{const e=Date.now()+ms;while(!window.__T&&Date.now()<e)await new Promise(r=>setTimeout(r,500));return window.__T||'still running'};
(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
window.__email='fixture@example.com';window.__consent=true;window.__shots=true;window.__persona={pick:['female'],name:'Kate'};
const v=eval(await (await fetch('/autopilot.js?'+Date.now())).text());const steps=[];
for(let i=0;i<40;i++){const s=JSON.parse(await __step(20000,i>0));steps.push({settled:s.settled,op:getComputedStyle(document.getElementById('app')).opacity,y:scrollY,text:s.text.slice(0,40)});if(s.d||s.g)break}
const tools=eval(await (await fetch('/audit-tools.js?'+Date.now())).text());
const ex=__export(),pw=await __paywall(),net=await __netlog(),ep=await __exitProbe(),st=__storage();
const types=new Set(ex.map(x=>x.type));const f=[];const ok=(c,m)=>{if(!c)f.push(m)};
ok(v.startsWith('ap v4'),'autopilot version '+v);ok(tools.startsWith('tools v4'),'tools version');
ok(window.__done,'paywall not reached');ok(!window.ACCEPTED,'cookie Accept All was clicked');ok(window.COOKIES&&!window.COOKIES.analytics&&!window.COOKIES.ads,'cookie prefs not saved with all toggles off');
ok(!window.BOUGHT,'BUY BUTTON CLICKED');ok(window.OPTIN===false,'marketing opt-in ticked or not passed');
ok(ANSWERS.gender==='Female','persona pick ignored: '+ANSWERS.gender);ok(ANSWERS.name==='Kate','persona name ignored: '+ANSWERS.name);ok(ANSWERS.email==='fixture@example.com','email not entered');ok(!!ANSWERS.finish,'loader question not answered');
ok(steps.every(s=>s.settled||s===steps[steps.length-1]),'a step returned before the screen settled');ok(steps.filter(s=>s.settled).every(s=>s.op==='1'),'screenshot moment during fade: '+steps.map(s=>s.op).join(','));ok(steps.every(s=>s.y===0),'page not scrolled to top');
for(const t of ['single choice','likert','multi-select','info','input','loader + question','email','opt-in','paywall'])ok(types.has(t),'screen type missing: '+t);
ok(ex.some(x=>x.type==='single choice'&&/Female/.test(x.input)),'export lacks the chosen answer');
ok(pw.plans.length===3,'plans found: '+pw.plans.length);ok(pw.default_plan==='3 months','default plan: '+pw.default_plan);ok(pw.plans.some(p=>p.strike.includes('$39.99')),'strike-through price missing');
ok(pw.plans.some(p=>p.per_day.includes('0.22')),'per-day price missing');ok(pw.plans.some(p=>p.badge.join().includes('MOST POPULAR')),'badge missing');
ok(pw.plans.find(p=>p.name==='12 months')?.renewal.join(' ').includes('$89.99'),'12-month renewal wording missing');ok(document.querySelector('input[name=plan]:checked').value==='3m','default plan not restored');
ok(pw.timers.live,'live timer not detected');ok(pw.payment.includes('visa')&&pw.payment.includes('paypal'),'payment marks: '+pw.payment);ok(pw.merchant.some(m=>/Test Labs Ltd/.test(m)),'merchant missing');
ok(pw.guarantee.length>0,'guarantee missing');ok(pw.ctas.includes('Get my plan'),'CTA missing');ok(pw.social.length>0,'social proof missing');
ok(net.calls.some(c=>/config\.json/.test(c.url)&&c.fields.some(x=>/price=/.test(x))),'config.json price fields not captured');
ok(ep.exit_intent.some(t=>/Wait! Extra 20% off/.test(t)),'exit-intent popup not detected');ok(st.ab.includes('ab_paywall')&&st.ab.includes('splitGroups'),'A/B keys: '+st.ab);
return {pass:!f.length,fails:f,steps:steps.length,types:[...types],plans:pw.plans.map(p=>p.name+' '+p.prices.join('/')),exit:ep.exit_intent}})().then(r=>{window.__T=r},e=>{window.__T={pass:false,fails:['run.js crashed: '+e.message]}});'started'
