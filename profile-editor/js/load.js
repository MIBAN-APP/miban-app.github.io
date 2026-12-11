// 파일 -> 프레임 비트맵. 브라우저 전용(ImageDecoder / createImageBitmap).
// 프레임 n장의 총 픽셀이 budget 을 넘지 않는 긴 변 상한 (max 이하)
function capSide(n, w, h, max, budget) {
  const f = fitWithin(w, h, max), px = n * f.width * f.height;
  return px <= budget ? max : Math.max(1, Math.floor(Math.max(f.width, f.height) * Math.sqrt(budget / px)));
}
// 긴 변이 max 를 넘으면 비율을 지켜 줄인다(키우지 않음).
function fitWithin(w, h, max) {
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) };
}
// buildTimeline 과 같은 규칙: 20ms 미만은 100ms
function frameDelayMs(d) { return d < 20 ? 100 : d; }

async function loadFrames(file, opts) {
  const { maxFrames = 150, maxMs = 10000, maxSide: maxSide0 = 450, maxStill = 1440, maxPixels = 150 * 360 * 360 } = opts || {};
  let maxSide = maxSide0;
  const bitmaps = [];
  const shrink = (src, w, h) => {
    const f = fitWithin(w, h, maxSide);
    return f.width === w && f.height === h
      ? createImageBitmap(src)
      : createImageBitmap(src, { resizeWidth: f.width, resizeHeight: f.height, resizeQuality: 'high' });
  };
  let dec;
  try {
    const gif = file.type === 'image/gif', noDec = typeof ImageDecoder === 'undefined';
    if (gif && !noDec) {
      dec = new ImageDecoder({ data: await file.arrayBuffer(), type: 'image/gif' });
      await dec.tracks.ready;
      const total = dec.tracks.selectedTrack.frameCount;
      const n = Math.min(total, maxFrames);
      const delays = [];
      let truncated = total > n, sum = 0;
      for (let i = 0; i < n; i++) {
        const { image } = await dec.decode({ frameIndex: i });
        try {
          if (i === 0) maxSide = capSide(n, image.displayWidth, image.displayHeight, maxSide0, maxPixels);
          const delay = (image.duration || 0) / 1000; // duration 은 마이크로초
          if (sum + frameDelayMs(delay) > maxMs) { truncated = true; break; }
          sum += frameDelayMs(delay);
          bitmaps.push(await shrink(image, image.displayWidth, image.displayHeight));
          delays.push(delay);
        } finally { image.close(); }
      }
      if (!bitmaps.length) throw new Error('empty');
      return { bitmaps, delays, width: bitmaps[0].width, height: bitmaps[0].height, truncated };
    }
    { // 이미지(PNG·JPG·WebP 등)는 브라우저가 읽을 수 있으면 받는다. ImageDecoder 없는 브라우저의 GIF 는 첫 장면만
      const raw = await createImageBitmap(file);
      let bmp;
      maxSide = maxStill; // 한 장짜리는 크게 남긴다 (배너 가로 720px 이 흐려지지 않게. 움짤은 메모리 때문에 450)
      try { bmp = await shrink(raw, raw.width, raw.height); } finally { raw.close(); }
      return { bitmaps: [bmp], delays: [0], width: bmp.width, height: bmp.height, truncated: false, firstFrameOnly: gif && noDec };
    }
  } catch (e) {
    bitmaps.forEach(b => b.close());
    throw new Error('읽을 수 없는 파일');
  } finally { if (dec) dec.close(); }
}
if (typeof module !== 'undefined') module.exports = { loadFrames, fitWithin, frameDelayMs, capSide };
