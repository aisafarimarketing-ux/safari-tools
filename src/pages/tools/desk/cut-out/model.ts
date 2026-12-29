import * as ort from 'onnxruntime-web/wasm';

// U-2-Net small (Apache-2.0) finds the subject. It runs here, in the browser: the photo is never sent anywhere.
const SIDE = 320;
let ready: Promise<ort.InferenceSession> | null = null;
const session = () => {
  ort.env.wasm.numThreads = 1; // more threads need special headers that would break the other tools
  ort.env.wasm.wasmPaths = '/vendor/ort/';
  ready ??= ort.InferenceSession.create('/vendor/u2netp.onnx').catch((e) => {
    ready = null; // a dropped connection must not break the next try
    throw e;
  });
  return ready;
};

export async function cutOut(img: HTMLImageElement): Promise<HTMLCanvasElement> {
  const small = document.createElement('canvas');
  small.width = small.height = SIDE;
  const sx = small.getContext('2d', { willReadFrequently: true })!;
  sx.drawImage(img, 0, 0, SIDE, SIDE);
  const { data } = sx.getImageData(0, 0, SIDE, SIDE);
  const n = SIDE * SIDE;
  const input = new Float32Array(3 * n);
  let top = 1;
  for (let i = 0; i < data.length; i++) if (i % 4 !== 3 && data[i] > top) top = data[i];
  [[0.485, 0.229], [0.456, 0.224], [0.406, 0.225]].forEach(([mean, std], c) => {
    for (let i = 0; i < n; i++) input[c * n + i] = (data[i * 4 + c] / top - mean) / std;
  });
  const s = await session();
  const res = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIDE, SIDE]) });
  const mask = res[s.outputNames[0]].data as Float32Array;
  let [lo, hi] = [Infinity, -Infinity];
  for (const v of mask) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const m = sx.createImageData(SIDE, SIDE);
  for (let i = 0; i < n; i++) {
    const v = (mask[i] - lo) / (hi - lo || 1);
    m.data[i * 4 + 3] = Math.max(0, Math.min(255, (v - 0.12) * 1.3 * 255)); // tighten the soft halo a little
  }
  sx.putImageData(m, 0, 0);

  const k = Math.min(1, 3000 / Math.max(img.naturalWidth, img.naturalHeight));
  const out = document.createElement('canvas');
  out.width = Math.round(img.naturalWidth * k);
  out.height = Math.round(img.naturalHeight * k);
  const ctx = out.getContext('2d')!;
  ctx.drawImage(img, 0, 0, out.width, out.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, out.width, out.height);
  return out;
}
