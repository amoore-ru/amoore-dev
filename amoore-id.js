/**
 * amoore-id.js — v5.8.0 «SMART AUTH & PRE-RUST» · amoore id (единый аккаунт). Побайтно одинаков во всех трёх сайтах.
 * Подключение (после supabase-js):  <script src="amoore-id.js"></script>
 *   amooreID.init({ site: 'dev'|'studio'|'landing', sb: <существующий клиент, необязательно> })
 * API: signIn(email,pw) · sendCode(email, create)/verifyCode (вход ТОЛЬКО по 6-значному коду из письма) · consumeUrl() (SSO) · ensureOnboarded()
 *      openProfile() / renderProfile(host) (вкладки: Профиль · Бизнес-ассистент · Баллы · Безопасность · Уведомления) · ssoOpen(target) · listSessions/revokeOthers · linkTelegram · people.* (только Boss)
 */
/* ⚠ ГЕНЕРИРУЕТСЯ из src/shared/id/*.ts (npm run build:shared). Не правьте руками. */
"use strict";
(() => {
  // src/shared/id/config.ts
  var SB_URL = window.AMOORE_SUPABASE_URL || "https://wogouiecoigzmxqccnsk.supabase.co";
  var SB_ANON = window.AMOORE_SUPABASE_ANON || "sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q";
  var SITES = { dev: "https://core.amoore.cc.cd/", studio: "https://studio.amoore.cc.cd/", landing: "https://amoore.cc.cd/", app: "https://chat.amoore.cc.cd/" };
  var USERNAME_RE = /^[a-z0-9_]{3,24}$/;
  var ROLE_RU = { user: "Пользователь", moderator: "Модератор", admin: "Администратор", super_admin: "Основатель", founder: "Основатель" };
  var ROLE_EN2RU = { founder: "Основатель", cofounder: "Сооснователь", super_admin: "Основатель", superadmin: "Основатель", admin: "Администратор", administrator: "Администратор", moder: "Модератор", moderator: "Модератор", mod: "Модератор", user: "Пользователь" };

  // src/shared/id/state.ts
  var S = {
    sb: null,
    site: "landing",
    profile: null,
    roleOverrides: null
  };

  // src/shared/id/ui.ts
  var AVATAR_COLORS = ["#d4af37", "#e9d9a6", "#c9a46a", "#b8864b", "#f3ede0", "#8b7cf7", "#b9aef9", "#6b5bd2"];
  function initial(p) {
    var n = String(p && (p.display_name || p.username) || "?").trim();
    return (n.charAt(0) || "?").toUpperCase();
  }
  function avatarEl(p, cls) {
    cls = cls || "aid-av";
    if (p && p.avatar_url) return el("img", { class: cls, alt: "", src: p.avatar_url });
    return el("div", { class: cls + " aid-av-ph", "aria-hidden": "true", text: initial(p), style: "background:" + (p && p.avatar_color || AVATAR_COLORS[0]) });
  }
  async function registerSite(title, url) {
    var u = await user();
    if (!u || !/^https:\/\/[^\s]{3,300}$/i.test(String(url || ""))) return false;
    var r = await S.sb.from("user_sites").upsert({ user_id: u.id, title: String(title || "Сайт").slice(0, 80), url, is_public: true }, { onConflict: "user_id,url" });
    return !r.error;
  }
  function announce(p) {
    try {
      document.dispatchEvent(new CustomEvent("amoore:profile", { detail: p }));
    } catch (e) {
    }
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function(k) {
      if (attrs[k] === null || attrs[k] === void 0 || attrs[k] === false) return;
      if (k === "text") n.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function(c) {
      if (c) n.appendChild(c);
    });
    return n;
  }
  function err(e) {
    var m = e && e.message || String(e);
    if (/Invalid login/i.test(m)) return "Неверный email или пароль";
    if (/\botp\b|token has expired|invalid (otp|token|code)|otp.*(expired|invalid)/i.test(m)) return "Код неверный или устарел";
    if (/rate limit|too many/i.test(m)) return "Слишком много попыток, подождите немного";
    if (/forbidden/i.test(m)) return "Недостаточно прав";
    if (/username/i.test(m) && /duplicate|unique/i.test(m)) return "Этот username уже занят";
    return m;
  }

  // src/shared/id/profile-data.ts
  async function getProfile(force) {
    if (S.profile && !force) return S.profile;
    var u = await user();
    if (!u) return null;
    var r = await S.sb.from("profiles").select("id,username,avatar_url,role,telegram_id,is_banned,ban_reason,onboarded,rewards_balance,bio,is_public,referred_by,display_name,avatar_color,banner_url,show_telegram,show_points").eq("id", u.id).maybeSingle();
    S.profile = r.data || null;
    window.amooreProfileCache = S.profile;
    if (S.profile) announce(S.profile);
    return S.profile;
  }
  function toWebp(file, size) {
    return new Promise(function(ok, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function() {
        var c = document.createElement("canvas");
        c.width = c.height = size;
        var s = Math.min(img.width, img.height), ctx = c.getContext("2d");
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        URL.revokeObjectURL(url);
        c.toBlob(function(b) {
          b ? ok(b) : bad(new Error("Не удалось обработать картинку"));
        }, "image/webp", 0.85);
      };
      img.onerror = function() {
        URL.revokeObjectURL(url);
        bad(new Error("Файл не похож на изображение"));
      };
      img.src = url;
    });
  }
  async function saveProfile(username, file, color) {
    var u = await user();
    if (!u) throw new Error("Нужно войти");
    username = (username || "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) throw new Error("Никнейм (username): 3–24 символа, a–z, 0–9 и _");
    var p = await getProfile(), url = p && p.avatar_url;
    if (file) url = await uploadAvatar(file, u);
    color = color || p && p.avatar_color || "";
    if (!url && !color) throw new Error("Загрузите фото или выберите цвет аватарки");
    var patch = { username, avatar_url: url || "" };
    if (color) patch.avatar_color = color;
    var r = await S.sb.from("profiles").update(patch).eq("id", u.id);
    if (r.error) throw new Error(err(r.error));
    await S.sb.rpc("log_event", { p_action: "profile_update" });
    var np = await getProfile(true);
    announce(np);
    return np;
  }
  async function uploadAvatar(file, u) {
    if (file.size > 8 * 1024 * 1024) throw new Error("Файл больше 8 МБ");
    var blob = await toWebp(file, 256), path = u.id + "/avatar.webp";
    var up = await S.sb.storage.from("avatars").upload(path, blob, { upsert: true, contentType: "image/webp", cacheControl: "3600" });
    if (up.error) throw new Error(err(up.error));
    return S.sb.storage.from("avatars").getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
  }

  // src/shared/id/auth.ts
  function init(o) {
    o = o || {};
    S.site = o.site || window.AMOORE_SITE_ID || "landing";
    S.sb = o.sb || window.supabase && window.supabase.createClient(SB_URL, SB_ANON, {
      auth: Object.assign({ persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "amoore-id-" + S.site }, window.amooreSessionStorage ? { storage: window.amooreSessionStorage } : {})
    });
    if (S.sb && window.amooreKeepSession) window.amooreKeepSession(S.sb);
    api.sb = S.sb;
    return S.sb;
  }
  async function user() {
    var r = await S.sb.auth.getSession();
    return r.data.session ? r.data.session.user : null;
  }
  function sessionId() {
    try {
      return S.sb.auth.getSession().then(function(r) {
        var t = r.data.session && r.data.session.access_token;
        return t ? JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).session_id : null;
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }
  async function lockLeft(email) {
    var r = await S.sb.rpc("auth_lock_status", { p_email: email });
    return r.error ? 0 : r.data || 0;
  }
  function lockMsg(s) {
    return "Аккаунт временно заблокирован. Повторите через " + Math.ceil(s / 60) + " мин.";
  }
  async function afterLogin() {
    await S.sb.rpc("auth_note_success");
    await S.sb.rpc("register_session");
    return getProfile(true);
  }
  async function signIn(email, password) {
    email = (email || "").trim().toLowerCase();
    var left = await lockLeft(email);
    if (left > 0) throw new Error(lockMsg(left));
    var r = await S.sb.auth.signInWithPassword({ email, password });
    if (r.error) {
      var l2 = await S.sb.rpc("auth_note_failure", { p_email: email });
      if (l2.data > 0) throw new Error(lockMsg(l2.data));
      throw new Error(err(r.error));
    }
    return afterLogin();
  }
  async function sendCode(email, create) {
    var e = (email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new Error("Введите корректный email");
    var left = await lockLeft(e);
    if (left > 0) throw new Error(lockMsg(left));
    var r = await S.sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: !!create } });
    if (r.error) throw new Error(err(r.error));
  }
  async function verifyCode(email, code) {
    var r = await S.sb.auth.verifyOtp({ email: (email || "").trim().toLowerCase(), token: String(code).trim(), type: "email" });
    if (r.error) {
      await S.sb.rpc("auth_note_failure", { p_email: email });
      throw new Error(err(r.error));
    }
    return afterLogin();
  }
  async function signOut() {
    try {
      await S.sb.rpc("log_event", { p_action: "logout" });
    } catch (e) {
    }
    await S.sb.auth.signOut();
    S.profile = null;
  }
  async function consumeUrl() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ""));
    var clean = function() {
      history.replaceState(null, "", location.pathname + location.search);
    };
    if (h.get("access_token") || h.get("refresh_token")) {
      clean();
      return null;
    }
    if (h.get("sso")) {
      var tok = h.get("sso");
      clean();
      var res = await fetch(SB_URL + "/functions/v1/sso-exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SB_ANON },
        body: JSON.stringify({ token: tok, target: S.site })
      });
      var d = await res.json().catch(function() {
        return {};
      });
      if (!res.ok) throw new Error(d.error === "invalid_or_expired" ? "SSO-ссылка устарела, откройте заново" : "SSO не удался");
      var v = await S.sb.auth.verifyOtp({ token_hash: d.token_hash, type: d.type });
      if (v.error) throw new Error(err(v.error));
      return afterLogin();
    }
    return null;
  }
  async function ssoOpen(target) {
    var r = await S.sb.rpc("sso_issue", { p_target: target });
    if (r.error) throw new Error(err(r.error));
    window.open(SITES[target] + "#sso=" + r.data, "_blank", "noopener");
  }

  // src/shared/id/overlay.ts
  var CSS = ".aid-ov{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:rgba(7,11,22,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-family:var(--nx-font-body,system-ui,sans-serif)}.aid-card{width:100%;max-width:400px;max-height:90vh;overflow:auto;padding:22px;border-radius:20px;color:var(--nx-ink,#eef0f7);background:var(--nx-modal-bg,rgba(13,18,32,.95));border:var(--nx-glass-border,1px solid rgba(212,175,55,.2));box-shadow:var(--nx-glass-shadow,0 8px 32px rgba(0,0,0,.35))}.aid-card h2{margin:0 0 6px;font:700 calc(20px * var(--fs, 1)) var(--nx-font-head,system-ui)}.aid-card p{margin:0 0 14px;font-size:calc(13px * var(--fs, 1));color:var(--nx-muted,#8b90a5)}.aid-card input[type=text]{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(212,175,55,.25);background:rgba(255,255,255,.05);color:inherit;font-size:calc(16px * var(--fs, 1));margin-bottom:12px}.aid-btn{width:100%;padding:12px;border:0;border-radius:12px;font-weight:700;font-size:calc(15px * var(--fs, 1));cursor:pointer;color:#17151d;background:var(--nx-btn-gradient,#d4af37);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}.aid-btn:active{transform:scale(.96)}.aid-btn[disabled]{opacity:.6}.aid-ghost{background:transparent;color:var(--nx-muted,#8b90a5);border:1px solid rgba(212,175,55,.2);margin-top:8px}.aid-err{min-height:18px;color:#ff7b7b;font-size:calc(13px * var(--fs, 1));margin:0 0 8px}.aid-av{width:84px;height:84px;border-radius:50%;object-fit:cover;background:rgba(255,255,255,.08);display:block;margin:0 auto 12px;border:2px solid rgba(212,175,55,.4)}.aid-wide{max-width:520px}/* вкладки .aid-tabs — единый компонент «Пилюли» в amoore-theme.css (v5.5) */.aid-f{display:block;margin:0 0 12px}.aid-f>span{display:block;font-size:calc(12px * var(--fs, 1));color:var(--nx-muted,#8b90a5);margin-bottom:4px}.aid-inl{display:flex;align-items:center;gap:10px}.aid-card textarea,.aid-card input[type=password],.aid-card input[readonly]{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(212,175,55,.25);background:rgba(255,255,255,.05);color:inherit;font:calc(16px * var(--fs, 1)) var(--nx-font-body,system-ui);margin-bottom:12px;resize:vertical}.aid-hint{font-size:calc(12px * var(--fs, 1));color:var(--nx-muted,#8b90a5);margin:6px 0 12px;overflow-wrap:anywhere}.aid-hint a{color:inherit}.aid-big{font:700 calc(28px * var(--fs, 1)) var(--nx-font-head,system-ui);margin:4px 0 8px}.aid-x{border:0;background:none;color:inherit;font-size:calc(22px * var(--fs, 1));line-height:1;cursor:pointer;padding:0 6px}.aid-row{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid rgba(212,175,55,.12);font-size:calc(13px * var(--fs, 1))}.aid-row small{color:var(--nx-muted,#8b90a5)}.aid-av-ph{display:flex;align-items:center;justify-content:center;font:800 calc(34px * var(--fs, 1)) var(--nx-font-head,system-ui);color:#17151d;border-color:rgba(255,255,255,.25)}.aid-pal{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}.aid-sw-c{width:30px;height:30px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0;box-shadow:0 0 0 1px rgba(255,255,255,.2)}.aid-sw-c.on{border-color:#fff;box-shadow:0 0 0 2px rgba(212,175,55,.9)}.aid-inline{max-width:100%;max-height:none;overflow:visible;box-shadow:none;border:0;background:transparent;padding:0}.aid-role{display:inline-block;padding:3px 12px;border-radius:999px;font:700 calc(12px * var(--fs, 1)) var(--nx-font-body,system-ui);background:rgba(212,175,55,.16);color:var(--nx-gold,#d4af37);border:1px solid rgba(212,175,55,.35)}.aid-center{text-align:center}.aid-card input,.aid-card textarea,.aid-card select{box-sizing:border-box;max-width:100%}.aid-card{overflow-x:hidden}.aid-send{margin:-2px 0 12px;background:transparent;color:inherit;border:1px solid rgba(212,175,55,.45)}.aid-codebox{margin:0 0 4px}.aid-codebox input{letter-spacing:.35em;text-align:center;font-weight:700}.aid-white{margin-top:10px;background:#fff;color:#17151d;border:1px solid rgba(0,0,0,.12)}.aid-btn.aid-sm{width:auto;min-height:0;padding:7px 16px;font-size:calc(13px * var(--fs, 1));border-radius:10px}.aid-card .aid-f{width:100%;min-width:0}.aid-card .aid-f input,.aid-card .aid-f textarea{display:block;width:100%;margin-bottom:0}.aid-card .aid-f+.aid-f{margin-top:14px}.aid-card .aid-av{flex:none;margin-left:auto;margin-right:auto}.aid-card .aid-center{display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:14px}.aid-card .aid-center>*{margin-top:0;margin-bottom:0}.aid-card .aid-f.aid-inl{display:flex;flex-flow:row nowrap;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:4px 0}.aid-card .aid-f.aid-inl>span{flex:1 1 auto;min-width:0;margin:0;font-size:calc(14px * var(--fs, 1));color:inherit;overflow-wrap:anywhere}.aid-card .aid-f.aid-inl>.aid-sw{order:2}.aid-banner{width:100%;height:110px;border-radius:16px;background:linear-gradient(120deg,#d4af37 0%,#8a5cf6 55%,#2dd4bf 100%);background-size:cover;background-position:center}.aid-banwrap{margin-bottom:8px}.aid-link{display:block;margin:-4px 0 10px;padding:0;border:0;background:none;color:var(--nx-gold,#d4af37);font-size:calc(13px * var(--fs, 1));cursor:pointer;text-align:left;text-decoration:underline}.aid-sel,.aid-card textarea,.aid-search{width:100%;box-sizing:border-box;padding:11px 12px;margin-bottom:8px;border-radius:12px;border:1px solid rgba(139,144,165,.32);background:transparent;color:inherit;font-size:calc(16px * var(--fs, 1))}.aid-person{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;text-decoration:none;color:inherit;border:1px solid rgba(139,144,165,.22);margin-bottom:6px;min-width:0}.aid-person span{display:flex;flex-direction:column;min-width:0}.aid-person b,.aid-person small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.aid-person:hover{border-color:rgba(212,175,55,.6)}.aid-btnrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.aid-pill{padding:7px 16px;border-radius:999px;font-weight:600;font-size:calc(13px * var(--fs, 1));cursor:pointer;color:inherit;background:rgba(139,144,165,.16);border:1px solid rgba(139,144,165,.32)}.aid-pill:hover{background:rgba(139,144,165,.26)}.aid-soon{padding:22px 16px;text-align:center;border-radius:16px;border:1px dashed rgba(139,144,165,.4);margin-top:12px}.aid-soon p{margin:6px 0 0;font-size:calc(13px * var(--fs, 1));opacity:.75}.aid-toast{position:fixed;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;z-index:100000;padding:12px 22px;border-radius:999px;font-weight:700;color:#17151d;background:var(--nx-btn-gradient,#d4af37);box-shadow:0 12px 32px rgba(0,0,0,.35);transition:all .35s ease}.aid-toast.on{opacity:1;transform:translate(-50%,0)}@media (max-width:420px){.aid-card{padding:18px 14px}.aid-ov{padding-left:10px;padding-right:10px}}";
  function ensureCss() {
    if (!document.getElementById("aid-css")) {
      var s = el("style", { id: "aid-css" });
      s.textContent = CSS;
      document.head.appendChild(s);
    }
  }
  function overlay(card) {
    ensureCss();
    var ov = el("div", { class: "aid-ov", role: "dialog", "aria-modal": "true" }, [card]);
    document.body.appendChild(ov);
    return ov;
  }

  // src/shared/id/onboarding.ts
  var OB_KEY = "amoore_onboarded_";
  function hasUsername(p) {
    return !!(p && String(p.username || "").trim());
  }
  function isOnboarded(p) {
    return !!(p && (p.onboarded || hasUsername(p)));
  }
  function obFlag(uid, set) {
    try {
      if (set) localStorage.setItem(OB_KEY + uid, "1");
      return localStorage.getItem(OB_KEY + uid) === "1";
    } catch (e) {
      return false;
    }
  }
  function ensureOnboarded() {
    return getProfile(true).then(function(p) {
      if (!p) return null;
      if (p.is_banned) {
        alert("Аккаунт заблокирован" + (p.ban_reason ? ": " + p.ban_reason : ""));
        return signOut().then(function() {
          return null;
        });
      }
      if (isOnboarded(p)) {
        obFlag(p.id, true);
        return p;
      }
      if (obFlag(p.id)) return p;
      return new Promise(function(done) {
        var picked = null, color = p.avatar_color || AVATAR_COLORS[0], avWrap = el("div", { class: "aid-center" });
        function paintAv() {
          avWrap.textContent = "";
          avWrap.appendChild(avatarEl({ username: name.value || p.username, avatar_url: picked ? URL.createObjectURL(picked) : p.avatar_url, avatar_color: color }));
        }
        var file = el("input", { type: "file", accept: "image/*", hidden: "" }), name = el("input", { type: "text", placeholder: "никнейм (латиницей)", maxlength: "24", autocomplete: "off", autocapitalize: "none" });
        name.value = p.username || "";
        var msg = el("div", { class: "aid-err", role: "alert" });
        file.addEventListener("change", function() {
          picked = file.files[0] || null;
          paintAv();
        });
        name.addEventListener("input", function() {
          if (!picked && !p.avatar_url) paintAv();
        });
        var pal = el("div", { class: "aid-pal", role: "radiogroup", "aria-label": "Цвет аватарки" });
        AVATAR_COLORS.forEach(function(c) {
          pal.appendChild(el("button", { type: "button", class: "aid-sw-c" + (c === color ? " on" : ""), style: "background:" + c, "aria-label": "Цвет " + c, onclick: function() {
            color = c;
            Array.prototype.forEach.call(pal.children, function(b) {
              b.classList.toggle("on", b.style.background === c || b.getAttribute("aria-label") === "Цвет " + c);
            });
            paintAv();
          } }));
        });
        paintAv();
        var go = el("button", { class: "aid-btn", type: "button", text: "Продолжить" });
        go.addEventListener("click", function() {
          go.disabled = true;
          msg.textContent = "";
          saveProfile(name.value, picked, picked || p.avatar_url ? "" : color).then(function(np) {
            obFlag(np.id, true);
            ov.remove();
            done(np);
          }).catch(function(e) {
            msg.textContent = err(e);
            go.disabled = false;
          });
        });
        var out = el("button", { class: "aid-btn aid-ghost", type: "button", text: "Выйти", onclick: function() {
          signOut().then(function() {
            ov.remove();
            done(null);
          });
        } });
        var ov = overlay(el("div", { class: "aid-card" }, [
          el("h2", { text: "Добро пожаловать в amoore" }),
          el("p", { text: "Выберите никнейм и аватарку: загрузите фото или просто выберите цвет — без этого внутренние функции недоступны." }),
          avWrap,
          el("button", { class: "aid-btn aid-ghost aid-sm", type: "button", text: "Загрузить фото", onclick: function() {
            file.click();
          } }),
          file,
          el("div", { style: "height:12px" }),
          pal,
          name,
          msg,
          go,
          out
        ]));
      });
    });
  }

  // src/shared/id/profile-helpers.ts
  var TAB_ALIAS = { business: ["bot", "business"], memory: ["bot", "memory"], devices: ["security", "devices"], updates: ["profile", "updates"], sites: ["profile", "sites"], telegram: ["profile", "telegram"], rewards: ["points", "rewards"], follows: ["profile", "follows"], security: ["security", "security"], notify: ["system", "notify"] };
  function fmtDt(d) {
    return new Date(d).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }
  function field(label, node) {
    return el("label", { class: "aid-f" }, [el("span", { text: label }), node]);
  }
  function toggle(on, onchange) {
    var cb = el("input", { type: "checkbox", role: "switch", class: "aid-sw" });
    cb.checked = !!on;
    cb.addEventListener("change", function() {
      var v = cb.checked;
      if (!onchange) return;
      var r = onchange(v);
      if (r && typeof r.then === "function") r.then(function(ok) {
        if (ok === false) cb.checked = !v;
      }, function() {
        cb.checked = !v;
      });
    });
    return cb;
  }
  function shareUrl(p) {
    return location.origin + "/?ref=" + encodeURIComponent(p.username || "");
  }
  function publicUrl(p) {
    return location.origin + "/#u/" + encodeURIComponent(p.username || "");
  }
  async function copy(text, msg, ok) {
    try {
      await navigator.clipboard.writeText(text);
      msg.style.color = "#3ddc84";
      msg.textContent = ok || "Скопировано";
    } catch (e) {
      msg.style.color = "";
      msg.textContent = text;
    }
  }
  function say(msg, text, good) {
    msg.style.color = good ? "#3ddc84" : "";
    msg.textContent = text || "";
  }

  // src/shared/appearance.ts
  var KEY_TEXT = "amoore_text_size";
  var KEY_GLASS = "amoore_glass";
  var TEXT_STEPS = [0.82, 0.88, 0.92, 1, 1.08, 1.16, 1.26];
  var DEFAULT_TEXT_STEP = 2;
  var DEFAULT_GLASS = 50;
  function lsGet(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function lsSet(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
    }
  }
  function getTextStep() {
    const n = parseInt(lsGet(KEY_TEXT), 10);
    return n >= 0 && n < TEXT_STEPS.length ? n : DEFAULT_TEXT_STEP;
  }
  function getGlass() {
    const n = parseInt(lsGet(KEY_GLASS), 10);
    return n >= 0 && n <= 100 ? n : DEFAULT_GLASS;
  }
  function applyAppearance() {
    const root = document.documentElement;
    root.style.setProperty("--fs", String(TEXT_STEPS[getTextStep()]));
    root.style.setProperty("--glass-k", String(getGlass() / 100));
  }
  function setTextStep(i) {
    lsSet(KEY_TEXT, String(i));
    applyAppearance();
  }
  function setGlass(v) {
    lsSet(KEY_GLASS, String(v));
    applyAppearance();
  }
  function resetAppearance() {
    try {
      localStorage.removeItem(KEY_TEXT);
      localStorage.removeItem(KEY_GLASS);
    } catch (e) {
    }
    applyAppearance();
  }
  var ICON_GLASS_CLEAR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="13" height="10" rx="3.5"/><rect x="8" y="10" width="13" height="10" rx="3.5"/></svg>';
  var ICON_GLASS_TINT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="3" y="7" width="13" height="10" rx="3.5" opacity=".55"/><rect x="8" y="10" width="13" height="10" rx="3.5"/></svg>';
  function mk(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgEl(markup) {
    return document.importNode(new DOMParser().parseFromString(markup, "image/svg+xml").documentElement, true);
  }
  function iconSpan(markup) {
    const s = mk("span", "ap-ico");
    s.appendChild(svgEl(markup));
    return s;
  }
  function appearanceControls() {
    const wrap = mk("div", "ap-wrap");
    const th = mk("div", "ap-seg");
    th.setAttribute("role", "radiogroup");
    th.setAttribute("aria-label", "Тема");
    const now = () => {
      const v = lsGet("theme");
      return v === "light" || v === "dark" ? v : "system";
    };
    const paintTh = () => th.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.getAttribute("data-v") === now())));
    [["system", "Системная"], ["dark", "Чёрная"], ["light", "Белая"]].forEach((o) => {
      const b = mk("button", "", o[1]);
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("data-v", o[0]);
      b.addEventListener("click", () => {
        const ux = window.amooreUX;
        if (ux && ux.setTheme) ux.setTheme(o[0]);
        else {
          if (o[0] === "system") {
            try {
              localStorage.removeItem("theme");
            } catch (e) {
            }
          } else lsSet("theme", o[0]);
          document.documentElement.dataset.theme = o[0] === "system" ? matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light" : o[0];
        }
        paintTh();
      });
      th.appendChild(b);
    });
    paintTh();
    if (!document.getElementById("ap-seg-css")) {
      const s = mk("style");
      s.id = "ap-seg-css";
      s.textContent = "html body .ap-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;margin:0 0 16px;border-radius:999px;background:#8882}html body .ap-seg button{min-height:36px;margin:0;padding:0;border:0;border-radius:999px;background:none;color:inherit;font:600 13px system-ui;cursor:pointer}html body .ap-seg button[aria-checked=true]{background:#d4a94e;color:#111}";
      document.head.appendChild(s);
    }
    wrap.appendChild(mk("h3", "ap-h", "Тема"));
    wrap.appendChild(th);
    const t = mk("div", "ap-card");
    const tRow = mk("div", "ap-row");
    const small = mk("span", "ap-a ap-a-s", "A"), big = mk("span", "ap-a ap-a-l", "A");
    const tr = document.createElement("input");
    tr.type = "range";
    tr.className = "ap-range";
    tr.min = "0";
    tr.max = String(TEXT_STEPS.length - 1);
    tr.step = "1";
    tr.value = String(getTextStep());
    tr.setAttribute("aria-label", "Размер текста");
    tr.id = "ap-text";
    const ticks = mk("div", "ap-ticks");
    for (let i = 0; i < TEXT_STEPS.length; i++) ticks.appendChild(mk("i"));
    const track = mk("div", "ap-track");
    track.appendChild(tr);
    track.appendChild(ticks);
    tRow.appendChild(small);
    tRow.appendChild(track);
    tRow.appendChild(big);
    t.appendChild(tRow);
    const sample = mk("p", "ap-sample", "Так будет выглядеть текст на сайте.");
    const paintT = () => tr.style.setProperty("--ap-p", parseInt(tr.value, 10) / (TEXT_STEPS.length - 1) * 100 + "%");
    paintT();
    tr.addEventListener("input", () => {
      setTextStep(parseInt(tr.value, 10));
      paintT();
    });
    wrap.appendChild(mk("h3", "ap-h", "Размер текста"));
    wrap.appendChild(t);
    wrap.appendChild(sample);
    const g = mk("div", "ap-card");
    const gRow = mk("div", "ap-row");
    const gl = iconSpan(ICON_GLASS_CLEAR), gr = iconSpan(ICON_GLASS_TINT);
    const gi = document.createElement("input");
    gi.type = "range";
    gi.className = "ap-range";
    gi.min = "0";
    gi.max = "100";
    gi.step = "1";
    gi.value = String(getGlass());
    gi.setAttribute("aria-label", "Эффект стекла");
    gi.id = "ap-glass";
    const gTrack = mk("div", "ap-track");
    gTrack.appendChild(gi);
    gRow.appendChild(gl);
    gRow.appendChild(gTrack);
    gRow.appendChild(gr);
    g.appendChild(gRow);
    const paintG = () => gi.style.setProperty("--ap-p", gi.value + "%");
    paintG();
    gi.addEventListener("input", () => {
      setGlass(parseInt(gi.value, 10));
      paintG();
    });
    const cap = mk("div", "ap-cap");
    cap.appendChild(mk("span", "", "Прозрачный"));
    cap.appendChild(mk("span", "", "Плотный"));
    wrap.appendChild(mk("h3", "ap-h", "Эффект стекла"));
    wrap.appendChild(g);
    wrap.appendChild(cap);
    wrap.appendChild(mk("p", "ap-note", "Прозрачный — больше просвечивает фон, плотный — выше контраст текста и элементов."));
    const D = window.DeviceOrientationEvent, G = window.amooreGlass;
    if (D && D.requestPermission && G) {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = "aid-pill";
      tb.textContent = "Включить параллакс от наклона";
      tb.addEventListener("click", () => {
        G.tilt().then((ok) => {
          tb.textContent = ok ? "Параллакс от наклона включён" : "Доступ к наклону не выдан";
        });
      });
      wrap.appendChild(tb);
    }
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "aid-pill ap-reset";
    reset.textContent = "Сбросить";
    reset.addEventListener("click", () => {
      resetAppearance();
      tr.value = String(DEFAULT_TEXT_STEP);
      gi.value = String(DEFAULT_GLASS);
      paintT();
      paintG();
    });
    wrap.appendChild(reset);
    return wrap;
  }

  // src/shared/id/accordion.ts
  function accStore(id) {
    try {
      var v = sessionStorage.getItem("aid-acc:" + id);
      return v === "1" ? true : v === "0" ? false : null;
    } catch (e) {
      return null;
    }
  }
  function accSave(id, open) {
    try {
      sessionStorage.setItem("aid-acc:" + id, open ? "1" : "0");
    } catch (e) {
    }
  }
  function accordion(o) {
    var saved = accStore(o.id), isOpen = saved === null ? !!o.open : saved;
    var uid = "aid-acc-" + String(o.id).replace(/[^a-z0-9_-]/gi, "-");
    var cnt = el("span", { class: "aid-acc-n", "aria-hidden": "true" });
    var chev = el("span", { class: "aid-acc-chev", "aria-hidden": "true" });
    var btn = el(
      "button",
      { type: "button", class: "aid-acc-h", id: uid + "-h", "aria-expanded": String(isOpen), "aria-controls": uid + "-p" },
      [el("span", { class: "aid-acc-t", text: o.title }), cnt, chev]
    );
    var body = el("div", { class: "aid-acc-b" });
    var inner = el("div", { class: "aid-acc-i" }, [body]);
    var panel = el("div", { class: "aid-acc-p", id: uid + "-p", role: "region", "aria-labelledby": uid + "-h" }, [inner]);
    var root = el("section", { class: "aid-acc" + (o.nested ? " aid-acc-nested" : "") + (isOpen ? " open" : ""), "data-acc": o.id }, [btn, panel]);
    function apply(open) {
      root.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) panel.removeAttribute("inert");
      else panel.setAttribute("inert", "");
    }
    function setCount(n) {
      var has = n !== null && n !== void 0 && n !== "";
      cnt.textContent = has ? String(n) : "";
      cnt.style.display = has ? "" : "none";
    }
    setCount(o.count === void 0 ? null : o.count);
    apply(isOpen);
    btn.addEventListener("click", function() {
      var open = !root.classList.contains("open");
      apply(open);
      accSave(o.id, open);
    });
    return { root, body, header: btn, setCount, open: function() {
      apply(true);
      accSave(o.id, true);
    }, close: function() {
      apply(false);
      accSave(o.id, false);
    }, isOpen: function() {
      return root.classList.contains("open");
    } };
  }
  function limitedList(rows, limit, moreText) {
    var wrap = el("div", { class: "aid-lim" });
    rows.forEach(function(r, i) {
      if (i >= limit) r.hidden = true;
      wrap.appendChild(r);
    });
    if (rows.length > limit) {
      var more = el("button", { type: "button", class: "aid-btn aid-ghost aid-sm aid-more", text: (moreText || "Показать все") + " (" + rows.length + ")" });
      more.addEventListener("click", function() {
        rows.forEach(function(r) {
          r.hidden = false;
        });
        more.remove();
      });
      wrap.appendChild(more);
    }
    return wrap;
  }

  // src/shared/id/profile-bot.ts
  var SLIDERS = [
    { key: "formality", title: "Официальность", lo: "дружеский", hi: "строго деловой" },
    { key: "responsiveness", title: "Отзывчивость", lo: "кратко", hi: "развёрнуто" },
    { key: "sincerity", title: "Искренность", lo: "факты", hi: "эмпатия" },
    { key: "artistry", title: "Художественность", lo: "простой текст", hi: "метафоры" }
  ];
  var MODES = [["private", "Личные сообщения"], ["business", "Telegram Business"]];
  var INSTR_MAX = 1e3;
  var HTTPS_RE = /^https:\/\/[^\s]{3,300}$/i;
  function defaults() {
    return { formality: 50, responsiveness: 50, sincerity: 50, artistry: 50, company_name: "", website_url: "", working_hours: "", custom_instructions: "" };
  }
  function snap5(n) {
    n = Math.round(Number(n) / 5) * 5;
    return n < 0 ? 0 : n > 100 ? 100 : isNaN(n) ? 50 : n;
  }
  function isForbidden(e) {
    return !!e && /42501|permission|forbidden|row-level/i.test(String((e.code || "") + " " + (e.message || "")));
  }
  async function tabBotSettings(p, box) {
    var msg = el("div", { class: "aid-err", role: "status" });
    box.appendChild(el("p", { class: "aid-hint", text: "Тон бота в личных сообщениях и в Telegram Business настраивается отдельно. Те же настройки доступны в Telegram по команде /settings." }));
    if (!p.telegram_id) box.appendChild(el("p", { class: "aid-hint", text: "Привяжите Telegram в разделе «Telegram» — без этого бот не узнает ваши настройки." }));
    var state = el("p", { class: "aid-hint", text: "Загружаю настройки…" });
    box.appendChild(state);
    var rows = {};
    var r = await S.sb.from("bot_settings").select("mode,formality,responsiveness,sincerity,artistry,company_name,website_url,working_hours,custom_instructions").eq("user_id", p.id);
    state.remove();
    if (r.error) {
      box.appendChild(el("div", { class: "aid-err", text: isForbidden(r.error) ? "Недостаточно прав для настроек бота." : "Не удалось загрузить настройки: " + err(r.error) }));
      return;
    }
    (r.data || []).forEach(function(x) {
      rows[x.mode] = x;
    });
    var cur = "private", form = el("div"), sub = el("div", { class: "aid-sub", role: "tablist" });
    MODES.forEach(function(m) {
      sub.appendChild(el("button", { type: "button", role: "tab", "data-mode": m[0], text: m[1], onclick: function() {
        paint(m[0]);
      } }));
    });
    box.appendChild(sub);
    box.appendChild(form);
    function paint(mode) {
      cur = mode;
      form.textContent = "";
      Array.prototype.forEach.call(sub.children, function(b) {
        var on = b.getAttribute("data-mode") === mode;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      var d = Object.assign(defaults(), rows[mode] || {}), vals = {}, ctl = {};
      SLIDERS.forEach(function(s) {
        var out = el("span", { class: "aid-sl-v", text: d[s.key] + "%" });
        var inp = el("input", { type: "range", min: "0", max: "100", step: "5", value: String(d[s.key]), id: "bot-" + mode + "-" + s.key, "aria-label": s.title });
        var fill = function() {
          out.textContent = inp.value + "%";
          inp.style.setProperty("--p", inp.value + "%");
        };
        inp.addEventListener("input", fill);
        fill();
        ctl[s.key] = inp;
        form.appendChild(el("div", { class: "aid-sl" }, [el("div", { class: "aid-sl-h" }, [el("label", { for: inp.id, text: s.title }), out]), inp, el("div", { class: "aid-sl-e" }, [el("span", { text: s.lo }), el("span", { text: s.hi })])]));
      });
      var company, site, hours, instr, cnt;
      if (mode === "business") {
        company = el("input", { type: "text", maxlength: "120", placeholder: "Название компании", id: "bot-company" });
        company.value = d.company_name;
        site = el("input", { type: "text", inputmode: "url", maxlength: "300", placeholder: "https://…", autocapitalize: "none", id: "bot-site" });
        site.value = d.website_url;
        hours = el("input", { type: "text", maxlength: "200", placeholder: "Пн–Пт 10:00–19:00 (МСК)", id: "bot-hours" });
        hours.value = d.working_hours;
        instr = el("textarea", { rows: "5", maxlength: String(INSTR_MAX), placeholder: "Услуги, цены, условия, что отвечать на частые вопросы, чего не обещать", id: "bot-instr" });
        instr.value = d.custom_instructions;
        cnt = el("div", { class: "aid-cnt", id: "bot-cnt" });
        var upd = function() {
          cnt.textContent = instr.value.length + " / " + INSTR_MAX;
        };
        instr.addEventListener("input", upd);
        upd();
        [["Название компании", company], ["Сайт (только https://)", site], ["Часы работы", hours], ["Инструкция для бота", instr]].forEach(function(f) {
          form.appendChild(el("label", { class: "aid-f" }, [el("span", { text: f[0] }), f[1]]));
        });
        form.appendChild(cnt);
      }
      function collect() {
        var o = { user_id: p.id, mode };
        SLIDERS.forEach(function(s) {
          o[s.key] = snap5(ctl[s.key].value);
        });
        if (mode === "business") {
          o.company_name = company.value.trim().slice(0, 120);
          o.website_url = site.value.trim();
          o.working_hours = hours.value.trim().slice(0, 200);
          o.custom_instructions = instr.value.trim().slice(0, INSTR_MAX);
        } else {
          o.company_name = "";
          o.website_url = "";
          o.working_hours = "";
          o.custom_instructions = "";
        }
        return o;
      }
      async function save(o, okText) {
        if (o.website_url && !HTTPS_RE.test(o.website_url)) return say(msg, "Сайт должен начинаться с https://");
        say(msg, "Сохраняю…");
        var x = await S.sb.from("bot_settings").upsert(o, { onConflict: "user_id,mode" });
        if (x.error) return say(msg, isForbidden(x.error) ? "Недостаточно прав для сохранения." : err(x.error));
        rows[mode] = o;
        say(msg, okText, true);
      }
      var prev = el("div", { class: "aid-prev", id: "bot-prev", hidden: "" });
      form.appendChild(el("div", { class: "aid-btnpair" }, [
        el("button", { class: "aid-btn", type: "button", id: "bot-save", text: "Сохранить", onclick: function() {
          save(collect(), "Сохранено");
        } }),
        el("button", { class: "aid-btn aid-ghost", type: "button", id: "bot-reset", text: "Сбросить по умолчанию", onclick: function() {
          var o = Object.assign({ user_id: p.id, mode }, defaults());
          save(o, "Настройки сброшены").then(function() {
            paint(mode);
          });
        } })
      ]));
      var pb = el("button", { class: "aid-btn aid-ghost", type: "button", id: "bot-preview", text: "Показать пример ответа" });
      var reqId = 0;
      function clearErrors() {
        say(msg, "");
        var root = box.closest ? box.closest(".aid-card") || box : box;
        Array.prototype.forEach.call(root.querySelectorAll(".aid-err"), function(n) {
          if (!n.getAttribute("data-keep")) {
            n.textContent = "";
          }
        });
        prev.classList.remove("aid-prev-err");
      }
      pb.addEventListener("click", async function() {
        var my = ++reqId;
        pb.disabled = true;
        prev.hidden = false;
        clearErrors();
        prev.textContent = "Генерирую пример…";
        try {
          var fn = await S.sb.functions.invoke("bot-preview", { body: collect() });
          if (my !== reqId) return;
          if (fn.error) throw fn.error;
          var text = fn.data && fn.data.text;
          if (!text) throw new Error("Пример недоступен.");
          clearErrors();
          prev.textContent = text;
        } catch (e) {
          if (my !== reqId) return;
          prev.classList.add("aid-prev-err");
          prev.textContent = "Не удалось получить пример: " + err(e);
        }
        pb.disabled = false;
      });
      form.appendChild(pb);
      form.appendChild(prev);
    }
    box.appendChild(msg);
    paint("private");
  }
  async function tabMemory(p, box, setCount) {
    var msg = el("div", { class: "aid-err", role: "status" }), list = el("div");
    box.appendChild(el("p", { class: "aid-hint", text: "Важные факты, которые бот запомнил о вас из диалогов. Вы можете удалить любой факт или отключить запоминание." }));
    var pr = await S.sb.from("bot_prefs").select("memory_enabled").eq("user_id", p.id).maybeSingle();
    var on = toggle(pr.data ? pr.data.memory_enabled : true, function(v) {
      return S.sb.from("bot_prefs").upsert({ user_id: p.id, memory_enabled: v }, { onConflict: "user_id" }).then(function(x) {
        say(msg, x.error ? err(x.error) : v ? "Запоминание включено" : "Запоминание отключено", !x.error);
        return !x.error;
      });
    });
    box.appendChild(el("label", { class: "aid-f aid-inl" }, [on, el("span", { text: "Запоминать факты обо мне" })]));
    box.appendChild(list);
    box.appendChild(msg);
    async function paint() {
      list.textContent = "";
      var r = await S.sb.from("user_memory").select("id,fact,created_at").eq("user_id", p.id).order("created_at", { ascending: false });
      if (r.error) {
        list.appendChild(el("div", { class: "aid-err", text: err(r.error) }));
        return;
      }
      var data = r.data || [];
      setCount && setCount(data.length);
      if (!data.length) {
        list.appendChild(el("p", { class: "aid-hint", text: "Пока ничего не запомнено." }));
        return;
      }
      var rows = data.map(function(f) {
        return el("div", { class: "aid-fact" }, [el("span", { text: f.fact }), el("button", { class: "aid-x", type: "button", "aria-label": "Удалить факт", text: "×", onclick: function() {
          S.sb.from("user_memory").delete().eq("id", f.id).then(function(x) {
            if (x.error) say(msg, err(x.error));
            else paint();
          });
        } })]);
      });
      list.appendChild(limitedList(rows, 5, "Показать все"));
      list.appendChild(el("button", { class: "aid-btn aid-ghost", type: "button", id: "mem-clear", text: "Удалить всё", onclick: function() {
        if (!window.confirm("Удалить все факты, которые бот помнит о вас?")) return;
        S.sb.from("user_memory").delete().eq("user_id", p.id).then(function(x) {
          if (x.error) say(msg, err(x.error));
          else {
            say(msg, "Память очищена", true);
            paint();
          }
        });
      } }));
    }
    await paint();
  }

  // src/shared/id/devices.ts
  async function listSessions() {
    var r = await S.sb.from("user_sessions").select("id,user_agent,ip,created_at,last_seen_at").order("last_seen_at", { ascending: false });
    if (r.error) throw new Error(err(r.error));
    return r.data;
  }
  async function revokeOthers() {
    var r = await S.sb.rpc("revoke_other_sessions");
    if (r.error) throw new Error(err(r.error));
    return r.data;
  }
  async function linkTelegram(code) {
    var r = await S.sb.rpc("claim_telegram_code", { input_code: String(code).trim() });
    if (r.error) throw new Error(err(r.error));
    return r.data;
  }
  function ua(s) {
    s = s || "";
    var b = /Edg\//.test(s) ? "Edge" : /OPR\//.test(s) ? "Opera" : /Chrome\//.test(s) ? "Chrome" : /Firefox\//.test(s) ? "Firefox" : /Safari\//.test(s) ? "Safari" : "Браузер";
    var o = /iPhone|iPad/.test(s) ? "iOS" : /Android/.test(s) ? "Android" : /Windows/.test(s) ? "Windows" : /Mac OS/.test(s) ? "macOS" : /Linux/.test(s) ? "Linux" : "";
    return b + (o ? " · " + o : "");
  }

  // src/shared/id/roles.ts
  function ruLabel(v, role) {
    var t = String(v == null ? "" : v).trim();
    if (!t) return ROLE_RU[role] || role;
    var k = t.toLowerCase();
    return ROLE_EN2RU[k] || t;
  }
  function roleRu(role) {
    return ruLabel(S.roleOverrides && S.roleOverrides[role] || ROLE_RU[role] || ROLE_EN2RU[String(role).toLowerCase()] || role, role);
  }
  function loadRoleLabels() {
    if (S.roleOverrides || !S.sb) return Promise.resolve();
    return Promise.resolve(S.sb.from("global_settings").select("value").eq("key", "role_labels").maybeSingle()).then(function(r) {
      S.roleOverrides = r && r.data && r.data.value && typeof r.data.value === "object" ? r.data.value : {};
    }, function() {
      S.roleOverrides = {};
    });
  }

  // src/shared/id/login.ts
  function openLogin(reason) {
    var inp = el("input", { type: "text", inputmode: "email", placeholder: "email", autocomplete: "username", autocapitalize: "none", spellcheck: "false", id: "aid-email" });
    var msg = el("div", { class: "aid-err", role: "status" });
    var codeInp = el("input", { type: "text", inputmode: "numeric", pattern: "[0-9]*", maxlength: "6", placeholder: "6 цифр из письма", autocomplete: "one-time-code", id: "aid-code" });
    var codeBox = el("div", { class: "aid-codebox", hidden: "" }, [codeInp]);
    var send = el("button", { class: "aid-btn aid-send", type: "button", id: "aid-send", text: "Получить код" });
    var go = el("button", { class: "aid-btn", type: "button", id: "aid-login", hidden: "", text: "Войти" });
    var reg = el("button", { class: "aid-link", type: "button", id: "aid-register", text: "Создать аккаунт" });
    var creating = false;
    function say2(t, ok) {
      msg.style.color = ok ? "#3ddc84" : "";
      msg.textContent = t || "";
    }
    function sent(isNew) {
      creating = !!isNew;
      codeBox.hidden = false;
      go.hidden = false;
      send.className = "aid-link";
      codeInp.value = "";
      say2("Код отправлен на " + inp.value.trim() + " — введите его ниже", true);
      send.textContent = "Выслать код ещё раз";
      setTimeout(function() {
        try {
          codeInp.focus();
        } catch (e) {
        }
      }, 30);
    }
    function request(isNew, btn) {
      say2("");
      btn.disabled = true;
      return sendCode(inp.value, isNew).then(function() {
        sent(isNew);
      }).catch(function(e) {
        say2(err(e));
      }).then(function() {
        btn.disabled = false;
      });
    }
    var title = el("h2", {}), hint = el("p", {});
    function view(isNew) {
      creating = isNew;
      say2("");
      codeBox.hidden = true;
      go.hidden = true;
      codeInp.value = "";
      send.className = "aid-btn aid-send";
      send.textContent = "Получить код";
      title.textContent = isNew ? "Добро пожаловать в amoore" : "Вход в amoore";
      hint.textContent = reason || (isNew ? "Укажите почту, и мы пришлём 6-значный код" : "Мы пришлём 6-значный код на почту");
      go.textContent = isNew ? "Создать аккаунт" : "Войти";
      reg.textContent = isNew ? "Уже есть аккаунт? Войти" : "Создать аккаунт";
    }
    send.addEventListener("click", function() {
      request(creating, send);
    });
    reg.addEventListener("click", function() {
      view(!creating);
    });
    codeInp.addEventListener("input", function() {
      codeInp.value = codeInp.value.replace(/\D/g, "").slice(0, 6);
      if (codeInp.value.length === 6) go.focus();
    });
    go.addEventListener("click", function() {
      if (codeBox.hidden) {
        say2("Сначала нажмите «Выслать код» — пришлём 6 цифр на почту");
        return;
      }
      if (codeInp.value.length !== 6) {
        say2("Введите 6 цифр из письма");
        return;
      }
      go.disabled = true;
      say2("");
      verifyCode(inp.value, codeInp.value).then(function() {
        return postLogin();
      }).then(function() {
        ov.remove();
        document.dispatchEvent(new CustomEvent("amoore:login"));
      }).catch(function(e) {
        say2(err(e));
        go.disabled = false;
      });
    });
    var css2 = el("style", { text: ".aid-auth{text-align:center;display:flex;flex-direction:column;gap:10px}.aid-auth [hidden]{display:none!important}.aid-auth h2{font-size:28px;margin:0}.aid-auth p{margin:0;opacity:.65}.aid-auth input,.aid-auth .aid-btn{width:100%;min-height:48px;border-radius:999px;box-sizing:border-box;margin:0}.aid-auth input{padding:0 18px;font-size:16px}.aid-auth .aid-send,.aid-auth #aid-login{background:#d4af37;color:#000;border:0;font-weight:600}.aid-mark{font-size:64px;font-weight:800;line-height:1;color:#d4af37}" });
    var kids = [
      css2,
      el("div", { class: "aid-mark", "aria-hidden": "true", text: "a." }),
      title,
      hint,
      inp,
      codeBox,
      msg,
      go,
      send,
      reg,
      el("button", { class: "aid-link", type: "button", id: "aid-nomail", text: "Нет доступа к почте?", onclick: function() {
        openSupport(inp.value.trim());
      } })
    ];
    view(false);
    var ov = overlay(el("div", { class: "aid-card aid-auth" }, kids.concat([
      el("button", { class: "aid-btn aid-ghost", type: "button", text: "Закрыть", onclick: function() {
        ov.remove();
      } })
    ])));
    setTimeout(function() {
      try {
        inp.focus();
      } catch (e) {
      }
    }, 30);
  }

  // src/shared/id/person.ts
  var CSS2 = ".tp-full{position:fixed;inset:0;z-index:2147482000;overflow:auto;overscroll-behavior:contain;background:#000;color:#fff;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(32px + env(safe-area-inset-bottom,0px))}html[data-theme=light] .tp-full{background:#f2f2f7;color:#111}.tp{max-width:560px;margin:0 auto;text-align:center;--tp-card:#1c1c1e}html[data-theme=light] .tp{--tp-card:#fff}.tp-bar{display:flex;height:44px}.tp .tp-back{width:44px;height:44px;min-width:0;padding:0;margin:0;border:0;border-radius:50%;background:var(--tp-card);color:inherit;font-size:26px;cursor:pointer}.tp .tp-av{width:116px;height:116px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;font-size:46px;font-weight:700;object-fit:cover}.tp h2{margin:0;font-size:28px;text-align:center}.tp .tp-sub{margin:4px 0 18px;color:#8e8e93;text-align:center}.tp-acts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin-bottom:18px}.tp .tp-act{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:62px;margin:0;padding:10px 4px;border:0;border-radius:18px;background:var(--tp-card);color:inherit;font:600 12px/1.2 system-ui;cursor:pointer;text-decoration:none}.tp-act svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.tp-card{background:var(--tp-card);border-radius:26px;margin-bottom:18px;text-align:left;overflow:hidden}.tp .tp-row{display:block;width:100%;margin:0;padding:11px 16px;border:0;border-radius:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none;overflow-wrap:anywhere;cursor:pointer}.tp-row small{display:block;color:#8e8e93;font-size:13px}.tp-row+.tp-row{border-top:1px solid rgba(128,128,128,.25)}.tp h4{margin:0 0 8px;text-align:left;color:#8e8e93;font-weight:600}";
  var ICON = {
    follow: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-8 13-8 14 0M19 8v6M16 11h6",
    done: "M5 12l5 5 9-10",
    tg: "M21 4 3 11l6 2 2 6 3-4 5 4z",
    share: "M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"
  };
  function css() {
    if (!document.getElementById("tp-css")) {
      var s = el("style", { id: "tp-css" });
      s.textContent = CSS2;
      document.head.appendChild(s);
    }
  }
  function act(tag, icon, label, props) {
    var b = el(tag, Object.assign({ class: "tp-act" }, props));
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", ICON[icon]);
    svg.appendChild(path);
    b.appendChild(svg);
    b.appendChild(el("span", { text: label }));
    return b;
  }
  async function renderPerson(host, name) {
    css();
    host.textContent = "";
    var root = el("div", { class: "tp" });
    host.appendChild(root);
    root.appendChild(el("p", { class: "tp-sub", text: "Загружаем профиль…" }));
    var d = null, failed = false;
    try {
      var r = await S.sb.rpc("public_profile", { p_username: name });
      if (r.error) failed = true;
      else d = r.data;
    } catch (e) {
      failed = true;
    }
    root.textContent = "";
    if (!d) {
      root.appendChild(el("h2", { text: failed ? "Профиль не загрузился" : "Профиль не найден" }));
      root.appendChild(el("p", { class: "tp-sub", text: failed ? "Проверьте связь и откройте ещё раз." : "Такого пользователя нет или страница скрыта." }));
      return null;
    }
    var shown = d.display_name || d.username;
    var followers = el("p", { class: "tp-sub" }), msg = el("p", { class: "tp-sub", role: "status" });
    var badge = d.rank_label || { super_admin: "Основатель", admin: "Администратор", moderator: "Модератор" }[d.role];
    function count() {
      followers.textContent = (badge ? badge + " · " : "") + "подписчиков: " + (d.followers || 0);
    }
    count();
    root.appendChild(avatarEl(d, "tp-av"));
    root.appendChild(el("h2", { text: shown }));
    root.appendChild(followers);
    var acts = el("div", { class: "tp-acts" });
    if (!d.is_me) {
      var slot = el("div", { style: "display:contents" });
      var paint = function() {
        slot.textContent = "";
        var b = act("button", d.is_following ? "done" : "follow", d.is_following ? "Вы подписаны" : "Подписаться", { type: "button", onclick: async function() {
          b.disabled = true;
          msg.textContent = "";
          var want = !d.is_following, rr = await S.sb.rpc("follow_user", { p_username: d.username, p_follow: want });
          b.disabled = false;
          if (rr.error) {
            if (/войдите/i.test(rr.error.message || "")) openLogin("Войдите, чтобы подписаться");
            else msg.textContent = err(rr.error);
            return;
          }
          d.is_following = want;
          d.followers = (d.followers || 0) + (want ? 1 : -1);
          count();
          paint();
        } });
        slot.appendChild(b);
      };
      paint();
      acts.appendChild(slot);
    }
    if (d.telegram_username) acts.appendChild(act("a", "tg", "Telegram", { href: "https://t.me/" + encodeURIComponent(d.telegram_username), target: "_blank", rel: "noopener" }));
    var link = "https://amoore.cc.cd/#u/" + encodeURIComponent(d.username);
    var copy3 = function() {
      navigator.clipboard.writeText(link).then(function() {
        msg.textContent = "Ссылка скопирована";
      }, function() {
        msg.textContent = link;
      });
    };
    acts.appendChild(act("button", "share", "Поделиться", { type: "button", onclick: function() {
      if (navigator.share) navigator.share({ title: shown, url: link }).catch(function() {
      });
      else copy3();
    } }));
    root.appendChild(acts);
    root.appendChild(msg);
    var card = el("div", { class: "tp-card" });
    function row(label, value, props) {
      card.appendChild(el(props && props.href ? "a" : props ? "button" : "div", Object.assign({ class: "tp-row" }, props), [el("small", { text: label }), el("span", { text: value })]));
    }
    row("имя пользователя", "@" + d.username, { type: "button", onclick: copy3 });
    if (d.bio) row("о себе", d.bio);
    if (d.points != null) row("баллы", String(d.points));
    if (d.created_at) row("в amoore с", new Date(d.created_at).toLocaleDateString("ru", { month: "long", year: "numeric" }));
    root.appendChild(card);
    var sites = (d.sites || []).filter(function(s) {
      return /^https:\/\//.test(s.url || "");
    });
    if (sites.length) {
      root.appendChild(el("h4", { text: "Сайты" }));
      var list = el("div", { class: "tp-card" });
      sites.forEach(function(s) {
        list.appendChild(el("a", { class: "tp-row", href: s.url, target: "_blank", rel: "noopener" }, [el("span", { text: s.title }), el("small", { text: s.url })]));
      });
      root.appendChild(list);
    }
    return d;
  }
  function openPerson(name) {
    css();
    var old = document.querySelector(".tp-full");
    if (old) old.remove();
    var full = el("div", { class: "tp-full", role: "dialog", "aria-label": "Профиль" }), box = el("div");
    function shut2() {
      full.remove();
      document.removeEventListener("keydown", key);
    }
    function key(e) {
      if (e.key === "Escape") shut2();
    }
    full.appendChild(el("div", { class: "tp" }, [el("div", { class: "tp-bar" }, [el("button", { type: "button", class: "tp-back", text: "‹", "aria-label": "Назад", onclick: shut2 })])]));
    full.appendChild(box);
    document.body.appendChild(full);
    document.addEventListener("keydown", key);
    renderPerson(box, name);
  }

  // src/shared/id/social.ts
  async function uploadBanner(file, u) {
    if (file.size > 8 * 1024 * 1024) throw new Error("Файл больше 8 МБ");
    var url = URL.createObjectURL(file), img = new Image();
    await new Promise(function(ok, bad) {
      img.onload = ok;
      img.onerror = function() {
        bad(new Error("Не удалось прочитать картинку"));
      };
      img.src = url;
    });
    var W = 1200, H = 400, c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    var k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    c.getContext("2d").drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    URL.revokeObjectURL(url);
    var blob = await new Promise(function(ok) {
      c.toBlob(ok, "image/webp", 0.85);
    });
    var path = u.id + "/banner.webp";
    var up = await S.sb.storage.from("avatars").upload(path, blob, { upsert: true, contentType: "image/webp", cacheControl: "3600" });
    if (up.error) throw new Error(err(up.error));
    return S.sb.storage.from("avatars").getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
  }
  function bannerEl(url) {
    var d = el("div", { class: "aid-banner" });
    if (/^https:\/\//.test(url || "")) d.style.backgroundImage = 'url("' + url.replace(/"/g, "%22") + '")';
    return d;
  }
  function openSupport(prefillEmail) {
    var msg = el("div", { class: "aid-err", role: "status" }), ov;
    var name = el("input", { type: "text", maxlength: "80", placeholder: "Как к вам обращаться?", autocomplete: "name" });
    var prob = el("textarea", { maxlength: "1000", rows: "3", placeholder: "В чём проблема? (кратко)" });
    var way = el("select", { class: "aid-sel" }, [el("option", { value: "Email", text: "Email" }), el("option", { value: "Телефон", text: "Телефон" }), el("option", { value: "Telegram", text: "Telegram" })]);
    var con = el("input", { type: "text", maxlength: "120", placeholder: "Ваш контакт", autocapitalize: "none", spellcheck: "false" });
    if (prefillEmail) con.value = prefillEmail;
    var send = el("button", { class: "aid-btn", type: "button", text: "Отправить" });
    function shut2() {
      ov.remove();
    }
    send.addEventListener("click", async function() {
      if (name.value.trim().length < 2 || !prob.value.trim() || !con.value.trim()) {
        say(msg, "Заполните все поля");
        return;
      }
      send.disabled = true;
      say(msg, "");
      var r = await S.sb.from("leads").insert({ name: name.value.trim().slice(0, 120), contact: (way.value + ": " + con.value.trim()).slice(0, 200), message: prob.value.trim().slice(0, 2e3), status: "new", tags: ["access"] });
      send.disabled = false;
      if (r.error) {
        say(msg, "Не удалось отправить. Попробуйте позже.");
        return;
      }
      say(msg, "Заявка отправлена — ответим лично", true);
      setTimeout(shut2, 1600);
    });
    ov = overlay(el("div", { class: "aid-card" }, [
      el("h2", { text: "Нет доступа к почте?", style: "font-size:calc(18px * var(--fs, 1));margin:0 0 6px" }),
      el("p", { class: "aid-hint", text: "Опишите ситуацию — мы свяжемся с вами и поможем восстановить доступ." }),
      name,
      prob,
      way,
      con,
      msg,
      send,
      el("button", { class: "aid-btn aid-ghost", type: "button", text: "Закрыть", onclick: shut2 })
    ]));
    ov.addEventListener("click", function(e) {
      if (e.target === ov) shut2();
    });
  }
  function personRow(x) {
    var a = el("a", { class: "aid-person", href: "#u/" + encodeURIComponent(x.username) }, [avatarEl({ username: x.username, display_name: x.display_name, avatar_url: x.avatar_url, avatar_color: x.avatar_color }), el("span", {}, [el("b", { text: x.display_name || x.username }), el("small", { text: "@" + x.username })])]);
    a.addEventListener("click", function(e) {
      e.preventDefault();
      openPerson(x.username);
    });
    return a;
  }
  function peopleSearch() {
    var inp = el("input", { type: "search", maxlength: "40", placeholder: "Поиск людей по имени или username", autocomplete: "off", class: "aid-search" }), res = el("div", { class: "aid-results" }), tm = null;
    inp.addEventListener("input", function() {
      clearTimeout(tm);
      var q = inp.value.trim();
      if (q.length < 2) {
        res.textContent = "";
        return;
      }
      tm = setTimeout(async function() {
        res.textContent = "";
        if (!S.sb) {
          res.appendChild(el("p", { class: "aid-hint", text: "Поиск пока недоступен: нет соединения с аккаунтами" }));
          return;
        }
        try {
          var r = await S.sb.rpc("search_profiles", { p_q: q });
          if (r.error || !r.data || !r.data.length) {
            res.appendChild(el("p", { class: "aid-hint", text: "Никого не найдено" }));
            return;
          }
          r.data.forEach(function(x) {
            res.appendChild(personRow(x));
          });
        } catch (e) {
          res.appendChild(el("p", { class: "aid-hint", text: "Не удалось выполнить поиск. Попробуйте ещё раз" }));
        }
      }, 250);
    });
    return el("div", { class: "aid-people" }, [inp, res]);
  }
  function openPeopleSearch() {
    var old = document.getElementById("aid-people-modal");
    if (old) {
      var oi = old.querySelector("input");
      if (oi) oi.focus();
      return;
    }
    var box = peopleSearch(), inp = box.querySelector("input"), ov;
    function onKey(e) {
      if (e.key === "Escape") shut2();
    }
    function shut2() {
      document.removeEventListener("keydown", onKey);
      if (ov) ov.remove();
    }
    ov = overlay(el("div", { class: "aid-card" }, [
      el("h2", { text: "Поиск людей" }),
      el("p", { class: "aid-hint", text: "Введите имя или username — от 2 символов" }),
      box,
      el("button", { class: "aid-btn aid-ghost", type: "button", text: "Закрыть", onclick: shut2 })
    ]));
    ov.id = "aid-people-modal";
    ov.addEventListener("click", function(e) {
      if (e.target === ov || e.target.closest && e.target.closest(".aid-person")) shut2();
    });
    document.addEventListener("keydown", onKey);
    setTimeout(function() {
      if (inp) inp.focus();
    }, 30);
  }
  var people = {
    list: async function() {
      var r = await S.sb.rpc("admin_list_people");
      if (r.error) throw new Error(err(r.error));
      return r.data;
    },
    ban: async function(id, reason) {
      var r = await S.sb.rpc("admin_ban_user", { p_user: id, p_reason: reason });
      if (r.error) throw new Error(err(r.error));
    },
    unban: async function(id) {
      var r = await S.sb.rpc("admin_unban_user", { p_user: id });
      if (r.error) throw new Error(err(r.error));
    },
    setRole: async function(id, role) {
      var r = await S.sb.rpc("admin_set_role", { p_user: id, p_role: role });
      if (r.error) throw new Error(err(r.error));
      return r.data;
    }
  };

  // src/shared/id/profile-tabs.ts
  async function tabProfile(p, box, reload) {
    await loadRoleLabels();
    var msg = el("div", { class: "aid-err", role: "status" });
    var color = p.avatar_color || AVATAR_COLORS[0], avWrap = el("div", { class: "aid-center" });
    function paintAv() {
      avWrap.textContent = "";
      avWrap.appendChild(avatarEl({ username: p.username, display_name: nick.value || p.display_name, avatar_url: p.avatar_url, avatar_color: color }));
      if (avRm) avRm.disabled = !p.avatar_url;
    }
    var nick = el("input", { type: "text", maxlength: "40", placeholder: "Как вас называть", autocomplete: "nickname", id: "aid-nick" });
    nick.value = p.display_name || "";
    var bio = el("textarea", { maxlength: "300", rows: "3", placeholder: "Коротко о себе (до 300 символов)" });
    bio.value = p.bio || "";
    var save1 = function(col) {
      return function(v) {
        return S.sb.from("profiles").update({ [col]: v }).eq("id", p.id).then(function(r) {
          if (r.error) {
            say(msg, err(r.error));
            return false;
          }
          p[col] = v;
          say(msg, "Сохранено", true);
          return true;
        });
      };
    };
    var pub = toggle(p.is_public, save1("is_public"));
    var file = el("input", { type: "file", accept: "image/*", hidden: "" });
    var pal = el("div", { class: "aid-pal", role: "radiogroup", "aria-label": "Цвет аватарки" });
    AVATAR_COLORS.forEach(function(c) {
      pal.appendChild(el("button", { type: "button", class: "aid-sw-c" + (c === color ? " on" : ""), "data-c": c, style: "background:" + c, "aria-label": "Цвет " + c, onclick: function() {
        color = c;
        Array.prototype.forEach.call(pal.children, function(b2) {
          b2.classList.toggle("on", b2.getAttribute("data-c") === c);
        });
        paintAv();
      } }));
    });
    nick.addEventListener("input", paintAv);
    file.addEventListener("change", function() {
      var f = file.files && file.files[0];
      if (!f) return;
      say(msg, "Загружаю фото…");
      user().then(function(u) {
        return uploadAvatar(f, u);
      }).then(function(url) {
        return S.sb.from("profiles").update({ avatar_url: url }).eq("id", p.id).then(function(r) {
          if (r.error) throw r.error;
          p.avatar_url = url;
          paintAv();
          say(msg, "Фото обновлено", true);
          return getProfile(true).then(announce);
        });
      }).catch(function(e) {
        say(msg, err(e));
      });
    });
    paintAv();
    var banWrap = el("div", { class: "aid-banwrap" }), banFile = el("input", { type: "file", accept: "image/*", hidden: "" });
    var banRm = null, avRm = null;
    function paintBan() {
      banWrap.textContent = "";
      banWrap.appendChild(bannerEl(p.banner_url));
      if (banRm) banRm.disabled = !p.banner_url;
    }
    banFile.addEventListener("change", function() {
      var f = banFile.files && banFile.files[0];
      if (!f) return;
      say(msg, "Загружаю обложку…");
      user().then(function(u) {
        return uploadBanner(f, u);
      }).then(function(url) {
        return S.sb.from("profiles").update({ banner_url: url }).eq("id", p.id).then(function(r) {
          if (r.error) throw r.error;
          p.banner_url = url;
          paintBan();
          say(msg, "Обложка обновлена", true);
        });
      }).catch(function(e) {
        say(msg, err(e));
      });
    });
    paintBan();
    box.appendChild(banWrap);
    box.appendChild(el("div", { class: "aid-btnpair" }, [
      el("button", { class: "aid-btn aid-ghost", type: "button", text: "Загрузить обложку", onclick: function() {
        banFile.click();
      } }),
      banRm = el("button", { class: "aid-btn aid-ghost", type: "button", text: "Убрать обложку", disabled: p.banner_url ? null : "disabled", onclick: function() {
        S.sb.from("profiles").update({ banner_url: null }).eq("id", p.id).then(function(r) {
          if (r.error) return say(msg, err(r.error));
          p.banner_url = null;
          paintBan();
          say(msg, "Обложка убрана", true);
        });
      } })
    ]));
    box.appendChild(banFile);
    box.appendChild(avWrap);
    box.appendChild(el("div", { class: "aid-btnpair" }, [
      el("button", { class: "aid-btn aid-ghost", type: "button", text: "Загрузить фото", onclick: function() {
        file.click();
      } }),
      avRm = el("button", { class: "aid-btn aid-ghost", type: "button", text: "Убрать фото", disabled: p.avatar_url ? null : "disabled", onclick: function() {
        S.sb.from("profiles").update({ avatar_url: "", avatar_color: color }).eq("id", p.id).then(function(r) {
          if (r.error) return say(msg, err(r.error));
          p.avatar_url = "";
          paintAv();
          say(msg, "Фото убрано", true);
          getProfile(true).then(announce);
        });
      } })
    ]));
    box.appendChild(file);
    box.appendChild(el("p", { class: "aid-hint", text: "Цвет аватарки (если нет фото)", style: "margin-top:14px" }));
    box.appendChild(pal);
    var uname = el("input", { type: "text", maxlength: "24", placeholder: "username", autocapitalize: "none", spellcheck: "false", id: "aid-username" });
    uname.value = p.username || "";
    box.appendChild(field("Никнейм", nick));
    box.appendChild(field("Имя пользователя (username)", uname));
    box.appendChild(el("p", { class: "aid-hint", text: "Только a–z, 0–9 и _, уникальное. Ссылка на профиль: /u/username" }));
    box.appendChild(field("О себе", bio));
    var showTg = toggle(p.show_telegram, save1("show_telegram")), showPts = toggle(p.show_points, save1("show_points"));
    box.appendChild(el("label", { class: "aid-f aid-inl" }, [pub, el("span", { text: "Публичная страница профиля" })]));
    box.appendChild(el("label", { class: "aid-f aid-inl" }, [showTg, el("span", { text: "Показывать Telegram" })]));
    box.appendChild(el("label", { class: "aid-f aid-inl" }, [showPts, el("span", { text: "Показывать баллы" })]));
    if (!p.telegram_id) box.appendChild(el("p", { class: "aid-hint", text: "Кнопка «Написать в Telegram» появится, когда бот будет привязан (команда /settings в боте)." }));
    box.appendChild(el("p", { class: "aid-hint" }, [el("a", { href: publicUrl(p), text: publicUrl(p) })]));
    box.appendChild(el("button", { class: "aid-btn", type: "button", id: "aid-save", text: "Сохранить", onclick: function() {
      var dn = nick.value.trim().slice(0, 40), un = uname.value.trim().toLowerCase();
      if (!USERNAME_RE.test(un)) return say(msg, "Username: 3–24 символа, a–z, 0–9 и _");
      S.sb.from("profiles").update({ display_name: dn || null, username: un, avatar_color: color, bio: bio.value.trim().slice(0, 300), is_public: pub.checked, show_telegram: showTg.checked, show_points: showPts.checked }).eq("id", p.id).then(function(r) {
        if (r.error) return say(msg, /duplicate|unique|23505/i.test(String(r.error.message || r.error.code)) ? "Этот username уже занят" : err(r.error));
        S.sb.rpc("log_event", { p_action: "profile_update" }).then(function() {
        });
        say(msg, "Сохранено", true);
        return getProfile(true).then(announce);
      });
    } }));
    box.appendChild(msg);
  }
  async function tabSites(p, box) {
    var msg = el("div", { class: "aid-err", role: "status" });
    box.appendChild(el("p", { text: "Публичные сайты показываются на вашей странице профиля. Только https://", class: "aid-hint" }));
    var list = el("div");
    async function paintSites() {
      list.textContent = "";
      var r = await S.sb.from("user_sites").select("id,title,url,is_public").order("created_at", { ascending: false });
      if (r.error) return say(msg, err(r.error));
      (r.data || []).forEach(function(s2) {
        var vis = toggle(s2.is_public, function(v) {
          return S.sb.from("user_sites").update({ is_public: v }).eq("id", s2.id).then(function(x) {
            if (x.error) {
              say(msg, err(x.error));
              return false;
            }
            return true;
          });
        });
        list.appendChild(el("div", { class: "aid-row" }, [
          el("div", { style: "min-width:0" }, [el("div", { text: s2.title }), el("small", { text: s2.url, style: "overflow-wrap:anywhere" })]),
          el("div", { class: "aid-inl" }, [vis, el("button", { class: "aid-x", type: "button", "aria-label": "Удалить сайт", text: "×", onclick: function() {
            S.sb.from("user_sites").delete().eq("id", s2.id).then(paintSites);
          } })])
        ]));
      });
    }
    box.appendChild(list);
    var st = el("input", { type: "text", maxlength: "80", placeholder: "Название сайта" }), su = el("input", { type: "text", inputmode: "url", maxlength: "300", placeholder: "https://…", autocapitalize: "none" });
    box.appendChild(st);
    box.appendChild(su);
    box.appendChild(el("button", { class: "aid-btn aid-ghost", type: "button", text: "Добавить сайт", onclick: function() {
      if (!/^https:\/\/[^\s]{3,300}$/i.test(su.value.trim()) || !st.value.trim()) return say(msg, "Укажите название и адрес, начинающийся с https://");
      S.sb.from("user_sites").insert({ title: st.value.trim(), url: su.value.trim(), is_public: true }).then(function(r) {
        if (r.error) return say(msg, err(r.error));
        st.value = "";
        su.value = "";
        say(msg, "");
        paintSites();
      });
    } }));
    paintSites();
    box.appendChild(msg);
  }
  async function tabTelegram(p, box, reload) {
    var msg = el("div", { class: "aid-err", role: "status" });
    var code = el("input", { type: "text", inputmode: "numeric", maxlength: "6", placeholder: "6-значный код из бота (/settings)", autocomplete: "one-time-code" });
    if (p.telegram_id) box.appendChild(el("p", { text: "Telegram привязан ✓ (ID " + p.telegram_id + ")" }));
    else {
      box.appendChild(el("p", { class: "aid-hint", text: "Откройте бота, отправьте ему /settings в личных сообщениях и введите полученный код." }));
      box.appendChild(code);
      box.appendChild(el("button", { class: "aid-btn", type: "button", text: "Привязать Telegram", onclick: function() {
        linkTelegram(code.value).then(reload).catch(function(e) {
          say(msg, err(e));
        });
      } }));
    }
    box.appendChild(msg);
  }
  function promoToast(text) {
    var t = el("div", { class: "aid-toast", role: "status", text });
    document.body.appendChild(t);
    requestAnimationFrame(function() {
      t.classList.add("on");
    });
    setTimeout(function() {
      t.classList.remove("on");
      setTimeout(function() {
        t.remove();
      }, 400);
    }, 3200);
  }
  function openPromo(onDone) {
    var msg = el("div", { class: "aid-err", role: "status" });
    var inp = el("input", { type: "text", maxlength: "32", placeholder: "Промокод", autocomplete: "off", autocapitalize: "characters", id: "promo-input" });
    var ov, btn = el("button", { class: "aid-btn", type: "button", text: "Активировать" });
    function shut2() {
      ov.remove();
    }
    async function go() {
      var code = inp.value.trim();
      if (!code) {
        say(msg, "Введите промокод");
        return;
      }
      btn.disabled = true;
      say(msg, "");
      var r = await S.sb.rpc("activate_promocode", { p_code: code });
      btn.disabled = false;
      if (r.error) {
        say(msg, err(r.error));
        return;
      }
      var got = r.data && typeof r.data === "object" ? r.data : { points: r.data };
      shut2();
      promoToast("+" + got.points + " баллов");
      if (onDone) onDone(got.points, got.balance);
    }
    btn.addEventListener("click", go);
    inp.addEventListener("keydown", function(e) {
      if (e.key === "Enter") go();
    });
    var card = el("div", { class: "aid-card" }, [
      el("h2", { text: "Промокод", style: "font-size:calc(18px * var(--fs, 1));margin:0 0 10px" }),
      inp,
      msg,
      btn,
      el("button", { class: "aid-x", type: "button", "aria-label": "Закрыть", text: "×", onclick: shut2, style: "position:absolute;top:10px;right:10px" })
    ]);
    card.style.position = "relative";
    ov = overlay(card);
    ov.addEventListener("click", function(e) {
      if (e.target === ov) shut2();
    });
    setTimeout(function() {
      inp.focus();
    }, 50);
  }
  async function tabRewards(p, box, setCount) {
    var msg = el("div", { class: "aid-err", role: "status" });
    box.appendChild(el("div", { class: "aid-big", id: "rw-balance", text: String(p.rewards_balance || 0) + " баллов" }));
    box.appendChild(el("p", { text: "Приглашайте друзей: +10 баллов за каждого, кто зарегистрируется по вашей ссылке." }));
    var link = shareUrl(p), inp = el("input", { type: "text", readonly: "", value: link, id: "rw-link", title: link });
    var cp = el("button", { class: "aid-copyicon", type: "button", "aria-label": "Скопировать ссылку", title: "Скопировать ссылку", onclick: function() {
      copy(link, msg, "Ссылка скопирована");
    } });
    cp.appendChild(svgEl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'));
    box.appendChild(el("div", { class: "aid-linkrow" }, [
      el("div", { class: "aid-copyfield" }, [inp, cp]),
      el("button", { class: "aid-pill aid-compact", type: "button", text: "Ввести промокод", onclick: function() {
        openPromo(function(n, bal) {
          p.rewards_balance = bal != null ? bal : (p.rewards_balance || 0) + n;
          var b = document.getElementById("rw-balance");
          if (b) b.textContent = p.rewards_balance + " баллов";
          paintHistory(true);
        });
      } })
    ]));
    box.appendChild(msg);
    var h = el("div", { class: "aid-hist" });
    box.appendChild(el("p", { class: "aid-hint", text: "История начислений", style: "margin-top:12px" }));
    box.appendChild(h);
    var RS = { referral: "приглашение", promocode: "промокод" }, PAGE = 5, shown = 0, total = 0, more = null;
    function rowOf(x) {
      return el("div", { class: "aid-row" }, [el("div", { text: (x.delta > 0 ? "+" : "") + x.delta + " · " + (RS[x.reason] || x.reason) }), el("small", { text: fmtDt(x.created_at) })]);
    }
    async function paintHistory(reset) {
      if (reset) {
        h.textContent = "";
        shown = 0;
        more = null;
      }
      var r = await S.sb.from("rewards_log").select("delta,reason,created_at", { count: "exact" }).order("created_at", { ascending: false }).range(shown, shown + PAGE - 1);
      if (r.error) {
        h.appendChild(el("p", { class: "aid-hint", text: "Не удалось загрузить историю." }));
        return;
      }
      total = typeof r.count === "number" ? r.count : shown + (r.data || []).length;
      setCount && setCount(total);
      if (!shown && !(r.data || []).length) {
        h.appendChild(el("p", { class: "aid-hint", text: "Пока пусто." }));
        return;
      }
      if (more) more.remove();
      (r.data || []).forEach(function(x) {
        h.appendChild(rowOf(x));
      });
      shown += (r.data || []).length;
      if (shown < total) {
        more = el("button", { class: "aid-btn aid-ghost aid-sm aid-more", type: "button", text: "Показать ещё (" + (total - shown) + ")", onclick: function() {
          paintHistory();
        } });
        h.appendChild(more);
      }
    }
    await paintHistory(true);
  }
  async function tabFollows(p, box, setCount) {
    box.appendChild(peopleSearch());
    box.appendChild(el("p", { class: "aid-hint", text: "Мои подписки", style: "margin-top:14px" }));
    var h = el("div");
    box.appendChild(h);
    var r = await S.sb.rpc("my_following");
    if (r.error || !r.data || !r.data.length) h.appendChild(el("p", { class: "aid-hint", text: "Вы пока ни на кого не подписаны." }));
    else {
      setCount && setCount(r.data.length);
      r.data.forEach(function(x) {
        h.appendChild(personRow(x));
      });
    }
  }
  async function tabSecurity(p, box) {
    var msg = el("div", { class: "aid-err", role: "status" });
    var newEmail = el("input", { type: "text", inputmode: "email", placeholder: "Новый email", autocapitalize: "none", autocomplete: "email", id: "aid-newemail" });
    var emailCode = el("input", { type: "text", inputmode: "numeric", maxlength: "6", placeholder: "Код с новой почты", autocomplete: "one-time-code", hidden: "", id: "aid-emailcode" });
    var emailBtn = el("button", { class: "aid-btn aid-ghost", type: "button", text: "Выслать код на новую почту" }), pendingEmail = "";
    emailBtn.addEventListener("click", async function() {
      emailBtn.disabled = true;
      say(msg, "");
      try {
        if (!pendingEmail) {
          var em = newEmail.value.trim().toLowerCase();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) throw new Error("Введите корректный email");
          var u1 = await S.sb.auth.updateUser({ email: em });
          if (u1.error) throw u1.error;
          pendingEmail = em;
          emailCode.hidden = false;
          emailBtn.textContent = "Подтвердить email";
          say(msg, "Код отправлен на " + em, true);
        } else {
          var v = await S.sb.auth.verifyOtp({ email: pendingEmail, token: emailCode.value.trim(), type: "email_change" });
          if (v.error) throw v.error;
          pendingEmail = "";
          emailCode.hidden = true;
          emailCode.value = "";
          newEmail.value = "";
          emailBtn.textContent = "Выслать код на новую почту";
          say(msg, "Email изменён", true);
        }
      } catch (e) {
        say(msg, err(e));
      }
      emailBtn.disabled = false;
    });
    var pw1 = el("input", { type: "password", minlength: "8", placeholder: "Новый пароль (от 8 символов)", autocomplete: "new-password", id: "aid-newpw" });
    var pw2 = el("input", { type: "password", minlength: "8", placeholder: "Повторите пароль", autocomplete: "new-password", id: "aid-newpw2" });
    var pwBtn = el("button", { class: "aid-btn aid-ghost", type: "button", text: "Сменить пароль" });
    pwBtn.addEventListener("click", async function() {
      if (pw1.value.length < 8) return say(msg, "Пароль — от 8 символов");
      if (pw1.value !== pw2.value) return say(msg, "Пароли не совпадают");
      pwBtn.disabled = true;
      var r2 = await S.sb.auth.updateUser({ password: pw1.value });
      pwBtn.disabled = false;
      if (r2.error) return say(msg, err(r2.error));
      pw1.value = "";
      pw2.value = "";
      S.sb.rpc("log_event", { p_action: "password_change" }).then(function() {
      });
      say(msg, "Пароль изменён", true);
    });
    box.appendChild(el("h2", { text: "Смена email", style: "font-size:calc(15px * var(--fs, 1));margin:4px 0 8px" }));
    box.appendChild(newEmail);
    box.appendChild(emailCode);
    box.appendChild(emailBtn);
    box.appendChild(el("h2", { text: "Смена пароля", style: "font-size:calc(15px * var(--fs, 1));margin:16px 0 8px" }));
    box.appendChild(pw1);
    box.appendChild(pw2);
    box.appendChild(pwBtn);
    box.appendChild(msg);
  }
  async function tabDevices(p, box, setCount) {
    var cur = await sessionId(), msg = el("div", { class: "aid-err", role: "status" }), list = el("div");
    async function paint() {
      list.textContent = "";
      var all = await listSessions();
      setCount && setCount(all.length);
      var sorted = all.slice().sort(function(a, b) {
        return (a.id === cur ? -1 : 0) - (b.id === cur ? -1 : 0);
      });
      var rows = sorted.map(function(s2) {
        return el("div", { class: "aid-row" + (s2.id === cur ? " aid-cur" : "") }, [el("div", {}, [el("div", { text: ua(s2.user_agent) + (s2.id === cur ? " (это устройство)" : "") }), el("small", { text: s2.ip || "IP скрыт" })]), el("small", { text: fmtDt(s2.last_seen_at) })]);
      });
      list.appendChild(limitedList(rows, 5, "Показать все"));
    }
    box.appendChild(list);
    box.appendChild(el("button", { class: "aid-btn aid-ghost", type: "button", id: "revoke-others", text: "Завершить все другие сессии", onclick: function() {
      revokeOthers().then(function(n) {
        say(msg, "Завершено сессий: " + n, true);
        return paint();
      }).catch(function(e) {
        say(msg, err(e));
      });
    } }));
    box.appendChild(el("button", { class: "aid-btn aid-ghost", type: "button", id: "revoke-all", text: "Завершить все сессии", onclick: function() {
      if (!window.confirm("Выйти на всех устройствах, включая это?")) return;
      S.sb.rpc("revoke_all_sessions").then(function(r) {
        if (r.error) throw r.error;
        return S.sb.auth.signOut({ scope: "global" });
      }).then(function() {
        location.reload();
      }).catch(function(e) {
        say(msg, err(e));
      });
    } }));
    box.appendChild(msg);
    paint().catch(function(e) {
      say(msg, err(e));
    });
  }
  async function tabNotify(p, box) {
    var msg = el("div", { class: "aid-err", role: "status" }), P = window.amoorePush;
    box.appendChild(el("p", { text: "Получайте уведомление, когда в amoore выходит новость. Для iPhone сначала добавьте сайт на экран «Домой»." }));
    var btn = el("button", { class: "aid-btn", type: "button", id: "push-enable", text: "Разрешить уведомления" });
    if (P && P.configured && !P.configured()) {
      box.appendChild(el("p", { class: "aid-hint", text: "Push-уведомления пока недоступны. Новости появятся в колокольчике на сайте." }));
      return;
    }
    async function refresh() {
      if (!P || !P.supported()) {
        btn.disabled = true;
        btn.textContent = "Не поддерживается в этом браузере";
        return;
      }
      var sub = await P.isSubscribed();
      btn.disabled = false;
      btn.textContent = sub ? "Отключить уведомления" : "Разрешить уведомления";
      btn.dataset.on = sub ? "1" : "";
    }
    btn.addEventListener("click", function() {
      btn.disabled = true;
      say(msg, "");
      (btn.dataset.on ? P.disable(S.sb) : P.enable(S.sb)).then(function() {
        say(msg, btn.dataset.on ? "Уведомления отключены" : "Уведомления включены", true);
      }).catch(function(e) {
        say(msg, err(e));
      }).then(refresh);
    });
    box.appendChild(btn);
    box.appendChild(msg);
    refresh();
  }

  // src/shared/id/profile-blocks.ts
  async function acc(box, id, title, build, open) {
    var a = accordion({ id: "profile-" + id, title, open: !!open });
    a.root.setAttribute("data-sec", id);
    box.appendChild(a.root);
    try {
      await build(a.body, a.setCount);
    } catch (e) {
      a.body.appendChild(el("div", { class: "aid-err", text: e && e.message || String(e) }));
    }
    return a;
  }
  function profileHeader(p) {
    var pts = el("b", { class: "aid-hd-pts", text: String(p.rewards_balance || 0) + " баллов" });
    var h = el("header", { class: "aid-hd" }, [avatarEl(p, "aid-hd-av"), el("div", { class: "aid-hd-t" }, [el("h2", { text: p.display_name || "@" + (p.username || "—") }), el("div", { class: "aid-hd-s" }, [el("span", { class: "aid-role", id: "aid-role", text: roleRu(p.role) }), pts])])]);
    return h;
  }
  function verFull(v) {
    var m = /^\s*v?(\d+(?:\.\d+){0,2})\s*$/i.exec(String(v == null ? "" : v));
    if (!m) return "v" + v;
    var a = m[1].split(".");
    while (a.length > 1 && parseInt(a[a.length - 1], 10) === 0) a.pop();
    return "v" + a.join(".");
  }
  function verKey(v) {
    return String(v || "").split(".").map(function(x) {
      return parseInt(x, 10) || 0;
    });
  }
  function verCmp(a, b) {
    var x = verKey(a), y = verKey(b);
    for (var i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    return 0;
  }
  function isSoon(v) {
    return !!(v && (v.soon === true || !v.date && /vitesite|скоро|soon/i.test(String(v.title || ""))));
  }
  async function loadChangelog() {
    try {
      var C = window.amooreCore;
      if (C && C.getChangelog) {
        var l = await C.getChangelog();
        if (l && l.length) return l;
      }
    } catch (e) {
    }
    try {
      var r = await fetch("changelog.json", { cache: "no-cache" });
      var d = await r.json();
      return d && d.versions ? d.versions : [];
    } catch (e) {
      return [];
    }
  }
  async function tabUpdates(p, box, setCount) {
    var list = (await loadChangelog()).filter(function(v) {
      return v && v.version && !isSoon(v);
    });
    setCount && setCount(list.length);
    if (!list.length) {
      box.appendChild(el("p", { class: "aid-hint", text: "История обновлений пока недоступна." }));
      return;
    }
    var by = {};
    list.forEach(function(v) {
      var m = verKey(v.version)[0];
      (by[m] = by[m] || []).push(v);
    });
    var majors = Object.keys(by).map(Number).sort(function(a, b) {
      return b - a;
    });
    majors.forEach(function(m, i) {
      var g = by[m].slice().sort(function(a2, b) {
        return verCmp(a2.version, b.version);
      });
      var a = accordion({ id: "upd-" + m, title: "v" + m + (g[0].title ? " · " + g[0].title : ""), count: g.length, open: i === 0, nested: true });
      g.forEach(function(v) {
        var ul = el("ul", { class: "nx-cl-items" });
        (v.items || []).forEach(function(t) {
          ul.appendChild(el("li", { text: t }));
        });
        a.body.appendChild(el("div", { class: "aid-ver" }, [el("div", { class: "aid-row" }, [el("b", { text: verFull(v.version) + (v.title ? " · " + v.title : "") }), v.date ? el("small", { text: fmtDt(v.date) }) : null]), ul]));
      });
      box.appendChild(a.root);
    });
  }
  async function blockProfile(p, box, reload) {
    box.appendChild(profileHeader(p));
    await acc(box, "main", "Профиль", function(b) {
      return tabProfile(p, b, reload);
    }, true);
    await acc(box, "sites", "Мои сайты", function(b) {
      return tabSites(p, b);
    });
    await acc(box, "telegram", "Telegram", function(b) {
      return tabTelegram(p, b, reload);
    });
    await acc(box, "follows", "Люди и подписки", function(b, c) {
      return tabFollows(p, b, c);
    });
    await acc(box, "updates", "История обновлений", function(b, c) {
      return tabUpdates(p, b, c);
    });
  }
  async function blockBot(p, box, reload) {
    await acc(box, "business", "Настройки бота", function(b) {
      return tabBotSettings(p, b);
    }, true);
    await acc(box, "memory", "Память бота", function(b, c) {
      return tabMemory(p, b, c);
    });
  }
  async function blockPoints(p, box, reload) {
    await acc(box, "rewards", "Баллы и история", function(b, c) {
      return tabRewards(p, b, c);
    }, true);
  }
  async function blockSecurity(p, box, reload) {
    await acc(box, "security", "Безопасность", function(b) {
      return tabSecurity(p, b);
    });
    await acc(box, "devices", "Устройства и сессии", function(b, c) {
      return tabDevices(p, b, c);
    });
  }

  // src/shared/id/profile.ts
  var BUILD = { profile: blockProfile, bot: blockBot, points: blockPoints, security: blockSecurity };
  var PAGES = {
    profile: ["Изменить профиль", "#e8684a", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-8 15-8 16 0"],
    security: ["Конфиденциальность", "#8e8e93", "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3"],
    system: ["Оформление", "#3a9be8", "M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16"],
    notify: ["Уведомления", "#e5484d", "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"],
    bot: ["Характер amoore", "#8e6cf0", "M5 8h14v11H5zM12 8V4M9 13v1M15 13v1"],
    points: ["Баллы", "#d4a94e", "M12 3l2.6 5.8 6.4.7-4.8 4.3 1.4 6.2-5.6-3.2-5.6 3.2 1.4-6.2L3 9.5l6.4-.7z"],
    tg: ["amoore в Telegram", "#2aa5e0", "M21 4 3 11l6 2 2 6 3-4 5 4z", "https://t.me/asoave_bot"],
    help: ["Поддержка", "#f0a030", "M4 5h16v11H9l-5 4z", "https://t.me/amoore_support"]
  };
  var GROUPS = [["profile", "security"], ["system", "notify"], ["bot", "points"], ["tg", "help"]];
  var R = "html body .aid-card.aid-list";
  var LIST_CSS = R + "{--st-card:#1c1c1e;text-align:left;color:#fff}html[data-theme=light] body .aid-card.aid-list{--st-card:#f2f2f7;color:#111}.aid-list .st-head h2,.aid-list .st-top h3,.aid-list .st-row{color:inherit!important}" + R + ".aid-inline{background:none;border:0;box-shadow:none;padding:0}.aid-list .st-head{text-align:center;padding:0 0 12px}.aid-list .st-ava{width:76px;height:76px;border-radius:50%;margin:0 auto 10px;display:grid;place-items:center;font-size:36px;font-weight:700;object-fit:cover}.aid-list .st-head h2{margin:0;text-align:center!important}.aid-list .st-head p{margin:4px 0;color:#8e8e93;text-align:center!important}.aid-list .st-card{background:var(--st-card);border-radius:26px;margin:0 0 18px;overflow:hidden}" + R + ' .st-row{display:flex;align-items:center;width:100%;min-height:49px;margin:0;padding:0 0 0 16px;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:inherit;text-align:left;text-decoration:none;cursor:pointer}.aid-list .st-row i{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;margin-right:13px;flex:none}.aid-list .st-row svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.aid-list .st-row span{flex:1;align-self:stretch;display:flex;align-items:center;justify-content:space-between;padding-right:16px}.aid-list .st-row span::after{content:"›";color:#8e8e93;font-size:22px}.aid-list .st-row+.st-row span{border-top:1px solid rgba(128,128,128,.25)}.aid-list .st-top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin:0 0 16px}.aid-list .st-top h3{margin:0;text-align:center;font-size:17px}' + R + " .st-back{width:44px;height:44px;min-width:0;margin:0;padding:0;border-radius:50%;border:1px solid rgba(128,128,128,.25);background:var(--st-card);color:inherit;font-size:24px;line-height:1;cursor:pointer}" + R + " .st-ok{background:#d4a94e;color:#000;border:0}";
  function listCss() {
    if (!document.getElementById("aid-list-css")) {
      var s = el("style", { id: "aid-list-css" });
      s.textContent = LIST_CSS;
      document.head.appendChild(s);
    }
  }
  function pushReady() {
    var P = window.amoorePush;
    return !!(P && P.supported && P.supported() && P.configured && P.configured());
  }
  async function renderProfile(host, tab, onClose) {
    var p = await getProfile(true);
    if (!p && !host) return null;
    ensureCss();
    listCss();
    await loadRoleLabels();
    var alias = TAB_ALIAS[tab], secId = alias ? alias[1] : null, start = alias ? alias[0] : tab;
    if (tab === "notify") {
      start = "notify";
      secId = null;
    }
    var head = el("div"), body = el("div", { class: "aid-body" });
    var card = el("div", { class: "aid-card aid-wide aid-list" + (host ? " aid-inline" : "") }, [head, body]);
    var ov = null, turn = 0;
    function row(box, key) {
      var d = PAGES[key], r = el(d[3] ? "a" : "button", d[3] ? { class: "st-row", href: d[3], target: "_blank", rel: "noopener" } : { class: "st-row", type: "button", "data-page": key, onclick: function() {
        show(key);
      } });
      var i = el("i");
      i.style.background = d[1];
      i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d[2] + '"/></svg>';
      r.appendChild(i);
      r.appendChild(el("span", { text: d[0] }));
      box.appendChild(r);
    }
    function menu() {
      turn++;
      head.textContent = "";
      body.textContent = "";
      var name = p ? p.display_name || p.username || "amoore id" : "amoore id";
      head.appendChild(el("div", { class: "st-head" }, [p ? avatarEl(p, "st-ava") : el("div", { class: "st-ava aid-av-ph", "aria-hidden": "true", text: "a", style: "background:#a67c1f" }), el("h2", { text: name }), el("p", { text: p && p.username ? "@" + p.username : "Настройки" })]));
      GROUPS.forEach(function(g) {
        var box = el("div", { class: "st-card" });
        g.forEach(function(k) {
          if (k !== "notify" || pushReady()) row(box, k);
        });
        body.appendChild(box);
      });
    }
    function back() {
      if (/^#profile\//.test(location.hash)) history.replaceState(null, "", "#profile");
      menu();
    }
    async function show(t) {
      var my = ++turn;
      head.textContent = "";
      body.textContent = "";
      var top = el("div", { class: "st-top" }, [el("button", { type: "button", class: "st-back", text: "‹", "aria-label": "Назад", onclick: back }), el("h3", { text: PAGES[t][0] })]);
      head.appendChild(top);
      var box = el("div");
      body.appendChild(box);
      if (!p && t !== "system") {
        box.appendChild(el("p", { text: "Войдите в amoore id, чтобы открыть этот раздел." }));
        return;
      }
      try {
        if (t === "system") {
          box.className = "aid-ny-host";
          box.appendChild(appearanceControls());
        } else {
          var fresh = await getProfile(true);
          if (my !== turn) return;
          if (t === "notify") await tabNotify(fresh, box);
          else await BUILD[t](fresh, box, function() {
            renderProfile(host, t, onClose);
            if (ov) ov.remove();
          });
        }
      } catch (e) {
        box.appendChild(el("div", { class: "aid-err", text: err(e) }));
      }
      if (my !== turn) return;
      if (t === "profile" && box.querySelector("#aid-save")) top.appendChild(el("button", { type: "button", class: "st-back st-ok", text: "✓", "aria-label": "Сохранить", onclick: function() {
        box.querySelector("#aid-save").click();
      } }));
      if (secId) {
        var sec = box.querySelector('[data-sec="' + secId + '"]');
        secId = null;
        if (sec) {
          var hd = sec.querySelector && sec.querySelector(".aid-acc-h");
          if (hd && hd.getAttribute("aria-expanded") !== "true") hd.click();
          sec.scrollIntoView({ block: "start" });
        }
      }
    }
    if (host) {
      host.textContent = "";
      host.appendChild(card);
    } else {
      card.appendChild(el("button", { class: "aid-btn aid-ghost", type: "button", text: "Закрыть", onclick: function() {
        ov.remove();
        onClose && onClose();
      } }));
      ov = overlay(card);
    }
    if (PAGES[start] && !PAGES[start][3]) show(start);
    else menu();
    return card;
  }
  function openProfile(tab) {
    return renderProfile(null, typeof tab === "string" ? tab : "");
  }
  function closeOv(ov) {
    var b = Array.prototype.find.call(ov.querySelectorAll("button"), function(x) {
      return x.textContent === "Закрыть";
    });
    if (b) b.click();
    else ov.remove();
  }
  document.addEventListener("keydown", function(e) {
    var all = document.querySelectorAll(".aid-ov"), ov = all[all.length - 1];
    if (!ov) return;
    if (e.key === "Escape") return closeOv(ov);
    if (e.key !== "Tab") return;
    var f = ov.querySelectorAll("button:not([disabled]),input,select,textarea,a[href]");
    if (!f.length) return;
    var i = Array.prototype.indexOf.call(f, document.activeElement);
    if (i < 0 || !e.shiftKey && i === f.length - 1 || e.shiftKey && i === 0) {
      e.preventDefault();
      f[e.shiftKey ? f.length - 1 : 0].focus();
    }
  });
  document.addEventListener("click", function(e) {
    if (e.target.classList && e.target.classList.contains("aid-ov")) closeOv(e.target);
  });
  var queued = false;
  function capsules() {
    queued = false;
    document.querySelectorAll(".aid-tabs,.ulog-seg,.theme-seg,.chip-tabs").forEach(function(box) {
      var on = box.querySelector('.on,.active,[aria-selected="true"],[aria-pressed="true"]');
      if (!on || !on.offsetWidth) return;
      box.classList.add("au-cap");
      box.style.setProperty("--cx", on.offsetLeft + "px");
      box.style.setProperty("--cw", on.offsetWidth + "px");
    });
  }
  function queue() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(capsules);
    }
  }
  new MutationObserver(queue).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-selected", "aria-pressed", "hidden"] });
  addEventListener("resize", queue);
  function openModal() {
    var a = Array.prototype.filter.call(document.querySelectorAll(".modal-overlay"), function(m) {
      var s = getComputedStyle(m);
      return s.display !== "none" && s.visibility !== "hidden" && m.getAttribute("aria-hidden") !== "true";
    });
    return a[a.length - 1];
  }
  function shut(m) {
    var b = m.querySelector('[id$="close"],.modal-close,[data-close],[aria-label="Закрыть"]');
    if (b) b.click();
  }
  document.addEventListener("click", function(e) {
    if (e.target.classList && e.target.classList.contains("modal-overlay")) shut(e.target);
  });
  document.addEventListener("keydown", function(e) {
    var m = openModal();
    if (!m) return;
    if (e.key === "Escape") return shut(m);
    if (e.key !== "Tab") return;
    var f = m.querySelectorAll("button:not([disabled]),input,select,textarea,a[href]");
    if (!f.length) return;
    var i = Array.prototype.indexOf.call(f, document.activeElement);
    if (i < 0 || !e.shiftKey && i === f.length - 1 || e.shiftKey && i === 0) {
      e.preventDefault();
      f[e.shiftKey ? f.length - 1 : 0].focus();
    }
  });

  // src/shared/id/referral.ts
  var REF_KEY = "amoore_ref";
  function captureRef() {
    try {
      var q = new URLSearchParams(location.search), r = (q.get("ref") || "").trim().toLowerCase();
      if (r && /^[a-z0-9_]{3,24}$/.test(r)) {
        localStorage.setItem(REF_KEY, r);
      }
      if (q.has("ref")) {
        q.delete("ref");
        var qs = q.toString();
        history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
      }
    } catch (e) {
    }
  }
  function pendingRef() {
    try {
      return localStorage.getItem(REF_KEY) || "";
    } catch (e) {
      return "";
    }
  }
  async function claimRef() {
    var r = pendingRef();
    if (!r) return 0;
    try {
      var res = await S.sb.rpc("claim_referral", { p_ref: r });
      if (!res.error) {
        try {
          localStorage.removeItem(REF_KEY);
        } catch (e) {
        }
        return res.data || 0;
      }
    } catch (e) {
    }
    try {
      localStorage.removeItem(REF_KEY);
    } catch (e) {
    }
    return 0;
  }

  // src/shared/id/chip.ts
  async function mountChip() {
    var old = document.getElementById("aid-chip");
    if (old) old.remove();
    return;
    var p = await getProfile(true);
    if (!isOnboarded(p)) return;
    ensureCss();
    var st = document.getElementById("aid-chip-css") || el("style", { id: "aid-chip-css" });
    st.textContent = "#aid-chip>.aid-chip-ph{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 calc(18px * var(--fs, 1)) system-ui;color:#17151d;background:" + (p.avatar_color || "#d4af37") + ";border:2px solid rgba(212,175,55,.5);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}#aid-chip{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:9990}#aid-chip>img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid rgba(212,175,55,.5);cursor:pointer;display:block;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}#aid-chip>img:active{transform:scale(.9)}#aid-menu{position:absolute;bottom:52px;left:0;min-width:210px;padding:6px;border-radius:14px;background:var(--nx-modal-bg,rgba(13,18,32,.95));border:var(--nx-glass-border,1px solid rgba(212,175,55,.2));display:none}#aid-menu.open{display:block}#aid-menu button{display:block;width:100%;text-align:left;padding:10px 12px;border:0;background:none;color:var(--nx-ink,#eef0f7);font:calc(14px * var(--fs, 1)) var(--nx-font-body,system-ui);border-radius:10px;cursor:pointer}#aid-menu button:hover{background:rgba(212,175,55,.12)}";
    if (!st.parentNode) document.head.appendChild(st);
    var menu = el("div", { id: "aid-menu" }), items = [["Профиль и устройства", openProfile]];
    if (S.site !== "dev" && /admin|moderator|super_admin/.test(p.role)) items.push(["Открыть Админку", function() {
      return ssoOpen("dev");
    }]);
    if (S.site !== "studio" && p.role !== "user") items.push(["Открыть Студию", function() {
      return ssoOpen("studio");
    }]);
    if (S.site !== "landing") items.push(["Открыть сайт", function() {
      return ssoOpen("landing");
    }]);
    items.push(["Выйти", function() {
      return signOut().then(function() {
        location.reload();
      });
    }]);
    items.forEach(function(it) {
      menu.appendChild(el("button", { type: "button", text: it[0], onclick: function() {
        menu.classList.remove("open");
        Promise.resolve(it[1]()).catch(function(e) {
          alert(err(e));
        });
      } }));
    });
    var img = p.avatar_url ? el("img", { src: p.avatar_url, alt: "@" + p.username, onclick: function() {
      menu.classList.toggle("open");
    } }) : el("div", { class: "aid-chip-ph", text: initial(p), "aria-label": "@" + p.username, onclick: function() {
      menu.classList.toggle("open");
    } });
    document.body.appendChild(el("div", { id: "aid-chip" }, [menu, img]));
  }
  async function postLogin() {
    if (await user()) {
      await register();
      var okp = await ensureOnboarded();
      if (okp) await claimRef();
      await mountChip();
    }
  }
  async function boot(o) {
    init(o);
    try {
      await consumeUrl();
    } catch (e) {
      console.warn("[amoore-id]", e);
    }
    await postLogin();
  }
  async function register() {
    try {
      await S.sb.rpc("register_session");
    } catch (e) {
    }
  }

  // src/shared/id/god.ts
  function godPanel(username, onChange) {
    var box = el("details", { class: "god-box", id: "god-box" }, [el("summary", { text: "Действия администратора" })]);
    var msg = el("div", { class: "aid-err", role: "status" }), info = null, loaded = false;
    var bal = el("div", { class: "aid-big", id: "god-balance", text: "…" });
    var amount = el("input", { type: "number", inputmode: "numeric", min: "1", max: "1000000", placeholder: "Сумма баллов", id: "god-amount" });
    var nick = el("input", { type: "text", maxlength: "40", placeholder: "Никнейм", id: "god-nick" });
    var uname = el("input", { type: "text", maxlength: "24", placeholder: "username", autocapitalize: "none", id: "god-username" });
    var rank = el("input", { type: "text", maxlength: "24", placeholder: "Бейдж ранга (например, Ангел)", id: "god-rank" });
    function need() {
      if (!info) {
        say(msg, "Профиль ещё загружается");
        return false;
      }
      return true;
    }
    async function adjust(sign) {
      if (!need()) return;
      var n = parseInt(amount.value, 10);
      if (!n || n < 1) return say(msg, "Введите сумму больше нуля");
      var r = await S.sb.rpc("admin_adjust_points", { p_user: info.id, p_delta: sign * n, p_reason: sign > 0 ? "начисление" : "списание" });
      if (r.error) return say(msg, err(r.error));
      info.rewards_balance = r.data;
      bal.textContent = r.data + " баллов";
      amount.value = "";
      say(msg, (sign > 0 ? "Начислено: +" : "Списано: −") + n, true);
      if (onChange) onChange({ points: r.data });
    }
    var plus = el("button", { class: "aid-btn aid-sm", type: "button", text: "+ Начислить", onclick: function() {
      adjust(1);
    } });
    var minus = el("button", { class: "aid-btn aid-ghost aid-sm", type: "button", text: "− Списать", onclick: function() {
      adjust(-1);
    } });
    var saveData = el("button", { class: "aid-btn aid-ghost aid-sm", type: "button", text: "Сохранить данные", onclick: async function() {
      if (!need()) return;
      var r = await S.sb.rpc("admin_edit_profile", { p_user: info.id, p_display_name: nick.value, p_username: uname.value });
      if (r.error) return say(msg, err(r.error));
      info.username = r.data.username;
      say(msg, "Сохранено. Новая ссылка: /u/" + r.data.username, true);
      if (onChange) onChange({ username: r.data.username, display_name: r.data.display_name });
    } });
    var saveRank = el("button", { class: "aid-btn aid-ghost aid-sm", type: "button", text: "Сохранить бейдж", onclick: async function() {
      if (!need()) return;
      var r = await S.sb.rpc("admin_set_rank_label", { p_user: info.id, p_label: rank.value });
      if (r.error) return say(msg, err(r.error));
      say(msg, r.data ? "Бейдж: " + r.data : "Бейдж сброшен", true);
      if (onChange) onChange({ rank_label: r.data });
    } });
    box.appendChild(el("div", { class: "god-row" }, [bal]));
    box.appendChild(el("h3", { text: "Баллы", style: "font-size:calc(15px * var(--fs, 1));margin:12px 0 0" }));
    box.appendChild(el("div", { class: "god-row" }, [amount, plus, minus]));
    box.appendChild(el("h3", { text: "Данные", style: "font-size:calc(15px * var(--fs, 1));margin:12px 0 0" }));
    box.appendChild(el("div", { class: "god-row" }, [nick, uname, saveData]));
    box.appendChild(el("h3", { text: "Ранг", style: "font-size:calc(15px * var(--fs, 1));margin:12px 0 0" }));
    box.appendChild(el("div", { class: "god-row" }, [rank, saveRank]));
    box.appendChild(el("p", { class: "god-note", text: "Бейдж — только подпись. Системная роль и права пользователя не меняются. Пустое поле сбрасывает бейдж." }));
    box.appendChild(msg);
    box.addEventListener("toggle", async function() {
      if (!box.open || loaded) return;
      loaded = true;
      var r = await S.sb.rpc("admin_profile_info", { p_username: username });
      if (r.error) {
        loaded = false;
        return say(msg, err(r.error));
      }
      if (!r.data || typeof r.data !== "object") {
        loaded = false;
        return say(msg, "Профиль не найден или нет прав");
      }
      info = r.data;
      bal.textContent = (info.rewards_balance == null ? 0 : info.rewards_balance) + " баллов";
      nick.value = info.display_name || "";
      uname.value = info.username || "";
      rank.value = info.rank_label || "";
    });
    return box;
  }

  // src/shared/id/main.ts
  var api = {
    accordion,
    limitedList,
    godPanel,
    openLogin,
    openSupport,
    peopleSearch,
    openPeopleSearch,
    openPerson,
    renderPerson,
    renderProfile,
    pendingRef,
    claimRef,
    shareUrl,
    boot,
    mountChip,
    init,
    signIn,
    sendCode,
    verifyCode,
    signOut,
    consumeUrl,
    ssoOpen,
    getProfile,
    saveProfile,
    ensureOnboarded,
    isOnboarded,
    openProfile,
    listSessions,
    revokeOthers,
    linkTelegram,
    roleRu,
    registerSite,
    avatarEl,
    AVATAR_COLORS,
    lockLeft,
    people,
    friendlyError: err,
    USERNAME_RE,
    sb: null
  };
  if (!window.amooreID) {
    captureRef();
    window.amooreID = api;
  }
})();
