import { Product } from '../types';

export interface ProcessedProductPhoto {
  processedDataUrl: string;
  originalDataUrl: string;
  bgRemoved: boolean;
  method: 'ai' | 'smart-canvas' | 'frame';
}

export interface PhotoProgress {
  percent: number;
  label: string;
}

const IMGLY_PUBLIC_PATH = 'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/';

const loadImageSource = (
  blobOrFile: Blob | File
): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup?: () => void }> => {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blobOrFile, { imageOrientation: 'from-image' })
      .catch(() => createImageBitmap(blobOrFile))
      .then((bmp) => ({
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        cleanup: () => bmp.close?.(),
      }));
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blobOrFile);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image unreadable'));
    };
    img.src = url;
  });
};

const exportCompactDataUrl = (canvas: HTMLCanvasElement, quality = 0.86): string => {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', quality);
};

/**
 * Renders any product image (cutout PNG/Canvas) onto the unified
 * 1000x1000 luxury ivory studio backdrop (#FDFCF8) with balanced light and soft drop shadow.
 */
const renderStudioFrame1000 = (source: CanvasImageSource, width: number, height: number): string => {
  const size = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#FDFCF8';
  ctx.fillRect(0, 0, size, size);

  ctx.filter = 'contrast(1.06) brightness(1.03) saturate(1.06)';
  const maxBox = 780;
  const scale = Math.min(maxBox / width, maxBox / height);
  const drawW = width * scale;
  const drawH = height * scale;
  const drawX = (size - drawW) / 2;
  const drawY = (size - drawH) / 2;

  // Soft studio shadow following the exact cutout silhouette
  ctx.shadowColor = 'rgba(0,0,0,0.20)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 18;
  ctx.drawImage(source, drawX, drawY, drawW, drawH);

  ctx.shadowColor = 'transparent';
  ctx.filter = 'none';

  return exportCompactDataUrl(canvas, 0.88);
};

/**
 * Trims transparent outer padding from a cutout bitmap so the bottle fills the 1000x1000 frame evenly.
 */
const trimTransparentBounds = (
  source: CanvasImageSource,
  width: number,
  height: number
): { source: CanvasImageSource; width: number; height: number } => {
  try {
    const tmp = document.createElement('canvas');
    tmp.width = width;
    tmp.height = height;
    const tCtx = tmp.getContext('2d', { willReadFrequently: true });
    if (!tCtx) return { source, width, height };
    tCtx.drawImage(source, 0, 0, width, height);
    const data = tCtx.getImageData(0, 0, width, height).data;

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let found = false;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const alpha = data[(y * width + x) * 4 + 3];
        if (alpha > 20) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }

    if (!found) return { source, width, height };
    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    if (cropW < 16 || cropH < 16) return { source, width, height };

    const out = document.createElement('canvas');
    out.width = cropW;
    out.height = cropH;
    const oCtx = out.getContext('2d');
    if (!oCtx) return { source, width, height };
    oCtx.drawImage(tmp, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
    return { source: out, width: cropW, height: cropH };
  } catch {
    return { source, width, height };
  }
};

/**
 * Downscales very large smartphone photos before local segmentation so processing stays fast & light on RAM.
 */
