const Jimp = require('jimp');

const sheets = [
  { file: 'sheet1.png', names: ['sleeping', 'detective', 'counting', 'mind_blown', 'facepalm_double', 'cheers'] },
  { file: 'sheet2.png', names: ['writing', 'wine_sip', 'peeking', 'stamping', 'burning', 'awarding'] },
  { file: 'sheet3.png', names: ['pointing', 'laughing', 'sneaky', 'crying', 'idea', 'whispering'] }
];

async function run() {
  for (const sheet of sheets) {
    const img = await Jimp.read(sheet.file);
    const cellW = Math.floor(img.bitmap.width / 3);
    const cellH = Math.floor(img.bitmap.height / 2);

    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const name = sheet.names[i];

      const topOffset = row === 1 ? Math.floor(cellH * 0.05) : 0;
      const cropH = Math.floor(cellH * 0.81) - topOffset;
      const sticker = img.clone().crop(col * cellW + 18, row * cellH + topOffset, cellW - 36, cropH);

      sticker.scan(0, 0, sticker.bitmap.width, sticker.bitmap.height, function (x, y, idx) {
        const r = this.bitmap.data[idx];
        const g = this.bitmap.data[idx + 1];
        const b = this.bitmap.data[idx + 2];
        if (g > 110 && g > r * 1.15 && g > b * 1.15) {
          this.bitmap.data[idx + 3] = 0;
        }
      });

      const outPath = `public/assets/mascot/${name}.png`;
      await sticker.writeAsync(outPath);
      console.log('Чистый стикер:', outPath);
    }
  }
}

run();
