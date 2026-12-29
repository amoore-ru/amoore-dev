(function(){try{var d=document.documentElement,a=localStorage.getItem('amoore_text_size'),g=localStorage.getItem('amoore_glass'),S=[.82,.88,.92,1,1.08,1.16,1.26];if(a!==null&&S[+a])d.style.setProperty('--fs',S[+a]);if(g!==null&&+g>=0&&+g<=100)d.style.setProperty('--glass-k',+g/100);}catch(e){}})(); // v5.8.1: размер текста и эффект стекла
/* =====================================================================
   amoore-ux.js — v4.3 POLISH · единая шапка (Unified Topbar) и тема
   ЕДИНЫЙ файл для amoore-dev / amoore-ru / amoore-studio: побайтно одинаков (синхронизируется scripts/sync_shared.sh).
   Что делает:
   • тема Тёмная/Светлая: хранится в localStorage["theme"], ставит data-theme на <html> до отрисовки;
   • шапка .ux-topbar: бургер-меню на мобильных, кнопка темы, шестерёнка (только админам),
     блок пользователя и «Выйти» (по сессии админа из localStorage["amoore_dev_auth"]);
   • чип версии: клик → событие "amoore:changelog" (каждый сайт открывает свою модалку Changelog).
   Не зависит от Supabase и других скриптов.
   ===================================================================== */
