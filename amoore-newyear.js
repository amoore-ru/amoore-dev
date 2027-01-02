/* Новогодний слой экосистемы: флаг site_themes, снег; в amoore Core — переключатели. */
(function(){
var me=document.currentScript,SITE=me.dataset.site,URL_='https://wogouiecoigzmxqccnsk.supabase.co',KEY='sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q',CK='ny:'+SITE,cv,raf,last=0,on=false,amount=0;
function get(k,d){try{if(k==='perf')d=0;else if(/^(snow|frost|blizzard|decor)$/.test(k)&&+localStorage.getItem('pm:perf'))return 0;var v=localStorage.getItem('pm:'+k);return v===null?d:+v}catch(e){return d}}
function set(k,v){try{localStorage.setItem('pm:'+k,v)}catch(e){}}
var reduce=matchMedia('(prefers-reduced-motion:reduce)');
var css=document.createElement('style');
css.textContent='.ny-chip[hidden]{display:none!important}.ny-chip.ny-corner{position:fixed!important;inset:auto calc(16px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) auto!important;transform:none!important;padding:8px 12px!important;font-size:13px!important;z-index:60}@media(max-width:767px){html body .ny-chip.ny-top{white-space:nowrap;width:max-content!important;padding:0 12px!important}.ny-chip.ny-top{position:fixed!important;inset:calc(8px + env(safe-area-inset-top,0px)) calc(8px + env(safe-area-inset-right,0px)) auto auto!important;transform:none!important;height:46px;padding:0 9px!important;font-size:11px!important;z-index:60}}@media(max-width:389px){.ny-chip.ny-top{top:calc(58px + env(safe-area-inset-top,0px))!important;height:30px}}body:has(#app) .ny-chip.ny-corner{bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}.ny-chip{position:absolute;left:44%;top:50%;transform:translate(-50%,-50%);z-index:2;white-space:nowrap;padding:7px 10px;border-radius:999px;border:1px solid #d4af3788;background:rgba(20,20,20,.86);color:#ffe7a3;font:700 12px/1.2 system-ui;font-variant-numeric:tabular-nums;cursor:pointer}@media(min-width:768px){.ux-bar>.ny-chip{position:static;transform:none;padding:6px;font-size:11px}}:root[data-theme=light] body .amoore-banner-text{color:#6b5310!important;opacity:1!important}.ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}.ny-mode{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:8px 0;border-radius:999px;background:#8882}.ny-mode button{min-height:36px;border:0;border-radius:999px;background:none;color:inherit;font:600 13px system-ui;cursor:pointer}.ny-mode button[aria-checked=true]{background:#d4a94e;color:#111}.ny-row{display:flex;justify-content:space-between;align-items:center;min-height:44px}.ny-sw{width:52px;height:32px;border:0;border-radius:16px;background:#8884;position:relative;cursor:pointer}.ny-sw:after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#ff3b30;transition:transform .18s cubic-bezier(.2,.8,.2,1)}.ny-sw[aria-checked=true]:after{transform:translateX(20px);background:#34c759}';
document.head.appendChild(css);
function stop(){cancelAnimationFrame(raf);if(cv){removeEventListener('pointerdown',cv.tap);cv.remove();cv=null}}
function start(){
 if(cv||reduce.matches)return;
 var snow,decor,read=0,gap=0;
 cv=document.createElement('canvas');cv.className='ny-snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
 var c=cv.getContext('2d'),R=Math.random,TAU=6.283,COL=['#ff5a5f','#ffd166','#3ddc97','#5aa9ff'],sp=[],W,H,prev=0,next=0,last=0;
 var f=Array.from({length:200},function(){var z=R();return{x:R(),y:R(),z:z,a:R()*TAU,big:z>.86}});
 function burst(x,y,n,pow){var col=COL[R()*4|0];for(var i=0;i<n;i++){var a=R()*TAU,v=(.3+R())*pow;sp.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:1,c:col})}}
 cv.burst=function(){for(var i=0;i<4;i++)setTimeout(function(){burst(W*(.15+R()*.7),H*(.12+R()*.4),60,5)},i*260)};
 cv.tap=function(e){if(get('decor',1))burst(e.clientX,e.clientY,14,2.2)};addEventListener('pointerdown',cv.tap,{passive:true});
 function draw(t){if(!cv)return;raf=requestAnimationFrame(draw);if(t>read){read=t+400;snow=get('snow',1);decor=get('decor',1);var am=+get('amount',60)*(matchMedia('(pointer:coarse)').matches?.5:1);garland(decor);f.n=snow?am*2|0:0;
   /* Чем меньше снега, тем выше частота кадров. */ gap=!f.n?0:am>60?32:15}
  if(t-prev<gap)return;var k60=Math.min(4,(t-(last||t))/16.7);prev=last=t;
  var d=Math.min(devicePixelRatio||1,1.5),light=document.documentElement.dataset.theme==='light';W=innerWidth;H=innerHeight;
  if(cv.width!==W*d|0||cv.height!==H*d|0){cv.width=W*d;cv.height=H*d}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
  var ink=light?'rgba(110,145,195,':'rgba(255,255,255,';
  /* Метель: порыв на несколько секунд примерно раз в полминуты. */
  var gust=get('blizzard',1)&&!reduce.matches?Math.pow(Math.max(0,Math.sin(t/4500)),8):0;
  f.slice(0,f.n).forEach(function(p){var ex=p.x*W-T.x,ey=p.y*H-T.y,q=Math.hypot(ex,ey);if(q<90&&T.f>.1){var m=(1-q/90)*T.f*(.4+p.z)/(q||1);p.vx=(p.vx||0)+ex*m;p.vy=(p.vy||0)+ey*m}
   p.vx=(p.vx||0)*.94;p.vy=(p.vy||0)*.94;var wind=Math.sin(t/7000)*.45+Math.sin(t/2900)*.2+gust*(7+p.z*4);
   p.x=(p.x+(wind*p.z+p.vx)*k60/W+1)%1;p.y=((p.y+(.0004+p.z*.0013)*k60+(p.vy*k60-T.s*p.z*.3)/H)%1+1)%1;p.a+=.012*k60;var x=p.x*W+Math.sin(p.a)*18*p.z,y=p.y*H,r=1+p.z*2.4;c.fillStyle=c.strokeStyle=ink+(.35+p.z*.5)+')';
   if(p.z>.95){var g=Math.floor(p.a0||(p.a0=1+R()*3.99))-1;c.save();c.translate(x,y);c.rotate(Math.sin(p.a)*.35);c.scale(.75,.75);c.translate(-12,-12);c.lineWidth=1.8;c.lineJoin=c.lineCap='round';c.strokeStyle=light?'#a67c1f':'#e6c36a';c.stroke(IC[g]);c.restore()}else if(p.big){c.lineWidth=1.2;c.beginPath();for(var k=0;k<3;k++){var a=p.a*.5+k*1.047,l=r*2.4;c.moveTo(x-Math.cos(a)*l,y-Math.sin(a)*l);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}c.stroke()}else if(gust>.2){c.lineWidth=r*1.3;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-wind*3,y-2);c.stroke()}else{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}});
  if(decor){
   if(new Date().getMonth()===0&&t>next){next=t+5000;cv.burst()}}
  T.f*=.85;T.s=0;
  sp=sp.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.vx*=.98;p.t-=.025;if(p.t<=0)return false;c.globalAlpha=p.t;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2,0,TAU);c.fill();c.globalAlpha=1;return true});
 }
 raf=requestAnimationFrame(draw);
}
var T={x:-999,y:-999,f:0,s:0},tops=new WeakMap();
var IC=['M12 3l5 7h-3l5 7H5l5-7H7zM12 17v4','M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7','M12 3l2.6 5.8 6.4.7-4.8 4.3 1.4 6.2-5.6-3.2-5.6 3.2 1.4-6.2L3 9.5l6.4-.7z','M7 21v-4l-3-6c-1-2 2-3 3-1l1 2V7a4 4 0 0 1 8 0v10v4zM7 17h9'].map(function(d){return new Path2D(d)});
function push(e){var o=e.touches?e.touches[0]:e,x=o.clientX,y=o.clientY;T.f=Math.min(1.6,T.f+Math.hypot(x-T.x,y-T.y)/60*(T.x>-999));T.x=x;T.y=y}
['pointermove','touchmove'].forEach(function(n){addEventListener(n,push,{passive:true})});
['pointerup','touchend'].forEach(function(n){addEventListener(n,function(){T.x=T.y=-999},{passive:true})});
document.addEventListener('scroll',function(e){var el=e.target===document?document.scrollingElement:e.target,v=el.scrollTop,o=tops.get(el);tops.set(el,v);if(o!==undefined)T.s+=Math.max(-60,Math.min(60,v-o))},{capture:true,passive:true});
(function(){var k=document.createElement('style'),u=function(d){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>')+'") center/contain no-repeat'};
var D=['M12 3l5 7h-3l5 7H5l5-7H7zM12 17v4','M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7'];
k.textContent=D.map(function(d,i){return 'html[data-decor] :is(h'+(i+2)+')::before{content:"";display:inline-block;width:.7em;height:.7em;margin-right:.3em;background:#d4a94e;-webkit-mask:'+u(d)+';mask:'+u(d)+'}'}).join('');document.head.appendChild(k)})();
var chip,tick;
function countdown(v){
 clearInterval(tick);if(chip){chip.remove();chip=null}if(!v)return;
 chip=document.createElement('button');chip.type='button';chip.className='ny-chip';var host=document.querySelector('.ux-bar,#app header')||document.body;
 if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(chip);
 chip.onclick=function(){if(cv&&cv.burst)cv.burst()};
 function up(){var wide=innerWidth>=768,box=document.body;if(chip.parentNode!==box)box.appendChild(chip);chip.classList.toggle('ny-corner',wide);chip.classList.toggle('ny-top',!wide);var n=new Date();if(n.getMonth()===0){chip.textContent='С Новым годом! 🎄';return}var s=(new Date(n.getFullYear()+1,0,1)-n)/1000|0,p=function(x){return String(x).padStart(2,'0')};chip.textContent=(s/86400|0)+' д'+(wide?'\n':' ')+p(s/3600%24|0)+':'+p(s/60%60|0)+':'+p(s%60)+' 🎄'}
 up();tick=setInterval(up,1000);
}
function apply(v){
 on=v;var d=document.documentElement;stop();
 if(v){d.dataset.newyear='on';if(get('perf',0))garland(false);else start()}else delete d.dataset.newyear;
 countdown(v&&get('decor',1));
 d.toggleAttribute('data-decor',!!(v&&get('decor',1)));
 if(!v)garland(false);
 document.querySelectorAll('.pm-card').forEach(function(x){x.remove()});mount();
}
function glass(){document.documentElement.style.setProperty('--pm-zoom',get('text',100)/100);if(window.amooreGlass)window.amooreGlass.apply()}
/* Один ползунок стекла на все экраны: та же запись amoore_glass, что в «Оформлении». */
function glassRange(box){var i=document.createElement('input'),v=50;try{v=localStorage.getItem('amoore_glass')||50}catch(e){}i.type='range';i.min=0;i.max=100;i.value=v;i.oninput=function(){try{localStorage.setItem('amoore_glass',i.value)}catch(e){}glass()};row(box,'Эффект стекла',i)}
function row(box,label,input){var l=document.createElement('label');l.className='ny-row';l.textContent=label;l.appendChild(input);box.appendChild(l);return input}
function range(box,label,key,min,max,def,done){var i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.value=get(key,def);i.oninput=function(){set(key,i.value);done()};row(box,label,i)}
function toggle(box,label,key){var b=document.createElement('button');b.type='button';b.className='ny-sw';b.setAttribute('role','switch');b.setAttribute('aria-label',label);b.setAttribute('aria-checked',!!get(key,1));b.onclick=function(){set(key,get(key,1)?0:1);apply(on)};row(box,label,b)}
/* Гирлянда — часть верхней пилюли: едет вместе с ней при скролле и растяжении iOS. */
function garland(show){
 var h=document.querySelector('.ux-bar,#app header'),g=document.querySelector('.ny-garland');
 if(!show||!h){if(g)g.remove();return}
 if(g&&g.parentNode===h)return;if(g)g.remove();
 if(getComputedStyle(h).position==='static')h.style.position='relative';
 var col=['#f4c34f','#2fc985','#4c9dff','#e9535a'],d='',b='';
 for(var s=0;s<2;s++){d+='M'+s*150+' 2q75 24 150 0';for(var n=1;n<5;n++){var u=n/5;b+='<ellipse cx="'+(s*150+150*u)+'" cy="'+(7+48*u*(1-u))+'" rx="3.5" ry="5.5" fill="'+col[n-1]+'" style="animation-delay:-'+(s*4+n)*.37+'s"/>'}}
 h.insertAdjacentHTML('beforeend','<svg class="ny-garland" aria-hidden="true" viewBox="0 0 300 28"><path d="'+d+'" fill="none" stroke="#8a7744" stroke-width="1.5"/>'+b+'</svg>');
}
/* Снежные шапки на значках настроек и главных кнопках — одинаково на всех сайтах. */
(function(){var s=document.createElement('style');s.textContent=":where(.st-row>i,.settings-ico,.st-ava,.btn-primary,.aid-btn,#go,#app .chip,button.gold){position:relative}html[data-decor] :is(.st-row>i,.settings-ico,.st-ava){overflow:visible!important}html[data-decor] :is(.st-row>i,.settings-ico,.st-ava)::after{content:'';position:absolute;left:4%;right:4%;top:-3px;height:9px;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 10' preserveAspectRatio='none'%3E%3Cpath d='M1 6C1 2 9 1 20 1s19 1 19 5c0 2-2 3-4 1s-4-2-6 0-4 3-6 0-5-1-7 0-4 1-6-1-4-1-5 1-4 0-4-1z' fill='%23eef6ff' stroke='%239dbbe0' stroke-width='.7'/%3E%3C/svg%3E\") 0 0/100% 100% no-repeat;pointer-events:none}";document.head.appendChild(s)})();
function mount(){
 var hosts=[document.querySelector('.aid-ny-host'),document.querySelector('#view-settings .settings-stack')||document.querySelector('#view-settings .settings-content'),document.querySelector('.pane[data-tab=system]')];
 hosts.forEach(function(h){
  if(!h)return;
  var old=h.querySelector(':scope>.pm-card');if(old){if(h.lastElementChild!==old)h.appendChild(old);return}
  var own=!!h.closest('.aid-card');if(own&&!on)return;
  var box=document.createElement('section');box.className='pm-card';box.innerHTML=own?'<h3>Новый год</h3>':'<h3>Оформление</h3>';h.appendChild(box);
  if(!own){glassRange(box);range(box,'Размер текста','text',90,125,100,glass)}
  if(!on)return;
  mode(box);if(get('perf',0))return;toggle(box,'Снег','snow');range(box,'Количество снега','amount',10,150,60,function(){stop();if(on)start()});toggle(box,'Метель','blizzard');toggle(box,'Новогодние украшения','decor');void 0;toggle(box,'Иней на экране','frost');
 });
}
/* Один выбор из двух: все эффекты или лёгкий режим без них. */
function mode(box){var w=document.createElement('div');w.className='ny-mode';w.setAttribute('role','radiogroup');w.setAttribute('aria-label','Режим эффектов');
 [['Качество',0],['Производительность',1]].forEach(function(m){var b=document.createElement('button'),sel=!!get('perf',0)===!!m[1];b.type='button';b.textContent=m[0];b.setAttribute('role','radio');b.setAttribute('aria-checked',sel);b.onclick=function(){if(!sel){set('perf',m[1]);apply(on)}};w.appendChild(b)});
 box.appendChild(w)}
function load(force){
 var c=null;try{c=JSON.parse(localStorage.getItem(CK))}catch(e){}
 if(c){if(c.v!==on)apply(c.v);if(Date.now()-c.t<(force?60000:300000))return}
 if(Date.now()-last<60000)return;last=Date.now();
 fetch(URL_+'/rest/v1/site_themes?site=eq.'+SITE+'&select=newyear_enabled',{headers:{apikey:KEY}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
  var v=!!(d[0]&&d[0].newyear_enabled);var changed=v!==on;try{localStorage.setItem(CK,JSON.stringify({v:v,t:Date.now()}))}catch(e){}if(changed)apply(v)}).catch(function(){});
}
function panel(){
 var host=document.querySelector('#view-settings .settings-stack');if(!host||typeof sb==='undefined')return;
 var box=document.createElement('section');box.className='settings-card glass';box.innerHTML='<h3>Новогодние настройки для пользователей</h3><p></p>';host.appendChild(box);var note=box.querySelector('p');
 ['amoore-ru','amoore-studio','amoore-dev','amoore-chat'].forEach(function(site){
  var row=document.createElement('div');row.className='ny-row';row.textContent=site;
  var b=document.createElement('button');b.type='button';b.className='ny-sw';b.setAttribute('role','switch');b.setAttribute('aria-label',site);b.setAttribute('aria-checked','false');row.appendChild(b);box.appendChild(row);
  b.onclick=async function(){var v=b.getAttribute('aria-checked')!=='true';b.disabled=true;
   var r=await sb.from('site_themes').update({newyear_enabled:v,updated_at:new Date().toISOString()}).eq('site',site).select();b.disabled=false;
   var ok=!r.error&&r.data&&r.data.length;if(ok){b.setAttribute('aria-checked',v);if(site===SITE){try{localStorage.removeItem(CK)}catch(e){}apply(v)}}
   note.textContent=ok?'Сохранено: '+site:'Не сохранено. Проверьте права и миграцию 014.'};
 });
 function sync(){sb.from('site_themes').select('site,newyear_enabled').then(function(r){(r.data||[]).forEach(function(x){var b=box.querySelector('[aria-label="'+x.site+'"]');if(b)b.setAttribute('aria-checked',x.newyear_enabled)})})}
 sync();addEventListener('focus',sync);
}
load();if(SITE==='amoore-dev')panel();
addEventListener('focus',function(){load(true)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)load(true)});
reduce.addEventListener('change',function(){apply(on)});
glass();mount();var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(mount,120)}).observe(document.body,{childList:true,subtree:true});
new MutationObserver(function(){setTimeout(glass,50)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
})();


