(()=>{if(window.__ap)clearInterval(window.__ap);if(window.__recI)clearInterval(window.__recI);
const EMAIL=window.__email;if(!EMAIL||!/@/.test(EMAIL))return 'ERROR: set window.__email first';
window.__log=[];window.__rec=window.__rec||[];window.__ptr=window.__ptr||0;window.__done=false;window.__gate=null;window.__taps=window.__taps||0;window.__stall=0;let lastSig='',same=0;const T0=Date.now();
const COOK='[class*=ookie],[id*=ookie],[id*=onetrust],[id*=Cookiebot],[id*=usercentrics],[class*=CookieConsent],[id*=didomi],[class*=didomi],[class*=cky-],[id*=truste],[class*=truste],[class*=qc-cmp],[class*=osano],[class*=consent-banner],[id*=consent-banner],footer';
const FOOT=/manage|subscription|privacy|terms|policy|conditions|contact|about us|help|support|refund|affiliate|disclaimer|cookie settings/i;
const UNIT=/^(ft|ft, ?in|cm|kg|lbs?|in)$/i;
const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&r.left<innerWidth&&r.right>0};
const inCookie=e=>{if(e.closest(COOK))return true;let p=e.parentElement;for(let i=0;i<6&&p&&p!==document.body;i++,p=p.parentElement){const ps=getComputedStyle(p).position;if((ps==='fixed'||ps==='sticky')&&(p.innerText||'').length<700&&/cookie/i.test(p.innerText||''))return true}return false};
const hasRC=e=>{const k=Object.keys(e).find(k=>k.startsWith('__reactProps$'));return !!(k&&typeof e[k].onClick==='function')};
const tx=e=>(e.innerText||e.value||'').trim();
const big=e=>{const r=e.getBoundingClientRect();return r.width>60&&r.height>60};
const BT=()=>(document.body.innerText||document.body.textContent||'').replace(/\s+/g,' ');
// Persona: window.__persona={pick:['female','35-44'],index:'first'|'last'|'middle'|N,name,age,height,weight,target}. pick = regex strings tried in order on option text.
const P=window.__persona||{};
const pickOpt=os=>{if(!os.length)return null;for(const w of [].concat(P.pick||[])){let re;try{re=new RegExp(w,'i')}catch(e){continue}const m=os.find(o=>re.test(tx(o)));if(m)return m}const ix=P.index;if(ix==='last')return os[os.length-1];if(ix==='middle')return os[Math.floor((os.length-1)/2)];if(typeof ix==='number')return os[Math.min(ix,os.length-1)];return os[0]};
const curRec=()=>window.__rec[window.__rec.length-1];
const note=v=>{const L=curRec();if(L){L.a=L.a||[];if(L.a[L.a.length-1]!==v)L.a.push(v)}};
// Network capture: JSON responses whose URL or body looks like plans, prices, config or experiments (read with __netlog() from audit-tools.js).
const NETI=/price|plan|offer|product|paywall|subscri|checkout|config|experiment|split|variant|\bab\b|funnel|trial|discount|coupon|currency|pricing|tariff|sku/i;
window.__net=window.__net||[];
const netAdd=(url,status,txt)=>{try{if(window.__net.length>=80||!txt||!/^\s*[\[{]/.test(txt))return;if(!(NETI.test(url)||NETI.test(txt.slice(0,4000))))return;window.__net.push({ts:Date.now(),url:String(url).slice(0,300),status,len:txt.length,body:txt.slice(0,30000)})}catch(e){}};
window.__netAdd=netAdd;window.__NETI=NETI;
if(!window.__netP){window.__netP=1;try{const of=window.fetch;if(of)window.fetch=function(...a){const pr=of.apply(this,a);pr.then(r=>{try{if(/json/.test(r.headers.get('content-type')||''))r.clone().text().then(t=>netAdd(r.url||String((a[0]&&a[0].url)||a[0]),r.status,t)).catch(()=>{})}catch(e){}}).catch(()=>{});return pr};const xo=XMLHttpRequest.prototype.open,xs=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.open=function(m,u){this.__u=u;return xo.apply(this,arguments)};XMLHttpRequest.prototype.send=function(){this.addEventListener('load',()=>{try{const t=(this.responseType===''||this.responseType==='text')?this.responseText:(this.responseType==='json'?JSON.stringify(this.response):'');netAdd(this.responseURL||this.__u,this.status,t)}catch(e){}});return xs.apply(this,arguments)}}catch(e){}}
const tap=el=>{window.__taps++;note((tx(el).replace(/\s+/g,' ').slice(0,80))||'['+el.tagName.toLowerCase()+']');try{el.scrollIntoView({block:'center'})}catch(e){}if(same%2===0){(el.closest('label,button,a,[role=button]')||el).click();return}const r=el.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const t=document.elementFromPoint(x,y)||el;const o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,button:0,buttons:1,view:window};const ev=(n,b)=>{o.buttons=b;try{t.dispatchEvent(/^pointer/.test(n)?new PointerEvent(n,o):/^touch/.test(n)?new Event(n,{bubbles:true}):new MouseEvent(n,o))}catch(e){}};ev('pointerdown',1);ev('mousedown',1);ev('touchstart',1);ev('pointerup',0);ev('mouseup',0);ev('touchend',0);ev('click',0)};
const setVal=(el,v)=>{const p=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
const CONT=/^(continuar|pr[oó]ximo|avan[cç]ar|seguinte|siguiente|comenzar|come[cç]ar|iniciar|vamos|entendi|empezar|continue|next|get started|start|start quiz|take the quiz|let.?s go|let.?s start|ok|okay|got it|i understand|sounds good|great|awesome|show (me|my)|see (my )?(results|plan)|get results|reveal.*|submit|done|confirm|proceed|go)\b/i;
const NEG=/^(voltar|volver|atr[aá]s|zur[uü]ck|retour|indietro|pular|omitir|no thanks|skip|maybe later|not now|back|close|cancel|log ?in|sign ?in|edit my answer|i.ll sign up later)/i;
const BUY=/\b(comprar|pagar|assinar|suscri\w*|buy|pay|payment|paypal|purchase|subscribe|order|checkout|check out|get my plan|build my plan|start (my )?(free )?trial|try (it )?(for )?free|claim|unlock|upgrade|join now|activate|kaufen|bezahlen|abonnieren|acheter|payer|acquista|abbonati)\b|zapła|kupuj|kup teraz|s.abonner/i;
const BUYSOFT=/\b(get my plan|build my plan|unlock)\b/i;
const CL='(?:USD|EUR|GBP|AED|SAR|QAR|KWD|PLN|CHF|CAD|AUD|NZD|INR|BRL|MXN|SEK|NOK|DKK|CZK|HUF|RON|UAH|JPY|zł|kr|Kč)',CS='(?:R\\$|د\\.إ|ر\\.س|ر\\.ق|د\\.ك|[$£€₹¥₺₽₴])',NUM='\\d+(?:[.,]\\d{1,2})?';
const PRICE=new RegExp('(?:(?<![A-Za-z])'+CL+'|'+CS+')\\s?'+NUM+'|'+NUM+'\\s?(?:'+CL+'(?![A-Za-z])|'+CS+')','g');
const prices=()=>(BT().match(PRICE)||[]).length;
const PAYPATH=/pay|checkout|paywall|subscri|purchase/i,PLANPATH=/pay|checkout|paywall|subscri|purchase|\/plan|offer/i;
const TERMS=/(per|\/)\s?(day|week|month|year)|billed|trial|cancel anytime|money.back|every \d+ (weeks|months)|auto.?renew/i;
const blocked=e=>{const t=tx(e);return BUY.test(t)&&(!BUYSOFT.test(t)||prices()>=2||PAYPATH.test(location.pathname)||TERMS.test(BT()))};
const cands=()=>{const c=[...document.querySelectorAll('button,[role=button],a,label,input[type=radio],input[type=checkbox],div,li,span,img')].filter(e=>vis(e)&&(tx(e).length>0||big(e))&&!FOOT.test(tx(e))&&!UNIT.test(tx(e))&&!blocked(e)&&!/consent/i.test(tx(e))&&!(e.tagName==='INPUT'&&/consent|i agree|privacy|terms/i.test((e.closest('label,div')||{}).innerText||''))&&(/^(BUTTON|A|LABEL|INPUT)$/.test(e.tagName)||e.getAttribute('role')==='button'||((getComputedStyle(e).cursor==='pointer'||hasRC(e))&&tx(e).length<140))&&!inCookie(e));return c.filter(e=>!c.some(o=>o!==e&&e.contains(o)))};
const paywall=()=>{if(window.__taps<3)return false;const n=prices(),p=location.pathname,b=BT();return (n>=3&&(PLANPATH.test(p)||TERMS.test(b)))||(n>=1&&PAYPATH.test(p)&&TERMS.test(b))};
const GATE=/selfie|take a (photo|picture)|scan your face|face scan|upload (a |your )?(photo|picture)|allow (camera|access to your camera)/i;
const LATER=/^(skip|later|maybe later|not now|no thanks|i.ll do it later)/i;
const captcha=()=>!!document.querySelector('iframe[src*="recaptcha"],iframe[src*="hcaptcha"],iframe[src*="challenges.cloudflare.com"],.g-recaptcha,.h-captcha,.cf-turnstile,#challenge-form')||/verify (that )?you are (a )?human|i.?m not a robot|checking your browser|press (and|&) hold/i.test(BT());
const OPTQ=/(receive|get|send|sign up for|subscribe to|join).{0,40}(e-?mails?|newsletters?|updates|tips|offers|promotions|news)|marketing (e-?mails?|communications?|messages)/i;
const DECL=/^(no\b|nope|i don.?t|don.?t|not now|no,? thanks|maybe later|skip)|don.?t want|not interested|unsubscribe/i;
const REJ=/^(deny|deny all|reject( all)?|decline( all)?|refuse( all)?|necessary only|only necessary|use necessary cookies only|continue without (accepting|agreeing))$/i;
const SAVE=/^(save( my)? (preferences|settings|choices)|confirm( my)? choices?|save( and| &) (exit|close))$/i;
const CSET=/^(cookie settings|cookies? preferences|manage (cookies|preferences|options|settings)|customi[sz]e|more options|preferences|settings)$/i;
const stop=(g,m)=>{clearInterval(window.__ap);window.__gate=g;window.__log.push(m)};
const today=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
window.__ap=setInterval(()=>{try{
if(paywall()){clearInterval(window.__ap);window.__done=true;window.__log.push('PAYWALL');return}
if(document.querySelector('input[autocomplete*=cc-number],iframe[src*="stripe"],iframe[src*="braintree"],iframe[name*=card i],iframe[title*=card i]')||/card number|cvc|cvv/i.test(BT())){clearInterval(window.__ap);window.__done=true;window.__gate='payment';window.__log.push('PAYMENT FORM');return}
if(window.__hold)return;
const body=BT();
if(captcha()){stop('captcha','CAPTCHA');return}
if(GATE.test(body)){const l=[...document.querySelectorAll('button,a,[role=button]')].find(b=>vis(b)&&LATER.test(tx(b)));if(l){tap(l);return}stop('camera','CAMERA GATE');return}
if(/questionary_id_error/.test(location.href+body)){stop('bm-error','QUESTIONARY ERROR');return}
const head=body.slice(0,80);const sig=location.pathname+location.search+'|'+head;
if(window.__log[window.__log.length-1]!==head)window.__log.push(head);
if(sig===lastSig)same++;else{same=0;lastSig=sig}
window.__stall=same;
const btns=[...document.querySelectorAll('button,a,[role=button]')];
const cb=btns.find(b=>vis(b)&&REJ.test(tx(b)));
if(cb){tap(cb);return}
if(window.__ckset){const sv=btns.find(b=>vis(b)&&SAVE.test(tx(b))&&inCookie(b));if(sv){const box=sv.closest(COOK)||document;const on=[...box.querySelectorAll('input[type=checkbox]')].some(i=>i.checked&&!i.disabled);if(!on){tap(sv);return}}}
if(!window.__ckset){const cs=btns.find(b=>vis(b)&&CSET.test(tx(b))&&inCookie(b));if(cs){window.__ckset=1;tap(cs);return}}
const unit=[...document.querySelectorAll('button,[role=button],label,div,span,li')].find(b=>b.children.length===0&&vis(b)&&/^(cm|kg|centimeters|kilograms)$/i.test(tx(b))&&!b.__c);
if(unit){unit.__c=1;tap(unit);return}
const h=([...document.querySelectorAll('h1,h2,h3')].map(x=>x.innerText).join(' ')+' '+body.slice(0,130)).toLowerCase();
const di=[...document.querySelectorAll('input[type=date]')].find(i=>vis(i)&&!i.value);
if(di){di.focus();const dv=/birth|dob|born/i.test(h+di.name+di.id)?(P.dob||'1990-03-15'):today(90);setVal(di,dv);note('= '+dv);return}
const inp=[...document.querySelectorAll('input,textarea')].find(i=>vis(i)&&!inCookie(i)&&/^(email|number|tel|text|search)$/.test(i.type||'text')&&!i.readOnly);
if(inp){let want;const k=inp.name+inp.placeholder+inp.id;const tgt=!/current|right now|today/.test(h)&&/target|goal|desired|perfect|ideal|dream/.test(h);const bad=/smaller than|too low|too high|must be|invalid|larger than|greater than/i.test(body);
if(!/^(number|tel)$/.test(inp.type)&&inp.type!=='email'&&/call you|your name|first name/.test(h))want=P.name||'Alex';else if(inp.type==='email'||/email/i.test(k)||(/e-?mail/.test(h.slice(0,160))&&!/^(number|tel)$/.test(inp.type)&&!/numeric|decimal/.test(inp.inputMode)))want=EMAIL;else if(/birth|dob/i.test(k+h))want='03151990';else if(/name/i.test(k))want=P.name||'Alex';else{const kind=/tall|height|\bcm\b/.test(h)?'h':tgt?'t':/weigh|\bkg\b|\blbs?\b/.test(h)?'w':/\bage\b|how old/.test(h)?'a':'n';const V={h:['170','165','175','160'],t:['65','70','60','75'],w:['80','75','85','70'],a:['34','30','40','45'],n:['30','10','5','3']}[kind].slice();const pv={h:P.height,t:P.target,w:P.weight,a:P.age}[kind];if(pv)V[0]=String(pv);want=bad&&same>=2?V[Math.floor(same/2)%4]:V[0]}
if(!inp.value||inp.value==='0'||(want===EMAIL&&inp.value!==EMAIL)||(want===(P.name||'Alex')&&/@/.test(inp.value))||(bad&&same>=2&&same%2===0&&inp.value!==want)){inp.focus();setVal(inp,want);note('= '+want);return}}
const cbx=[...document.querySelectorAll('input[type=checkbox]')].find(i=>window.__consent&&!i.checked&&!inCookie(i)&&vis(i)&&/agree|consent|terms|privacy|accept|health/i.test((i.closest('label,div')||{}).innerText||''));
if(cbx){tap(cbx);return}
const clab=[...document.querySelectorAll('label')].find(l=>window.__consent&&vis(l)&&!l.__c&&/consent|i agree/i.test(tx(l)));
if(clab){clab.__c=1;tap(clab);return}
const c=cands();
if(OPTQ.test(body.slice(0,250))&&!(window.__opt||{})[sig]){const d=c.find(e=>DECL.test(tx(e)));if(d){(window.__opt=window.__opt||{})[sig]=1;tap(d);return}}
const cont=c.find(e=>(CONT.test(tx(e))||BUYSOFT.test(tx(e)))&&!NEG.test(tx(e))&&!e.disabled&&!/\boff\b/.test(e.className));
const opts=c.filter(e=>!CONT.test(tx(e))&&!BUYSOFT.test(tx(e))&&!NEG.test(tx(e)));
const skip=c.find(e=>/^skip/i.test(tx(e)));
const medNo=/diagnos|medication|pregnan|eating disorder|medical|condition|health & safety/i.test(body.slice(0,160))?opts.find(e=>/^no$/i.test(tx(e))):null;
if(medNo&&same%2===0&&!window.__noTapped?.[sig]){(window.__noTapped=window.__noTapped||{})[sig]=1;tap(medNo);return}
if(same>=3&&skip){tap(skip);return}
if(same===0&&opts.length&&!cont){tap(pickOpt(opts));return}
if(cont&&(same>0||!opts.length||/^(continue|next)$/i.test(tx(cont))||BUYSOFT.test(tx(cont)))){if(opts.length&&same%4===3){tap(pickOpt(opts));return}tap(cont);return}
if(same===0&&opts.length){tap(pickOpt(opts));return}
if(same>=2&&opts.length){tap(opts[(same-2)%opts.length]);return}
}catch(e){window.__log.push('ERR '+e.message)}},2000);
// Screen type for the step table: paywall, email, opt-in, input, loader, loader + question, multi-select, likert, single choice, info.
const EMO=/[\s\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]/gu;
const classify=()=>{const b=BT();const ins=[...document.querySelectorAll('input,textarea')].filter(i=>vis(i)&&!inCookie(i));const all=cands();const os=all.filter(e=>!CONT.test(tx(e))&&!BUYSOFT.test(tx(e))&&!NEG.test(tx(e)));const ot=os.map(e=>tx(e).replace(/\s+/g,' ').slice(0,60));const hasCont=all.some(e=>CONT.test(tx(e))&&!NEG.test(tx(e)));let ty;
if(paywall())ty='paywall';else if(ins.some(i=>i.type==='email'||/e-?mail/i.test(i.name+i.placeholder+i.id)))ty='email';else if(OPTQ.test(b.slice(0,250)))ty='opt-in';else if(ins.some(i=>/^(text|number|tel|search|date)$/.test(i.type||'text')))ty='input';
else if(/\b\d{1,3}\s?%/.test(b.slice(0,300))&&!hasCont)ty=os.length>=2?'loader + question':'loader';else if(ins.filter(i=>i.type==='checkbox').length>=2||/select all|choose all|as many|one or more|multiple/i.test(b.slice(0,250))||(os.length>=2&&hasCont))ty='multi-select';
else if(os.length>=4&&os.length<=7&&ot.every(t=>t.replace(EMO,'').length<=2))ty='likert';else if(os.length>=2)ty='single choice';else ty='info';return {ty,o:ot.slice(0,14)}};
window.__recI=setInterval(()=>{const t=BT().trim();const k=location.pathname+'|'+t.replace(/^\d+\s*\/\s*\d+\s*/,'').slice(0,70).replace(/\d+/g,'#');if(k!==window.__recK){window.__recK=k;window.__rec.push({n:window.__rec.length+1,s:Math.round((Date.now()-T0)/1000),ts:Date.now(),p:location.pathname,h:t.slice(0,300),t:t.slice(0,3000)})}else{const L=curRec();if(L&&t.length>L.t.length)L.t=t.slice(0,3000)}
const L=curRec();if(L&&Date.now()-(L.ts||0)<8000){try{const c=classify();L.ty=c.ty;if(c.o.length||!L.o)L.o=c.o}catch(e){}}},1000);
// __export(): merged screen log as step rows {n,type,content,input} for data.json, plus timing and path.
const RANK=['','info','loader','single choice','likert','multi-select','loader + question','input','opt-in','email','paywall'];
window.__export=()=>{const norm=t=>(t||'').replace(/^back\s*/i,'').replace(/\d+\s*\/\s*\d+/g,'').replace(/[\d%]+/g,'').replace(/\s+/g,' ').trim().slice(0,60);const out=[];
for(const r of window.__rec){const k=norm(r.t||r.h);const pv=out[out.length-1];if(pv&&k&&(pv.k===k||(k.length>12&&(pv.k.startsWith(k.slice(0,30))||k.startsWith(pv.k.slice(0,30)))))){if((r.t||'').length>pv.t.length)pv.t=r.t;pv.a=[...new Set([...pv.a,...(r.a||[])])];if(r.o&&r.o.length>pv.o.length)pv.o=r.o;if(RANK.indexOf(r.ty)>RANK.indexOf(pv.ty))pv.ty=r.ty;continue}out.push({k,t:r.t||r.h||'',a:(r.a||[]).slice(),o:(r.o||[]).slice(),ty:r.ty||'',p:r.p,s:r.s})}
return out.map((x,i)=>{let t=x.t.replace(/^back\s+/i,'').replace(/\s+/g,' ');const m=t.match(/\b(\d+)\s*\/\s*(\d+)\b/);if(m)t=t.replace(m[0],'').trim();const cut=x.o.length?t.indexOf(x.o[0]):-1;const q=(cut>0?t.slice(0,cut):t).trim().slice(0,200);const ans=[...new Set(x.a.filter(a=>!CONT.test(a)&&!NEG.test(a)&&!/^\[/.test(a)&&!/^on$/i.test(a)&&!REJ.test(a)&&!SAVE.test(a)&&!CSET.test(a)))];
return {n:m?m[1]+'/'+m[2]:'#'+(i+1),type:x.ty||'info',content:q+(x.o.length?' | options: '+x.o.join(' / '):''),input:ans.join('; ')||(x.a.length?'(continue)':''),path:x.p,sec:x.s}})};
// Shot mode (Full audit): with window.__shots=true the script holds on every new screen until __step() releases it.
// Screen key ignores digits and %, so a loader counting up is one screen; a new loader stage is a new one.
if(window.__shI)clearInterval(window.__shI);window.__hold=!!window.__shots;window.__settled=false;
const skey=()=>location.pathname+'|'+BT().replace(/\d+\s*\/\s*\d+/g,'').replace(/[\d%]+/g,'').slice(0,140);
const eop=e=>{let o=1;for(;e&&e!==document.documentElement;e=e.parentElement)o*=parseFloat(getComputedStyle(e).opacity)||0;return o};
const calm=()=>{const run=(document.getAnimations?document.getAnimations():[]).filter(a=>a.playState==='running'&&!(a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming().iterations===Infinity));const hd=[...document.querySelectorAll('h1,h2,h3,button')].find(vis);const imgs=[...document.images].filter(i=>vis(i)&&!i.complete);return !run.length&&!imgs.length&&(!hd||eop(hd)>0.98)};
let sk=skey(),st=Date.now();window.__holdKey=null;
window.__shI=setInterval(()=>{if(!window.__shots||window.__done||window.__gate)return;const k=skey();if(k!==sk){sk=k;st=Date.now();window.__settled=false;if(k!==window.__holdKey)window.__hold=true;return}if(window.__hold&&!window.__settled&&Date.now()-st>600&&calm()){window.__settled=true;window.__holdKey=k}if(!window.__hold&&window.__holdKey===null)window.__holdKey=k},150);
window.__step=async(ms=60000,release=true)=>{if(release){window.__hold=false;window.__settled=false;await new Promise(r=>setTimeout(r,500))}const end=Date.now()+ms;while(Date.now()<end&&!(window.__hold&&window.__settled)&&!window.__done&&!window.__gate)await new Promise(r=>setTimeout(r,200));
if(window.__done){await new Promise(r=>setTimeout(r,1500))}
window.scrollTo(0,0);document.querySelectorAll('*').forEach(e=>{if(e.scrollTop>0&&e.scrollHeight>e.clientHeight+20&&getComputedStyle(e).overflowY.match(/auto|scroll/))e.scrollTop=0});await new Promise(r=>setTimeout(r,300));
return JSON.stringify({hold:window.__hold,settled:window.__settled,d:window.__done,g:window.__gate,t:window.__taps,u:location.pathname,frames:Math.ceil(document.documentElement.scrollHeight/innerHeight),text:BT().slice(0,240)})};
window.__poll=async(ms=25000)=>{const end=Date.now()+ms;while(Date.now()<end&&!window.__done&&!window.__gate)await new Promise(r=>setTimeout(r,500));if(window.__done||window.__gate)clearInterval(window.__recI);const n=window.__rec.slice(window.__ptr);window.__ptr=window.__rec.length;return JSON.stringify({d:window.__done,g:window.__gate,s:window.__stall,t:window.__taps,u:location.pathname,new:n.map(x=>x.n+' '+x.h.slice(0,90))})};
return 'ap v40'+(window.__shots?' (shot mode)':'')+(P.pick||P.index!==undefined?' (persona)':'')})()
