import { parseExploreDesignDetail } from '../explore';

const base = { id: 1, title: 'T', categoryId: 1, categoryName: 'Kitchen', images: ['https://x/a.jpg'] };

describe('design detail: pins and material notes', () => {
  it('keeps them in the order sent', () => {
    const d = parseExploreDesignDetail({ ...base, hotspots: [{ x: 0.1, y: 0.2, title: 'A', body: 'a' }, { x: 0.9, y: 1, title: 'B' }], materialDetails: [{ name: 'Oak', finish: 'Oiled', description: 'd', suitability: 's', alternative: 'alt' }] });
    expect(d.hotspots).toEqual([{ x: 0.1, y: 0.2, title: 'A', body: 'a' }, { x: 0.9, y: 1, title: 'B', body: null }]);
    expect(d.materialDetails[0]).toEqual({ name: 'Oak', finish: 'Oiled', description: 'd', suitability: 's', alternative: 'alt' });
  });
  it('is empty when the server omits them', () => {
    const d = parseExploreDesignDetail(base);
    expect(d.hotspots).toEqual([]);
    expect(d.materialDetails).toEqual([]);
  });
  it('leaves out a pin with no title or a position off the photo, and a material with no name', () => {
    const d = parseExploreDesignDetail({ ...base, hotspots: [{ x: 0.5, y: 0.5, title: ' ' }, { x: 1.4, y: 0.5, title: 'Off' }, { x: 0.5, title: 'NoY' }, { x: 0, y: 0, title: 'Corner' }], materialDetails: [{ finish: 'x' }, { name: '  ' }] });
    expect(d.hotspots.map((h) => h.title)).toEqual(['Corner']);
    expect(d.materialDetails).toEqual([]);
  });
});
