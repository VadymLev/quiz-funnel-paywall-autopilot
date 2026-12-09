(()=>{
// Audit tools v40. Inject once on the paywall (after autopilot.js reports d:true). Read-only except plan-card selection:
// it never clicks buy, pay, checkout, trial or claim buttons, and it puts the default plan back when done.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>{if(!e||!e.getBoundingClientRect)return false;const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&parseFloat(s.opacity)>0.05};
const tx=e=>((e&&(e.innerText||e.value))||'').replace(/\s+/g,' ').trim();
const COOK='[class*=ookie],[id*=ookie],[id*=onetrust],[id*=Cookiebot],[id*=usercentrics],[class*=CookieConsent],[id*=didomi],[class*=didomi],[class*=cky-],[id*=truste],[class*=qc-cmp],[class*=osano]';
const inCookie=e=>!!e.closest(COOK);
const CL='(?:USD|EUR|GBP|AED|SAR|QAR|KWD|PLN|CHF|CAD|AUD|NZD|INR|BRL|MXN|SEK|NOK|DKK|CZK|HUF|RON|UAH|JPY|zł|kr|Kč)',CS='(?:R\\$|د\\.إ|ر\\.س|ر\\.ق|د\\.ك|[$£€₹¥₺₽₴])',NUM='\\d+(?:[.,]\\d{1,2})?';
const PSRC='(?:(?<![A-Za-z])'+CL+'|'+CS+')\\s?'+NUM+'|'+NUM+'\\s?(?:'+CL+'(?![A-Za-z])|'+CS+')';
const PR1=new RegExp(PSRC),PRG=()=>new RegExp(PSRC,'g');
const pricesIn=t=>(t.match(PRG())||[]).map(x=>x.replace(/\s+/g,''));
const BUY=/\b(comprar|pagar|assinar|suscri\w*|buy|pay|payment|paypal|purchase|subscribe|order|checkout|check out|get (my|the) plan|build my plan|start (my )?(free )?trial|try (it )?(for )?free|claim|unlock|upgrade|join now|activate|continue to payment|kaufen|bezahlen|abonnieren|acheter|payer|acquista|abbonati)\b/i;
const DUR=/\b(\d+[- ]?(day|week|month|year)s?|weekly|monthly|yearly|annual(ly)?|quarterly|lifetime|per (week|month|year))\b/i;
const RENEW=/renew|thereafter|then\b[^.]{0,80}\bevery|billed|recurring|until (you|i) cancel|introductory|will be charged|auto-?renew/i;
const sentences=t=>t.split(/(?<=[.!?])\s+|\n+/).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>3);
const uniq=a=>[...new Set(a)];
const lineThrough=e=>/line-through/.test(getComputedStyle(e).textDecorationLine)||/^(S|DEL|STRIKE)$/.test(e.tagName);
const leafs=(root,f)=>[...root.querySelectorAll('*')].filter(e=>vis(e)&&f(e)&&![...e.children].some(c=>vis(c)&&f(c)));

// Plan cards: smallest elements holding a price and a duration, widened to the largest ancestor that holds no other plan.
const LEGAL=/by (clicking|continuing|tapping|subscribing)|you agree|will be charged|terms of (use|service)|subscription policy/i;
const findCards=()=>{const isPlan=e=>{const t=e.innerText||'';return t.length<320&&PR1.test(t)&&DUR.test(t)&&!LEGAL.test(t)&&!inCookie(e)};
const lf=leafs(document.body,isPlan);const cards=[];
for(const l of lf){let c=l;while(c.parentElement&&c.parentElement!==document.body){const p=c.parentElement;if((p.innerText||'').length>450)break;if(lf.some(o=>o!==l&&p.contains(o)&&!c.contains(o)))break;c=p}
if(!cards.includes(c))cards.push(c)}
const seen=new Set();return cards.filter(c=>{const k=tx(c).slice(0,160);if(seen.has(k))return false;seen.add(k);return !BUY.test([...c.querySelectorAll('button,a')].filter(vis).map(tx).join(' ')+' ')||c.querySelector('input[type=radio],[role=radio]')})};
const isSel=c=>!!(c.querySelector('input:checked,[aria-checked=true],[aria-selected=true],[data-state=checked],[data-selected=true]')||c.matches('[aria-checked=true],[aria-selected=true],[data-state=checked],[data-selected=true]')||/\b\w*(selected|active|checked|chosen)\w*\b/i.test(String(c.className)));
const defaultIdx=cards=>{let i=cards.findIndex(isSel);if(i>=0)return i;const sig=cards.map(c=>{const s=getComputedStyle(c);return s.backgroundColor+'|'+s.borderColor+'|'+s.borderWidth+'|'+s.boxShadow});const cnt={};sig.forEach(x=>cnt[x]=(cnt[x]||0)+1);const odd=sig.findIndex(x=>cnt[x]===1);return cards.length>2&&Object.keys(cnt).length===2&&odd>=0?odd:-1};
const target=c=>{const r=c.querySelector('input[type=radio],[role=radio]');if(r)return r;const bad=[...c.querySelectorAll('button,a')].some(b=>vis(b)&&BUY.test(tx(b)));if(!bad&&!BUY.test(tx(c)))return c;const safe=leafs(c,e=>!BUY.test(tx(e))&&tx(e).length>0);return safe[0]||null};
const choose=async c=>{const t=target(c);if(!t)return 'skipped: no safe click target';const href=location.href;t.click();await sleep(700);if(location.href!==href)return 'navigated to '+location.href;if(document.querySelector('input[autocomplete*=cc-number],iframe[src*="stripe"],iframe[src*="braintree"]'))return 'payment form appeared';return 'ok'};

const timerEls=()=>leafs(document.body,e=>/^\d{1,2}\s?:\s?\d{2}(\s?:\s?\d{2})?$/.test(tx(e))).slice(0,6);
const timerSample=async()=>{const a=timerEls().map(tx);if(!a.length)return {values:[],live:false};await sleep(2300);const b=timerEls().map(tx);return {values:a,after:b,live:a.join()!==b.join()}};
const PAY=/paypal|apple ?pay|google ?pay|g ?pay|visa|master ?card|maestro|amex|american express|discover|klarna|afterpay|union ?pay|jcb|diners|stripe/ig;
const payMarks=()=>{const s=new Set();for(const e of document.querySelectorAll('img,svg,[aria-label],[title],[class*=pay i],[class*=card i]')){if(!vis(e))continue;const t=[e.getAttribute('alt'),e.getAttribute('src'),e.getAttribute('aria-label'),e.getAttribute('title'),String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)].join(' ');(t.match(PAY)||[]).forEach(m=>s.add(m.toLowerCase().replace(/\s+/g,'').replace('gpay','googlepay')))}return [...s]};
const MERCH=/\b(Ltd\.?|Limited|LLC|L\.L\.C\.|Inc\.?|Corp\.?|GmbH|B\.V\.|S\.L\.|S\.A\.|SAS|S\.R\.L\.|SRL|Sp\. z o\.o\.|OÜ|UAB|Pte\.? Ltd|FZ-?LLC|FZE|ApS|Oy)\b/;

