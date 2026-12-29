/* Новогодний слой экосистемы: флаг site_themes, снег; в amoore Core — переключатели. */
(function(){
var me=document.currentScript,SITE=me.dataset.site,URL_='https://wogouiecoigzmxqccnsk.supabase.co',KEY='sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q',CK='ny:'+SITE,cv,raf,last=0,on=false,amount=0;
function get(k,d){try{var v=localStorage.getItem('pm:'+k);return v===null?d:+v}catch(e){return d}}
function set(k,v){try{localStorage.setItem('pm:'+k,v)}catch(e){}}
var reduce=matchMedia('(prefers-reduced-motion:reduce)');
var css=document.createElement('style');
css.textContent='html[data-decor] header::after{content:"❄";opacity:.45;font-size:12px;margin-left:4px;pointer-events:none}.ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}.ny-row{display:flex;justify-content:space-between;align-items:center;min-height:44px}.ny-sw{width:52px;height:32px;border:0;border-radius:16px;background:#8884;position:relative;cursor:pointer}.ny-sw:after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#ff3b30;transition:transform .18s cubic-bezier(.2,.8,.2,1)}.ny-sw[aria-checked=true]:after{transform:translateX(20px);background:#34c759}';
document.head.appendChild(css);
function stop(){cancelAnimationFrame(raf);if(cv){cv.remove();cv=null}}
function start(){
 if(cv||reduce.matches||!get('snow',1))return;
 amount=get('amount',60);
 cv=document.createElement('canvas');cv.className='ny-snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
 var cx=cv.getContext('2d'),f=Array.from({length:amount},function(){return{x:Math.random(),y:Math.random(),r:1+Math.random()*2}});
 (function draw(t){
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle='rgba(170,200,240,.7)';
  f.forEach(function(p){p.y=(p.y+p.r/2500)%1;cx.beginPath();cx.arc(p.x*cv.width+Math.sin((t||0)/1500+p.r*9)*12,p.y*cv.height,p.r,0,7);cx.fill()});
  raf=requestAnimationFrame(draw)})();
}
function apply(v){
 on=v;var d=document.documentElement;stop();
 if(v){d.dataset.newyear='on';start()}else delete d.dataset.newyear;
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
  var box=document.createElement('section');box.className='pm-card';box.innerHTML='<h3>Оформление</h3>';h.appendChild(box);
  range(box,'Liquid Glass','glass',0,100,60,glass);range(box,'Размер текста','text',90,125,100,glass);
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

/* Пилюля навигации: зажал и тянешь, капсула идёт за пальцем (как в Telegram). */
(function(){
var st=document.createElement('style');st.textContent='nav:has(>i),.ux-nav{touch-action:none;user-select:none;-webkit-user-select:none;transition:scale .25s cubic-bezier(.2,.8,.2,1)}.pm-drag{scale:1.05}.pm-drag>i,.pm-drag>.ux-nav-ind{scale:1.12;transition:scale .2s!important;background-color:#8886}';document.head.appendChild(st);
var d=null,mute=0;
addEventListener('pointerdown',function(e){var n=e.target.closest&&e.target.closest('nav:has(>i),.ux-nav'),ind=n&&n.querySelector(':scope>i,:scope>.ux-nav-ind');if(!ind)return;var r=n.getBoundingClientRect();d={n:n,i:ind,x:e.clientX,y:e.clientY,v:r.height>r.width,on:false}});
addEventListener('pointermove',function(e){if(!d)return;var p=d.v?e.clientY:e.clientX,s=d.v?d.y:d.x;
 if(!d.on){if(Math.abs(p-s)<8)return;d.on=true;var a=d.i.getBoundingClientRect(),b=d.n.getBoundingClientRect();d.c=d.v?a.top+a.height/2:a.left+a.width/2;d.min=(d.v?b.top+a.height/2:b.left+a.width/2)-d.c;d.max=(d.v?b.bottom-a.height/2:b.right-a.width/2)-d.c;d.n.classList.add('pm-drag')}
 var o=Math.max(d.min,Math.min(d.max,p-d.c));d.i.style.translate=d.v?'0 '+o+'px':o+'px 0'});
function end(e){if(!d)return;var c=d;d=null;if(!c.on)return;c.n.classList.remove('pm-drag');
 var list=[].filter.call(c.n.querySelectorAll('button,a'),function(x){return x.offsetWidth}),p=c.v?e.clientY:e.clientX,best,gap=1e9;
 list.forEach(function(x){var r=x.getBoundingClientRect(),g=Math.abs(p-(c.v?r.top+r.height/2:r.left+r.width/2));if(g<gap){gap=g;best=x}});
 c.i.style.translate='';if(best&&e.type==='pointerup'){mute=0;best.click();mute=Date.now()}}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
addEventListener('click',function(e){if(e.isTrusted&&Date.now()-mute<60){e.stopPropagation();e.preventDefault()}},true);
})();
