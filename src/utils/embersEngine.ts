/**
 * Embers Foundry Hero Engine — Pure math, pixel green-fringe cleanup,
 * 55-keyframe glide-then-settle curve, and MP4/WebCodecs frame cache.
 */

export const EMBERS_ASSETS = {
  heroPlate: '/assets/aistudio/kemalab-hero-plate_bcac03e4.jpg',
  section2Plate: '/assets/aistudio/kemalab-s2-plate_e6d9708e.jpg',
  moundsCutout:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_071757_11ac0e5d-35f5-4e49-bdab-2cee6a7a2ae3.png&w=1344&q=85',
  cardArtSheet:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061140_b66e0e91-d128-4f2f-9076-3a6fee12924e.png&w=1024&q=85',
  cameraVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261123_061238_19527355-b1cd-46dc-b72e-6eb7e0efd788.mp4',
} as const;

export const EMBERS_EASINGS = {
  QOUT: 'cubic-bezier(0.25, 1, 0.5, 1)',
  COUT: 'cubic-bezier(0.33, 1, 0.68, 1)',
  CIN: 'cubic-bezier(0.32, 0, 0.67, 0)',
} as const;

export const MOBILE_VIEWPORT_MAX_WIDTH = 768;

export const TRANSPARENT_PIXEL_DATA_URI =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export interface HeroLazyMediaContext {
  viewportWidth: number;
  isCoarsePointer: boolean;
  scrollY: number;
  hasDetectedScrollFrame: boolean;
}

/**
 * Identifies mobile viewports (narrow screens or coarse touch pointers)
 * where deferred high-resolution hero assets wait for the first scroll frame.
 */
export function isMobileViewport(
  viewportWidth: number,
  isCoarsePointer: boolean
): boolean {
  return viewportWidth <= MOBILE_VIEWPORT_MAX_WIDTH || isCoarsePointer;
}

/**
 * Pure gating decision for high-resolution secondary hero assets (Section 2 plate
 * and showcase cards): eager on desktop, lazy on mobile until the first scroll
 * frame is detected (or initial scrollY > 0).
 */
export function shouldLoadDeferredHeroMedia(ctx: HeroLazyMediaContext): boolean {
  if (!isMobileViewport(ctx.viewportWidth, ctx.isCoarsePointer)) {
    return true;
  }
  return ctx.hasDetectedScrollFrame || ctx.scrollY > 0;
}

/**
 * Non-linear staggered reveal delays (ms) for KEMALAB letters,
 * mirroring Embers Foundry's 1, 2, 5, 4, 3, 6 cadence.
 */
export const KEMALAB_WORD = ['K', 'E', 'M', 'A', 'L', 'A', 'B'] as const;
export const KEMALAB_LETTER_DELAYS = [0, 100, 270, 240, 200, 310, 370] as const;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Cleans green matting fringe from rock mounds PNG pixels.
 * m = max(r, b); d = (g - m) / 255
 * If d > 0: alpha *= (1 - smoothstep(0.10, 0.38, d)) and g = min(g, m * 0.96).
 */
export function cleanGreenFringePixel(
  r: number,
  g: number,
  b: number,
  a: number
): [number, number, number, number] {
  if (a <= 0) return [r, g, b, 0];
  const m = Math.max(r, b);
  const d = (g - m) / 255;
  if (d <= 0) return [r, g, b, a];

  const nextA = Math.round(a * (1 - smoothstep(0.1, 0.38, d)));
  const nextG = Math.round(Math.min(g, m * 0.96));
  return [r, nextG, b, nextA];
}

/**
 * Exact Embers Foundry smooth-scroll curve over t ∈ [0, 1.8] seconds.
 * f(t) = 1 - 1.506 * t while t < 0.47
 * f(t) = 0.293 * exp(-(t - 0.47) / 0.232) for t >= 0.47
 */