window.__storage=()=>{const tj=v=>{try{return JSON.parse(v)}catch(e){return v&&v.length>1500?v.slice(0,1500)+'…':v}};const o={local:{},session:{},cookies:{}};
try{for(const k of Object.keys(localStorage))o.local[k]=tj(localStorage.getItem(k))}catch(e){}try{for(const k of Object.keys(sessionStorage))o.session[k]=tj(sessionStorage.getItem(k))}catch(e){}
document.cookie.split(';').forEach(c=>{const i=c.indexOf('=');if(i>0){const k=c.slice(0,i).trim();let v=c.slice(i+1);try{v=decodeURIComponent(v)}catch(e){}o.cookies[k]=tj(v)}});
const AB=/split|variant|experiment|(^|[_-])ab([_-]|$)|bucket|cohort|flow|group|test/i;o.ab=uniq([...Object.keys(o.local),...Object.keys(o.session),...Object.keys(o.cookies)].filter(k=>AB.test(k)));
o.answers=Object.entries({...o.local,...o.session,...o.cookies}).filter(([k,v])=>/answer|quiz|survey|onboard|profile/i.test(k)&&v&&typeof v==='object').map(([k,v])=>({key:k,value:v}));return o};

const fieldsOf=body=>{const out=[];const walk=(o,p)=>{if(out.length>40||o==null)return;if(typeof o==='object'){for(const k of Object.keys(o).slice(0,300))walk(o[k],p?p+'.'+k:k)}else{const leaf=String(p).split('.').pop();if(/price|amount|cost|trial|discount|period|interval|currency|variant|experiment|group|plan|sku|product/i.test(leaf)&&String(o).length<80)out.push(p+'='+o)}};try{walk(JSON.parse(body),'')}catch(e){}return out};
window.__netlog=async(refetch=false)=>{const net=window.__net||[];if(refetch&&window.__netAdd){const seen=new Set(net.map(x=>x.url));const urls=uniq(performance.getEntriesByType('resource').filter(e=>/fetch|xmlhttprequest/.test(e.initiatorType)&&e.name.startsWith(location.origin)&&(window.__NETI||/./).test(e.name)&&!/track|event|log|collect|analytic|pixel|beacon|sentry|metrics/i.test(e.name)&&!seen.has(e.name)).map(e=>e.name)).slice(0,15);
for(const u of urls){try{const r=await fetch(u,{credentials:'include'});if(!/json/.test(r.headers.get('content-type')||'')){continue}}catch(e){}await sleep(60)}}
const nd=window.__NEXT_DATA__?{page:window.__NEXT_DATA__.page,buildId:window.__NEXT_DATA__.buildId,query:window.__NEXT_DATA__.query,propsKeys:Object.keys((window.__NEXT_DATA__.props||{}).pageProps||{})}:null;
return {next:nd,calls:(window.__net||[]).map(x=>({url:x.url,status:x.status,len:x.len,fields:fieldsOf(x.body)})),errors:performance.getEntriesByType('resource').filter(e=>e.responseStatus>=400).map(e=>e.name.slice(0,120)+' '+e.responseStatus).slice(0,20)}};

