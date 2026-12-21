// GIF 저장: encodeGif(한 번에 인코딩), fitGif(용량 맞출 때까지 줄이며 재시도), skipFrames(프레임 건너뛰기)
// PNG 저장: posterize(색 수 줄이기, 순수), fitPng(용량 맞출 때까지 색 줄이며 재시도)
// 전역 이름은 encodeGif, fitGif, skipFrames, posterize, fitPng 만 쓴다.
(function () {
  const gifenc = typeof window !== 'undefined' && window.gifenc ? window.gifenc : require('./vendor/gifenc.js');
  const { GIFEncoder, quantize, applyPalette } = gifenc;
  const tick = () => new Promise(r => setTimeout(r, 0));

  function makeEncoder(size, { colors, transparent }) {
    const enc = GIFEncoder();
    if (!transparent) {
      return {
        add(rgba, delay) {
          const palette = quantize(rgba, colors, { format: 'rgb565', oneBitAlpha: false });
          enc.writeFrame(applyPalette(rgba, palette, 'rgb565'), size, size, { palette, delay, dispose: -1 });
        },
        soFar: () => enc.bytesView().length,
        finish() { enc.finish(); return enc.bytes(); },
      };
    }
    // 투명 모드: 앞 장과 같은 픽셀은 "투명 번호"로 비워 두고 바뀐 픽셀만 저장한다(델타).
    // 투명 번호는 항상 팔레트 맨 끝에 따로 잡는다(검정과 섞여 투명이 사라지는 일 방지).
    // 앞 장에서 보이던 픽셀이 투명해지면 지울 수 없으므로 그 장은 통째로 저장하고, 앞 장을 "다음 장 전에 지우기"(dispose 2)로 쓴다.
    // 그래서 한 장씩 늦게 쓴다(다음 장을 봐야 앞 장의 지우기 여부를 안다).
    let prev = null, pending = null;
    const flush = (dispose) => { if (pending) { pending.o.dispose = dispose; enc.writeFrame(pending.index, size, size, pending.o); pending = null; } };
    return {
      add(rgba, delay) {
        const n = rgba.length / 4, changed = new Uint8Array(n);
        let erase = false, m = 0;
        for (let i = 0, p = 0; i < n; i++, p += 4) {
          if (rgba[p + 3] < 128) { if (prev && prev[p + 3] >= 128) erase = true; continue; }
          if (!prev || prev[p + 3] < 128 || prev[p] !== rgba[p] || prev[p + 1] !== rgba[p + 1] || prev[p + 2] !== rgba[p + 2]) { changed[i] = 1; m++; }
        }
        if (erase) { m = 0; for (let i = 0, p = 0; i < n; i++, p += 4) if (rgba[p + 3] >= 128) { changed[i] = 1; m++; } else changed[i] = 0; }
        // 바뀐(저장할) 픽셀만 모아서 색을 고른다. 색은 rgba4444 로 빠르게 고르고, 붙일 때만 rgb565 로 촘촘히 (매끈한 곳의 얼룩이 줄어든다)
        const sub = new Uint8Array(m * 4);
        for (let i = 0, k = 0; i < n; i++) if (changed[i]) { sub.set(rgba.subarray(i * 4, i * 4 + 3), k * 4); sub[k * 4 + 3] = 255; k++; }
        let palette = m ? quantize(sub, Math.max(2, colors - 1), { format: 'rgba4444', oneBitAlpha: true }) : [[0, 0, 0, 255]];
        const sIdx = m ? applyPalette(sub, palette, 'rgb565') : new Uint8Array(0);
        const t = palette.length, index = new Uint8Array(n).fill(t);
        for (let i = 0, k = 0; i < n; i++) if (changed[i]) index[i] = sIdx[k++];
        palette = palette.concat([[0, 0, 0, 0]]);
        flush(erase ? 2 : 1);
        pending = { index, o: { palette, delay, transparent: true, transparentIndex: t } };
        prev = rgba;
      },
      soFar: () => enc.bytesView().length,
      finish() { flush(2); enc.finish(); return enc.bytes(); },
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