/* Сугробы с физикой и иней: смахиваются пальцем или курсором и нарастают снова.
   Скорость зависит от «Количества снега». Пределы: 9px сугроб, 200 летящих комков, 60 протёртых пятен. */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
function opt(k,d){try{var v=localStorage.getItem('pm:'+k);return v===null?d:+v}catch(e){return d}}
var cv,cx,W,H,piles=new Map(),bits=[],holes=[],frost=0,px=0,py=0,last=0;
function wait(){return 11000-opt('amount',60)*60}
function size(){var d=1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);grow()}
/* Ледяные узоры по краям: рисуются один раз на размер экрана. */
var ice;
function grow(){ice=document.createElement('canvas');ice.width=W;ice.height=H;var c=ice.getContext('2d');c.strokeStyle='rgba(225,242,255,.85)';c.lineCap='round';
 function branch(x,y,a,len,d){var X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;c.lineWidth=d*.45;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();if(d>1){branch(X,Y,a+(Math.random()-.5)*.4,len*.72,d-1);branch((x+X)/2,(y+Y)/2,a+1.05,len*.45,d-1);branch((x+X)/2,(y+Y)/2,a-1.05,len*.45,d-1)}}
 var n=Math.min(70,(W+H)/22|0);for(var i=0;i<n;i++){var s=i%4,q=Math.random(),x=s===0?0:s===1?W:q*W,y=s===2?0:s===3?H:q*H;branch(x,y,[0,Math.PI,Math.PI/2,-Math.PI/2][s]+(Math.random()-.5),8+Math.random()*14,4)}}
