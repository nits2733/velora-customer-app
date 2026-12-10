import { heroHeightFor, pinPosition } from '../pins';

describe('heroHeightFor', () => {
  const lim = { min: 320, max: 600, fallback: 400 };
  it('fits the whole photo at this width', () => expect(heroHeightFor(400, 0.8, lim)).toBe(500));
  it('keeps the height within limits', () => {
    expect(heroHeightFor(400, 3, lim)).toBe(320);
    expect(heroHeightFor(400, 0.4, lim)).toBe(600);
  });
  it('uses the fallback when the photo’s shape is unknown', () => {
    expect(heroHeightFor(400, null, lim)).toBe(400);
    expect(heroHeightFor(400, 0, lim)).toBe(400);
  });
});

describe('pinPosition', () => {
  it('is the same fraction of the box when the box has the photo’s shape', () => {
    expect(pinPosition({ x: 0.25, y: 0.5 }, { width: 400, height: 500 }, 0.8)).toEqual({ left: 100, top: 250 });
  });
  it('follows the photo when it is cropped sideways (box narrower than the photo)', () => {
    // photo aspect 2 in a 200x200 box: photo is 400 wide, 100px cut off each side
    expect(pinPosition({ x: 0.5, y: 0.5 }, { width: 200, height: 200 }, 2)).toEqual({ left: 100, top: 100 });
    expect(pinPosition({ x: 0.75, y: 0.1 }, { width: 200, height: 200 }, 2)).toEqual({ left: 200, top: 20 });
  });
  it('does not draw a pin that falls in the cropped-off part', () => {
    expect(pinPosition({ x: 0.1, y: 0.5 }, { width: 200, height: 200 }, 2)).toBeNull();
  });
  it('cannot place a pin on a photo of unknown shape', () => {
    expect(pinPosition({ x: 0.5, y: 0.5 }, { width: 200, height: 200 }, null)).toBeNull();
  });
});