// __paywall(): one call that reads the whole paywall. Selects each plan card in turn to read its renewal wording.
window.__paywall=async()=>{await sleep(1200);const res={url:location.href,headline:tx([...document.querySelectorAll('h1,h2')].find(vis)),currency:(pricesIn(document.body.innerText||'')[0]||'').replace(/[\d.,\s]/g,''),plans:[],notes:[]};
const cards=findCards();const di=defaultIdx(cards);const BADGE=/popular|best|save|off|%|value|recommend|hot|deal|limited|top|choice/i;const nameOf=c=>{let n=(c.innerText||'').split('\n').map(x=>x.trim()).filter(x=>x&&!PR1.test(x))[0]||tx(c).slice(0,30);for(const b of leafs(c,e=>{const s=tx(e);return s.length>1&&s.length<=28&&BADGE.test(s)}).map(tx))if(n!==b)n=n.replace(b,'').trim();return n};res.default_plan=di>=0?nameOf(cards[di]):null;res.cards_found=cards.length;
const base=sentences(document.body.innerText||'').filter(s=>RENEW.test(s));
for(let i=0;i<cards.length;i++){const c=cards[i];if(!c.isConnected){res.notes.push('card '+i+' detached');continue}const st=await choose(c);if(st!=='ok'){res.notes.push('card '+i+': '+st);if(/navigated|payment/.test(st))break}
const t=tx(c);const name=nameOf(c);const pr=pricesIn(t);
const strike=uniq(leafs(c,e=>PR1.test(tx(e))&&tx(e).length<20).filter(lineThrough).map(tx));
const perDay=(t.match(new RegExp('('+PSRC+')\\s*(?:\\/|per|a)\\s*day','i'))||t.match(/(\d+[.,]\d{2})\s*\/\s*day/i)||[])[1]||'';
const badge=uniq(leafs(c,e=>{const s=tx(e);return s.length>1&&s.length<=28&&BADGE.test(s)}).map(tx)).slice(0,3);
const after=sentences(document.body.innerText||'').filter(s=>RENEW.test(s));const renew=uniq([...sentences(c.innerText||'').filter(s=>RENEW.test(s)),...after.filter(s=>!base.includes(s)||pr.some(p=>s.replace(/\s+/g,'').includes(p)))]).slice(0,3);
res.plans.push({name,prices:pr,strike,per_day:perDay,badge,renewal:renew,default:i===di,text:t.slice(0,240)})}
if(di>=0&&cards[di]&&cards[di].isConnected)await choose(cards[di]);
const body=document.body.innerText||'';const lines=body.split('\n').map(s=>s.trim()).filter(Boolean);
res.disclaimers=uniq(sentences(body).filter(s=>RENEW.test(s))).slice(0,8);
res.timers=await timerSample();res.payment=payMarks();
res.merchant=uniq(lines.filter(l=>l.length<200&&MERCH.test(l))).slice(0,4);
res.guarantee=uniq(sentences(body).filter(s=>/money.?back|refund|guarantee/i.test(s))).slice(0,3);
res.trial=uniq(sentences(body).filter(s=>/\btrial\b/i.test(s))).slice(0,3);
res.ctas=uniq([...document.querySelectorAll('button,a,[role=button]')].filter(e=>vis(e)&&BUY.test(tx(e))&&tx(e).length<60).map(tx));
res.social=uniq(lines.filter(l=>l.length<120&&/★|\bstars?\b|rated|rating|reviews?|\d[\d,.]*\s?(k|m|million)?\+?\s?(users|people|downloads|learners|members|customers)|app of the day|editor.?s choice|featured in|trusted by/i.test(l))).slice(0,8);
res.ab=window.__storage().ab;window.__pw=res;return res};

