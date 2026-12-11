// GIF 저장: encodeGif(한 번에 인코딩), fitGif(용량 맞출 때까지 줄이며 재시도), skipFrames(프레임 건너뛰기)
// PNG 저장: posterize(색 수 줄이기, 순수), fitPng(용량 맞출 때까지 색 줄이며 재시도)
// 전역 이름은 encodeGif, fitGif, skipFrames, posterize, fitPng 만 쓴다.
(function () {
  const gifenc = typeof window !== 'undefined' && window.gifenc ? window.gifenc : require('./vendor/gifenc.js');
  const { GIFEncoder, quantize, applyPalette } = gifenc;
  const tick = () => new Promise(r => setTimeout(r, 0));

  function makeEncoder(size, { colors, transparent }) {
    const enc = GIFEncoder();
    const format = transparent ? 'rgba4444' : 'rgb565';
    return {
      add(rgba, delay) {
        const palette = quantize(rgba, colors, { format, oneBitAlpha: transparent });
        const o = { palette, delay, dispose: transparent ? 2 : -1 };
        if (transparent) {
          const t = palette.findIndex(c => c[3] === 0);
          if (t >= 0) { o.transparent = true; o.transparentIndex = t; }
        }
        enc.writeFrame(applyPalette(rgba, palette, format), size, size, o);
      },
      soFar: () => enc.bytesView().length,
      finish() { enc.finish(); return enc.bytes(); },
    };
  }

  function encodeGif(frames, size, delays, opts) {
    const e = makeEncoder(size, opts);
    frames.forEach((f, i) => e.add(f, delays[i]));
    return e.finish();
  }

  // step 2: 홀수 번째 프레임을 버리고 그 delay 를 앞 프레임에 더한다 (전체 길이 유지)
  function skipFrames(frames, delays, step) {
    if (step <= 1) return { frames, delays };
    const f = [], d = [];
    frames.forEach((fr, i) => {
      if (i % step === 0) { f.push(fr); d.push(delays[i]); } else d[d.length - 1] += delays[i];
    });
    return { frames: f, delays: d };
  }

  async function fitGif(render, opts) {
    const { maxBytes, transparent, onProgress } = opts;
    const minSize = Math.min(150, opts.size);
    const sizes = [opts.size];
    while (sizes[sizes.length - 1] > minSize) sizes.push(Math.max(minSize, Math.floor(sizes[sizes.length - 1] * 0.85)));
    let best = null;
    const isLast = (s, p) => s === sizes.length - 1 && p === (s === 0 ? 3 : 0); // 마지막 시도는 건너뛰지 않는다
    for (let s = 0; s < sizes.length; s++) {
      const size = sizes[s];
      const src = await render(size);
      // 색 256/128/64 -> 프레임 건너뛰기 -> 크기 축소(색 64, 건너뛰기 유지)
      const plans = s === 0 ? [[256, 1], [128, 1], [64, 1], [64, 2]] : [[64, 2]];
      for (let p = 0; p < plans.length; p++) {
        const [colors, frameStep] = plans[p];
        const { frames, delays } = skipFrames(src.frames, src.delays, frameStep);
        const e = makeEncoder(size, { colors, transparent });
        let skip = false;
        for (let i = 0; i < frames.length; i++) {
          e.add(frames[i], delays[i]);
          if (onProgress) onProgress(i + 1, frames.length);
          if (i % 10 === 9) await tick();
          // 지금까지 쓴 바이트가 이미 제한을 넘으면 이 시도는 맞을 수 없다(바이트는 늘기만 한다). 마지막 시도는 끝까지 해서 진짜 결과를 남긴다
          if (!isLast(s, p) && e.soFar() > maxBytes) { skip = true; break; }
        }
        if (skip) continue;
        const r = { bytes: e.finish(), size, colors, frameStep, overLimit: false };
        if (r.bytes.length <= maxBytes) return r;
        if (!best || r.bytes.length < best.bytes.length) best = r;
      }
    }
    best.overLimit = true;
    return best;
  }

  // 완전 투명(alpha 0) 픽셀은 그대로 투명으로 둔다
  function posterize(rgba, colors) {
    const palette = quantize(rgba, colors, { format: 'rgba4444', oneBitAlpha: false });
    const idx = applyPalette(rgba, palette, 'rgba4444'), out = new Uint8ClampedArray(rgba.length);
    for (let i = 0; i < idx.length; i++) {
      if (rgba[i * 4 + 3] === 0) continue;
      const c = palette[idx[i]]; out.set([c[0], c[1], c[2], Math.max(1, c[3])], i * 4);
    }
    return out;
  }

  const toBlob = (cv) => new Promise((r) => cv.toBlob(r, 'image/png'));
  async function fitPng(canvas, maxBytes) {
    let best = { blob: await toBlob(canvas), colors: null, overLimit: false };
    if (best.blob.size <= maxBytes) return best;
    const { width: w, height: h } = canvas, src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
    for (const colors of [256, 128, 64, 32, 16]) {
      tmp.getContext('2d').putImageData(new ImageData(posterize(src, colors), w, h), 0, 0);
      const blob = await toBlob(tmp);
      if (blob.size <= maxBytes) return { blob, colors, overLimit: false };
      if (blob.size < best.blob.size) best = { blob, colors, overLimit: true };
    }
    best.overLimit = true; return best;
  }

  // 배너: PNG 가 제한 안이면 그대로, 넘으면 JPG 품질을 낮춰 가며 맞춘다
  async function fitImage(canvas, maxBytes) {
    const make = (type, q) => new Promise((r) => canvas.toBlob(r, type, q));
    const png = await make('image/png');
    if (png.size <= maxBytes) return { blob: png, ext: 'png', overLimit: false };
    let blob;
    for (const q of [0.92, 0.85, 0.75, 0.65, 0.5, 0.35]) {
      blob = await make('image/jpeg', q);
      if (blob.size <= maxBytes) return { blob, ext: 'jpg', overLimit: false };
    }
    return { blob, ext: 'jpg', overLimit: true };
  }

  const api = { encodeGif, fitGif, skipFrames, posterize, fitPng, fitImage };
  if (typeof module !== 'undefined') module.exports = api;
  else Object.assign(globalThis, api);
})();
