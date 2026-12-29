/* Панель вкладок в духе Telegram: овальная капсула, равные зоны, значок и подпись. */
(function(){
var P={projects:'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',templates:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',media:'M3 4h18v16H3zm2 14h14l-5-7-4 5-2-2z',settings:'M3 5h11v2H3zM16 3h3v6h-3zM3 17h4v2H3zM9 15h3v6H9zM14 17h7v2h-7zM3 11h13v2H3z',dashboard:'M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z',logs:'M4 5h16v2H4zM4 11h16v2H4zM4 17h10v2H4z',team:'M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm9 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM1 20c0-4 3-6 7-6s7 2 7 6zm15 0c0-2-.5-3.5-1.500-5 4-1 8.500 1 8.500 5z',leads:'M3 5h18v14H3zm2 3 7 5 7-5z',home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',chat:'M12 3c5 0 9 3.400 9 7.600s-4 7.600-9 7.600c-1 0-2-.1-2.900-.4L4 20l1.300-3.800C3.900 14.800 3 12.800 3 10.600 3 6.400 7 3 12 3z',news:'M5 3h14a1 1 0 0 1 1 1v17H4V4a1 1 0 0 1 1-1zm3 4v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z',profile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm0 14c-2.400 0-4.500-1-6-2.700 1.200-1.800 3.500-2.800 6-2.800s4.800 1 6 2.800C16.500 19 14.400 20 12 20z'};
var N='html body nav.amo-tabs:not(#_):not(#__)',I=N+'>.amo-ind',T=N+'>a,'+N+'>button';
var st=document.createElement('style');st.textContent=
N+'{display:grid!important;grid-auto-flow:column;grid-template:64px/repeat(var(--n,3),minmax(0,1fr))!important;gap:0!important;padding:4px!important;height:auto!important;width:auto;border-radius:999px!important;overflow:visible!important;touch-action:none;user-select:none;-webkit-user-select:none;background:rgba(32,32,34,.78)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 8px 32px rgba(0,0,0,.28)!important;-webkit-backdrop-filter:blur(24px) saturate(1.8)!important;backdrop-filter:blur(24px) saturate(1.8)!important;color:#fff}'
+':root[data-theme=light] body nav.amo-tabs:not(#_):not(#__){background:rgba(255,255,255,.82)!important;border-color:rgba(0,0,0,.08)!important;color:#111}'
+N+'::before,'+N+'::after{content:none!important}'
+T+'{position:relative!important;z-index:1;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%!important;height:64px!important;min-width:0;margin:0!important;padding:0!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;color:inherit!important;font-size:10px!important;font-weight:600;line-height:14px;text-decoration:none}'
+'html body nav.amo-tabs:not(#_):not(#__)>*::before,html body nav.amo-tabs:not(#_):not(#__)>a::after,html body nav.amo-tabs:not(#_):not(#__)>button::after{content:none!important}'
+N+' .amo-l{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block!important;position:static!important;opacity:1!important;visibility:visible!important;width:auto!important;height:auto!important;clip:auto!important;clip-path:none!important;margin:0!important;font-size:11px!important;color:inherit!important;transform:none!important}'
+'html body nav.amo-tabs:not(#_):not(#__)>* svg{width:26px;height:26px;fill:currentColor;flex:none;transition:transform .2s}'
+N+'>[aria-current=page],'+N+'>.active,'+N+'>.amo-hover{color:#d4af37!important}'
+':root[data-theme=light] body nav.amo-tabs:not(#_):not(#__)>[aria-current=page],:root[data-theme=light] body nav.amo-tabs:not(#_):not(#__)>.active,:root[data-theme=light] body nav.amo-tabs:not(#_):not(#__)>.amo-hover{color:#8a6a10!important}'
+I+'{border-radius:999px!important;background:rgba(128,128,128,.24)!important;box-shadow:none!important;z-index:0;transition:transform .38s cubic-bezier(.3,1.2,.4,1),width .3s,scale .25s}'
+N+'>i{top:4px!important;bottom:4px!important;left:4px!important;right:auto!important;height:auto!important;width:calc((100% - 8px)/3)!important}'
+N+'.pm-drag>i,'+N+'.pm-drag>.ux-nav-ind{scale:1.08 1.22;transition:scale .2s!important;background:rgba(128,128,128,.18)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35),0 4px 18px rgba(0,0,0,.25)!important}'
+N+'.pm-drag>.amo-hover svg{transform:scale(1.14)}'
+N+'.pm-drag>:not(.amo-hover){color:inherit!important}'
+'@media(min-width:768px){'+N+'{grid-auto-flow:row;grid-template:repeat(var(--n,3),64px)/86px!important}'+N+'>i{width:auto!important;right:4px!important;bottom:auto!important;height:64px!important;transform:translateY(calc(var(--i,0)*100%))!important}}';
document.head.appendChild(st);
function init(){var h=document.querySelector('#app>main>header,#app>header');if(h){['find','theme','bell'].forEach(function(i){var x=h.querySelector('#'+i);if(x)h.appendChild(x)})}document.querySelectorAll('nav.ux-nav,#app>nav').forEach(function(n){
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
 [find,document.getElementById('theme-toggle'),tools.querySelector('.ux-bell')].forEach(function(x){if(x)tools.appendChild(x)});
 var S='html body.amo-shell',c=document.createElement('style');
 c.textContent=S+'{padding:calc(80px + env(safe-area-inset-top,0px)) 0 calc(104px + env(safe-area-inset-bottom,0px))!important}'
 +S+' .ux-topbar{position:static!important;background:none!important;border:0!important;transform:none!important;backdrop-filter:none!important;padding:0!important;height:0!important;min-height:0!important}'
 +S+' .ux-panel{display:contents!important}'
 +S+' .ux-bar{position:fixed!important;z-index:60;top:calc(8px + env(safe-area-inset-top,0px))!important;left:8px!important;right:8px!important;bottom:auto!important;width:auto!important;max-width:none!important;height:60px!important;margin:0!important;padding:0 8px!important;display:flex!important;flex-direction:row!important;align-items:center;justify-content:space-between;transform:none!important;background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}'
 +S+' .ux-bar::before{content:""!important;display:block!important;position:absolute!important;inset:0!important;width:auto!important;height:auto!important;z-index:-1;border-radius:999px!important;background:rgba(127,127,127,.14)!important;border:1px solid rgba(127,127,127,.28);backdrop-filter:blur(24px) saturate(1.8)!important;-webkit-backdrop-filter:blur(24px) saturate(1.8)!important}'
 +S+' .ux-left,'+S+' .ux-tools{display:flex!important;align-items:center;gap:8px;margin:0!important;padding:0!important;position:static!important;background:none!important;border:0!important;box-shadow:none!important}'
 +S+' .ux-tools .ux-icon-btn{width:44px!important;height:44px!important}'
 +S+' .ux-name,'+S+' .ux-group{display:none!important}'
 +S+' #pill-search,'+S+' #search-toggle{position:static!important;width:44px!important;height:44px!important;min-width:44px;margin:0!important;padding:0!important;border-radius:999px!important;display:grid!important;place-items:center;box-shadow:none!important;background:none!important}'
 +S+' nav.amo-tabs:not(#_):not(#__){position:fixed!important;z-index:60;left:8px!important;right:8px!important;top:auto!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:560px;margin:0 auto!important;transform:none!important;translate:none!important}'
 +'@media(min-width:768px){'+S+'{padding:0 102px!important}'
 +S+' nav.amo-tabs .ux-count,'+S+' nav.amo-tabs .ux-badge{position:absolute!important;top:6px;right:12px}'
 +S+' .ux-bar{top:14px!important;bottom:14px!important;left:14px!important;right:auto!important;width:64px!important;height:calc(100vh - 28px)!important;max-height:none!important;box-sizing:border-box;flex-direction:column!important;justify-content:flex-start;gap:8px;padding:10px 0!important}'
 +S+' .ux-bar::before{border-radius:32px!important}'
 +S+' .ux-left,'+S+' .ux-tools{flex-direction:column!important}'
 +S+' nav.amo-tabs:not(#_):not(#__){left:auto!important;right:14px!important;top:50%!important;bottom:auto!important;width:86px!important;margin:0!important;translate:0 -50%!important}}';
 document.head.appendChild(c);document.body.classList.add('amo-shell');dispatchEvent(new Event('resize'))}
var go=init;init=function(){go();shell()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Своя подложка: положение считается по номеру вкладки, поэтому не съезжает и не застревает. */
(function(){
var N='html body nav.amo-tabs:not(#_):not(#__)',c=document.createElement('style');
c.textContent=N+'>i:not(.amo-ind),'+N+'>.ux-nav-ind{display:none!important}'
+N+'>.amo-ind{position:absolute!important;display:block!important;opacity:1!important;left:4px!important;top:4px!important;height:64px!important;width:calc((100% - 8px)/var(--n,3))!important;transform:none!important;translate:calc(var(--x,0)*100%) 0!important;transition:translate .42s cubic-bezier(.25,1.25,.4,1),scale .22s!important;pointer-events:none}'
+'@media(min-width:768px){'+N+'>.amo-ind{left:9px!important;top:9px!important;width:44px!important;height:44px!important;translate:0 calc(var(--x,0)*(100% + 8px))!important}}'
+N+'.amo-drag>.amo-ind{scale:1.06 1.16;transition:scale .22s!important}'
+'@media(min-width:768px){html body.amo-shell .ux-bar{margin-left:env(safe-area-inset-left,0px)!important}'+N+'{margin-right:env(safe-area-inset-right,0px)!important}html body.amo-shell{padding-left:calc(102px + env(safe-area-inset-left,0px))!important;padding-right:calc(102px + env(safe-area-inset-right,0px))!important}#app header,#find{margin-left:env(safe-area-inset-left,0px)!important}}';
document.head.appendChild(c);
function wire(n){
 if(n.amo)return;n.amo=1;var b=document.createElement('b');b.className='amo-ind';n.appendChild(b);
 var list=[].slice.call(n.querySelectorAll(':scope>a,:scope>button')),d=null,mute=0;
 function sync(){if(d&&d.on)return;var i=list.findIndex(function(x){return x.matches('.active,[aria-current=page],[aria-selected=true]')});b.style.opacity=i<0?0:1;if(i>=0)n.style.setProperty('--x',i)}
 new MutationObserver(sync).observe(n,{subtree:true,attributes:true,attributeFilter:['class','aria-current','aria-selected']});sync();
 function at(e){var r=n.getBoundingClientRect(),v=innerWidth>=768;if(v)return Math.max(0,Math.min(list.length-1,(e.clientY-r.top-32)/52));var len=(v?r.height:r.width)-8,p=((v?e.clientY-r.top:e.clientX-r.left)-4)/len*list.length-.5;return Math.max(0,Math.min(list.length-1,p))}
 list.forEach(function(x){var s=x.textContent.trim();if(!x.title&&s)x.title=s;if(!x.getAttribute('aria-label')&&s)x.setAttribute('aria-label',s)});
 var tm;n.addEventListener('pointerdown',function(e){d={x:e.clientX,y:e.clientY,on:false};clearTimeout(tm);n.classList.add('amo-tap')});
 n.addEventListener('pointermove',function(e){if(!d||(!e.buttons&&e.pointerType==='mouse'))return;
  if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.on=true;n.classList.add('amo-drag');n.setPointerCapture(e.pointerId)}
  var p=at(e);n.style.setProperty('--x',p);list.forEach(function(x,i){x.classList.toggle('amo-hover',i===Math.round(p))})});
 function end(e){if(!d)return;tm=setTimeout(function(){n.classList.remove('amo-tap')},d.on?0:240);var was=d.on,i=Math.round(at(e));d=null;n.classList.remove('amo-drag');list.forEach(function(x){x.classList.remove('amo-hover')});
  if(was&&e.type==='pointerup'){mute=0;list[i].click();mute=Date.now()}setTimeout(sync,30)}
 n.addEventListener('pointerup',end);n.addEventListener('pointercancel',end);n.addEventListener('lostpointercapture',function(e){if(e.target===n)end(e)});
 n.addEventListener('click',function(e){if(e.isTrusted&&Date.now()-mute<300){e.preventDefault();e.stopPropagation()}},true);
}
function scan(){document.querySelectorAll('nav.amo-tabs').forEach(wire)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
})();
/* Ровные кнопки, анимация нажатия, непрозрачные уведомления, альбомная главная. */
(function(){
var N='html body nav.amo-tabs:not(#_):not(#__)',B='html body.amo-shell .ux-bar',c=document.createElement('style');
c.textContent=N+'.amo-tap>.amo-ind{scale:1.06 1.16}'+N+'.amo-drag>:not(.amo-hover){color:inherit!important}'
+B+' :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell,.ux-left>*){width:44px!important;height:44px!important;min-width:44px!important;flex:none!important;box-sizing:border-box!important;border-radius:999px!important;padding:0!important;margin:0!important;display:grid!important;place-items:center}'
+B+' :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell){background:rgba(127,127,127,.12)!important;border:1px solid rgba(127,127,127,.28)!important;box-shadow:none!important}'
+B+' :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell) svg{width:20px!important;height:20px!important}'
+'@media(max-width:374px){'+B+' .ux-left>:nth-child(n+2){display:none!important}}'
+'@media(min-width:768px){'+B+' .ux-tools{flex:1 1 auto!important}'+B+' :is(#pill-search,#search-toggle){order:9;margin-top:auto!important}}'
+'.au-cap::before,.au-cap::after{display:none!important}'
+'@media(max-width:520px){html body .aid-tabs{gap:6px!important}html body .aid-tabs>button{padding-inline:11px!important;font-size:12px!important}}'
+'html body :is(.ux-notify,.bell-panel){background:#141414!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}:root[data-theme=light] body :is(.ux-notify,.bell-panel){background:#fff!important}'
+'@media(max-width:1100px){html body #view-home .h-hero{grid-template-columns:minmax(0,1fr)!important}html body #view-home .h-phone{width:100%;max-width:480px;margin-inline:auto}}';
document.head.appendChild(c);
})();
/* Широкий экран: правая панель — близнец левой (64px, круги 44px, шаг 8px). */
(function(){var V='html body nav.amo-tabs:not(#_):not(#__):not(#___)',c=document.createElement('style');
c.textContent='@media(min-width:768px){'+V+'{box-sizing:border-box!important;width:64px!important;grid-template:repeat(var(--n,3),44px)/44px!important;row-gap:8px!important;padding:9px!important}'
+V+'>a,'+V+'>button{width:44px!important;height:44px!important}'+V+' .amo-l{display:none!important}'+V+'>* svg{width:24px;height:24px}'
+V+'.amo-tap>.amo-ind,'+V+'.amo-drag>.amo-ind{scale:1.42}}'
+'html body .pm-card{margin-bottom:12px!important}html body input[type=range]{border:0!important;background-color:transparent!important;box-shadow:none!important}';
document.head.appendChild(c)})();
