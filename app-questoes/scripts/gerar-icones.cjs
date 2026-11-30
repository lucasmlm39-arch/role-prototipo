// Gera os PNGs do PWA a partir de public/icons/icon.svg (usa o Playwright).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, '../public/icons/icon.svg'), 'utf8');
  const b = await chromium.launch();
  const p = await b.newPage();
  const tamanhos = [['icon-180.png', 180, false], ['icon-192.png', 192, false], ['icon-512.png', 512, false], ['icon-maskable-512.png', 512, true]];
  for (const [nome, t, mask] of tamanhos) {
    await p.setViewportSize({ width: t, height: t });
    const inner = mask ? svg.replace('rx="112"', 'rx="0"').replace('<g ', `<g transform="translate(51.2 51.2) scale(0.8)" `) : svg;
    await p.setContent(`<html><body style="margin:0;background:transparent">${inner.replace('<svg ', `<svg width="${t}" height="${t}" `)}</body></html>`);
    await p.screenshot({ path: path.join(__dirname, '../public/icons', nome), omitBackground: !mask });
  }
  await b.close();
})();
