// Скриншоты «до/после»: node qa/shots-matrix.js <корень-репозитория> <папка-вывода>
// 3 сайта × (ПК 1440×900, телефон 390×844) × (тёмная, светлая тема)
const path = require('path'), fs = require('fs');
const H = require('./harness'), S = require('./seed'), { sleep } = require('./lib');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '../..')), OUT = path.resolve(process.argv[3] || '/tmp/shots'); fs.mkdirSync(OUT, { recursive: true });
const auth = (role) => `localStorage.setItem('amoore_dev_auth', JSON.stringify({admin_id:'a1',email:'x@amoore.ru',nickname:'U',name:'U',role:'${role}',access_token:'tok',expires_at:Date.now()+3e6}));`;
(async () => {
  const { chromium } = H.pwRequire(); const b = await chromium.launch();
  const sites = [['landing', 'amoore-ru', 8411, ''], ['core', 'amoore-dev', 8412, auth('super_admin')], ['studio', 'amoore-studio', 8413, '']];
  const vps = [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true], ['landscape', { width: 844, height: 390 }, true], ['tablet', { width: 820, height: 1180 }, true]];
  for (const [name, dir, port, init0] of sites) {
    const srv = await H.serve(path.join(ROOT, dir), port);
    for (const theme of ['dark', 'light']) for (const [vn, vp, mob] of vps) {
      const init = init0 + `localStorage.setItem('theme','${theme}');localStorage.setItem('amoore_dev_seen_version','6.3.2');`;
      const { page } = await H.openPage(b, `http://localhost:${port}/index.html`, S.seed(), { viewport: vp, mobile: mob, init });
      await sleep(1600);
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('visible'))); await sleep(900);
      if (name === 'landing') { const hgt = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < hgt; y += 300) { await page.evaluate(v => window.scrollTo(0, v), y); await sleep(60); } await page.evaluate(() => window.scrollTo(0, 0)); await sleep(400); }
      if (name === 'landing') await page.addStyleTag({ content: '*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;content-visibility:visible!important}' }); // обход артефакта Chromium: fullPage + backdrop-filter рисует пустые блоки
      await page.screenshot({ path: `${OUT}/${name}-${vn}-${theme}.png`, fullPage: name === 'landing' });
      await page.context().close();
    }
    srv.close();
  }
  await b.close(); console.log('ok');
})();
