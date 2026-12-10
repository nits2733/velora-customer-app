import { splitMaterials, withDesignNote, withoutDesignNote } from '../designRequest';

describe('splitMaterials', () => {
  it('lists the admin’s materials once each, trimmed', () => {
    expect(splitMaterials(' Oak ,wool rug; Oak\n Brass')).toEqual(['Oak', 'wool rug', 'Brass']);
    expect(splitMaterials(null)).toEqual([]);
    expect(splitMaterials('  ')).toEqual([]);
  });
});

describe('design note in the request instructions', () => {
  it('adds one line per design and keeps the customer’s own text', () => {
    const a = withDesignNote('Please call after 6pm', 'Nook', 'recreate', [], '');
    expect(a).toBe('Please call after 6pm\nDesign "Nook": Recreate overall look');
    const b = withDesignNote(a, 'Other', 'smaller', ['Rug'], 'tiny flat');
    expect(b.split('\n')).toHaveLength(3);
  });
  it('replaces the earlier line for the same design instead of repeating it', () => {
    const a = withDesignNote('', 'Nook', 'recreate', [], '');
    expect(withDesignNote(a, 'Nook', 'materials', [], 'x')).toBe('Design "Nook": Alternative materials; "x"');
  });
  it('removes only that design’s line', () => {
    const a = withDesignNote('mine', 'Nook', 'recreate', [], '');
    expect(withoutDesignNote(a, 'Nook')).toBe('mine');
  });
});
