/* QA: Студия — версия, ошибки JS, адаптив, модалка. Запуск: node qa/studio.test.js */
const path = require('path'), fs = require('fs');
const H = require('./harness'), S = require('./seed'), { suite, sleep } = require('./lib');
const ROOT = path.resolve(__dirname, '../../amoore-studio'), SHOTS = path.join(__dirname, 'results', 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
(async () => {
  const { chromium } = H.pwRequire(); const T = suite('studio');
  const srv = await H.serve(ROOT, 8304), b = await chromium.launch(), matrix = [];
  for (const w of [320, 360, 375, 390, 414, 430, 540, 768, 820, 1024, 1280, 1440, 1920]) {
    const { page, errors } = await H.openPage(b, 'http://localhost:8304/index.html', S.seed(), { viewport: { width: w, height: w < 820 ? 800 : 900 }, mobile: w < 820 });
    await sleep(1300);
    const m = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, v: window.AMOORE_VERSION, chip: (document.querySelector('[data-ux-chip]') || {}).textContent }));
    T.check(`${w}px: нет горизонтальной прокрутки`, m.over <= 1, m.over);
    T.check(`${w}px: версия 6.4.0, чип «v6» (только мажор) в единой шапке`, m.v === '6.4.0' && m.chip === 'v6', JSON.stringify(m));
    await page.click('#new-project-button').catch(() => {}); await sleep(500);
    const modal = await page.evaluate(() => { const e = document.querySelector('.modal-card'); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, vw: innerWidth, vh: innerHeight }; });
    T.check(`${w}px: окно «Новый проект» помещается на экран`, !modal || (modal.l >= 0 && modal.r <= modal.vw + 1 && modal.t >= 0 && modal.b <= modal.vh + 1), JSON.stringify(modal));
    if (w === 390 || w === 1280) await page.screenshot({ path: path.join(SHOTS, `studio-${w}.png`) });
    T.check(`${w}px: нет ошибок JS`, errors.length === 0, errors.join('; '));
    matrix.push({ w, over: m.over }); await page.context().close();
  }
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  T.check('кэш: все скрипты и CSS подключены с ?v=6.4.0', (html.match(/\?v=6.4.0/g) || []).length >= 13, (html.match(/\?v=6.4.0/g) || []).length);
  T.check('безопасные зоны iPhone: env(safe-area-inset-*) в CSS', /safe-area-inset-top/.test(fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8') + fs.readFileSync(path.join(ROOT, 'amoore-theme.css'), 'utf8')));

  // v6: Лупа-якорь в Студии (раньше её там не было)
  for (const [vw, vh, mob] of [[390, 844, true], [1440, 900, false]]) {
    const { page } = await H.openPage(b, 'http://localhost:8304/index.html', S.seed(), { viewport: { width: vw, height: vh }, mobile: mob }); await page.waitForTimeout(500);
    const g = await page.evaluate(() => { const e = document.querySelector('#pill-search'); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, b: innerHeight - r.bottom, w: r.width, h: r.height, vis: getComputedStyle(e).display !== 'none' }; });
    T.check(`${vw}px: Лупа в Студии — слева внизу (телефон 12/20px, 52×52; иначе 16px, 64×64)`, !!g && g.vis && Math.abs(g.l - (vw < 640 ? 12 : 16)) <= 1.5 && Math.abs(g.b - (vw < 640 ? 20 : 16)) <= 1.5 && Math.abs(g.w - (vw < 640 ? 52 : 64)) <= 1 && Math.abs(g.h - (vw < 640 ? 52 : 64)) <= 1, JSON.stringify(g));
    await page.context().close();
  }
  await b.close(); srv.close(); process.exit(T.finish({ matrix }) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