(function () {
  'use strict';
  if (window.amooreUX) return;

  var THEME_KEY = 'theme';
  var LEGACY_THEME_KEY = 'amoore-studio-theme-v2';   // старый ключ Студии — переносим один раз
  var AUTH_KEY = 'amoore_dev_auth';                   // сессия админа (общий ключ экосистемы)
  var GOD_KEY = 'amoore_god';
  var BAR_COLOR = { dark: '#000000', light: '#ffffff' };
  var root = document.documentElement;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }

  // ------------------------------------------------------------------ тема
  function systemTheme() {
    try { if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'; } catch (e) {}
    return 'dark';
  }
  // три режима: 'light' | 'dark' | 'system' (нет записи = «системная»). data-theme всегда light|dark (итог), data-theme-pref — выбор человека
  function themePref() {
    var t = lsGet(THEME_KEY) || lsGet(LEGACY_THEME_KEY);
    return t === 'light' || t === 'dark' ? t : 'system';
  }
  function readTheme() { var p = themePref(); return p === 'system' ? systemTheme() : p; }
  var THEME_LABEL = { system: 'Тема: системная', light: 'Тема: светлая', dark: 'Тема: тёмная' };
  var AUTO_ICO = '<svg class="ux-ico-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
  function paintTheme(t) {
    root.setAttribute('data-theme', t);
    root.setAttribute('data-theme-pref', themePref());
    root.style.colorScheme = t;
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', BAR_COLOR[t]);
    var btns = document.querySelectorAll('[data-ux-theme]');
    for (var j = 0; j < btns.length; j++) {
      if (!btns[j].querySelector('.ux-ico-auto')) btns[j].insertAdjacentHTML('beforeend', AUTO_ICO);
      var pref = themePref(), nextName = pref === 'system' ? 'светлая' : pref === 'light' ? 'тёмная' : 'системная';
      btns[j].setAttribute('aria-label', THEME_LABEL[pref] + '. Нажмите — ' + nextName);
      btns[j].setAttribute('title', THEME_LABEL[pref]);
      btns[j].setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
  }
  function setTheme(p) {
    p = p === 'light' || p === 'dark' ? p : 'system';
    if (p === 'system') { try { localStorage.removeItem(THEME_KEY); localStorage.removeItem(LEGACY_THEME_KEY); } catch (e) {} } else lsSet(THEME_KEY, p);
    var t = readTheme();
    paintTheme(t);
    try { document.dispatchEvent(new CustomEvent('amoore:theme', { detail: { theme: t, pref: p } })); } catch (e) {}
    return t;
  }
  function getTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function toggleTheme() { var p = themePref(); return setTheme(p === 'system' ? 'light' : p === 'light' ? 'dark' : 'system'); }
  try {   // «системная» тема следует за ОС «на лету»
    var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    var onMq = function () { if (themePref() === 'system') paintTheme(readTheme()); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
  } catch (e) {}

  paintTheme(readTheme());     // до первой отрисовки: скрипт подключается в <head>

  // ------------------------------------------------------------------ версия
  // v6.0: чип версии на главном экране — только мажор: 5.8.0 → «v5». Полная запись (v6.1.1) — только внутри Changelog (core: fmtVerFull).
  function shortVer(v) { var m = /^\s*v?(\d+)/i.exec(String(v == null ? '' : v)); return m ? m[1] : String(v == null ? '' : v); }
  function setVersion(v) {
    var chips = document.querySelectorAll('[data-ux-chip]');
    for (var i = 0; i < chips.length; i++) chips[i].textContent = 'v' + shortVer(v);
  }

  // ------------------------------------------------------------------ пользователь
  function session() {
    try {
      var raw = lsGet(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.access_token) return null;
      if (d.expires_at && Date.now() > d.expires_at) return null;
      return d;
    } catch (e) { return null; }
  }
  function each(sel, fn) { var n = document.querySelectorAll(sel); for (var i = 0; i < n.length; i++) fn(n[i]); }
  function setUser(u) {
    var on = !!u;
    var pc = window.amooreProfileCache;      // v5.2: ник и роль — из единого профиля amoore id
    var name = on ? String((pc && pc.display_name) || u.nickname || u.name || u.email || 'Пользователь') : '';
    var isAdmin = on && (u.role === 'super_admin' || u.role === 'admin' || (pc && pc.role === 'super_admin'));
    each('[data-ux-user]', function (n) { n.hidden = !on; });
    each('[data-ux-logout]', function (n) { n.hidden = !on; });
    each('[data-ux-settings]', function (n) { n.hidden = !isAdmin; });
    each('[data-ux-user-name]', function (n) { n.textContent = name; });
    each('[data-ux-avatar]', function (n) {
      n.textContent = name ? name.charAt(0).toUpperCase() : '';
      if (pc && pc.avatar_color) { n.style.background = pc.avatar_color; n.style.color = '#151515'; }
    });
  }
  function clearUser() { setUser(null); }
  document.addEventListener('amoore:profile', function () { var s = session(); if (s) setUser(s); });
  function logout() {
    var ev;
    try { ev = new CustomEvent('amoore:logout', { cancelable: true }); } catch (e) { ev = null; }
    if (ev && !document.dispatchEvent(ev)) return;   // сайт сам обработал выход (админка)
    lsDel(AUTH_KEY); lsDel(GOD_KEY);
    location.reload();
  }

  // ------------------------------------------------------------------ меню (бургер)
  function bar() { return document.querySelector('.ux-topbar'); }
  // v6.0: бургер-меню удалено навсегда (навигация — пилюли). setMenu оставлен только как внутренний сброс состояния.
  function setMenu(open) {
    var b = bar(); if (!b) return;
    b.classList.toggle('open', open);
    root.classList.toggle('ux-menu-open', open);
  }
  function closeMenu() { setMenu(false); }

  function init() {
    var b = bar();
    paintTheme(getTheme());
    if (!b) return;
    each('[data-ux-theme]', function (n) { n.addEventListener('click', toggleTheme); });
    each('[data-ux-logout]', function (n) { n.addEventListener('click', logout); });
    each('[data-ux-chip]', function (n) {
      n.addEventListener('click', function () {
        closeMenu();
        try { document.dispatchEvent(new CustomEvent('amoore:changelog')); } catch (e) {}
      });
    });
    // нажатие на пункт меню закрывает выпадашку (мобильные)
    each('.ux-nav a, .ux-nav button, .ux-settings-link', function (n) { n.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && b.classList.contains('open')) {
        closeMenu();
      }
    });
    document.addEventListener('click', function (e) {
      if (b.classList.contains('open') && !e.target.closest('.ux-topbar')) closeMenu();
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1359) closeMenu(); });
    setUser(session());
    window.addEventListener('storage', function (e) {
      if (e.key === AUTH_KEY || e.key === THEME_KEY) {
        if (e.key === THEME_KEY) paintTheme(readTheme()); else setUser(session());
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.amooreUX = {
    version: '4.4',
    getTheme: getTheme, getThemePref: themePref, setTheme: setTheme, toggleTheme: toggleTheme,
    setUser: setUser, clearUser: clearUser, session: session,
    setVersion: setVersion, shortVer: shortVer, closeMenu: closeMenu
  };
})();

/* v6.1: у вкладок навигации-пилюли на широком экране виден только значок — подпись дублируем в title (подсказка при наведении) */
(function () {
  function label() {
    var tabs = document.querySelectorAll('.ux-tab, .spa-tab');
    for (var i = 0; i < tabs.length; i++) {
      var el = tabs[i]; if (el.getAttribute('title')) continue;
      var s = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s*\d+\s*$/, '').replace(/\s+/g, ' ').trim();
      if (s) el.setAttribute('title', s);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', label); else label();
})();

/* v6.3: общий центр уведомлений (лендинг и Студия). В amoore Core свой колокольчик (#bell-btn) — модуль там не вмешивается.
   Источники: уведомления аккаунта (таблица notifications, если выполнен вход) и «Вышла версия …» из changelog.json. */
(function () {
  var SEEN = 'amoore_seen_ver', btn, dot, panel, rows = [], sys = null, sb = null;
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function ago(iso) { var d = new Date(iso); if (isNaN(d)) return ''; var m = Math.round((Date.now() - d) / 60000); if (m < 1) return 'сейчас'; if (m < 60) return m + ' мин'; if (m < 1440) return Math.round(m / 60) + ' ч'; return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }); }
  function ensure() {
    btn = document.querySelector('[data-ux-bell]');
    if (!btn) {
      var tools = document.querySelector('.ux-tools'); if (!tools) return false;
      btn = mk('button', 'ux-icon-btn ux-bell'); btn.type = 'button'; btn.setAttribute('data-ux-bell', ''); btn.title = 'Уведомления';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
      tools.appendChild(btn);
    }
    btn.hidden = false; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
    dot = btn.querySelector('.ux-bell-dot'); if (!dot) { dot = mk('span', 'ux-bell-dot'); dot.hidden = true; btn.appendChild(dot); }
    return true;
  }
  function items() {
    var list = rows.map(function (x) { return { title: x.title, body: x.body, link: x.link, unread: !x.read_at, at: x.created_at, db: true }; });
    if (sys) list.push(sys);
    return list;
  }
  function paintDot() { var n = items().filter(function (x) { return x.unread; }).length; dot.hidden = !n; btn.setAttribute('aria-label', n ? 'Уведомления: ' + n + ' новых' : 'Уведомления'); }
  function build() {
    if (panel) panel.remove();
    panel = mk('div', 'ux-notify'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Уведомления');
    var head = mk('div', 'ux-notify-head'); head.appendChild(mk('strong', '', 'Уведомления'));
    var all = mk('button', 'ux-notify-readall', 'Прочитать всё'); all.type = 'button'; head.appendChild(all); panel.appendChild(head);
    var list = mk('div', 'ux-notify-list'), its = items();
    if (!its.length) list.appendChild(mk('p', 'ux-notify-empty', 'Пока тихо.'));
    its.forEach(function (x) {
      var it = mk('div', 'ux-notify-item' + (x.unread ? ' unread' : '')); it.appendChild(mk('strong', '', x.title));
      if (x.at) it.appendChild(mk('time', '', ago(x.at))); if (x.body) it.appendChild(mk('span', '', x.body));
      var to = x.link || (x.db ? '' : '#news'); if (/^(#[a-z0-9\/_-]*|https:\/\/\S+)$/i.test(to)) { it.style.cursor = 'pointer'; it.tabIndex = 0; it.setAttribute('role', 'button'); var go = function () { if (!x.db && sys) { sys.unread = false; try { localStorage.setItem(SEEN, sys.ver); } catch (e) {} paintDot(); } close(); if (to.charAt(0) === '#') location.hash = to; else window.open(to, '_blank', 'noopener'); }; it.addEventListener('click', go); it.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); }); }
      list.appendChild(it);
    });
    panel.appendChild(list); document.body.appendChild(panel);
    all.addEventListener('click', function () {
      if (sys) { sys.unread = false; try { localStorage.setItem(SEEN, sys.ver); } catch (e) {} }
      var done = function () { load(); build(); open(); };
      if (sb && rows.some(function (x) { return !x.read_at; })) sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null).then(done); else { paintDot(); build(); open(); }
    });
  }
  function open() { if (!panel) build(); void panel.offsetWidth; panel.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  function close() { if (panel) panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
  function isOpen() { return !!panel && panel.classList.contains('is-open'); }
  async function load() {
    try {
      var id = window.amooreID, u = id && await id.getProfile();
      if (u && id.sb) { sb = id.sb; var r = await sb.from('notifications').select('id,title,body,link,read_at,created_at').order('created_at', { ascending: false }).limit(10); rows = (r && r.data) || []; }
    } catch (e) {}
    paintDot();
  }
  async function loadSys() {
    try {
      var r = await fetch('changelog.json', { cache: 'no-cache' }); var c = await r.json();
      var v = (c.versions || []).filter(function (x) { return !x.soon; })[0]; if (!v) return;
      var seen = ''; try { seen = localStorage.getItem(SEEN) || ''; } catch (e) {}
      sys = { ver: v.version, title: 'Вышла версия ' + v.version + (v.title ? ' · ' + v.title : ''), body: (v.items || [])[0] || '', at: v.date, unread: seen !== v.version };
    } catch (e) {}
    paintDot();
  }
  function init() {
    if (document.getElementById('bell-btn')) return;   // amoore Core: свой колокольчик
    if (!ensure()) return;
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (isOpen()) close(); else { build(); open(); } });
    document.addEventListener('click', function (e) { if (isOpen() && !panel.contains(e.target) && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('amoore:id-ready', load); document.addEventListener('amoore:profile', load);
    loadSys(); setTimeout(load, 1200);
    window.amooreNotify = { open: function () { build(); open(); }, close: close, refresh: function () { load(); loadSys(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* v6.4.0 · Сессии Supabase в PWA (iOS выгружает localStorage → аккаунт «вылетал»).
   window.amooreSessionStorage — адаптер для supabase-js: localStorage + зеркало в IndexedDB (читаем из зеркала, если localStorage очистили).
   window.amooreKeepSession(sb) — при возврате в приложение (visibilitychange/pageshow/online) принудительно обновляет сессию (не чаще раза в 20 с). */
(function () {
  'use strict';
  if (window.amooreSessionStorage) return;
  var DB = 'amoore-session', ST = 'kv', dbp = null;
  function idb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try {
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(ST); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
    return dbp;
  }
  function idbDo(mode, fn) {
    return idb().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try { var tx = db.transaction(ST, mode), rq = fn(tx.objectStore(ST)); tx.oncomplete = function () { res(rq && rq.result !== undefined ? rq.result : null); }; tx.onerror = tx.onabort = function () { res(null); }; }
        catch (e) { res(null); }
      });
    });
  }
  window.amooreSessionStorage = {
    getItem: function (k) {
      var v = null; try { v = localStorage.getItem(k); } catch (e) {}
      if (v != null) return Promise.resolve(v);
      return idbDo('readonly', function (s) { return s.get(k); }).then(function (r) { if (r != null) { try { localStorage.setItem(k, r); } catch (e) {} } return r; });
    },
    setItem: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} return idbDo('readwrite', function (s) { return s.put(v, k); }).then(function () {}); },
    removeItem: function (k) { try { localStorage.removeItem(k); } catch (e) {} return idbDo('readwrite', function (s) { return s.delete(k); }).then(function () {}); }
  };
  var last = 0;
  window.amooreKeepSession = function (sb) {
    if (!sb || !sb.auth || sb.__keep) return; sb.__keep = 1;
    function refresh() {
      if (document.visibilityState === 'hidden' || Date.now() - last < 20000) return; last = Date.now();
      try { sb.auth.getSession().then(function (r) { if (r && r.data && r.data.session) return sb.auth.refreshSession(); }).catch(function () {}); } catch (e) {}
    }
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh); window.addEventListener('online', refresh); window.addEventListener('focus', refresh);
  };
})();

/* v6.4.0: «слайдер» навигации — стеклянная капсула-подложка плавно переезжает под активную вкладку (как в Telegram).
   Телефон (панель горизонтальная) — сдвиг по X; альбом/планшет/ПК (вертикальная) — по Y. Без вкладки .active капсула скрыта. */
(function () {
  var nav, ind, raf = 0;
  function active() { return nav ? nav.querySelector('.ux-tab.active, .ux-tab[aria-current="page"]') : null; }
  function place(instant) {
    var t = active();
    if (!t || !t.offsetParent) { ind.classList.remove('on'); return; }
    if (instant) ind.classList.add('noanim');
    ind.style.width = t.offsetWidth + 'px'; ind.style.height = t.offsetHeight + 'px';
    ind.style.transform = 'translate3d(' + t.offsetLeft + 'px,' + t.offsetTop + 'px,0)';
    ind.classList.add('on');
    if (instant) { void ind.offsetWidth; ind.classList.remove('noanim'); }
  }
  function soon(instant) { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { place(!!instant); }); }
  function init() {
    nav = document.getElementById('ux-nav') || document.querySelector('.ux-nav'); if (!nav || nav.querySelector('.ux-nav-ind')) return;
    if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
    ind = document.createElement('span'); ind.className = 'ux-nav-ind noanim'; ind.setAttribute('aria-hidden', 'true');
    nav.insertBefore(ind, nav.firstChild); nav.classList.add('has-ind');
    if (window.MutationObserver) new MutationObserver(function () { soon(false); }).observe(nav, { attributes: true, attributeFilter: ['class', 'aria-current'], subtree: true });
    window.addEventListener('resize', function () { soon(true); }, { passive: true });
    window.addEventListener('orientationchange', function () { soon(true); });
    window.addEventListener('load', function () { soon(true); });
    window.addEventListener('amoore:splash-done', function () { soon(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { soon(true); });
    soon(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
