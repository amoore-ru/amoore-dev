// v6.4.0: вертикальный скролл работает на телефоне (реальный touch-жест через CDP), до самого низа, на всех трёх сайтах; заставка не перехватывает касания.
const path = require('path');
const H = require('./harness'), S = require('./seed'), { sleep, suite } = require('./lib'); const T = suite('scroll');
const ROOT = path.resolve(__dirname, '../..');
const auth = "localStorage.setItem('amoore_dev_auth', JSON.stringify({admin_id:'a1',email:'x@amoore.ru',nickname:'U',name:'U',role:'super_admin',access_token:'tok',expires_at:Date.now()+3e6}));";
(async () => {
  const { chromium } = H.pwRequire(); const b = await chromium.launch();
  const sites = [['landing', 'amoore-ru', 8431, ''], ['studio', 'amoore-studio', 8432, ''], ['core', 'amoore-dev', 8433, auth]];
  for (const [name, dir, port, init0] of sites) {
    const srv = await H.serve(path.join(ROOT, dir), port);
    for (const [vn, vp] of [['phone 390×844', { width: 390, height: 844 }], ['phone 360×640', { width: 360, height: 640 }]]) {
      const { page } = await H.openPage(b, `http://localhost:${port}/index.html`, S.seed(), { viewport: vp, mobile: true, dpr: 2, init: init0 + "localStorage.setItem('amoore_dev_seen_version','6.4.0');" });
      await sleep(1500);
      const info = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: innerHeight, splash: !!document.getElementById('amoore-splash'), lock: document.documentElement.classList.contains('amoore-splash-on'), ox: getComputedStyle(document.body).overflowX, oy: getComputedStyle(document.body).overflowY, ob: getComputedStyle(document.body).overscrollBehaviorY }));
      T.check(`${name} ${vn}: после загрузки нет слоя заставки и блокировки скролла`, !info.splash && !info.lock, JSON.stringify(info));
      const cdp = await page.context().newCDPSession(page);
      const swipe = async (x, y0, y1, n = 12) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] }); for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * i / n }] }); await sleep(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
      let last = -1;
      for (let i = 0; i < 60; i++) { await swipe(vp.width / 2, vp.height * 0.85, vp.height * 0.15); await sleep(450); const y = await page.evaluate(() => Math.round(scrollY)); if (y === last) break; last = y; }
      const m = await page.evaluate(() => ({ y: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight }));
      if (m.max > 20) T.check(`${name} ${vn}: touch-скролл доходит до самого низа (${m.y} из ${m.max})`, m.y >= m.max - 2, JSON.stringify(m));
      else T.check(`${name} ${vn}: страница короче экрана — скроллить нечего`, true);
      await page.context().close();
    }
    srv.close();
  }
  await b.close(); process.exit(T.finish() ? 1 : 0);
})();