export function computeGlideSettleFraction(tSec: number, durationSec = 1.8): number {
  if (tSec <= 0) return 1;
  if (tSec >= durationSec) return 0;
  if (tSec < 0.47) {
    return Math.max(0, 1 - 1.506 * tSec);
  }
  return 0.293 * Math.exp(-(tSec - 0.47) / 0.232);
}

/**
 * Builds the 55-keyframe linear Web Animation keyframes for Section 2 enter/exit.
 */
export function buildGlideKeyframes(
  viewportHeight: number,
  reverse = false
): Keyframe[] {
  const frames: Keyframe[] = [];
  const steps = 54;
  const durationSec = 1.8;

  for (let k = 0; k <= steps; k++) {
    const offset = k / steps;
    const t = offset * durationSec;
    const baseF = k === steps ? 0 : computeGlideSettleFraction(t, durationSec);
    const f = reverse ? 1 - baseF : baseF;
    frames.push({
      offset,
      transform: `translate3d(0, ${(f * viewportHeight).toFixed(2)}px, 0)`,
      opacity: 1,
    });
  }
  return frames;
}

export interface EmbersDiveState {
  progress: number;
  whisperOpacity: number;
  whisperY: number;
  heroPlateScale: number;
  heroPlateOpacity: number;
  moundLeftX: number;
  moundRightX: number;
  moundScale: number;
  moundOpacity: number;
  letterDropPcts: number[];
  letterOpacities: number[];
  s2PlateScale: number;
  s2PlateOpacity: number;
  s2MaskInnerPct: number;
  s2MaskOuterPct: number;
  s2TitleY: number;
  s2TitleOpacity: number;
  s2BodyY: number;
  s2BodyOpacity: number;
  s2ArrowY: number;
  s2ArrowOpacity: number;
  s2CardYs: [number, number, number];
  s2CardOpacities: [number, number, number];
  s2Interactive: boolean;
  h1Interactive: boolean;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function invLerp01(a: number, b: number, v: number): number {
  if (b === a) return 0;
  return clamp01((v - a) / (b - a));
}

function easeOut3(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOut3(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Pure scroll-scrubbed dive choreography combining:
 * - Embers Foundry clean hero & rock-mound depth parting
 * - AERIS Sky Homes exponential (2^f) inward zoom dive straight through the
 *   glowing copper portal into Section 2 (KemaLab Showcase)
 */
export function computeEmbersDiveState(
  rawProgress: number,
  viewportHeight = 900
): EmbersDiveState {
  const P = clamp01(rawProgress);

  // 1. Whisper bar exits cleanly right as scroll starts
  const whisperOut = easeInOut3(invLerp01(0.0, 0.16, P));
  const whisperOpacity = 1 - whisperOut;
  const whisperY = -28 * whisperOut || 0;

  // 2. Giant KEMALAB letters drop staggered behind the rock mounds (left -> right)
  const letterDropPcts: number[] = [];
  const letterOpacities: number[] = [];
  for (let i = 0; i < KEMALAB_WORD.length; i++) {
    const start = 0.02 + i * 0.024;
    const end = start + 0.24;
    const t = easeInOut3(invLerp01(start, end, P));
    letterDropPcts.push(t * 145);
    letterOpacities.push(1 - clamp01(t * 1.15));
  }

  // 3. Charcoal rock mounds part sideways and scale forward as camera dives past them
  const moundLeftT = easeInOut3(invLerp01(0.03, 0.38, P));
  const moundRightT = easeInOut3(invLerp01(0.07, 0.42, P));
  const moundLeftX = -56 * moundLeftT || 0;
  const moundRightX = 56 * moundRightT || 0;
  const moundScale = 1 + 0.22 * easeOut3(invLerp01(0.03, 0.42, P));
  const moundOpacity = 1 - invLerp01(0.32, 0.46, P);

  // 4. AERIS-style exponential 2^f inward zoom straight into the center of Hero Plate
  const diveT = easeInOut3(invLerp01(0.02, 0.72, P));
  const heroPlateScale = Math.pow(2, diveT * 2.15); // 1.0x -> ~4.44x inward zoom
  const heroPlateOpacity = 1 - easeInOut3(invLerp01(0.46, 0.72, P));

  // 5. Nested inner portal (Section 2 courtyard) grows exponentially from inside the gate
  const portalT = easeInOut3(invLerp01(0.16, 0.74, P));
  const s2PlateScale = 0.42 * Math.pow(2, portalT * 1.251538); // 0.42x -> 1.00x
  const s2PlateOpacity = easeOut3(invLerp01(0.14, 0.46, P));
  const maskT = easeOut3(invLerp01(0.16, 0.68, P));
  const s2MaskInnerPct = 14 + maskT * 106; // 14% -> 120%
  const s2MaskOuterPct = 34 + maskT * 116; // 34% -> 150%

  // 6. Section 2 UI glides in cleanly on the Embers glide-then-settle curve
  const glideFor = (startP: number, endP: number): { y: number; opacity: number } => {
    const local = invLerp01(startP, endP, P);
    if (local <= 0) return { y: viewportHeight * 0.42, opacity: 0 };
    const f = computeGlideSettleFraction(local * 1.8, 1.8);
    return {
      y: f * viewportHeight * 0.42,
      opacity: easeOut3(invLerp01(0.0, 0.35, local)),
    };
  };

  const titleAnim = glideFor(0.54, 0.86);
  const bodyAnim = glideFor(0.58, 0.90);
  const arrowAnim = glideFor(0.60, 0.92);
  const card0 = glideFor(0.56, 0.88);
  const card1 = glideFor(0.61, 0.92);
  const card2 = glideFor(0.66, 0.96);

  return {
    progress: P,
    whisperOpacity,
    whisperY,
    heroPlateScale,
    heroPlateOpacity,
    moundLeftX,
    moundRightX,
    moundScale,
    moundOpacity,
    letterDropPcts,
    letterOpacities,
    s2PlateScale,
    s2PlateOpacity,
    s2MaskInnerPct,
    s2MaskOuterPct,
    s2TitleY: titleAnim.y,
    s2TitleOpacity: titleAnim.opacity,
    s2BodyY: bodyAnim.y,
    s2BodyOpacity: bodyAnim.opacity,
    s2ArrowY: arrowAnim.y,
    s2ArrowOpacity: arrowAnim.opacity,
    s2CardYs: [card0.y, card1.y, card2.y],
    s2CardOpacities: [card0.opacity, card1.opacity, card2.opacity],
    s2Interactive: P >= 0.62,
    h1Interactive: P < 0.22,
  };
}

/**
 * Loads the rock mounds PNG with crossOrigin="anonymous", cleans green fringe on
 * an offscreen canvas, and returns a Blob URL. Falls back safely to the original URL.
 */
export async function cleanMoundsImageToBlobUrl(srcUrl: string): Promise<string> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load mounds image'));
      img.src = srcUrl;
    });