function sweep(x,y){var dx=Math.max(-30,Math.min(30,x-px)),dy=Math.max(-30,Math.min(30,y-py)),now=Date.now();px=x;py=y;
 piles.forEach(function(p){for(var i=0;i<p.h.length;i++){var X=p.x+i*4,Y=p.y-p.h[i]/2;if(p.h[i]>1&&Math.abs(X-x)<20&&Math.abs(Y-y)<24){if(bits.length<200)bits.push({age:0,x:X,y:Y,vx:dx*.18+Math.random()*2-1,vy:dy*.12-Math.random()*2,r:1+p.h[i]*.3});p.h[i]=0;p.t[i]=now}}});
 if(frost>.02){holes.push({x:x,y:y,t:now});if(holes.length>60)holes.shift()}}
addEventListener('touchstart',function(e){px=e.touches[0].clientX;py=e.touches[0].clientY;sweep(px,py)},{passive:true});
addEventListener('touchmove',function(e){sweep(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
addEventListener('mousemove',function(e){sweep(e.clientX,e.clientY)},{passive:true});
function frame(ts){requestAnimationFrame(frame);if(ts-last<32||document.hidden)return;last=ts;
 var live=document.querySelector('[data-decor]')&&opt('snow',1);
 if(!live){if(cv){cv.remove();cv=null;piles.clear();bits=[];holes=[];frost=0}return}
 if(!cv){cv=document.createElement('canvas');cv.id='amo-pile';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100vw;height:100%;pointer-events:none;z-index:65';document.body.appendChild(cv);cx=cv.getContext('2d');size()}
 if(W!==innerWidth||H!==innerHeight)size();
 var now=Date.now(),rate=opt('amount',60);cx.clearRect(0,0,W,H);
 if(opt('frost',1)&&!opt('perf',0)){frost=Math.min(.6,frost+rate/400000);cx.globalAlpha=frost;cx.drawImage(ice,0,0,W,H);cx.globalAlpha=1;
  holes=holes.filter(function(h){return now-h.t<wait()});cx.globalCompositeOperation='destination-out';holes.forEach(function(h){var g=cx.createRadialGradient(h.x,h.y,4,h.x,h.y,32);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(h.x-32,h.y-32,64,64)});cx.globalCompositeOperation='source-over'}
 var els=[],seen=new Set();
 cx.fillStyle=document.documentElement.getAttribute('data-theme')==='light'?'#c9dcf2':'#eef6ff';
 els.forEach(function(el){var r=el.getBoundingClientRect();if(r.height>r.width)return;var m=Math.min(r.width,r.height)*.36,n=Math.floor((r.width-2*m)/4);if(n<3)return;seen.add(el);
  var p=piles.get(el);if(!p||p.h.length!==n){p={h:new Array(n).fill(0),t:new Array(n).fill(0)};piles.set(el,p)}p.x=r.left+m;p.y=r.top+2;
  for(var k=0;k<1+rate/40;k++){var i=Math.random()*n|0;if(now-p.t[i]>wait())p.h[i]=Math.min(9,p.h[i]+.35)}
  for(var s=0;s<n-1;s++){var d=p.h[s]-p.h[s+1];if(Math.abs(d)>1.4){var q=(Math.abs(d)-1.4)*.25*Math.sign(d);p.h[s]-=q;p.h[s+1]+=q}}
  cx.beginPath();cx.moveTo(p.x,p.y);for(var j=0;j<n;j++){var v=(p.h[j]*2+(p.h[j-1]||0)+(p.h[j+1]||0))/4;cx.lineTo(p.x+j*4+2,p.y-v)}cx.lineTo(p.x+n*4,p.y);cx.fill()});
 piles.clear();
 bits=bits.filter(function(b){b.age++;b.vy=Math.min(9,b.vy+.32);b.vx=b.vx*.985+Math.sin(ts/700+b.y/35+b.r*9)*.07;b.x+=b.vx;b.y+=b.vy;cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.fill();var land=false;if(b.vy>0&&b.age>8)piles.forEach(function(p){var i=(b.x-p.x)/4|0;if(!land&&i>=0&&i<p.h.length&&Math.abs(b.y-(p.y-p.h[i]))<6){p.h[i]=Math.min(9,p.h[i]+b.r*.6);land=true}});return !land&&b.y<H+10})}
requestAnimationFrame(frame);
})();
/* Праздничные значки: слой поверх обычных, виден только при включённых украшениях. */
(function(){
var F=function(c,d){return '<path style="fill:'+c+';stroke:none" d="'+d+'"/>'},O=function(c,x,y,r){return '<circle style="fill:'+c+';stroke:none" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'};
var W='#fff',R='#e5484d',G='#2fa56b',Y='#ffd166';
var hat=function(t){return '<g transform="'+t+'">'+F(R,'M-5 0C-4-5 1-7 5-3L7 2 3.500 0z')+F(W,'M-6-.8h11a1.300 1.300 0 0 1 0 2.600h-11a1.300 1.300 0 0 1 0-2.600z')+O(W,7,2.4,1.7)+'</g>'};
var holly=function(x,y){return '<g transform="translate('+x+' '+y+')">'+F(G,'M0 0C-2-3-5-3-7-1c2 0 2 2 4 2s2 0 3-1zM0 0C1-3 4-5 6-4c-1 1 0 3-2 4s-3 0-4 0z')+O(R,-1,1,1.3)+O(R,1.4,1,1.3)+O(R,.2,-.9,1.3)+'</g>'};
var K={home:F(W,'M2.500 11 12 2.500 21.500 11l-2.300.3-1.400-1.500-1.500.8L12 6.300 7.700 10.600 6.200 9.800 4.800 11.300z')+'<circle style="fill:none;stroke:'+G+';stroke-width:1.500" cx="12" cy="14" r="2.200"/>'+O(R,12,11.8,1)+O(Y,7,19,.9)+O(R,12,20,.9)+O(G,17,19,.9),
news:holly(18,4),profile:hat('translate(12 4.500) scale(1.15)'),
find:F('#bfe3ff','M10.5 7.500h1v2l1.700-1 .5.9-1.700 1 1.700 1-.5.9-1.700-1v2h-1v-2l-1.700 1-.5-.9 1.700-1-1.700-1 .5-.9 1.700 1z'),
theme:hat('translate(17 4.500) rotate(20) scale(.8)'),
bell:F(R,'M12 3.500 7 1v5zM12 3.500 17 1v5z')+O(Y,12,3.5,1.6),
x:'',chat:hat('translate(12 3) scale(.95)'),
projects:hat('translate(17 5) rotate(18) scale(.75)'),templates:F(R,'M12 6 8 3.500v5zM12 6l4-2.500v5z')+O(Y,12,6,1.6),media:F(Y,'M17 2l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4z'),settings:F('#bfe3ff','M11.3 8h1.400v2.800l2.400-1.400.7 1.200-2.400 1.400 2.400 1.400-.7 1.200-2.400-1.400V16h-1.400v-2.800l-2.400 1.400-.7-1.200 2.400-1.400-2.400-1.400.7-1.200 2.400 1.400z'),
logs:holly(17,5),leads:F(G,'M5 7a7 7 0 0 1 14 0h-2a5 5 0 0 0-10 0z')+O(R,12,3,1.8)};
var A={'главная':'home',chat:'chat','чат':'chat',projects:'projects','проекты':'projects',templates:'templates','шаблоны':'templates',media:'media','медиатека':'media',settings:'settings','настройки':'settings',logs:'logs','логи':'logs',leads:'leads','заявки':'leads','дашборд':'logs','команда':'profile','новости':'news',dashboard:'logs','новости':'news','профиль':'profile',team:'profile',people:'profile','pill-search':'find',find:'find','search-toggle':'find','theme-toggle':'theme',theme:'theme',bell:'bell','bell-btn':'bell'};
var css=document.createElement('style');css.textContent='.ny-deco{display:none;pointer-events:none}html:not([data-decor]) .ny-deco{display:none!important}svg.ny-deco{position:absolute!important}.ny-garland{position:absolute!important;top:100%;left:22px;width:calc(100% - 44px)!important;height:auto!important;overflow:visible;pointer-events:none}.ny-garland ellipse{animation:ny-blink 2.6s ease-in-out infinite;filter:drop-shadow(0 0 4px currentColor)}@keyframes ny-blink{50%{opacity:.4}}@media(prefers-reduced-motion:reduce){.ny-garland ellipse{animation:none}}html[data-decor] g.ny-deco{display:inline}html[data-decor] svg.ny-deco{display:block!important;position:absolute;left:50%;top:50%;width:22px;height:22px;transform:translate(-50%,-50%);overflow:visible}svg:has(>g.ny-deco){overflow:visible!important}html[data-decor] svg:has(>g.ny-deco){scale:1.22}';var up='';for(var i=1;i<13;i++)up+=':not(#_'+i+')';
css.textContent+='html:not([data-decor]) .ny-deco'+up+'{display:none!important}html[data-decor] svg.ny-deco'+up+'{position:absolute!important;margin:0!important}.ny-row{padding-left:16px!important;padding-right:16px!important}';
document.head.appendChild(css);
function deco(){document.querySelectorAll('nav.amo-tabs>a,nav.amo-tabs>button,#theme,#bell,#find,#theme-toggle,#pill-search,#search-toggle,#bell-btn,.ux-bell').forEach(function(e){
 if(e.querySelector('.ny-deco'))return;var key=A[e.dataset.tab]||A[e.id]||(e.classList.contains('ux-bell')?'bell':A[e.textContent.replace(/[0-9]+/g,'').trim().toLowerCase()])||'x',v=key!=='theme'&&e.querySelector('svg'),n='http://www.w3.org/2000/svg';
 (v?[].slice.call(e.querySelectorAll('svg')):[e]).forEach(function(t){var h=document.createElementNS(n,v?'g':'svg');h.setAttribute('class','ny-deco');h.setAttribute('aria-hidden','true');h.innerHTML=K[key];
 if(!v){h.setAttribute('viewBox','0 0 24 24');if(getComputedStyle(e).position==='static')e.style.position='relative'}t.appendChild(h)})})}
var w=0;new MutationObserver(function(){if(!w)w=requestAnimationFrame(function(){w=0;deco()})}).observe(document.documentElement,{childList:true,subtree:true});deco();
})();

/* Таймер всегда в одной строке с верхней пилюлей: та же высота и центр */
(function(){
function al(){var c=document.querySelector('.ny-chip'),h=document.querySelector('.ux-bar');if(!c||!h)return;var r=h.getBoundingClientRect(),v=innerWidth>=768&&r.height>r.width,S=function(k,x){if(c.style.getPropertyValue(k)!==x)c.style.setProperty(k,x,'important')};S('position','fixed');S('margin','0');S('transform','none');S('bottom','auto');S('box-sizing','border-box');S('border-radius','9999px');S('font','700 11px/1.15 system-ui');S('white-space','pre-line');S('padding','2px 6px');S('left',v?r.left+'px':'auto');S('right',v?'auto':'8px');S('width',v?r.width+'px':'104px');S('top',(v?Math.min(r.bottom+8,innerHeight-50):r.top)+'px');S('height',(v?46:r.height)+'px');return;var c=document.querySelector('.ny-chip');if(!c||c.closest('.ux-tools'))return;var h=[].slice.call(document.querySelectorAll('.ux-topbar,.ux-bar,#app>header,#app>main>header')).filter(function(e){return e.offsetHeight>30})[0];if(!h)return;var r=h.getBoundingClientRect();if(r.top<0||r.top>160)return;
var S=function(k,v){if(c.style.getPropertyValue(k)!==v)c.style.setProperty(k,v,'important')};
if(innerWidth>=768&&r.height>r.width){ /* шапка стоит колонкой слева: таймер под ней, той же ширины */
 S('position','fixed');S('left',r.left+'px');S('width',r.width+'px');S('right','auto');S('top',Math.min(r.bottom+8,innerHeight-58)+'px');S('bottom','auto');S('height','50px');S('margin','0');S('transform','none');S('box-sizing','border-box');S('display','flex');S('align-items','center');S('justify-content','center');S('text-align','center');S('padding','0 2px');S('min-width','0');S('border-radius','20px');S('white-space','pre-line');S('font-size',r.width<80?'10px':'12px');S('line-height','1.35');return}
S('white-space','nowrap');S('line-height','1.2');S('width','auto');
S('position','fixed');S('top',r.top+'px');S('height',r.height+'px');S('right','8px');S('left','auto');S('bottom','auto');S('margin','0');S('transform','none');S('box-sizing','border-box');S('display','flex');S('align-items','center');S('border-radius','999px');S('padding','0 8px');S('width','auto');S('min-width','0');S('font-size','12px');S('font-variant-numeric','tabular-nums');S('white-space','nowrap')}
setInterval(al,300);addEventListener('resize',al);addEventListener('scroll',al,{capture:true,passive:true});
})();