// __exitProbe(): exit-intent and blur triggers plus a timer check; reports any new dialog or overlay text. Back-button test stays manual.
window.__exitProbe=async()=>{const snap=()=>[...document.querySelectorAll('body *')].filter(e=>{if(!vis(e)||inCookie(e))return false;if(e.matches('[role=dialog],[aria-modal=true],dialog'))return true;const s=getComputedStyle(e);return s.position==='fixed'&&e.getBoundingClientRect().height>innerHeight*0.3}).map(e=>tx(e).slice(0,400)).filter(Boolean);
const before=new Set(snap());const res={};const fire=(t,ev)=>{try{t.dispatchEvent(ev)}catch(e){}};const mo={bubbles:true,clientX:Math.round(innerWidth/2),clientY:-5,relatedTarget:null,view:window};
fire(document,new MouseEvent('mouseout',mo));fire(document.documentElement,new MouseEvent('mouseleave',mo));fire(document.body,new MouseEvent('mouseleave',mo));fire(document,new MouseEvent('mouseleave',{...mo,bubbles:false}));
await sleep(1800);res.exit_intent=snap().filter(t=>!before.has(t));
fire(window,new Event('blur'));await sleep(1200);res.blur=snap().filter(t=>!before.has(t)&&!res.exit_intent.includes(t));
res.timers=await timerSample();res.prices_now=uniq(pricesIn(document.body.innerText||'')).slice(0,20);
res.next='Back-button test by hand: browser navigate("back"), screenshot and read text, then navigate("forward"). Re-inject both scripts if the page reloaded.';return res};
return 'tools v40'})()