    const w = img.naturalWidth || 1344;
    const h = img.naturalHeight || 752;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return srcUrl;

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const m = r > b ? r : b;
      const d = (g - m) / 255;
      if (d > 0) {
        data[i + 3] = Math.round(a * (1 - smoothstep(0.1, 0.38, d)));
        data[i + 1] = Math.round(Math.min(g, m * 0.96));
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) return srcUrl;
    return URL.createObjectURL(blob);
  } catch {
    return srcUrl;
  }
}

/* =========================================================
   MP4 MOOV PARSER + WEBCODECS / VIDEO FRAME CACHE
   ========================================================= */

export interface Mp4Sample {
  offset: number;
  size: number;
  timestampUs: number;
  durationUs: number;
  isKey: boolean;
}

export interface ParsedMp4VideoTrack {
  codec: string;
  description: Uint8Array;
  width: number;
  height: number;
  samples: Mp4Sample[];
}

function readU32(view: DataView, pos: number): number {
  return view.getUint32(pos, false);
}

function readU16(view: DataView, pos: number): number {
  return view.getUint16(pos, false);
}

function readBoxType(bytes: Uint8Array, pos: number): string {
  return String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
}

interface Mp4Box {
  type: string;
  start: number;
  dataStart: number;
  end: number;
}

