import { aesthetics } from '@/content/aesthetics';
import { styleQuiz, traitPhrase } from '@/content/aesthetics/styleQuiz';
import { quizComplete, suggestStyles } from '../styleFinder';

describe('find my interior style', () => {
  it('has a plain phrase for every trait a question or an aesthetic uses', () => {
    for (const q of styleQuiz) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      for (const o of q.options) {
        expect(o.colours.length).toBeGreaterThanOrEqual(2);
        for (const t of o.traits) expect(traitPhrase[t]).toBeDefined();
      }
    }
    for (const a of aesthetics) for (const t of a.traits) expect(traitPhrase[t]).toBeDefined();
  });

  it('never uses a design name in a question or an option', () => {
    const text = JSON.stringify(styleQuiz).toLowerCase();
    for (const word of ['japandi', 'scandinavian', 'biophilic', 'limewash', 'bouclé']) expect(text).not.toContain(word);
  });

  it('suggests Japandi first, and Warm Minimal too, for warm, simple, neutral answers', () => {
    const top = suggestStyles({ feel: 'warm', material: 'wood', clutter: 'simple', colour: 'neutral' }).map((s) => s.aesthetic.id);
    expect(top[0]).toBe('japandi');
    expect(top).toContain('warm-minimal');
  });

  it('suggests Contemporary Luxe for premium, rich answers', () => {
    expect(suggestStyles({ feel: 'premium', material: 'marble', clutter: 'rich', colour: 'deep' })[0].aesthetic.id).toBe('contemporary');
  });

  it('suggests Scandinavian for bright answers and Earthy for earthy ones', () => {
    expect(suggestStyles({ feel: 'bright', material: 'pale', clutter: 'simple', colour: 'light' })[0].aesthetic.id).toBe('scandinavian');
    expect(suggestStyles({ feel: 'earthy', material: 'handmade', clutter: 'balanced', colour: 'earth' })[0].aesthetic.id).toBe('earthy');
  });

  it('says why in the customer own terms, at most three reasons, and shows no score', () => {
    const [first] = suggestStyles({ feel: 'earthy', material: 'handmade', clutter: 'balanced', colour: 'earth' });
    expect(first.because.length).toBeGreaterThan(0);
    expect(first.because.length).toBeLessThanOrEqual(3);
    expect(Object.keys(first)).toEqual(['aesthetic', 'because']);
  });

  it('returns nothing before any answer, never more than three, and knows when it is complete', () => {
    expect(suggestStyles({})).toEqual([]);
    expect(suggestStyles({ feel: 'warm', material: 'wood', clutter: 'simple', colour: 'neutral' })).toHaveLength(3);
    expect(quizComplete({ feel: 'warm' })).toBe(false);
    expect(quizComplete({ feel: 'warm', material: 'wood', clutter: 'simple', colour: 'neutral' })).toBe(true);
  });

  it('ignores an unknown answer instead of failing', () => {
    expect(suggestStyles({ feel: 'nope' })).toEqual([]);
  });
});
