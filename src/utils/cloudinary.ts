import { env } from '@/config/env';

interface ImageOpts {
  width: number;
  /** Height for fixed-ratio crops; omit to keep the original aspect ratio. */
  height?: number;
  /** Crop mode when a height is given. */
  crop?: 'fill' | 'limit';
}

const MAX_DPR = 2;

/**
 * Returns an optimized delivery URL.
 * - Cloudinary URL (res.cloudinary.com/.../upload/...): inject f_auto,q_auto + sizing.
 * - Bare public ID: build a Cloudinary URL when a cloud name is configured.
 * - Any other http(s) URL (e.g. placeholder photos): sized via ?w= when it is Unsplash, else untouched.
 */
export function optimizedImage(src: string, { width, height, crop = 'fill' }: ImageOpts): string {
  const w = Math.round(width * MAX_DPR);
  const h = height ? Math.round(height * MAX_DPR) : undefined;
  const transform = ['f_auto', 'q_auto', `w_${w}`, h ? `h_${h}` : null, h ? `c_${crop}` : 'c_limit', h ? 'g_auto' : null]
    .filter(Boolean)
    .join(',');

  // A close-up from cropAround already carries its own sizing.
  if (src.includes('/upload/c_crop,') || src.includes('fp-x=')) return src;
  if (/^https?:\/\/res\.cloudinary\.com\/.+\/image\/upload\//.test(src)) {
    return src.replace('/image/upload/', `/image/upload/${transform}/`);
  }
  if (/^https?:\/\//.test(src)) {
    if (src.includes('images.unsplash.com')) {
      const base = src.split('?')[0];
      return `${base}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ''}`;
    }
    return src;
  }
  if (env.cloudinaryCloudName) {
    return `https://res.cloudinary.com/${env.cloudinaryCloudName}/image/upload/${transform}/${src}`;
  }
  return src;
}

interface CropOpts {
  /** Centre of the close-up as a 0-1 fraction of the photo. */
  x: number;
  y: number;
  /** 1 shows the whole photo, 2 shows a quarter of it. */
  zoom: number;
  width: number;
}

/** Width over height of the close-ups the design page shows. */
export const CLOSE_UP_RATIO = 1.477;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** A close-up of one part of a photo, cut on the image host's side (Cloudinary or Unsplash). Other sources are returned unchanged. */
export function cropAround(src: string, { x, y, zoom, width }: CropOpts): string {
  if (src.includes('images.unsplash.com')) {
    const w = Math.round(width * MAX_DPR);
    return `${src.split('?')[0]}?auto=format&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${Math.max(1, zoom)}&q=75&w=${w}&h=${Math.round(w / CLOSE_UP_RATIO)}`;
  }
  if (!/^https?:\/\/res\.cloudinary\.com\/.+\/image\/upload\//.test(src)) return src;
  const size = 1 / Math.max(1, zoom);
  const half = size / 2;
  const cut = ['c_crop', 'g_xy_center', `x_${clamp(x, half, 1 - half).toFixed(3)}`, `y_${clamp(y, half, 1 - half).toFixed(3)}`, `w_${size.toFixed(3)}`, `h_${size.toFixed(3)}`].join(',');
  const deliver = ['f_auto', 'q_auto', `w_${Math.round(width * MAX_DPR)}`].join(',');
  return src.replace('/image/upload/', `/image/upload/${cut}/${deliver}/`);
}
