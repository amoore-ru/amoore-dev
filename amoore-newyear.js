/* Новогодний слой экосистемы: флаг site_themes, снег; в amoore Core — переключатели. */
(function(){
var me=document.currentScript,SITE=me.dataset.site,URL_='https://wogouiecoigzmxqccnsk.supabase.co',KEY='sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q',CK='ny:'+SITE,cv,raf,last=0,on=false,amount=0;
function get(k,d){try{var v=localStorage.getItem('pm:'+k);return v===null?d:+v}catch(e){return d}}
function set(k,v){try{localStorage.setItem('pm:'+k,v)}catch(e){}}
var reduce=matchMedia('(prefers-reduced-motion:reduce)');
var css=document.createElement('style');
css.textContent='.ny-chip[hidden]{display:none!important}.ny-chip.ny-corner{position:fixed!important;inset:auto calc(16px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) auto!important;transform:none!important;padding:8px 12px!important;font-size:13px!important;z-index:60}body:has(#app) .ny-chip.ny-corner{bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}.ny-chip{position:absolute;left:44%;top:50%;transform:translate(-50%,-50%);z-index:2;white-space:nowrap;padding:7px 10px;border-radius:999px;border:1px solid #d4af3788;background:rgba(20,20,20,.86);color:#ffe7a3;font:700 12px/1.2 system-ui;font-variant-numeric:tabular-nums;cursor:pointer}@media(min-width:768px){.ux-bar>.ny-chip{position:static;transform:none;padding:6px;font-size:11px}}:root[data-theme=light] body .amoore-banner-text{color:#6b5310!important;opacity:1!important}.ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}.ny-row{display:flex;justify-content:space-between;align-items:center;min-height:44px}.ny-sw{width:52px;height:32px;border:0;border-radius:16px;background:#8884;position:relative;cursor:pointer}.ny-sw:after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#ff3b30;transition:transform .18s cubic-bezier(.2,.8,.2,1)}.ny-sw[aria-checked=true]:after{transform:translateX(20px);background:#34c759}';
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
 function draw(t){if(!cv)return;raf=requestAnimationFrame(draw);if(t>read){read=t+400;snow=get('snow',1);decor=get('decor',1);var am=+get('amount',60);f.n=snow?am*2|0:0;
   /* Чем меньше снега, тем выше частота кадров. */ gap=!f.n?0:am>60?32:15}
  if(t-prev<gap)return;var k60=Math.min(4,(t-(last||t))/16.7);prev=last=t;
  var d=devicePixelRatio||1,light=document.documentElement.dataset.theme==='light';W=innerWidth;H=innerHeight;
  if(cv.width!==W*d|0||cv.height!==H*d|0){cv.width=W*d;cv.height=H*d}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
  var ink=light?'rgba(110,145,195,':'rgba(255,255,255,';
  f.slice(0,f.n).forEach(function(p){p.y=(p.y+(.0004+p.z*.0013)*k60)%1;p.a+=.012*k60;var x=p.x*W+Math.sin(p.a)*18*p.z,y=p.y*H,r=1+p.z*2.4;c.fillStyle=c.strokeStyle=ink+(.35+p.z*.5)+')';
   if(p.big){c.lineWidth=1.2;c.beginPath();for(var k=0;k<3;k++){var a=p.a*.5+k*1.047,l=r*2.4;c.moveTo(x-Math.cos(a)*l,y-Math.sin(a)*l);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}c.stroke()}else{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}});
  if(decor){var h=document.querySelector('.ux-bar,#app header'),r=h&&h.getBoundingClientRect(),X=0,Y=0,L=W;
   if(r&&r.width&&r.width>r.height){X=r.left+22;L=r.width-44;Y=r.bottom-2}else if(r&&r.width){X=r.right+8;L=W-X-8}
   var n=Math.max(2,Math.round(L/130));c.lineWidth=1.5;c.strokeStyle='#8a7744';
   for(var s=0;s<n;s++){var x0=X+s*L/n,w=L/n;c.beginPath();c.moveTo(x0,Y);c.quadraticCurveTo(x0+w/2,Y+22,x0+w,Y);c.stroke();
    for(var b=1;b<5;b++){var u=b/5,bx=x0+w*u,by=Y+44*u*(1-u)+5,col=COL[(s*4+b)%4],g=.55+.45*Math.sin(t/420+s*2+b*1.7);
     c.globalAlpha=g*.28;c.fillStyle=col;c.beginPath();c.arc(bx,by,11,0,TAU);c.fill();c.globalAlpha=.45+g*.55;c.beginPath();c.ellipse(bx,by,3.2,5,0,0,TAU);c.fill();c.globalAlpha=1}}
   if(new Date().getMonth()===0&&t>next){next=t+5000;cv.burst()}}
  sp=sp.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.vx*=.98;p.t-=.025;if(p.t<=0)return false;c.globalAlpha=p.t;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2,0,TAU);c.fill();c.globalAlpha=1;return true});
 }
 raf=requestAnimationFrame(draw);
}
var chip,tick;
function countdown(v){
 clearInterval(tick);if(chip){chip.remove();chip=null}if(!v)return;
 chip=document.createElement('button');chip.type='button';chip.className='ny-chip';var host=document.querySelector('.ux-bar,#app header')||document.body;
 if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(chip);
 chip.onclick=function(){if(cv&&cv.burst)cv.burst()};
 function up(){var wide=innerWidth>=768,box=wide?document.body:host;if(chip.parentNode!==box)box.appendChild(chip);chip.classList.toggle('ny-corner',wide);var n=new Date();if(n.getMonth()===0){chip.textContent='🎄 С Новым годом!';return}var s=(new Date(n.getFullYear()+1,0,1)-n)/1000|0,p=function(x){return String(x).padStart(2,'0')};chip.textContent='🎄 '+(s/86400|0)+' д '+p(s/3600%24|0)+':'+p(s/60%60|0)+':'+p(s%60)}
 up();tick=setInterval(up,1000);
}
function apply(v){
 on=v;var d=document.documentElement;stop();
 if(v){d.dataset.newyear='on';start()}else delete d.dataset.newyear;
 countdown(v&&get('decor',1));
 d.toggleAttribute('data-decor',!!(v&&get('decor',1)));
 document.querySelectorAll('.pm-card').forEach(function(x){x.remove()});mount();
}
function glass(){
 var d=document.documentElement,g=get('glass',60);
 
 d.style.setProperty('--pm-alpha',(96-g*0.4)+'%');d.style.setProperty('--nx-glass-blur',Math.round(g*0.3)+'px');d.style.setProperty('--pm-zoom',get('text',100)/100);
}
function row(box,label,input){var l=document.createElement('label');l.className='ny-row';l.textContent=label;l.appendChild(input);box.appendChild(l);return input}
function range(box,label,key,min,max,def,done){var i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.value=get(key,def);i.oninput=function(){set(key,i.value);done()};row(box,label,i)}
function toggle(box,label,key){var b=document.createElement('button');b.type='button';b.className='ny-sw';b.setAttribute('role','switch');b.setAttribute('aria-label',label);b.setAttribute('aria-checked',!!get(key,1));b.onclick=function(){set(key,get(key,1)?0:1);apply(on)};row(box,label,b)}
function mount(){
 var tab=document.querySelector('.aid-tabs button.on[data-tab=system]'),hosts=[tab&&tab.closest('.aid-card').querySelector('.aid-body'),document.querySelector('#view-settings .settings-stack')||document.querySelector('#view-settings .settings-content'),document.querySelector('.pane[data-tab=system]')];
 hosts.forEach(function(h){
  if(!h||h.querySelector(':scope>.pm-card'))return;
  var own=!!h.closest('.aid-card');if(own&&!on)return;
  var box=document.createElement('section');box.className='pm-card';box.innerHTML=own?'<h3>Новый год</h3>':'<h3>Оформление</h3>';h.appendChild(box);
  if(!own){range(box,'Liquid Glass','glass',0,100,60,glass);range(box,'Размер текста','text',90,125,100,glass)}
  if(!on)return;
  toggle(box,'Снег','snow');range(box,'Количество снега','amount',10,150,60,function(){stop();if(on)start()});toggle(box,'Новогодние украшения','decor');
 });
}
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