function listBoxes(bytes: Uint8Array, view: DataView, start: number, end: number): Mp4Box[] {
  const boxes: Mp4Box[] = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = readU32(view, pos);
    const type = readBoxType(bytes, pos + 4);
    let headerLen = 8;
    if (size === 1 && pos + 16 <= end) {
      const hi = readU32(view, pos + 8);
      const lo = readU32(view, pos + 12);
      size = hi * 4294967296 + lo;
      headerLen = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < headerLen || pos + size > end) break;
    boxes.push({ type, start: pos, dataStart: pos + headerLen, end: pos + size });
    pos += size;
  }
  return boxes;
}

function findBox(bytes: Uint8Array, view: DataView, start: number, end: number, type: string): Mp4Box | null {
  const boxes = listBoxes(bytes, view, start, end);
  for (const box of boxes) {
    if (box.type === type) return box;
  }
  return null;
}

/**
 * Hand-parses an ISO-BMFF MP4 ArrayBuffer to extract the H.264 avcC description,
 * codec string, and complete sample table for WebCodecs VideoDecoder.
 */
export function parseMp4VideoTrack(buffer: ArrayBuffer): ParsedMp4VideoTrack | null {
  if (buffer.byteLength < 32) return null;
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  const moov = findBox(bytes, view, 0, bytes.length, 'moov');
  if (!moov) return null;

  const moovChildren = listBoxes(bytes, view, moov.dataStart, moov.end);
  for (const trak of moovChildren) {
    if (trak.type !== 'trak') continue;
    const mdia = findBox(bytes, view, trak.dataStart, trak.end, 'mdia');
    if (!mdia) continue;

    const hdlr = findBox(bytes, view, mdia.dataStart, mdia.end, 'hdlr');
    if (!hdlr || hdlr.dataStart + 12 > hdlr.end) continue;
    const handlerType = readBoxType(bytes, hdlr.dataStart + 8);
    if (handlerType !== 'vide') continue;

    const mdhd = findBox(bytes, view, mdia.dataStart, mdia.end, 'mdhd');
    let timescale = 24000;
    if (mdhd) {
      const version = bytes[mdhd.dataStart];
      timescale = version === 1 ? readU32(view, mdhd.dataStart + 20) : readU32(view, mdhd.dataStart + 12);
    }

    const minf = findBox(bytes, view, mdia.dataStart, mdia.end, 'minf');
    if (!minf) continue;
    const stbl = findBox(bytes, view, minf.dataStart, minf.end, 'stbl');
    if (!stbl) continue;

    const stsd = findBox(bytes, view, stbl.dataStart, stbl.end, 'stsd');
    const stsz = findBox(bytes, view, stbl.dataStart, stbl.end, 'stsz');
    const stsc = findBox(bytes, view, stbl.dataStart, stbl.end, 'stsc');
    const stco = findBox(bytes, view, stbl.dataStart, stbl.end, 'stco');
    const co64 = findBox(bytes, view, stbl.dataStart, stbl.end, 'co64');
    const stss = findBox(bytes, view, stbl.dataStart, stbl.end, 'stss');
    const stts = findBox(bytes, view, stbl.dataStart, stbl.end, 'stts');
    const ctts = findBox(bytes, view, stbl.dataStart, stbl.end, 'ctts');

    if (!stsd || !stsz || !stsc || (!stco && !co64)) continue;

    // Parse avc1 / avcC inside stsd
    const entryStart = stsd.dataStart + 8;
    const entries = listBoxes(bytes, view, entryStart, stsd.end);
    const avcEntry = entries.find((b) => b.type === 'avc1' || b.type === 'avc3');
    if (!avcEntry || avcEntry.dataStart + 78 > avcEntry.end) continue;

    const width = readU16(view, avcEntry.dataStart + 24);
    const height = readU16(view, avcEntry.dataStart + 26);
    const avcC = findBox(bytes, view, avcEntry.dataStart + 78, avcEntry.end, 'avcC');
    if (!avcC || avcC.end - avcC.dataStart < 4) continue;

    const description = bytes.slice(avcC.dataStart, avcC.end);
    const hex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
    const codec = `avc1.${hex(description[1])}${hex(description[2])}${hex(description[3])}`;

    // Parse stsz (sample sizes)
    const uniformSize = readU32(view, stsz.dataStart + 4);
    const sampleCount = readU32(view, stsz.dataStart + 8);
    const sizes: number[] = new Array(sampleCount);
    if (uniformSize > 0) {
      sizes.fill(uniformSize);
    } else {
      for (let i = 0; i < sampleCount; i++) {
        sizes[i] = readU32(view, stsz.dataStart + 12 + i * 4);
      }
    }

    // Parse chunk offsets (stco or co64)
    const chunkOffsets: number[] = [];
    if (stco) {
      const count = readU32(view, stco.dataStart + 4);
      for (let i = 0; i < count; i++) {
        chunkOffsets.push(readU32(view, stco.dataStart + 8 + i * 4));
      }
    } else if (co64) {
      const count = readU32(view, co64.dataStart + 4);
      for (let i = 0; i < count; i++) {
        const hi = readU32(view, co64.dataStart + 8 + i * 8);
        const lo = readU32(view, co64.dataStart + 12 + i * 8);
        chunkOffsets.push(hi * 4294967296 + lo);
      }
    }

    // Parse stsc (sample-to-chunk)
    const stscCount = readU32(view, stsc.dataStart + 4);
    const stscEntries: Array<{ firstChunk: number; samplesPerChunk: number }> = [];
    for (let i = 0; i < stscCount; i++) {
      const base = stsc.dataStart + 8 + i * 12;
      stscEntries.push({
        firstChunk: readU32(view, base),
        samplesPerChunk: readU32(view, base + 4),
      });
    }

    // Parse sync samples (stss)
    const syncSet = new Set<number>();
    if (stss) {
      const count = readU32(view, stss.dataStart + 4);
      for (let i = 0; i < count; i++) {
        syncSet.add(readU32(view, stss.dataStart + 8 + i * 4) - 1);
      }
    }

    // Parse durations (stts)
    const durations: number[] = [];
    if (stts) {
      const count = readU32(view, stts.dataStart + 4);
      for (let i = 0; i < count; i++) {
        const sc = readU32(view, stts.dataStart + 8 + i * 8);
        const sd = readU32(view, stts.dataStart + 12 + i * 8);
        for (let k = 0; k < sc && durations.length < sampleCount; k++) {
          durations.push(sd);
        }
      }
    }

    // Parse composition offsets (ctts)
    const compOffsets: number[] = [];
    if (ctts) {
      const version = bytes[ctts.dataStart];
      const count = readU32(view, ctts.dataStart + 4);
      for (let i = 0; i < count; i++) {
        const sc = readU32(view, ctts.dataStart + 8 + i * 8);
        const off =
          version === 1
            ? view.getInt32(ctts.dataStart + 12 + i * 8, false)
            : readU32(view, ctts.dataStart + 12 + i * 8);
        for (let k = 0; k < sc && compOffsets.length < sampleCount; k++) {
          compOffsets.push(off);
        }
      }
    }

    // Assemble sample table
    const samples: Mp4Sample[] = [];
    let sampleIdx = 0;
    let dts = 0;

    for (let chunkIdx = 0; chunkIdx < chunkOffsets.length && sampleIdx < sampleCount; chunkIdx++) {
      const chunkNum = chunkIdx + 1;
      let spc = 1;
      for (let e = 0; e < stscEntries.length; e++) {
        if (stscEntries[e].firstChunk <= chunkNum) {
          spc = stscEntries[e].samplesPerChunk;
        } else {
          break;
        }
      }

      let offset = chunkOffsets[chunkIdx];
      for (let s = 0; s < spc && sampleIdx < sampleCount; s++) {
        const size = sizes[sampleIdx];
        const dur = durations[sampleIdx] ?? Math.round(timescale / 24);
        const cts = dts + (compOffsets[sampleIdx] ?? 0);
        samples.push({
          offset,
          size,
          timestampUs: Math.round((cts / timescale) * 1_000_000),
          durationUs: Math.round((dur / timescale) * 1_000_000),
          isKey: stss ? syncSet.has(sampleIdx) : sampleIdx === 0,
        });
        offset += size;
        dts += dur;
        sampleIdx++;
      }
    }

    if (samples.length > 0) {
      return { codec, description, width, height, samples };
    }
  }

  return null;
}

