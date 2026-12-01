// sprite-one が出力したスプライト画像を 256 色のパレット PNG に変換して軽くする。
// 塗りつぶしパターン（小さいタイル）は面積が小さいため、そのまま減色すると
// 大きいアイコンに色を取られて色がずれる。小さいアイコンを何度も並べた学習用の帯を
// 画像の下に足してから減色し、元の範囲だけを切り出すことで、パターンの色を優先して残す。
// sprite.json の座標は変えない。

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const SITE_DIR = path.join(__dirname, '..', '_site');
const SMALL_ICON_MAX_AREA_1X = 64 * 64;
const SMALL_ICON_REPEAT = 100;
const PNG_OPTIONS = {
  palette: true,
  colours: 256,
  dither: 0,
  effort: 10,
  compressionLevel: 9,
};

const readRgba = (input, options) =>
  sharp(input, options).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const findSmallIcons = (sprite, pixelRatio) =>
  Object.values(sprite).filter(
    (icon) => icon.width * icon.height <= SMALL_ICON_MAX_AREA_1X * pixelRatio ** 2,
  );

const layoutTrainingStrip = (icons, sheetWidth, top) => {
  const placements = [];
  let x = 0;
  let y = top;
  let rowHeight = 0;
  for (const icon of icons) {
    for (let i = 0; i < SMALL_ICON_REPEAT; i++) {
      if (x + icon.width > sheetWidth) {
        x = 0;
        y += rowHeight;
        rowHeight = 0;
      }
      placements.push({ icon, x, y });
      x += icon.width;
      rowHeight = Math.max(rowHeight, icon.height);
    }
  }
  return { placements, height: y + rowHeight };
};

const buildTrainingImage = (pixels, width, height, smallIcons) => {
  const { placements, height: totalHeight } = layoutTrainingStrip(smallIcons, width, height);
  const buffer = Buffer.alloc(width * totalHeight * 4);
  pixels.copy(buffer, 0, 0, width * height * 4);
  for (const { icon, x, y } of placements) {
    for (let row = 0; row < icon.height; row++) {
      const srcStart = ((icon.y + row) * width + icon.x) * 4;
      pixels.copy(buffer, ((y + row) * width + x) * 4, srcStart, srcStart + icon.width * 4);
    }
  }
  return { buffer, height: totalHeight };
};

const optimizeSprite = async (name, pixelRatio) => {
  const pngPath = path.join(SITE_DIR, `${name}.png`);
  const sprite = JSON.parse(fs.readFileSync(path.join(SITE_DIR, `${name}.json`), 'utf8'));
  const before = fs.statSync(pngPath).size;

  const { data, info } = await readRgba(pngPath);
  const { width, height } = info;
  const training = buildTrainingImage(data, width, height, findSmallIcons(sprite, pixelRatio));

  const quantized = await sharp(training.buffer, {
    raw: { width, height: training.height, channels: 4 },
  })
    .png(PNG_OPTIONS)
    .toBuffer();
  const { data: quantizedPixels } = await readRgba(quantized);
  const sheet = Buffer.from(quantizedPixels.subarray(0, width * height * 4));

  // 切り出した範囲は 256 色以内なので、ここでの再エンコードは色を変えない
  const output = await sharp(sheet, { raw: { width, height, channels: 4 } })
    .png(PNG_OPTIONS)
    .toBuffer();
  const { data: outputPixels } = await readRgba(output);
  if (!outputPixels.equals(sheet)) {
    throw new Error(`${name}.png: 再エンコードで色が変わった`);
  }
  fs.writeFileSync(pngPath, output);

  const percent = ((output.length / before) * 100).toFixed(1);
  console.log(`${name}.png: ${before} -> ${output.length} bytes (${percent}%)`);
};

const main = async () => {
  await optimizeSprite('sprite', 1);
  await optimizeSprite('sprite@2x', 2);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
