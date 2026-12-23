// Paints the footer's learning garden: photos/footer/garden.webp (computers) and garden-small.webp (phones).
//   engine.js = brush strokes, kids.js = children, books and pencils, garden.js = the scene itself (edit this one)
// Run: npm i playwright (anywhere on NODE_PATH), then
//      node src/tools/footer-painting/paint.js /tmp/garden.png && python3 src/tools/footer-painting/webp.py /tmp/garden.png
// Then rebuild with build.py. The picture is the same on every run (fixed random seed).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '/tmp/garden.png';
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.setContent('<body></body>');
  for (const f of ['engine.js', 'kids.js', 'garden.js']) await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, f), 'utf8') });
  const url = await page.evaluate(() => { start(1.5, 11); sceneA(); return cv.toDataURL('image/png'); }); // 1.5 = 2880 px wide
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  await browser.close();
})();
