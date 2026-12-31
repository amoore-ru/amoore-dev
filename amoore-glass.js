/* Liquid Glass для всех сайтов. Плотность — тот же ползунок «Эффект стекла» (amoore_glass, 0 прозрачный … 100 плотный).
   Выключается в режиме «Производительность» и при системном «Понизить прозрачность». */
(function(){
if(window.amooreGlass)return;
var d=document.documentElement,x=0,y=0,tx=0,ty=0,raf=0,sc=0;
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function calm(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
var S='main#app>header,nav.amo-tabs,.ny-chip,.st-card,.tp-card,.tp-act,.pm-card,.ap-card,.ap-seg,.ny-mode,.aid-card:not(.aid-list),.glass-card,.bento-tile,.eco-card,.feat-card,.news-item,.hero-card,.settings-card,.stat-card,.widget,.site-card,.template-card,.media-card,#app .card,#cmdk .box,.lp-menu,dialog,#send textarea,.m.assistant,.modal,.bell-panel,.auth-card';
var F='main#app>header,nav.amo-tabs,.ny-chip,#cmdk .box,.lp-menu,dialog,#send textarea,.modal,.bell-panel';
var up=new Array(15).join(':not(#_)'),B='html[data-lg] body :is('+S+')'+up,FB='html[data-lg] body :is('+F+')'+up;
var css='html[data-lg]{--lg-t:calc(1 - var(--glass-k,.5));background:#000}html[data-lg][data-theme=light]{background:#f2f2f7}html[data-lg] body,html[data-lg] body #app{background:transparent!important}'
+B+'{background-color:var(--lg-bg)!important;background-image:radial-gradient(140% 90% at calc(50% + var(--lg-x,0) * 45%) calc(var(--lg-y,0) * 40%),rgba(255,255,255,calc(.05 + .14 * var(--lg-t))),transparent 62%)!important;'
+'-webkit-backdrop-filter:none!important;backdrop-filter:none!important;'
+'box-shadow:inset 0 1px 0 rgba(255,255,255,calc(.1 + .22 * var(--lg-t))),inset 0 -1px 0 rgba(255,255,255,.07),inset 0 0 14px rgba(255,255,255,calc(.07 * var(--lg-t))),inset 0 0 0 1px rgba(128,128,128,.2),0 8px 28px rgba(0,0,0,.22)!important}'

/* в шапке сайтов лежат закреплённые элементы: размытие на ней самой утянуло бы их за собой */
+'html[data-lg] body .ux-bar'+new Array(15).join(':not(#_)')+'{background-color:var(--lg-bg)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 0 1px rgba(128,128,128,.2),0 8px 28px rgba(0,0,0,.22)!important}'
+FB+'{-webkit-backdrop-filter:blur(var(--nx-glass-blur,18px)) saturate(1.8)!important;backdrop-filter:blur(var(--nx-glass-blur,18px)) saturate(1.8)!important}'
+'#lg-bg{display:none}html[data-lg] #lg-bg{display:block;position:fixed;inset:-8%;z-index:-1;pointer-events:none;opacity:calc(.2 + .8 * var(--lg-t));transform:translate3d(calc(var(--lg-x,0) * -18px),calc(var(--lg-y,0) * -18px),0);'
+'background:radial-gradient(38% 26% at 18% 16%,rgba(212,169,78,.34),transparent 70%),radial-gradient(44% 30% at 86% 46%,rgba(212,169,78,.22),transparent 70%),radial-gradient(40% 28% at 30% 82%,rgba(255,255,255,.12),transparent 70%)}';
function apply(){
 var g=parseInt(ls('amoore_glass'),10);if(!(g>=0&&g<=100))g=50;var k=g/100,light=d.dataset.theme==='light';
 var on=ls('pm:perf')!=='1'&&!matchMedia('(prefers-reduced-transparency: reduce)').matches;
 d.style.setProperty('--glass-k',k);
 if(on){d.setAttribute('data-lg','');d.style.setProperty('--lg-bg','rgba('+(light?'255,255,255':'36,36,40')+','+(.1+.82*k).toFixed(2)+')');d.style.setProperty('--nx-glass-blur',Math.round(6+22*k)+'px')}
 else{d.removeAttribute('data-lg');d.style.removeProperty('--lg-bg');d.style.removeProperty('--nx-glass-blur')}
}
/* Параллакс: значения меняются только когда сдвиг заметен, чтобы не пересчитывать стили каждый кадр. */
var lit=[],found=0,wrote=0;
function step(t){raf=0;x+=(tx-x)*.18;y+=(ty-y)*.18;
 if(t-wrote>32){wrote=t;if(t-found>1000){found=t;lit=[].slice.call(document.querySelectorAll('#lg-bg,.ux-bar,'+F))}
  var a=x.toFixed(2),b=y.toFixed(2);lit.forEach(function(e){e.style.setProperty('--lg-x',a);e.style.setProperty('--lg-y',b)})}
 if(Math.abs(tx-x)+Math.abs(ty-y)>.04)raf=requestAnimationFrame(step)}
function aim(a,b){if(!d.hasAttribute('data-lg')||calm())return;tx=Math.max(-1,Math.min(1,a));ty=Math.max(-1,Math.min(1,b));if(!raf&&Math.abs(tx-x)+Math.abs(ty-y)>.04)raf=requestAnimationFrame(step)}
addEventListener('pointermove',function(e){aim(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)},{passive:true});
addEventListener('scroll',function(e){var t=e.target===document?scrollY:e.target.scrollTop||0;aim(tx,Math.sin(t/260))},{passive:true,capture:true});
function orient(e){if(e.gamma!=null)aim(e.gamma/25,(e.beta-45)/25)}
/* iPhone отдаёт наклон только после разрешения по нажатию, поэтому оно запрашивается кнопкой в «Оформлении». */
function tilt(){var D=window.DeviceOrientationEvent;if(!D)return Promise.resolve(false);
 var ask=D.requestPermission?D.requestPermission():Promise.resolve('granted');
 return ask.then(function(r){if(r!=='granted')return false;addEventListener('deviceorientation',orient);return true},function(){return false})}
if(window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)addEventListener('deviceorientation',orient);
window.amooreGlass={apply:apply,tilt:tilt};
function boot(){var s=document.createElement('style');s.id='lg-css';s.textContent=css;document.head.appendChild(s);var bg=document.createElement('div');bg.id='lg-bg';bg.setAttribute('aria-hidden','true');document.body.prepend(bg);apply();
 addEventListener('storage',apply);document.addEventListener('input',function(){setTimeout(apply,0)},true);document.addEventListener('click',function(){setTimeout(apply,0)},true);
 new MutationObserver(apply).observe(d,{attributes:true,attributeFilter:['data-theme']})}
if(document.body)boot();else addEventListener('DOMContentLoaded',boot);
})();
