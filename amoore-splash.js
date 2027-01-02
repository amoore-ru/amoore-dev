if(!(function(){try{var s=sessionStorage.am_sp;sessionStorage.am_sp=1;return s}catch(e){}})()){
/* amoore-splash.js — v6.6.0 «CORE». Анимированная заставка «a.» — у каждого сайта своя:
     <html data-brand="ecosystem"> лендинг · "studio" Студия · "core" Core (админка).
   Играет при каждой полной загрузке страницы и при клике на логотип слева сверху (клик = возврат на главную с перезагрузкой).
   Тап / клик / Esc / Enter — пропустить. Не играет: в автотестах (navigator.webdriver; принудительно — ?splash), с ?nosplash, если бренд не задан.
   ⚠ ГЕНЕРИРУЕТСЯ: шаблон src/shared/splash/splash.template.js + src/brand/splash/*.svg → scripts/build-splash.mjs. Руками не править. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, win = window;
  var SVG = {"ecosystem":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-170 -420 1000 840\" role=\"img\" aria-label=\"a.\"><style>.ring{stroke-dasharray:1320;stroke-dashoffset:1320;animation:draw 1.5s cubic-bezier(.7,0,.2,1) .15s forwards}.stem{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);animation:grow .95s cubic-bezier(.16,1,.3,1) 1.1s forwards}.dot{opacity:0;transform-box:fill-box;transform-origin:50% 100%;animation:drop 1.9s linear 1.9s forwards}.rip{opacity:0;transform-box:fill-box;transform-origin:50% 50%;animation:rip 1.6s cubic-bezier(.2,.6,.3,1) 2.76s forwards}.sl{opacity:0;transform:translate(-14px,30px);animation:sl 1.1s cubic-bezier(.22,1,.36,1) calc(2.95s + var(--i)*.13s) forwards}@keyframes draw{to{stroke-dashoffset:0}}@keyframes grow{to{transform:scaleY(1)}}@keyframes sl{to{opacity:1;transform:none}}@keyframes rip{0%{opacity:.55;transform:scale(1)}100%{opacity:0;transform:scale(4)}}@keyframes drop{0%{transform:translateY(-900px) scale(.9,1.15);opacity:0;animation-timing-function:cubic-bezier(.5,0,1,.6)}7%{opacity:1}45%{transform:translateY(0) scale(.92,1.1);opacity:1;animation-timing-function:cubic-bezier(0,.4,.5,1)}48%{transform:translateY(0) scale(1.22,.78);animation-timing-function:cubic-bezier(0,.5,.5,1)}60%{transform:translateY(-120px) scale(.95,1.06);animation-timing-function:cubic-bezier(.5,0,1,.6)}72%{transform:translateY(0) scale(.97,1.05);animation-timing-function:cubic-bezier(0,.4,.5,1)}74.5%{transform:translateY(0) scale(1.1,.9);animation-timing-function:cubic-bezier(0,.5,.5,1)}81%{transform:translateY(-34px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}88%{transform:translateY(0) scale(1,1.02);animation-timing-function:cubic-bezier(0,.5,.5,1)}91%{transform:translateY(0) scale(1.05,.95);animation-timing-function:cubic-bezier(0,.5,.5,1)}95%{transform:translateY(-9px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}100%{transform:translateY(0) scale(1);opacity:1}}@media (prefers-reduced-motion:reduce){.ring,.stem,.dot,.sl,.rip{animation:none;stroke-dashoffset:0;transform:none;opacity:1}.rip{opacity:0}}</style><rect x=\"-170\" y=\"-420\" width=\"1000\" height=\"840\" fill=\"#0A0A0A\"/><defs><clipPath id=\"rc-ecosystem\"><rect x=\"-1000\" y=\"-1000\" width=\"1450\" height=\"2000\"/></clipPath></defs><g clip-path=\"url(#rc-ecosystem)\"><circle class=\"ring\" cx=\"250\" cy=\"0\" r=\"210\" fill=\"none\" stroke=\"#F3EEE2\" stroke-width=\"80\" transform=\"rotate(-90 250 0)\"/></g><rect class=\"stem\" x=\"420\" y=\"-250\" width=\"80\" height=\"500\" rx=\"40\" fill=\"#F3EEE2\"/><circle class=\"rip\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"none\" stroke=\"#D8BE86\" stroke-width=\"5\"/><circle class=\"dot\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"#D8BE86\"/></svg>","studio":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-170 -420 2140.4 840\" role=\"img\" aria-label=\"a. studio\"><style>.ring{stroke-dasharray:1320;stroke-dashoffset:1320;animation:draw 1.5s cubic-bezier(.7,0,.2,1) .15s forwards}.stem{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);animation:grow .95s cubic-bezier(.16,1,.3,1) 1.1s forwards}.dot{opacity:0;transform-box:fill-box;transform-origin:50% 100%;animation:drop 1.9s linear 1.9s forwards}.rip{opacity:0;transform-box:fill-box;transform-origin:50% 50%;animation:rip 1.6s cubic-bezier(.2,.6,.3,1) 2.76s forwards}.sl{opacity:0;transform:translate(-14px,30px);animation:sl 1.1s cubic-bezier(.22,1,.36,1) calc(2.95s + var(--i)*.13s) forwards}@keyframes draw{to{stroke-dashoffset:0}}@keyframes grow{to{transform:scaleY(1)}}@keyframes sl{to{opacity:1;transform:none}}@keyframes rip{0%{opacity:.55;transform:scale(1)}100%{opacity:0;transform:scale(4)}}@keyframes drop{0%{transform:translateY(-900px) scale(.9,1.15);opacity:0;animation-timing-function:cubic-bezier(.5,0,1,.6)}7%{opacity:1}45%{transform:translateY(0) scale(.92,1.1);opacity:1;animation-timing-function:cubic-bezier(0,.4,.5,1)}48%{transform:translateY(0) scale(1.22,.78);animation-timing-function:cubic-bezier(0,.5,.5,1)}60%{transform:translateY(-120px) scale(.95,1.06);animation-timing-function:cubic-bezier(.5,0,1,.6)}72%{transform:translateY(0) scale(.97,1.05);animation-timing-function:cubic-bezier(0,.4,.5,1)}74.5%{transform:translateY(0) scale(1.1,.9);animation-timing-function:cubic-bezier(0,.5,.5,1)}81%{transform:translateY(-34px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}88%{transform:translateY(0) scale(1,1.02);animation-timing-function:cubic-bezier(0,.5,.5,1)}91%{transform:translateY(0) scale(1.05,.95);animation-timing-function:cubic-bezier(0,.5,.5,1)}95%{transform:translateY(-9px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}100%{transform:translateY(0) scale(1);opacity:1}}@media (prefers-reduced-motion:reduce){.ring,.stem,.dot,.sl,.rip{animation:none;stroke-dashoffset:0;transform:none;opacity:1}.rip{opacity:0}}</style><rect x=\"-170\" y=\"-420\" width=\"2140.4\" height=\"840\" fill=\"#F4F1EA\"/><defs><clipPath id=\"rc-studio\"><rect x=\"-1000\" y=\"-1000\" width=\"1450\" height=\"2000\"/></clipPath></defs><g clip-path=\"url(#rc-studio)\"><circle class=\"ring\" cx=\"250\" cy=\"0\" r=\"210\" fill=\"none\" stroke=\"#0A0A0A\" stroke-width=\"80\" transform=\"rotate(-90 250 0)\"/></g><rect class=\"stem\" x=\"420\" y=\"-250\" width=\"80\" height=\"500\" rx=\"40\" fill=\"#0A0A0A\"/><circle class=\"rip\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"none\" stroke=\"#B08D4A\" stroke-width=\"5\"/><circle class=\"dot\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"#B08D4A\"/><g class=\"sl\" style=\"--i:0\"><defs><clipPath id=\"studiog01\"><rect x=\"-2000\" y=\"-2000\" width=\"2868\" height=\"4000\"/></clipPath><clipPath id=\"studiog02\"><rect x=\"868\" y=\"-2000\" width=\"1132\" height=\"2096\"/></clipPath><clipPath id=\"studiog03\"><rect x=\"868\" y=\"-2000\" width=\"1132\" height=\"4000\"/></clipPath><clipPath id=\"studiog04\"><rect x=\"-2000\" y=\"204\" width=\"2868\" height=\"1796\"/></clipPath></defs><g clip-path=\"url(#studiog01)\"><circle cx=\"868\" cy=\"108\" r=\"42\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g><g clip-path=\"url(#studiog02)\"><circle cx=\"868\" cy=\"108\" r=\"42\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g><g clip-path=\"url(#studiog03)\"><circle cx=\"868\" cy=\"192\" r=\"42\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g><g clip-path=\"url(#studiog04)\"><circle cx=\"868\" cy=\"192\" r=\"42\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g></g><g class=\"sl\" style=\"--i:1\"><rect x=\"991.6\" y=\"14\" width=\"32\" height=\"236\" rx=\"16\" fill=\"#8A867C\"/><rect x=\"959.6\" y=\"50\" width=\"96\" height=\"32\" rx=\"16\" fill=\"#8A867C\"/></g><g class=\"sl\" style=\"--i:2\"><defs><clipPath id=\"studiog21\"><rect x=\"-2000\" y=\"186\" width=\"4000\" height=\"1814\"/></clipPath></defs><g clip-path=\"url(#studiog21)\"><circle cx=\"1163.6\" cy=\"186\" r=\"48\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g><rect x=\"1099.6\" y=\"50\" width=\"32\" height=\"152\" rx=\"16\" fill=\"#8A867C\"/><rect x=\"1195.6\" y=\"50\" width=\"32\" height=\"200\" rx=\"16\" fill=\"#8A867C\"/></g><g class=\"sl\" style=\"--i:3\"><defs><clipPath id=\"studiog31\"><rect x=\"-2000\" y=\"-2000\" width=\"3451.6\" height=\"4000\"/></clipPath></defs><g clip-path=\"url(#studiog31)\"><circle cx=\"1371.6\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g><rect x=\"1439.6\" y=\"-2\" width=\"32\" height=\"252\" rx=\"16\" fill=\"#8A867C\"/></g><g class=\"sl\" style=\"--i:4\"><rect x=\"1524.4\" y=\"50\" width=\"32\" height=\"200\" rx=\"16\" fill=\"#8A867C\"/><circle cx=\"1540.4\" cy=\"14.8\" r=\"16.8\" fill=\"#8A867C\"/></g><g class=\"sl\" style=\"--i:5\"><circle cx=\"1700.4\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#8A867C\" stroke-width=\"32\"/></g></svg>","core":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-170 -420 1953.2 840\" role=\"img\" aria-label=\"a. core\"><style>.ring{stroke-dasharray:1320;stroke-dashoffset:1320;animation:draw 1.5s cubic-bezier(.7,0,.2,1) .15s forwards}.stem{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);animation:grow .95s cubic-bezier(.16,1,.3,1) 1.1s forwards}.dot{opacity:0;transform-box:fill-box;transform-origin:50% 100%;animation:drop 1.9s linear 1.9s forwards}.rip{opacity:0;transform-box:fill-box;transform-origin:50% 50%;animation:rip 1.6s cubic-bezier(.2,.6,.3,1) 2.76s forwards}.sl{opacity:0;transform:translate(-14px,30px);animation:sl 1.1s cubic-bezier(.22,1,.36,1) calc(2.95s + var(--i)*.13s) forwards}@keyframes draw{to{stroke-dashoffset:0}}@keyframes grow{to{transform:scaleY(1)}}@keyframes sl{to{opacity:1;transform:none}}@keyframes rip{0%{opacity:.55;transform:scale(1)}100%{opacity:0;transform:scale(4)}}@keyframes drop{0%{transform:translateY(-900px) scale(.9,1.15);opacity:0;animation-timing-function:cubic-bezier(.5,0,1,.6)}7%{opacity:1}45%{transform:translateY(0) scale(.92,1.1);opacity:1;animation-timing-function:cubic-bezier(0,.4,.5,1)}48%{transform:translateY(0) scale(1.22,.78);animation-timing-function:cubic-bezier(0,.5,.5,1)}60%{transform:translateY(-120px) scale(.95,1.06);animation-timing-function:cubic-bezier(.5,0,1,.6)}72%{transform:translateY(0) scale(.97,1.05);animation-timing-function:cubic-bezier(0,.4,.5,1)}74.5%{transform:translateY(0) scale(1.1,.9);animation-timing-function:cubic-bezier(0,.5,.5,1)}81%{transform:translateY(-34px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}88%{transform:translateY(0) scale(1,1.02);animation-timing-function:cubic-bezier(0,.5,.5,1)}91%{transform:translateY(0) scale(1.05,.95);animation-timing-function:cubic-bezier(0,.5,.5,1)}95%{transform:translateY(-9px) scale(1);animation-timing-function:cubic-bezier(.5,0,1,.6)}100%{transform:translateY(0) scale(1);opacity:1}}@media (prefers-reduced-motion:reduce){.ring,.stem,.dot,.sl,.rip{animation:none;stroke-dashoffset:0;transform:none;opacity:1}.rip{opacity:0}}</style><rect x=\"-170\" y=\"-420\" width=\"1953.2\" height=\"840\" fill=\"#120B22\"/><defs><clipPath id=\"rc-core\"><rect x=\"-1000\" y=\"-1000\" width=\"1450\" height=\"2000\"/></clipPath></defs><g clip-path=\"url(#rc-core)\"><circle class=\"ring\" cx=\"250\" cy=\"0\" r=\"210\" fill=\"none\" stroke=\"#ECE9F5\" stroke-width=\"80\" transform=\"rotate(-90 250 0)\"/></g><rect class=\"stem\" x=\"420\" y=\"-250\" width=\"80\" height=\"500\" rx=\"40\" fill=\"#ECE9F5\"/><circle class=\"rip\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"none\" stroke=\"#A98BF5\" stroke-width=\"5\"/><circle class=\"dot\" cx=\"620\" cy=\"210\" r=\"40\" fill=\"#A98BF5\"/><g class=\"sl\" style=\"--i:0\"><defs><clipPath id=\"coreg01\"><rect x=\"-2000\" y=\"-2000\" width=\"2910\" height=\"4000\"/></clipPath><clipPath id=\"coreg02\"><rect x=\"910\" y=\"-2000\" width=\"1090\" height=\"2122\"/></clipPath><clipPath id=\"coreg03\"><rect x=\"910\" y=\"178\" width=\"1090\" height=\"1822\"/></clipPath></defs><g clip-path=\"url(#coreg01)\"><circle cx=\"910\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><g clip-path=\"url(#coreg02)\"><circle cx=\"910\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><g clip-path=\"url(#coreg03)\"><circle cx=\"910\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g></g><g class=\"sl\" style=\"--i:1\"><circle cx=\"1143.6\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><g class=\"sl\" style=\"--i:2\"><defs><clipPath id=\"coreg21\"><rect x=\"-2000\" y=\"-2000\" width=\"3379.6\" height=\"2114\"/></clipPath></defs><rect x=\"1287.6\" y=\"50\" width=\"32\" height=\"200\" rx=\"16\" fill=\"#9F99B8\"/><g clip-path=\"url(#coreg21)\"><circle cx=\"1351.6\" cy=\"114\" r=\"48\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g></g><g class=\"sl\" style=\"--i:3\"><defs><clipPath id=\"coreg31\"><rect x=\"-2000\" y=\"-2000\" width=\"3513.2\" height=\"4000\"/></clipPath><clipPath id=\"coreg32\"><rect x=\"1513.2\" y=\"-2000\" width=\"486.8\" height=\"2166\"/></clipPath><clipPath id=\"coreg33\"><rect x=\"1513.2\" y=\"188.4\" width=\"486.8\" height=\"1811.6\"/></clipPath></defs><g clip-path=\"url(#coreg31)\"><circle cx=\"1513.2\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><g clip-path=\"url(#coreg32)\"><circle cx=\"1513.2\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><g clip-path=\"url(#coreg33)\"><circle cx=\"1513.2\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"#9F99B8\" stroke-width=\"32\"/></g><rect x=\"1429.2\" y=\"134\" width=\"168\" height=\"32\" fill=\"#9F99B8\"/></g></svg>"};
  var CFG = {
    ecosystem: { bg: '#0A0A0A', ms: 4900, w: 'min(64vw, 400px)' },
    studio:    { bg: '#F4F1EA', ms: 5200, w: 'min(94vw, 780px)' },
    core:      { bg: '#120B22', ms: 5000, w: 'min(94vw, 720px)' }
  };
  var brand = root.getAttribute('data-brand');
  var c = CFG[brand];
  if (!c) return;

  var nav = win.navigator || {};
  var forced = /[?&]splash\b/.test(win.location.search);          // ?splash — играть всегда (для проверки в автотестах)
  var plain = /[?&]nosplash\b/.test(win.location.search) || (nav.webdriver === true && !forced);
  var el = null, done = false, timers = [], metas = [];

  function css() {
    if (d.getElementById('amoore-splash-css')) return;
    var s = d.createElement('style'); s.id = 'amoore-splash-css';
    s.textContent =
      '#amoore-splash{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
      'background:' + c.bg + ';opacity:1;transition:opacity .55s cubic-bezier(.4,0,.2,1);cursor:pointer;touch-action:manipulation;' +
      '-webkit-tap-highlight-color:transparent;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}' +
      '#amoore-splash.cover{opacity:0;transition:opacity .16s linear}#amoore-splash.cover.on{opacity:1}' +
      '#amoore-splash.out{opacity:0;pointer-events:none}' +
      '#amoore-splash img{display:block;width:' + c.w + ';height:auto;max-height:72vh;object-fit:contain;pointer-events:none;-webkit-user-drag:none;user-select:none}' +
      'html.amoore-splash-on,html.amoore-splash-on body{overflow:hidden!important}';
    (d.head || root).appendChild(s);
  }

  function make(withArt) {
    css();
    var n = d.createElement('div');
    n.id = 'amoore-splash'; n.setAttribute('aria-hidden', 'true'); n.setAttribute('role', 'presentation');
    if (withArt) {
      var img = new win.Image();
      img.alt = ''; img.decoding = 'sync'; img.draggable = false;
      img.onload = function () { arm(); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[brand]);
      n.appendChild(img);
    }
    root.appendChild(n);
    return n;
  }

  function later(fn, ms) { var t = win.setTimeout(fn, ms); timers.push(t); return t; }

  function themeColor(on) {                     // пока играет заставка — адресная строка/статус-бар в цвет заставки
    var list = d.querySelectorAll('meta[name="theme-color"]');
    if (on) { metas = []; for (var i = 0; i < list.length; i++) { metas.push([list[i], list[i].getAttribute('content')]); list[i].setAttribute('content', c.bg); } }
    else { metas.forEach(function (p) { p[0].setAttribute('content', p[1]); }); metas = []; }
  }

  function finish(fast) {
    if (done) return; done = true;
    timers.forEach(win.clearTimeout); timers = [];
    if (el) el.classList.add('out');
    later(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      el = null; root.classList.remove('amoore-splash-on'); themeColor(false);
      try { win.dispatchEvent(new win.CustomEvent('amoore:splash-done', { detail: { brand: brand } })); } catch (e) { /* старые браузеры */ }
    }, fast ? 380 : 620);
  }

  var armed = false;
  function arm() {                              // таймер удержания стартует, когда картинка реально показана
    if (armed) return; armed = true;
    var reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    later(function () { finish(false); }, reduce ? 1100 : c.ms);
  }

  function play() {
    if (plain || el) return;
    el = make(true);
    root.classList.add('amoore-splash-on');
    el.addEventListener('click', function () { finish(true); });
    d.addEventListener('keydown', function (e) { if (el && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) finish(true); });
    later(arm, 1800);                           // страховка: картинка не загрузилась
    later(function () { finish(false); }, c.ms + 3500);   // абсолютная страховка: заставка не может зависнуть
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { if (el) themeColor(true); }); else themeColor(true);
  }

  // Клик по логотипу слева сверху: мгновенно закрываем экран цветом бренда и перезагружаем на главную — заставка сыграет заново.
  function home() {
    var u = win.location.pathname + win.location.search;
    var cover = d.getElementById('amoore-splash');
    if (!cover) { cover = make(false); cover.className = 'cover'; void cover.offsetWidth; cover.className = 'cover on'; }
    win.setTimeout(function () { if (win.location.hash) win.location.assign(u); else win.location.reload(); }, 170);
  }
  d.addEventListener('click', function (e) {
    var t = e.target, a = t && t.closest ? t.closest('.ux-logo') : null;
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    home();
  }, true);

  win.amooreSplash = { brand: brand, play: function () { done = false; armed = false; play(); }, home: home };
  play();
})();

}
