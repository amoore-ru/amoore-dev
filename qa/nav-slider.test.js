// v6.4.0: слайдер-капсула навигации + безопасные зоны + отступ снизу (лендинг: телефон и ПК).
const path = require('path'), fs = require('fs');
const H = require('./harness'), S = require('./seed'), { sleep, suite } = require('./lib'); const T = suite('nav-slider');
const ROOT = path.resolve(__dirname, '../..');
(async () => {
  const { chromium } = H.pwRequire(); const b = await chromium.launch();
  const srv = await H.serve(path.join(ROOT, 'amoore-ru'), 8441);
  for (const [vn, vp, mob] of [['телефон 390×844', { width: 390, height: 844 }, true], ['ПК 1440×900', { width: 1440, height: 900 }, false]]) {
    const { page } = await H.openPage(b, 'http://localhost:8441/index.html', S.seed(), { viewport: vp, mobile: mob, dpr: 2, init: "localStorage.setItem('amoore_dev_seen_version','6.4.0');" });
    await sleep(1400);
    const geo = () => page.evaluate(() => {
      const ind = document.querySelector('.ux-nav-ind'), t = document.querySelector('.ux-nav .ux-tab.active'); if (!ind || !t) return null;
      const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(ind.style.transform || '') || [];
      return { on: ind.classList.contains('on'), x: +m[1], y: +m[2], w: parseFloat(ind.style.width), h: parseFloat(ind.style.height), tx: t.offsetLeft, ty: t.offsetTop, tw: t.offsetWidth, th: t.offsetHeight, name: t.dataset.spaTab };
    });
    const g0 = await geo();
    T.check(`${vn}: капсула есть, видна и стоит ровно под активной вкладкой`, g0 && g0.on && g0.x === g0.tx && g0.y === g0.ty && g0.w === g0.tw && g0.h === g0.th, JSON.stringify(g0));
    await page.click('.ux-nav [data-spa-tab="news"]'); await sleep(700);
    const g1 = await geo();
    T.check(`${vn}: после клика «Новости» капсула переехала (${g0 && g0.name} → ${g1 && g1.name}) и стоит под новой вкладкой`, g1 && g1.name === 'news' && (g1.x !== g0.x || g1.y !== g0.y) && g1.x === g1.tx && g1.y === g1.ty, JSON.stringify(g1));
    // плавность: сразу после клика на «Профиль» капсула ещё в пути (transition, а не прыжок)
    await page.click('.ux-nav [data-spa-tab="profile"]'); await sleep(110);
    const mid = await page.evaluate(() => { const r = document.querySelector('.ux-nav-ind').getBoundingClientRect(), t = document.querySelector('.ux-nav [data-spa-tab="profile"]').getBoundingClientRect(); return { dx: Math.round(Math.abs(r.left - t.left)), dy: Math.round(Math.abs(r.top - t.top)), tr: getComputedStyle(document.querySelector('.ux-nav-ind')).transitionDuration }; });
    await sleep(600); const g2 = await geo();
    T.check(`${vn}: движение плавное (transition ${mid.tr}, на 110 мс капсула ещё в пути: Δ=${mid.dx}/${mid.dy}px) и в конце на месте`, parseFloat(mid.tr) > 0.2 && (mid.dx > 1 || mid.dy > 1) && g2.x === g2.tx && g2.y === g2.ty, JSON.stringify({ mid, g2 }));
    const cs = await page.evaluate(() => { const b = document.body, st = getComputedStyle(b); return { yt: st.getPropertyValue('--pl-y-t'), pb: parseFloat(st.paddingBottom), bf: getComputedStyle(document.querySelector('.ux-nav-ind')).backdropFilter }; });
    if (mob) {
      const css = fs.readFileSync(path.join(ROOT, 'amoore-ru/amoore-theme.css'), 'utf8');
      T.check(`${vn}: в теме телефонный --pl-y-t и --pl-y-b считаются от env(safe-area-inset-top/bottom) (Dynamic Island, индикатор «домой»)`, /--pl-y-t: calc\(env\(safe-area-inset-top, 0px\) \+ 12px\)/.test(css) && /--pl-y-b: calc\(env\(safe-area-inset-bottom, 0px\) \+ 20px\)/.test(css));
      T.check(`${vn}: padding-bottom у body ≥ 120px (${cs.pb}px)`, cs.pb >= 120, cs.pb);
      const nb = await page.evaluate(() => { const n = document.querySelector('.ux-nav'), c = getComputedStyle(n); return { bf: c.backdropFilter, bg: c.backgroundColor }; });
      T.check(`${vn}: нижняя панель — Liquid Glass: размытие ${nb.bf} и полупрозрачный фон ${nb.bg}`, /blur/.test(nb.bf) && /(rgba\(.*,\s*0?\.\d+\)|\/\s*0?\.\d+\))/.test(nb.bg), JSON.stringify(nb));
    }
    T.check(`${vn}: капсула — стекло (backdrop-filter: ${cs.bf})`, /blur/.test(cs.bf), cs.bf);
    await page.screenshot({ path: `/tmp/slider-${mob ? 'phone' : 'desktop'}.png` });
    await page.context().close();
  }
  srv.close(); await b.close(); process.exit(T.finish() ? 1 : 0);
})();
