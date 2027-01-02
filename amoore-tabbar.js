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



/* Линза под пальцем, как на панели Telegram: растёт при нажатии, едет за пальцем,
   перекрашивает в золото то, что под ней, и переключает раздел при отпускании. */
function lens(n,all,sync){
 if(!document.getElementById('amo-lens-css')){var st=document.createElement('style');st.id='amo-lens-css';
  st.textContent='.amo-lens{position:fixed;z-index:2147483000;overflow:hidden;border-radius:999px;pointer-events:none;background:rgba(58,58,60,.97);box-shadow:0 0 0 1px rgba(0,0,0,.45),0 6px 20px rgba(0,0,0,.35)}html[data-theme=light] .amo-lens{background:rgba(255,255,255,.98);box-shadow:0 0 0 1px rgba(0,0,0,.12),0 6px 20px rgba(0,0,0,.18)}.amo-lens::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 -1px 0 rgba(255,255,255,.14),inset 0 0 10px rgba(255,255,255,.08),inset 0 0 0 1px rgba(255,255,255,.08)}.amo-lens>div{position:absolute;inset:0}.amo-lens>div>div{position:absolute;left:0;top:0;transform-origin:0 0}';
  document.head.appendChild(st)}
 var d=null,mute=0;
 n.style.touchAction='none';n.style.userSelect=n.style.webkitUserSelect='none';n.style.webkitTouchCallout='none';
 all.forEach(function(x){x.draggable=false;x.style.webkitTouchCallout='none'});
 function set(e,k,v){e.style.setProperty(k,v,'important')}
 function unset(e,k){e.style.removeProperty(k)}
 function selected(list){var i=list.findIndex(function(x){return x.matches('.active,[aria-current=page],[aria-selected=true]')});return i<0?0:i}
 function parts(x){return [].filter.call(x.children,function(c){return c.getBoundingClientRect().width>0})}
 function nearest(v){var best=0;d.c.forEach(function(c,i){if(Math.abs(c-v)<Math.abs(d.c[best]-v))best=i});return best}
 function start(e){
  if(d)finish();
  var list=all.filter(function(x){return x.offsetWidth>0});if(list.length<2)return;
  var rs=list.map(function(x){return x.getBoundingClientRect()}),N=n.getBoundingClientRect(),
  v=Math.abs(rs[1].top-rs[0].top)>Math.abs(rs[1].left-rs[0].left),
  c=rs.map(function(r){return v?r.top+r.height/2:r.left+r.width/2}),slot=Math.abs(c[1]-c[0]),
  calm=matchMedia('(prefers-reduced-motion: reduce)').matches,S=calm?1:1.065,
  cx=N.left+N.width/2,cy=N.top+N.height/2,sel=selected(list),
  gold=document.documentElement.dataset.theme==='light'?'#8a6a12':'#e0b651',
  plain=document.documentElement.dataset.theme==='light'?'#111':'#fff';
  var box=document.createElement('div'),mid=document.createElement('div'),edge=document.createElement('div'),inner=document.createElement('div'),rim=document.createElement('div');box.className='amo-lens';box.setAttribute('aria-hidden','true');mid.appendChild(inner);edge.appendChild(rim);box.appendChild(mid);box.appendChild(edge);
  var axis=v?'180deg':'90deg',mm='linear-gradient('+axis+',transparent 8px,#000 11px,#000 calc(100% - 11px),transparent calc(100% - 8px))',em='linear-gradient('+axis+',#000 8px,transparent 11px,transparent calc(100% - 11px),#000 calc(100% - 8px))';
  mid.style.webkitMaskImage=mid.style.maskImage=mm;edge.style.webkitMaskImage=edge.style.maskImage=em;
  list.forEach(function(x){parts(x).forEach(function(el){
   var r=el.getBoundingClientRect(),cs=getComputedStyle(el),k=el.cloneNode(true),q=k.style;k.removeAttribute('id');k.removeAttribute('class');
   q.cssText='position:absolute;margin:0;padding:0;box-sizing:border-box;white-space:nowrap;text-align:center;text-transform:'+cs.textTransform+';letter-spacing:'+cs.letterSpacing+';font-family:'+cs.fontFamily+';font-weight:'+cs.fontWeight+';font-size:'+parseFloat(cs.fontSize)*S+'px';
   q.left=cx+(r.left-cx)*S+'px';q.top=cy+(r.top-cy)*S+'px';q.width=r.width*S+'px';q.setProperty('max-width','none','important');q.setProperty('min-width',r.width*S+'px','important');q.height=q.lineHeight=r.height*S+'px';q.color=gold;
   /* значки рисуются заливкой или обводкой: копия без классов берёт это у оригинала */
   var src=[el].concat([].slice.call(el.querySelectorAll('*')));[k].concat([].slice.call(k.querySelectorAll('*'))).forEach(function(z,i){var o=getComputedStyle(src[i]),deco=src[i].closest&&src[i].closest('.ny-deco');z.removeAttribute('class');if(deco){z.style.fill=o.fill;z.style.stroke=o.stroke;z.style.display=o.display;return}z.style.color=gold;
    if(src[i] instanceof SVGElement){z.style.fill=o.fill==='none'?'none':gold;z.style.stroke=o.stroke==='none'?'none':gold;z.style.strokeWidth=o.strokeWidth;z.style.strokeLinecap=o.strokeLinecap;z.style.strokeLinejoin=o.strokeLinejoin;
     if(i){z.style.opacity=o.opacity;z.style.display=o.display}else z.style.overflow='visible'}
    else if(i){var rr=src[i].getBoundingClientRect();z.style.display=o.display;z.style.width=rr.width*S+'px';z.style.height=rr.height*S+'px'}});
   inner.appendChild(k)})});
  var hidden=[].filter.call(n.children,function(x){return list.indexOf(x)<0}),touched=[];
  list.forEach(function(x){touched.push(x);parts(x).forEach(function(p){touched.push(p)})});
  rim.innerHTML=inner.innerHTML;
  d={id:e.pointerId,list:list,c:c,v:v,S:S,cx:cx,cy:cy,calm:calm,box:box,inner:inner,rim:rim,hidden:hidden,touched:touched,
   rest:[rs[sel].width,rs[sel].height],
   big:v?[N.width*1.05,slot*1.05]:[slot*1.2,N.height*1.14],
   p:c[sel],t:c[sel],g:calm?1:0,up:false,raf:0,since:Date.now()};
  hidden.forEach(function(x){set(x,'transition','none');set(x,'visibility','hidden')});
  touched.forEach(function(x){set(x,'transition','none');set(x,'color',plain)});
  list.forEach(function(x){set(x,'background','transparent');set(x,'box-shadow','none')});
  if(!calm){n.style.setProperty('transition','scale .25s cubic-bezier(.2,.8,.2,1)','important');set(n,'scale',S)}
  document.body.appendChild(box);
  try{n.setPointerCapture(e.pointerId)}catch(x){}
  aim(e);frame();
 }
 function aim(e){var o=d.v?d.cy:d.cx,q=o+((d.v?e.clientY:e.clientX)-o)/d.S;d.t=Math.max(d.c[0],Math.min(d.c[d.c.length-1],q))}
 function paint(){
  var o=d.v?d.cy:d.cx,a=o+(d.p-o)*d.S,x=d.v?d.cx:a,y=d.v?a:d.cy,
  w=(d.rest[0]+(d.big[0]-d.rest[0])*d.g)*d.S,h=(d.rest[1]+(d.big[1]-d.rest[1])*d.g)*d.S,M=1+.08*d.g;
  d.box.style.cssText='left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px';
  var to=function(sx,sy){return 'translate('+w/2+'px,'+h/2+'px) scale('+sx+','+sy+') translate('+-x+'px,'+-y+'px)'};
  d.inner.style.transform=to(M,M);d.rim.style.transform=d.v?to(M*1.04,M*1.14):to(M*1.14,M*1.04);
  /* вырезаем из настоящих пунктов то, что накрыто линзой, чтобы подписи не двоились */
  d.list.forEach(function(it){var r=it.getBoundingClientRect(),lo=(d.v?y-h/2-r.top:x-w/2-r.left)/d.S,hi=lo+(d.v?h:w)/d.S;
   var m='linear-gradient('+(d.v?'180deg':'90deg')+',#000 '+lo+'px,transparent '+lo+'px,transparent '+hi+'px,#000 '+hi+'px)';it.style.webkitMaskImage=it.style.maskImage=m});
 }
 function frame(){
  if(!d)return;cancelAnimationFrame(d.raf);
  var want=d.up?0:1;d.p+=(d.t-d.p)*(d.calm?1:.2);d.g+=(want-d.g)*(d.calm?1:.18);paint();
  if(d.up&&(d.calm||Math.abs(d.t-d.p)<1&&d.g<.04))return finish();
  d.raf=requestAnimationFrame(frame);
 }
 function finish(){
  if(!d)return;cancelAnimationFrame(d.raf);var o=d;d=null;o.box.remove();
  o.touched.forEach(function(x){unset(x,'color');unset(x,'transition')});
  o.list.forEach(function(x){unset(x,'background');unset(x,'box-shadow');x.style.webkitMaskImage=x.style.maskImage=''});
  o.hidden.forEach(function(x){unset(x,'visibility');x.offsetWidth;unset(x,'transition')});
  unset(n,'scale');setTimeout(function(){if(!d)unset(n,'transition')},300);sync();
 }
 function end(e){
  if(!d||d.up||e.pointerId!==d.id)return;
  var cross=d.v?Math.abs(e.clientX-d.cx):Math.abs(e.clientY-d.cy),go=e.type==='pointerup'&&cross<90,i;
  if(go){aim(e);i=nearest(d.t)}else i=selected(d.list);
  d.t=d.c[i];d.up=true;mute=Date.now();
  if(go)d.list[i].click();
  if(d){clearTimeout(d.safety);d.safety=setTimeout(finish,900);frame()}
 }
 var w=null;
 function ev(e){return {pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY}}
 function drop(){if(w){clearTimeout(w.hold);w=null}}
 function lift(){var a=w;drop();start(a.last)}
 n.addEventListener('pointerdown',function(e){if(e.button!==0||!e.isPrimary)return;drop();if(d)finish();
  try{n.setPointerCapture(e.pointerId)}catch(x){}
  w={x:e.clientX,y:e.clientY,last:ev(e),item:all.filter(function(x){return x.contains(e.target)})[0],hold:e.pointerType==='touch'?setTimeout(lift,260):0}});
 n.addEventListener('pointermove',function(e){if(w&&e.pointerId===w.last.pointerId){w.last=ev(e);if(Math.abs(e.clientX-w.x)+Math.abs(e.clientY-w.y)>8)lift()}if(d&&!d.up&&e.pointerId===d.id)aim(e)});
 n.addEventListener('pointerup',function(e){if(w&&e.pointerId===w.last.pointerId){var it=w.item;drop();mute=Date.now();if(it)it.click();return}end(e)});
 n.addEventListener('pointercancel',function(e){drop();end(e)});
 n.addEventListener('lostpointercapture',function(e){if(e.target===n)setTimeout(function(){end({type:'pointercancel',pointerId:e.pointerId,clientX:0,clientY:0})},0)});
 n.addEventListener('contextmenu',function(e){e.preventDefault()});
 n.addEventListener('click',function(e){if(e.isTrusted&&Date.now()-mute<500){e.preventDefault();e.stopPropagation()}},true);
 addEventListener('resize',function(){if(d&&Date.now()-d.since>400)finish()});
 document.addEventListener('visibilitychange',finish);
}
function wire(n){
 if(n.amo)return;n.amo=1;var b=document.createElement('b');b.className='amo-ind';n.appendChild(b);
 var list=[].slice.call(n.querySelectorAll(':scope>a,:scope>button'));
 function sync(){var i=list.findIndex(function(x){return x.matches('.active,[aria-current=page],[aria-selected=true]')});b.style.opacity=i<0?0:1;if(i>=0)n.style.setProperty('--x',i)}
 new MutationObserver(sync).observe(n,{subtree:true,attributes:true,attributeFilter:['class','aria-current','aria-selected']});sync();
 list.forEach(function(x){var s=x.textContent.trim();if(!x.title&&s)x.title=s;if(!x.getAttribute('aria-label')&&s)x.setAttribute('aria-label',s)});
 lens(n,list,sync);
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
/* Единая сетка. Телефон: верхний ряд, нижняя панель и контент одной ширины (--fw). Широкий: колонки по 80px. */
(function(){
var X=':not(#_):not(#_2):not(#_3):not(#_4):not(#_5):not(#_6)',
P='html body :is(.ux-bar,#app>header,#app>main>header)'+X,
I='html body :is(.ux-bar,#app header) :is(#pill-search,#search-toggle,#theme-toggle,.ux-bell,.ux-left>:not(.ux-name,.ux-group),.ava,.amo-chip,#theme,#bell,#find)'+X,
V='html body nav.amo-tabs'+X,Y='html body .ny-chip'+X,E='env(safe-area-inset-left,0px)',T='env(safe-area-inset-top,0px)';


})();

/* Заполнение ползунков и скользящая подсветка вкладок Core/Studio */
(function(){
function fill(e){var a=+e.min||0,b=e.max===''?100:+e.max;e.style.setProperty('--p',(e.value-a)/(b-a||1)*100+'%')}
var w=0;function run(){w=0;document.querySelectorAll('input[type=range]').forEach(fill);
document.querySelectorAll('nav.ux-nav.amo-tabs').forEach(function(n){var i=n.querySelector(':scope>.nv-ind'),a=n.querySelector(':scope>.ux-tab.active');if(!a)return;if(!i){i=document.createElement('span');i.className='nv-ind';i.setAttribute('aria-hidden','true');n.appendChild(i)}
var v=[a.offsetWidth+'px',a.offsetHeight+'px','translate('+a.offsetLeft+'px,'+a.offsetTop+'px)'];if(i.style.transform!==v[2]||i.style.width!==v[0]){i.style.width=v[0];i.style.height=v[1];i.style.transform=v[2]}})}
function q(){if(!w)w=requestAnimationFrame(run)}
document.addEventListener('input',function(e){if(e.target.type==='range')fill(e.target)},true);
new MutationObserver(q).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});addEventListener('resize',q);q();
})();

