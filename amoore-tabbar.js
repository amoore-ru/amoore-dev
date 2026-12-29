/* Панель вкладок в духе Telegram: овальная капсула, равные зоны, значок и подпись. */
(function(){
var P={projects:'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',templates:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',media:'M3 4h18v16H3zm2 14h14l-5-7-4 5-2-2z',settings:'M3 5h11v2H3zM16 3h3v6h-3zM3 17h4v2H3zM9 15h3v6H9zM14 17h7v2h-7zM3 11h13v2H3z',dashboard:'M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z',logs:'M4 5h16v2H4zM4 11h16v2H4zM4 17h10v2H4z',team:'M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm9 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM1 20c0-4 3-6 7-6s7 2 7 6zm15 0c0-2-.5-3.5-1.500-5 4-1 8.500 1 8.500 5z',leads:'M3 5h18v14H3zm2 3 7 5 7-5z',home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',chat:'M12 3c5 0 9 3.400 9 7.600s-4 7.600-9 7.600c-1 0-2-.1-2.900-.4L4 20l1.300-3.800C3.900 14.800 3 12.800 3 10.600 3 6.400 7 3 12 3z',news:'M5 3h14a1 1 0 0 1 1 1v17H4V4a1 1 0 0 1 1-1zm3 4v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z',profile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm0 14c-2.400 0-4.500-1-6-2.700 1.200-1.800 3.500-2.800 6-2.800s4.800 1 6 2.800C16.500 19 14.400 20 12 20z'};
var N='html body nav.amo-tabs:not(#_):not(#__)',I=N+'>i,'+N+'>.ux-nav-ind',T=N+'>a,'+N+'>button';
var st=document.createElement('style');st.textContent=
N+'{display:grid!important;grid-auto-flow:column;grid-template:64px/repeat(var(--n,3),minmax(0,104px))!important;gap:0!important;padding:4px!important;height:auto!important;width:auto;border-radius:999px!important;overflow:visible!important;touch-action:none;user-select:none;-webkit-user-select:none;background:rgba(32,32,34,.78)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 8px 32px rgba(0,0,0,.28)!important;-webkit-backdrop-filter:blur(24px) saturate(1.8)!important;backdrop-filter:blur(24px) saturate(1.8)!important;color:#fff}'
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
 +'@media(min-width:768px){'+S+'{padding:0 102px 0 90px!important}'
 +S+' nav.amo-tabs .ux-count,'+S+' nav.amo-tabs .ux-badge{position:absolute!important;top:6px;right:12px}'
 +S+' .ux-bar{top:14px!important;bottom:14px!important;left:14px!important;right:auto!important;width:64px!important;height:calc(100vh - 28px)!important;max-height:none!important;box-sizing:border-box;flex-direction:column!important;justify-content:flex-start;gap:8px;padding:10px 0!important}'
 +S+' .ux-bar::before{border-radius:32px!important}'
 +S+' .ux-left,'+S+' .ux-tools{flex-direction:column!important}'
 +S+' nav.amo-tabs:not(#_):not(#__){left:auto!important;right:14px!important;top:50%!important;bottom:auto!important;width:86px!important;margin:0!important;translate:0 -50%!important}}';
 document.head.appendChild(c);document.body.classList.add('amo-shell');dispatchEvent(new Event('resize'))}
var go=init;init=function(){go();shell()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Пилюля навигации: зажал и тянешь, капсула идёт за пальцем (как в Telegram). */
(function(){

var d=null,mute=0;
addEventListener('pointerdown',function(e){var n=e.target.closest&&e.target.closest('nav:has(>i),.ux-nav'),ind=n&&n.querySelector(':scope>i,:scope>.ux-nav-ind');if(!ind)return;var r=n.getBoundingClientRect();d={n:n,i:ind,x:e.clientX,y:e.clientY,v:r.height>r.width,on:false}});
addEventListener('pointermove',function(e){if(!d)return;var p=d.v?e.clientY:e.clientX,s=d.v?d.y:d.x;
 if(!d.on){if(Math.abs(p-s)<8)return;d.on=true;var a=d.i.getBoundingClientRect(),b=d.n.getBoundingClientRect();d.c=d.v?a.top+a.height/2:a.left+a.width/2;d.min=(d.v?b.top+a.height/2:b.left+a.width/2)-d.c;d.max=(d.v?b.bottom-a.height/2:b.right-a.width/2)-d.c;d.n.classList.add('pm-drag')}
 [].slice.call(d.n.querySelectorAll('button,a')).forEach(function(x){var r=x.getBoundingClientRect();x.classList.toggle('amo-hover',d.v?p>=r.top&&p<r.bottom:p>=r.left&&p<r.right)});
 var o=Math.max(d.min,Math.min(d.max,p-d.c));d.i.style.translate=d.v?'0 '+o+'px':o+'px 0'});
function end(e){if(!d)return;var c=d;d=null;if(!c.on)return;c.n.classList.remove('pm-drag');c.n.querySelectorAll('.amo-hover').forEach(function(x){x.classList.remove('amo-hover')});
 var list=[].filter.call(c.n.querySelectorAll('button,a'),function(x){return x.offsetWidth}),p=c.v?e.clientY:e.clientX,best,gap=1e9;
 list.forEach(function(x){var r=x.getBoundingClientRect(),g=Math.abs(p-(c.v?r.top+r.height/2:r.left+r.width/2));if(g<gap){gap=g;best=x}});
 var i=c.i;if(best&&e.type==='pointerup'){mute=0;best.click();mute=Date.now()}
 requestAnimationFrame(function(){requestAnimationFrame(function(){var t='.32s cubic-bezier(.2,.8,.2,1)';i.style.transition='translate '+t+',transform '+t+',scale '+t;i.style.translate='0px 0px';setTimeout(function(){i.style.transition=i.style.translate=''},340)})})}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
addEventListener('click',function(e){if(e.isTrusted&&Date.now()-mute<60){e.stopPropagation();e.preventDefault()}},true);
})();