/**
 * Manages the 121-frame JPEG cache and low-latency ImageBitmap scrubbing
 * onto the 1280×720 camera canvas.
 */
export class CameraFrameCache {
  private blobs: Blob[] = [];
  private bitmaps = new Map<number, ImageBitmap>();
  private inFlight = new Set<number>();
  private disposed = false;
  private loadingStarted = false;

  get frameCount(): number {
    return this.blobs.length;
  }

  get isReady(): boolean {
    return this.blobs.length > 20;
  }

  async preload(videoUrl: string): Promise<void> {
    if (this.loadingStarted || this.disposed) return;
    this.loadingStarted = true;

    const okWebCodecs = await this.tryWebCodecsDecode(videoUrl);
    if (!okWebCodecs && !this.disposed && !this.isReady) {
      await this.tryVideoElementFallback(videoUrl);
    }
  }

  private async tryWebCodecsDecode(videoUrl: string): Promise<boolean> {
    if (
      typeof window === 'undefined' ||
      typeof VideoDecoder === 'undefined' ||
      typeof EncodedVideoChunk === 'undefined'
    ) {
      return false;
    }

    try {
      const response = await fetch(videoUrl, { mode: 'cors' });
      if (!response.ok || this.disposed) return false;
      const buffer = await response.arrayBuffer();
      if (this.disposed) return false;

      const track = parseMp4VideoTrack(buffer);
      if (!track) return false;

      const support = await VideoDecoder.isConfigSupported({
        codec: track.codec,
        description: track.description,
      });
      if (!support.supported || this.disposed) return false;

      const offscreen = document.createElement('canvas');
      offscreen.width = 1280;
      offscreen.height = 720;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return false;

      const collected: Array<{ ts: number; blob: Blob }> = [];
      const pendingBlobs: Promise<void>[] = [];

      const decoder = new VideoDecoder({
        output: (frame) => {
          const ts = frame.timestamp;
          if (!this.disposed) {
            ctx.drawImage(frame, 0, 0, 1280, 720);
            const p = new Promise<void>((resolve) => {
              offscreen.toBlob(
                (blob) => {
                  if (blob && !this.disposed) {
                    collected.push({ ts, blob });
                  }
                  resolve();
                },
                'image/jpeg',
                0.86
              );
            });
            pendingBlobs.push(p);
          }
          frame.close();
        },
        error: () => {
          // Handled via fallback if insufficient frames decoded
        },
      });

      decoder.configure({
        codec: track.codec,
        description: track.description,
        optimizeForLatency: false,
      });

      const rawBytes = new Uint8Array(buffer);
      for (const sample of track.samples) {
        if (this.disposed) break;
        const data = rawBytes.subarray(sample.offset, sample.offset + sample.size);
        decoder.decode(
          new EncodedVideoChunk({
            type: sample.isKey ? 'key' : 'delta',
            timestamp: sample.timestampUs,
            duration: sample.durationUs,
            data,
          })
        );
      }

      await decoder.flush();
      decoder.close();
      await Promise.all(pendingBlobs);

      if (this.disposed) return false;
      collected.sort((a, b) => a.ts - b.ts);
      this.blobs = collected.map((c) => c.blob);
      return this.isReady;
    } catch {
      return false;
    }
  }

