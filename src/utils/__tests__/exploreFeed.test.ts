import { galleryItems } from '@/content/explore';
import { parseExploreDesign } from '@/types/explore';
import { optimizedImage } from '../cloudinary';
import { DEFAULT_RATIO, apiCard, apiKey, parseApiKey, ratioFromAspect, splitColumns } from '../exploreFeed';

const live = (over: Partial<Parameters<typeof parseExploreDesign>[0]> = {}) =>
  parseExploreDesign({ id: 12, title: 'Scandinavian Reading Nook', categoryId: 1, categoryName: 'Living Room', coverImageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg', styleTags: ['scandinavian'], imageCount: 3, ...over });

describe('ratioFromAspect', () => {
  it('turns the API width/height into the height/width a card needs', () => {
    expect(ratioFromAspect(0.8)).toBeCloseTo(1.25);
    expect(ratioFromAspect(1)).toBe(1);
  });
  it('falls back to a 4:5 portrait when the ratio is absent or unusable', () => {
    for (const bad of [null, undefined, 0, -1, Number.NaN, Infinity]) expect(ratioFromAspect(bad)).toBe(DEFAULT_RATIO);
  });
  it('keeps an extreme photo from dominating the grid', () => {
    expect(ratioFromAspect(0.2)).toBeLessThanOrEqual(1.6);
    expect(ratioFromAspect(5)).toBeGreaterThanOrEqual(0.75);
  });
});

describe('api keys', () => {
  it('cannot collide with a bundled design id', () => {
    expect(apiKey(12)).toBe('api-12');
    expect(parseApiKey('api-12')).toBe(12);
    for (const g of galleryItems) expect(parseApiKey(g.id)).toBeNull();
    expect(parseApiKey('service-3')).toBeNull();
    expect(parseApiKey('api-x')).toBeNull();
  });
});

describe('apiCard', () => {
  it('uses the design as sent: badge, style tags, ratio before the photo loads', () => {
    const card = apiCard(live({ badge: 'Spa Ensuite', coverAspectRatio: 0.8 }));
    expect(card).toMatchObject({ key: 'api-12', source: 'api', apiId: 12, title: 'Scandinavian Reading Nook', subtitle: 'Living Room', badge: 'Spa Ensuite', tags: ['scandinavian'] });
    expect(card.ratio).toBeCloseTo(1.25);
  });
  it('has no badge and the default ratio when the server sends neither', () => {
    const card = apiCard(live());
    expect(card.badge).toBeNull();
    expect(card.ratio).toBe(DEFAULT_RATIO);
  });
});


describe('splitColumns', () => {
  it('adds each card to the shorter column, so uneven photos balance', () => {
    const tall = { ratio: 1.6 };
    const short = { ratio: 0.75 };
    const [left, right] = splitColumns([tall, short, short, short], 96, 160);
    expect(left).toEqual([tall, short]);
    expect(right).toEqual([short, short]);
  });
});

describe('Cloudinary images in list tiles', () => {
  it('asks Cloudinary for a small, optimised version', () => {
    const url = optimizedImage('https://res.cloudinary.com/demo/image/upload/v1/a.jpg', { width: 170, height: 212 });
    expect(url).toContain('/image/upload/f_auto,q_auto,w_340,h_424,c_fill,g_auto/v1/a.jpg');
  });
  it('leaves other hosts unchanged', () => {
    const other = 'https://cdn.example.com/photo.jpg';
    expect(optimizedImage(other, { width: 170 })).toBe(other);
  });
});
