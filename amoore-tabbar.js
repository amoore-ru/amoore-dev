/* Панель вкладок в духе Telegram: овальная капсула, равные зоны, значок и подпись. */
(function(){
var P={projects:'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',templates:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',media:'M3 4h18v16H3zm2 14h14l-5-7-4 5-2-2z',settings:'M3 5h11v2H3zM16 3h3v6h-3zM3 17h4v2H3zM9 15h3v6H9zM14 17h7v2h-7zM3 11h13v2H3z',dashboard:'M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z',logs:'M4 5h16v2H4zM4 11h16v2H4zM4 17h10v2H4z',team:'M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm9 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM1 20c0-4 3-6 7-6s7 2 7 6zm15 0c0-2-.5-3.5-1.500-5 4-1 8.500 1 8.500 5z',leads:'M3 5h18v14H3zm2 3 7 5 7-5z',home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',chat:'M12 3c5 0 9 3.400 9 7.600s-4 7.600-9 7.600c-1 0-2-.1-2.900-.4L4 20l1.300-3.800C3.900 14.800 3 12.800 3 10.600 3 6.400 7 3 12 3z',news:'M5 3h14a1 1 0 0 1 1 1v17H4V4a1 1 0 0 1 1-1zm3 4v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z',profile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm0 14c-2.400 0-4.500-1-6-2.700 1.200-1.800 3.500-2.800 6-2.800s4.800 1 6 2.800C16.500 19 14.400 20 12 20z'};
var N='html body nav.amo-tabs:not(#_):not(#__)',I=N+'>.amo-ind',T=N+'>a,'+N+'>button';


function init(){var h=document.querySelector('#app>main>header,#app>header');if(h){['theme','bell','find'].forEach(function(i){var x=h.querySelector('#'+i);if(x)h.appendChild(x)})}document.querySelectorAll('nav.ux-nav,#app>nav').forEach(function(n){
 var list=[].slice.call(n.querySelectorAll(':scope>a,:scope>button'));
 function key(x){return x.dataset.spaTab||x.dataset.tab}
 function k(x){return Object.values(x.dataset).filter(function(v){return P[v]})[0]}
 if(list.length<3||!list.every(k))return;
 list.forEach(function(x){x.draggable=false;[].slice.call(x.childNodes).forEach(function(c){if(c.nodeType===3&&c.textContent.trim()){var l=document.createElement('span');l.className='amo-l';l.textContent=c.textContent.trim();x.replaceChild(l,c)}else if(c.nodeName==='svg')c.remove()});
 x.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+P[k(x)]+'"/></svg>')});
 n.style.setProperty('--n',list.length);
 n.classList.add('amo-tabs');dispatchEvent(new Event('resize'))})}
function shell(){
 var bar=document.querySelector('.ux-bar'),tools=bar&&bar.querySelector('.ux-tools'),find=document.querySelector('#pill-search,#search-toggle');
 if(!tools||!find||!document.querySelector('nav.amo-tabs'))return;
 [document.getElementById('theme-toggle'),tools.querySelector('.ux-bell'),find].forEach(function(x){if(x)tools.appendChild(x)});
 var S='html body.amo-shell';
 
 document.body.classList.add('amo-shell');dispatchEvent(new Event('resize'))}
var go=init;init=function(){go();shell()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Своя подложка: положение считается по номеру вкладки, поэтому не съезжает и не застревает. */
(function(){
var N='html body nav.amo-tabs:not(#_):not(#__)';


function wire(n){
 if(n.amo)return;n.amo=1;var b=document.createElement('b');b.className='amo-ind';n.appendChild(b);
 var list=[].slice.call(n.querySelectorAll(':scope>a,:scope>button')),d=null,mute=0;
 function sync(){if(d&&d.on)return;var i=list.findIndex(function(x){return x.matches('.active,[aria-current=page],[aria-selected=true]')});b.style.opacity=i<0?0:1;if(i>=0)n.style.setProperty('--x',i)}
 new MutationObserver(sync).observe(n,{subtree:true,attributes:true,attributeFilter:['class','aria-current','aria-selected']});sync();
 function at(e){var r=n.getBoundingClientRect(),v=innerWidth>=768;if(v)return Math.max(0,Math.min(list.length-1,(e.clientY-r.top-34)/60));var len=(v?r.height:r.width)-8,p=((v?e.clientY-r.top:e.clientX-r.left)-4)/len*list.length-.5;return Math.max(0,Math.min(list.length-1,p))}
 list.forEach(function(x){var s=x.textContent.trim();if(!x.title&&s)x.title=s;if(!x.getAttribute('aria-label')&&s)x.setAttribute('aria-label',s)});
 var tm;n.addEventListener('pointerdown',function(e){d={x:e.clientX,y:e.clientY,on:false};clearTimeout(tm);n.classList.add('amo-tap')});
 n.addEventListener('pointermove',function(e){if(!d||(!e.buttons&&e.pointerType==='mouse'))return;
  if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.on=true;n.classList.add('amo-drag');n.setPointerCapture(e.pointerId)}
  var p=at(e);n.style.setProperty('--x',p);list.forEach(function(x,i){x.classList.toggle('amo-hover',i===Math.round(p))})});
 function end(e){if(!d)return;tm=setTimeout(function(){n.classList.remove('amo-tap')},d.on?0:520);var was=d.on,i=Math.round(at(e));d=null;n.classList.remove('amo-drag');list.forEach(function(x){x.classList.remove('amo-hover')});
  if(was&&e.type==='pointerup'){mute=0;list[i].click();mute=Date.now()}setTimeout(sync,30)}
 n.addEventListener('pointerup',end);n.addEventListener('pointercancel',end);n.addEventListener('lostpointercapture',function(e){if(e.target===n)end(e)});
 n.addEventListener('click',function(e){if(e.isTrusted&&Date.now()-mute<300){e.preventDefault();e.stopPropagation()}},true);
}
function scan(){document.querySelectorAll('nav.amo-tabs').forEach(wire)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
})();
/* Два размера на все устройства: портрет и широкий экран. Всё овальное, без растягивания и пустот.
   Порядок в верхней пилюле: лого, версия, тема, уведомления, поиск. */
(function(){
var V='html body nav.amo-tabs:not(#_):not(#__):not(#___)',
Q=':is(html body.amo-shell .ux-bar,html body #app>header,html body #app>main>header)',H='html body #app header',
I=Q+' :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell,.ux-left>:not(.ux-name,.ux-group),.ava,.amo-chip,#theme,#bell,#find)';


function chip(){var a=document.querySelector('#app header>.ava');var f=document.getElementById('find');if(a&&f)a.parentNode.appendChild(f);if(a&&!document.querySelector('.amo-chip')){var s=document.createElement('span');s.className='amo-chip';s.textContent='v7';a.after(s)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',chip);else chip();
})();
/* Статика, жидкое стекло, без авто-зума на iOS. */
(function(){
var V='html body nav.amo-tabs:not(#_):not(#__):not(#___):not(#_4)',A=V+':is(.amo-tap,.amo-drag)',E='cubic-bezier(.22,1,.36,1)';



document.addEventListener('click',function(e){var y=e.target.closest&&e.target.closest('.ny-chip');if(!y)return;y.classList.remove('ny-wobble');void y.offsetWidth;y.classList.add('ny-wobble')});
})();
/* Стекло по настройке, мягкая аберрация только в движении, ряды без прокрутки, таймер слева снизу. */
(function(){
var V='html body nav.amo-tabs:not(#_):not(#__):not(#___):not(#_4):not(#_5)',K='var(--glass-k,.5)',
B=':is('+V+',html body.amo-shell .ux-bar:not(#_6)::before,html body #app header:not(#_6):not(#_6b),html body .ny-chip:not(#_):not(#_6))',
I='html body :is(.ux-bar,#app header) :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell,#theme,#bell,#find):not(#_6)',
T='html body :is(.aid-tabs,.chip-tabs,.theme-seg,.ulog-seg,.h-seg):not(#_6)',
glass=function(sel,rgb){return sel+'{background:rgba('+rgb+',calc(.3 + '+K+' * .68))!important;-webkit-backdrop-filter:blur(calc(22px - '+K+' * 14px)) saturate(1.6)!important;backdrop-filter:blur(calc(22px - '+K+' * 14px)) saturate(1.6)!important}'},
parts=[V,'html body.amo-shell .ux-bar:not(#_6)::before','html body #app header:not(#_6):not(#_6b)','html body .ny-chip:not(#_):not(#_6)'],s='';
parts.forEach(function(p){});


function mv(on){return function(e){var t=e.target;if(t.classList&&t.classList.contains('amo-ind')&&e.propertyName==='translate')t.parentNode.classList.toggle('amo-move',on)}}
document.addEventListener('transitionrun',mv(true));document.addEventListener('transitionend',mv(false));document.addEventListener('transitioncancel',mv(false));
setInterval(function(){var t=document.getElementById('ta'),y=document.querySelector('.ny-chip.ny-corner');if(t&&y&&t.offsetHeight)y.style.setProperty('--ny-b',Math.max(8,innerHeight-t.getBoundingClientRect().bottom)+'px');
 document.querySelectorAll('h1,h2,h3,span,p,small,div.eyebrow').forEach(function(x){if(!x.children.length&&/amoore/i.test(x.textContent)&&getComputedStyle(x).textTransform!=='none')x.style.textTransform='none'})},1000);
})();
/* Аберрация следует за пальцем; профиль — списком, как в настройках Telegram. */
(function(){
var V='html body nav.amo-tabs:not(#_):not(#__):not(#___):not(#_4):not(#_5):not(#_9)',C='html body .profile-host .aid-card:not(#_):not(#_6):not(#_8)',T=C+'>.aid-tabs',B=T+'>button',
s=V+'.amo-drag>.amo-ind{scale:calc(1.14 + var(--a,0) * .035) calc(1.28 - var(--a,0) * .02)!important;box-shadow:inset calc(2px + var(--v,0) * 1px) 0 3px -1px rgba(255,45,85,.8),inset calc(-2px + var(--v,0) * 1px) 0 3px -1px rgba(10,132,255,.8),inset 0 2px 3px -1px rgba(48,209,88,.45),inset 0 -2px 3px -1px rgba(255,214,10,.45),inset 0 0 10px rgba(255,255,255,.2),calc(var(--v,0) * -1.5px) 0 7px -3px rgba(255,45,85,.6),calc(var(--v,0) * 1.5px) 0 7px -3px rgba(10,132,255,.6)!important}'
+C+'{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;--tg:#1c1c1e;--tgf:#fff}html[data-theme=light] body .profile-host .aid-card:not(#_):not(#_6):not(#_8){--tg:#f2f2f7;--tgf:#000}'
+T+'{display:flex!important;flex-direction:column!important;gap:0!important;padding:0!important;margin:12px 0!important;height:auto!important;border:0!important;border-radius:22px!important;background:var(--tg)!important;overflow:hidden!important}'
+B+'{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:14px!important;flex:none!important;width:100%!important;min-height:54px!important;margin:0!important;padding:0 16px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:var(--tgf)!important;font-size:16px!important;font-weight:500!important}'
+B+'+button{border-top:1px solid rgba(128,128,128,.2)!important}'
+B+'::before{content:"";flex:none;width:30px;height:30px;border-radius:8px;background:var(--i) center/20px no-repeat,var(--k)}'
+B+'::after{content:"›";margin-left:auto;font-size:22px;opacity:.4}'
+C+':not(.tg-sub)>.aid-body{display:none!important}'+C+'.tg-sub>.aid-tabs{display:none!important}'
+'.tg-back{display:block;margin:4px 0 12px;padding:10px 16px;min-height:44px;border:0;border-radius:999px;background:rgba(128,128,128,.16);color:inherit;font:600 15px system-ui}',
ic=['<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>','<path d="M4 5h16v11H9l-5 4z"/>','<path d="M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z"/>','<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'],
col=['#8e8e93','#ff5e57','#3ea6f2','#f5a623','#34c759'];
ic.forEach(function(p,i){});


function open(card,name){card.classList.add('tg-sub');var b=card.querySelector('.tg-back');if(!b){b=document.createElement('button');b.type='button';b.className='tg-back';b.onclick=function(){card.classList.remove('tg-sub');b.remove()};card.prepend(b)}b.textContent='‹ '+name}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.profile-host .aid-tabs>button');if(t){open(t.closest('.aid-card'),t.textContent.trim());return}
 if(e.target.closest&&e.target.closest('nav.amo-tabs [data-tab=profile]'))document.querySelectorAll('.tg-sub').forEach(function(x){x.classList.remove('tg-sub');var b=x.querySelector('.tg-back');if(b)b.remove()})});
function deep(n){if(!/^#profile\/./.test(location.hash))return;var k=document.querySelector('.profile-host .aid-card'),on=k&&k.querySelector('.aid-tabs>button.on');if(on)open(k,on.textContent.trim());else if(n<20)setTimeout(function(){deep(n+1)},300)}
addEventListener('hashchange',function(){setTimeout(function(){deep(0)},100)});deep(0);
var lx=null;document.addEventListener('pointermove',function(e){var n=e.target.closest&&e.target.closest('nav.amo-drag');if(!n)return;var q=innerWidth>=768?e.clientY:e.clientX,v=lx===null?0:Math.max(-4,Math.min(4,(q-lx)/3));lx=q;n.style.setProperty('--v',v.toFixed(2));n.style.setProperty('--a',Math.abs(v).toFixed(2))},{passive:true});
document.addEventListener('pointerup',function(){lx=null;document.querySelectorAll('nav.amo-tabs').forEach(function(n){n.style.removeProperty('--v');n.style.removeProperty('--a')})});
})();
/* Единая сетка. Телефон: верхний ряд, нижняя панель и контент одной ширины (--fw). Широкий: колонки по 80px. */
(function(){
var X=':not(#_):not(#_2):not(#_3):not(#_4):not(#_5):not(#_6)',
P='html body :is(.ux-bar,#app>header,#app>main>header)'+X,
I='html body :is(.ux-bar,#app header) :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell,.ux-left>:not(.ux-name,.ux-group),.ava,.amo-chip,#theme,#bell,#find)'+X,
V='html body nav.amo-tabs'+X,Y='html body .ny-chip'+X,E='env(safe-area-inset-left,0px)',T='env(safe-area-inset-top,0px)';


})();