;(function(){setInterval(function(){var t=document.querySelector('.ux-bar .ux-tools');if(!t)return;var c=null,a=document.getElementById('wadm');if(c){c.title=c.textContent;c.classList.remove('ny-corner','ny-top');if(c.parentNode!==t)t.appendChild(c)}if(a&&t.lastElementChild!==a)t.appendChild(a)},500)})();
;setTimeout(function(){var s=document.getElementById('amoore-splash');if(s){s.remove();document.documentElement.classList.remove('amoore-splash-on')}},3500);

;(function(){
var px=0,py=0,moved=false,y=0,vy=0,hold=0,wasV,nav,box,base,lens,inner,tabs=[],R=[],V,sig='',act=0,down=false,id,target=0,x=0,vx=0,l=0,vl=0,want=0,raf=0,last=0;
function el(c,p){var e=document.createElement('div');e.className=c;p.appendChild(e);return e}
function ax(r){return V?r.y+r.h/2:r.x+r.w/2}
function look(o,c,p){var s=getComputedStyle(o);p.forEach(function(n){c.style.setProperty(n,s.getPropertyValue(n),'important')})}
function sync(){
  nav=document.querySelector('nav.amo-tabs');if(!nav)return;
  tabs=[].filter.call(nav.children,function(e){return e.matches('.ux-tab,button,a')&&e.offsetWidth});if(tabs.length<2)return;
  if(!box||box.parentNode!==nav){box=el('tg',nav);box.setAttribute('aria-hidden','true');base=el('tg-base',box);lens=el('tg-lens',box);inner=el('tg-in',lens);sig=''}
  V=nav.offsetHeight>nav.offsetWidth;
  R=tabs.map(function(t){return{x:t.offsetLeft,y:t.offsetTop,w:t.offsetWidth,h:t.offsetHeight}});
  var a=tabs.findIndex(function(t){return t.matches('[aria-current],.active,.is-active,[aria-selected=true]')});if(a<0)a=0;
  var col=getComputedStyle(document.body).color,s=JSON.stringify(R)+col+a+tabs.map(function(t){return t.innerHTML.length}).join();
  if(s!==sig){sig=s;var dark=(col.match(/\d+/g)||[0])[0]>128;nav.classList.toggle('tg-dark',dark);nav.style.setProperty('--tgc',col);
    [base,inner].forEach(function(layer){layer.textContent='';tabs.forEach(function(t,i){var c=document.createElement('div'),r=R[i];[].forEach.call(t.attributes,function(n){if(!/^(id|href|type|tabindex|aria-.*|style)$/.test(n.name))c.setAttribute(n.name,n.value)});c.innerHTML=t.innerHTML;c.classList.add('tg-t');c.classList.remove('active','is-active');c.removeAttribute('aria-current');c.removeAttribute('aria-selected');
      c.style.cssText='left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px!important;height:'+r.h+'px!important';
      look(t,c,['font-family','font-size','font-weight','line-height','letter-spacing','gap','padding','flex-direction']);var o=t.querySelectorAll('*');c.querySelectorAll('*').forEach(function(g,k){look(o[k],g,['display','visibility','width','height','position','font-family','font-size','font-weight','line-height','white-space','stroke-width'])});layer.appendChild(c)})});
    inner.style.width=nav.clientWidth+'px';inner.style.height=nav.clientHeight+'px'}
  if(V!==wasV){wasV=V;x=0}
  if(!down){if(a!==act&&x){want=1;hold=performance.now()+300}act=a;target=ax(R[a])}
  if(!x){x=y=target;vx=vy=0}go()
}
function go(){if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
function step(now){
  var dt=Math.min((now-last)/1000,.032);last=now;
  if(!down&&want&&now>hold&&Math.abs(target-x)<8)want=0;
  var k=down?620:240,d=down?42:24,goal=down?1:want;
  if(down){var o=x;x+=(target-x)*(1-Math.exp(-dt*(moved?90:20)));vx=(x-o)/(dt||.016);y+=(x-y)*(1-Math.exp(-dt*(moved?40:16)));vy=0;l+=(1-l)*(1-Math.exp(-dt*18));vl=0}
  else for(var i=0;i<4;i++){var h=dt/4;vx+=((target-x)*260-vx*26)*h;x+=vx*h;vy+=((x-y)*420-vy*34)*h;y+=vy*h;vl+=((want-l)*520-vl*30)*h;l+=vl*h}
  draw();
  if(down||want||Math.abs(x-y)>.3||Math.abs(vy)>2||Math.abs(target-x)>.2||Math.abs(vx)>2||Math.abs(goal-l)>.002||Math.abs(vl)>.02)raf=requestAnimationFrame(step);else{x=y=target;vy=0;l=0;vl=vx=0;draw();raf=0}
}
function draw(){
  var r=R[act];if(!r)return;var ext=Math.min(Math.abs(x-y)*.6,24),m=(x+y)/2;
  var main=(V?r.h:r.w)+6*l+ext,cross=((V?r.w:r.h)+12*l)*(1-ext/500);
  var w=V?cross:main,h=V?main:cross,cx=V?r.x+r.w/2:m,cy=V?m:r.y+r.h/2,L=cx-w/2,T=cy-h/2;
  var q=Math.min(w,h)/2,R2=L+w,B=T+h,A='A'+q+' '+q+' 0 0 1 ',hole='path(evenodd,"M-60 -60H'+(nav.clientWidth+60)+'V'+(nav.clientHeight+60)+'H-60Z M'+(L+q)+' '+T+'H'+(R2-q)+A+R2+' '+(T+q)+'V'+(B-q)+A+(R2-q)+' '+B+'H'+(L+q)+A+L+' '+(B-q)+'V'+(T+q)+A+(L+q)+' '+T+'Z")';
  base.style.webkitClipPath=base.style.clipPath=hole;
  lens.style.cssText='width:'+w+'px;height:'+h+'px;transform:translate('+L+'px,'+T+'px)';
  lens.classList.toggle('up',l>.15);
  inner.style.transformOrigin=cx+'px '+cy+'px';inner.style.transform='translate('+(-L)+'px,'+(-T)+'px) scale('+(1+.07*l*(1-ext/60))+')';
  nav.style.scale=1+.025*l
}
function aim(e){
  var b=nav.getBoundingClientRect(),p=V?(e.clientY-b.top)*nav.offsetHeight/b.height:(e.clientX-b.left)*nav.offsetWidth/b.width;
  var min=ax(R[0]),max=ax(R[R.length-1]);target=p<min?min-Math.min((min-p)*.14,9):p>max?max+Math.min((p-max)*.14,9):p;
  var best=0;R.forEach(function(r,i){if(Math.abs(ax(r)-target)<Math.abs(ax(R[best])-target))best=i});
  if(best!==act&&navigator.vibrate)navigator.vibrate(5);act=best
}
function mine(e){return nav&&box&&nav.contains(e.target)}
function on(n,f){addEventListener(n,f,{capture:true,passive:false})}
on('pointerdown',function(e){if(!mine(e)||e.button>0)return;e.stopPropagation();down=true;moved=false;px=e.clientX;py=e.clientY;id=e.pointerId;aim(e);go()});
on('pointermove',function(e){if(!down||e.pointerId!==id)return;e.stopPropagation();if(Math.abs(e.clientX-px)+Math.abs(e.clientY-py)>6)moved=true;aim(e);go()});
function end(e){if(!down||e.pointerId!==id)return;e.stopPropagation();down=false;
  if(e.type==='pointercancel'){sync();return}
  target=ax(R[act]);want=1;tabs[act].click();go();setTimeout(sync,60)}
on('pointerup',end);on('pointercancel',end);
['touchstart','touchmove','touchend','mousedown'].forEach(function(n){on(n,function(e){if(mine(e)){e.stopPropagation();if(n==='touchmove')e.preventDefault()}})});
on('click',function(e){if(mine(e)&&e.isTrusted&&e.detail){e.preventDefault();e.stopImmediatePropagation()}});
setInterval(function(){if(!down)sync()},250);addEventListener('resize',function(){x=0;sync()});addEventListener('hashchange',function(){setTimeout(sync,30)});sync()
})();