const prepareUploadBlob = async (file: File): Promise<Blob> => {
  const loaded = await loadImageSource(file);
  try {
    const maxDim = 1024;
    const { source, width, height } = loaded;
    if (Math.max(width, height) <= maxDim) {
      return file;
    }
    const scale = maxDim / Math.max(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png', 0.92));
    return blob || file;
  } finally {
    loaded.cleanup?.();
  }
};

const colorDist = (r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number => {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Weighted RGB perceptual distance
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
};

/**
 * Instant zero-download smart background removal in pure Canvas JS (<200ms).
 * Samples the photo border & corners, runs a border-seeded BFS flood-fill so internal white
 * labels on oil bottles are protected, feathers silhouette edges softly, and returns a cutout canvas.
 */
const smartCanvasCutout = (
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number
): { canvas: HTMLCanvasElement; width: number; height: number; removedRatio: number } | null => {
  try {
    const maxSide = 900;
    const scale = Math.min(1, maxSide / Math.max(srcWidth, srcHeight));
    const w = Math.max(1, Math.round(srcWidth * scale));
    const h = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 1. Sample background palette from corners and border strips
    const samples: Array<[number, number, number]> = [];
    const step = Math.max(1, Math.floor(Math.min(w, h) / 40));
    for (let x = 0; x < w; x += step) {
      const topIdx = x * 4;
      const botIdx = ((h - 1) * w + x) * 4;
      samples.push([data[topIdx], data[topIdx + 1], data[topIdx + 2]]);
      samples.push([data[botIdx], data[botIdx + 1], data[botIdx + 2]]);
    }
    for (let y = 0; y < h; y += step) {
      const lIdx = (y * w) * 4;
      const rIdx = (y * w + (w - 1)) * 4;
      samples.push([data[lIdx], data[lIdx + 1], data[lIdx + 2]]);
      samples.push([data[rIdx], data[rIdx + 1], data[rIdx + 2]]);
    }

    // Build compact palette clusters (handles uneven lighting/walls)
    const clusters: Array<{ r: number; g: number; b: number; count: number }> = [];
    for (const [sr, sg, sb] of samples) {
      let matched = false;
      for (const c of clusters) {
        if (colorDist(sr, sg, sb, c.r, c.g, c.b) < 22) {
          c.r = (c.r * c.count + sr) / (c.count + 1);
          c.g = (c.g * c.count + sg) / (c.count + 1);
          c.b = (c.b * c.count + sb) / (c.count + 1);
          c.count += 1;
          matched = true;
          break;
        }
      }
      if (!matched && clusters.length < 10) {
        clusters.push({ r: sr, g: sg, b: sb, count: 1 });
      }
    }

    // Use top dominant border clusters as background references
    clusters.sort((a, b) => b.count - a.count);
    const totalSamples = Math.max(1, samples.length);
    const bgPalette = clusters.filter((c) => c.count / totalSamples >= 0.06).slice(0, 5);
    if (bgPalette.length === 0) return null;

    const minDistToPalette = (r: number, g: number, b: number): number => {
      let best = 999;
      for (const c of bgPalette) {
        const d = colorDist(r, g, b, c.r, c.g, c.b);
        if (d < best) best = d;
      }
      return best;
    };

    const threshold = 34;
    const softBand = 16;

    // 2. Border-seeded BFS flood-fill (protects white/light areas inside bottle labels!)
    const totalPx = w * h;
    const visited = new Uint8Array(totalPx);
    const isBg = new Uint8Array(totalPx);
    const queue = new Int32Array(totalPx);
    let qHead = 0;
    let qTail = 0;

    const tryEnqueue = (x: number, y: number, refR: number, refG: number, refB: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (visited[idx]) return;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const dPal = minDistToPalette(r, g, b);
      const dLocal = colorDist(r, g, b, refR, refG, refB);
      if (dPal <= threshold || (dPal <= threshold + 12 && dLocal <= 18)) {
        visited[idx] = 1;
        isBg[idx] = 1;
        queue[qTail++] = idx;
      } else {
        visited[idx] = 1;
      }
    };

    // Seed all 4 borders
    for (let x = 0; x < w; x++) {
      const top = x * 4;
      tryEnqueue(x, 0, data[top], data[top + 1], data[top + 2]);
      const bot = ((h - 1) * w + x) * 4;
      tryEnqueue(x, h - 1, data[bot], data[bot + 1], data[bot + 2]);
    }
    for (let y = 1; y < h - 1; y++) {
      const left = y * w * 4;
      tryEnqueue(0, y, data[left], data[left + 1], data[left + 2]);
      const right = (y * w + (w - 1)) * 4;
      tryEnqueue(w - 1, y, data[right], data[right + 1], data[right + 2]);
    }

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const cp = cur * 4;
      const rr = data[cp];
      const gg = data[cp + 1];
      const bb = data[cp + 2];

      tryEnqueue(cx - 1, cy, rr, gg, bb);
      tryEnqueue(cx + 1, cy, rr, gg, bb);
      tryEnqueue(cx, cy - 1, rr, gg, bb);
      tryEnqueue(cx, cy + 1, rr, gg, bb);
    }

    let removedCount = 0;
    for (let i = 0; i < totalPx; i++) {
      if (isBg[i]) {
        data[i * 4 + 3] = 0;
        removedCount++;
      }
    }

    const removedRatio = removedCount / totalPx;
    // Safety guard: reject if nothing was removed or almost the entire image was erased
    if (removedRatio < 0.05 || removedRatio > 0.94) {
      return null;
    }

    // 3. Soft edge feathering along pixels adjacent to removed background
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const hasBgNeighbor =
          isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w];
        if (!hasBgNeighbor) continue;

        const p = idx * 4;
        const d = minDistToPalette(data[p], data[p + 1], data[p + 2]);
        if (d < threshold + softBand) {
          const factor = Math.max(0, Math.min(1, (d - threshold * 0.55) / (threshold * 0.45 + softBand)));
          data[p + 3] = Math.round(data[p + 3] * factor);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return { canvas, width: w, height: h, removedRatio };
  } catch {
    return null;
  }
};

/**
 * Runs @imgly/background-removal locally in the browser using the faster 42MB isnet_quint8 model,
 * with stall detection so a blocked/slow CDN never hangs the UI forever.
 */
const runImglyWithStallGuard = async (
  file: File,
  onProgress?: (p: PhotoProgress) => void
): Promise<Blob> => {
  onProgress?.({ percent: 8, label: 'Préparation...' });
  const prepared = await prepareUploadBlob(file);
  const { removeBackground } = await import('@imgly/background-removal');

  let lastActivityAt = Date.now();
  let lastKey = '';

  const removalPromise = removeBackground(prepared, {
    publicPath: IMGLY_PUBLIC_PATH,
    model: 'isnet_quint8',
    device: 'cpu',
    proxyToWorker: false,
    output: {
      format: 'image/png',
      quality: 1,
    },
    progress: (key, current, total) => {
      lastActivityAt = Date.now();
      lastKey = key;
      const isFetch = key.startsWith('fetch:');
      if (total > 0) {
        const ratio = Math.min(1, current / total);
        const percent = isFetch
          ? Math.round(12 + ratio * 65)
          : Math.round(78 + ratio * 16);
        const label = isFetch
          ? `Modèle IA (${Math.round(ratio * 100)}%)`
          : `Détourage (${Math.round(ratio * 100)}%)`;
        onProgress?.({ percent, label });
      } else {
        onProgress?.({ percent: isFetch ? 25 : 85, label: isFetch ? 'Modèle IA...' : 'Détourage...' });
      }
    },
  });

  // Guard against hung CDN downloads or stalled WASM execution
  const maxTotalMs = 55000;
  const maxStallMs = 12000;
  const startedAt = Date.now();

  let timer: number | undefined;
  const guardPromise = new Promise<never>((_, reject) => {
    timer = window.setInterval(() => {
      const now = Date.now();
      if (now - startedAt > maxTotalMs) {
        window.clearInterval(timer);
        reject(new Error(`Timeout after ${maxTotalMs}ms (${lastKey})`));
      } else if (now - lastActivityAt > maxStallMs && lastKey.startsWith('fetch:')) {
        window.clearInterval(timer);
        reject(new Error(`Stalled downloading ${lastKey}`));
      }
    }, 1000);
  });

  try {
    const result = await Promise.race([removalPromise, guardPromise]);
    return result;
  } finally {
    if (timer !== undefined) window.clearInterval(timer);
  }
};

/**
 * Processes a real product photo completely inside the browser with NO API key required:
 * 1. Archives a compact original copy.
 * 2. Attempts high-precision local AI background removal (@imgly/background-removal, isnet_quint8).
 * 3. If local AI is blocked/slow/unavailable, immediately runs instant edge-seeded Canvas cutout (<200ms).
 * 4. Trims excess margin, centers the bottle on a 1000x1000 #FDFCF8 ivory studio backdrop with soft shadow.
 */
export const processProductPhoto = async (
  file: File,
  onProgress?: (p: PhotoProgress) => void
): Promise<ProcessedProductPhoto> => {
  const origLoaded = await loadImageSource(file);
  let originalDataUrl = '';
  try {
    const { source, width, height } = origLoaded;
    if (!width || !height) {
      throw new Error('Invalid image dimensions');
    }

    // 1. Archive compact original photo
    const origCanvas = document.createElement('canvas');
    const origScale = Math.min(1, 640 / Math.max(width, height));
    origCanvas.width = Math.max(1, Math.round(width * origScale));
    origCanvas.height = Math.max(1, Math.round(height * origScale));
    const origCtx = origCanvas.getContext('2d');
    if (!origCtx) throw new Error('Canvas unavailable');
    origCtx.drawImage(source, 0, 0, origCanvas.width, origCanvas.height);
    originalDataUrl = exportCompactDataUrl(origCanvas, 0.78);

    // 2. Try @imgly/background-removal (isnet_quint8, 100% browser, zero key)
    try {
      const cutoutBlob = await runImglyWithStallGuard(file, onProgress);
      onProgress?.({ percent: 96, label: 'Finition studio...' });
      const cutoutLoaded = await loadImageSource(cutoutBlob);
      try {
        const trimmed = trimTransparentBounds(cutoutLoaded.source, cutoutLoaded.width, cutoutLoaded.height);
        const processedDataUrl = renderStudioFrame1000(trimmed.source, trimmed.width, trimmed.height);
        onProgress?.({ percent: 100, label: 'Prêt' });
        return { processedDataUrl, originalDataUrl, bgRemoved: true, method: 'ai' };
      } finally {
        cutoutLoaded.cleanup?.();
      }
    } catch (err) {
      console.warn('AI cutout unavailable, running instant local Canvas cutout:', err);
    }

    // 3. Instant zero-download smart Canvas cutout fallback (<200ms)
    onProgress?.({ percent: 88, label: 'Détourage rapide...' });
    const fastCutout = smartCanvasCutout(source, width, height);
    if (fastCutout) {
      const trimmed = trimTransparentBounds(fastCutout.canvas, fastCutout.width, fastCutout.height);
      const processedDataUrl = renderStudioFrame1000(trimmed.source, trimmed.width, trimmed.height);
      onProgress?.({ percent: 100, label: 'Prêt' });
      return { processedDataUrl, originalDataUrl, bgRemoved: true, method: 'smart-canvas' };
    }

    // 4. Last-resort clean 1000x1000 ivory studio framing
    const processedDataUrl = renderStudioFrame1000(source, width, height);
    onProgress?.({ percent: 100, label: 'Prêt' });
    return { processedDataUrl, originalDataUrl, bgRemoved: false, method: 'frame' };
  } finally {
    origLoaded.cleanup?.();
  }
};

/**
 * Extracts selectable size chips for a product card, defaulting to 1L/4L/5L/200L plus primary size.
 */
export const parseAvailableSizes = (product: Product): string[] => {
  const tokens: string[] = [];
  if (product.availablePacks) {
    const matches = product.availablePacks.match(/\b\d+(?:\.\d+)?\s*(?:L|ML|KGS?|GM)\b/gi);
    if (matches) {
      for (const m of matches) {
        const clean = m.replace(/\s+/g, '').toUpperCase();
        if (!tokens.includes(clean)) tokens.push(clean);
      }
    }
  }
  if (!tokens.includes(product.size)) {
    tokens.unshift(product.size);
  }
  if (tokens.length === 1) {
    for (const fallback of ['1L', '4L', '5L', '200L']) {
      if (!tokens.includes(fallback)) tokens.push(fallback);
    }
  }
  return tokens.slice(0, 5);
};