  private async tryVideoElementFallback(videoUrl: string): Promise<void> {
    try {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = videoUrl;

      const offscreen = document.createElement('canvas');
      offscreen.width = 1280;
      offscreen.height = 720;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      const collected: Array<{ ts: number; blob: Blob }> = [];
      const anyVideo = video as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
      };

      if (typeof anyVideo.requestVideoFrameCallback !== 'function') return;

      await new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          video.pause();
          video.removeAttribute('src');
          video.load();
          resolve();
        };

        const grab = (_now: number, meta: { mediaTime: number }) => {
          if (this.disposed || done) return;
          ctx.drawImage(video, 0, 0, 1280, 720);
          offscreen.toBlob(
            (blob) => {
              if (blob && !this.disposed) {
                collected.push({ ts: meta.mediaTime, blob });
              }
            },
            'image/jpeg',
            0.86
          );
          if (!video.ended && !this.disposed) {
            anyVideo.requestVideoFrameCallback?.(grab);
          }
        };

        video.onended = finish;
        video.onerror = finish;
        video.onloadeddata = () => {
          anyVideo.requestVideoFrameCallback?.(grab);
          video.play().catch(finish);
        };
        window.setTimeout(finish, 9000);
      });

      if (!this.disposed && collected.length > 20) {
        collected.sort((a, b) => a.ts - b.ts);
        this.blobs = collected.map((c) => c.blob);
      }
    } catch {
      // Crossfade fallback handles playback cleanly
    }
  }

  /**
   * Draws the nearest decoded frame at progress p ∈ [0, 1] onto canvas
   * while prefetching up to 6 frames ahead (max 4 decodes in flight).
   */
  drawProgress(canvas: HTMLCanvasElement, progress: number, forward: boolean): void {
    const total = this.blobs.length;
    if (total === 0) return;

    const clamped = Math.min(1, Math.max(0, progress));
    const targetIdx = Math.round(clamped * (total - 1));
    const dir = forward ? 1 : -1;

    // Prefetch target + up to 6 frames ahead, max 4 decodes in flight
    for (let step = 0; step <= 6; step++) {
      if (this.inFlight.size >= 4) break;
      const idx = targetIdx + dir * step;
      if (idx < 0 || idx >= total) break;
      if (this.bitmaps.has(idx) || this.inFlight.has(idx)) continue;

      this.inFlight.add(idx);
      createImageBitmap(this.blobs[idx])
        .then((bmp) => {
          this.inFlight.delete(idx);
          if (this.disposed) {
            bmp.close();
            return;
          }
          this.bitmaps.set(idx, bmp);
          this.pruneCache(targetIdx);
        })
        .catch(() => {
          this.inFlight.delete(idx);
        });
    }

    // Find nearest already-decoded frame at or behind target
    let chosen: ImageBitmap | undefined = this.bitmaps.get(targetIdx);
    if (!chosen) {
      for (let d = 1; d < total; d++) {
        const behind = targetIdx - dir * d;
        if (behind >= 0 && behind < total && this.bitmaps.has(behind)) {
          chosen = this.bitmaps.get(behind);
          break;
        }
        const ahead = targetIdx + dir * d;
        if (ahead >= 0 && ahead < total && this.bitmaps.has(ahead)) {
          chosen = this.bitmaps.get(ahead);
          break;
        }
      }
    }

    if (chosen) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(chosen, 0, 0, canvas.width, canvas.height);
      }
    }
  }

  private pruneCache(playheadIdx: number): void {
    if (this.bitmaps.size <= 24) return;
    for (const [idx, bmp] of this.bitmaps.entries()) {
      if (Math.abs(idx - playheadIdx) > 10) {
        bmp.close();
        this.bitmaps.delete(idx);
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    for (const bmp of this.bitmaps.values()) {
      bmp.close();
    }
    this.bitmaps.clear();
    this.blobs = [];
  }
}
