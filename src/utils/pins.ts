/**
 * Where a pin sits on a photo that is drawn to fill a box. The admin places pins as fractions of the whole photo; the
 * photo is shown "cover" (scaled until it fills the box, the overflow cut off equally on both sides), so a fraction of
 * the photo is not a fraction of the box unless their shapes match.
 */
export interface PinPoint {
  x: number;
  y: number;
}

/** The box height that shows the whole photo at this width, kept between `min` and `max`. Without a known shape, `fallback`. */
export function heroHeightFor(width: number, aspect: number | null, { min, max, fallback }: { min: number; max: number; fallback: number }): number {
  if (!aspect || !Number.isFinite(aspect) || aspect <= 0) return fallback;
  return Math.round(Math.min(max, Math.max(min, width / aspect)));
}

/**
 * Pixel position of a pin inside a `box`-sized view showing a photo of width/height `aspect`, or null when the pin falls
 * in the part of the photo that is cut off (so it is never drawn in the wrong place). Unknown aspect: the pin cannot be
 * placed truthfully, so null.
 */
export function pinPosition(pin: PinPoint, box: { width: number; height: number }, aspect: number | null): { left: number; top: number } | null {
  if (!aspect || !Number.isFinite(aspect) || aspect <= 0) return null;
  const scale = Math.max(box.width / aspect, box.height); // photo height in px; width is aspect * scale
  const left = (box.width - aspect * scale) / 2 + pin.x * aspect * scale;
  const top = (box.height - scale) / 2 + pin.y * scale;
  const inside = left >= 0 && left <= box.width && top >= 0 && top <= box.height;
  return inside ? { left, top } : null;
}
