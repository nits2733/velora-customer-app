import AsyncStorage from '@react-native-async-storage/async-storage';
import { aestheticById, aesthetics } from '@/content/aesthetics';
import { aestheticStore } from '@/state/aestheticStore';
import { emptyBrief, type Brief } from '@/state/briefStore';
import { aestheticToBriefPatch, applyLabel, estimateFor, roomApplications, selectionSummary } from '../aestheticBrief';

const brief = (over: Partial<Brief> = {}): Brief => ({ ...emptyBrief(), dayOffset: 1, slot: 'morning', ...over });
const japandi = aestheticById('japandi')!;

describe('what every material tells a customer', () => {
  it('explains every material and group in plain words', () => {
    for (const a of aesthetics) {
      for (const g of a.materials) {
        expect(['colour', 'material']).toContain(g.kind);
        for (const text of [g.summary, g.usedIn, g.alternatives]) expect(text.length).toBeGreaterThan(15);
        for (const item of g.items) expect(item.about.length).toBeGreaterThan(15);
      }
    }
  });

  it('explains the words a newcomer will not know', () => {
    const about = (group: string, item: string) => japandi.materials.find((g) => g.id === group)!.items.find((i) => i.id === item)!.about;
    expect(about('walls', 'limewash')).toMatch(/decorative wall finish/);
    expect(about('fabrics', 'boucle')).toMatch(/textured fabric/);
    expect(japandi.materials.find((g) => g.id === 'wood')!.alternatives).toMatch(/laminates or veneers/);
  });

  it('offers a lower-cost route for the expensive-looking materials', () => {
    for (const a of aesthetics) {
      for (const g of a.materials) expect(g.alternatives).toBeTruthy();
    }
    expect(japandi.materials.find((g) => g.id === 'flooring')!.alternatives).toMatch(/lower cost/);
  });

  it('gives every aesthetic what you will notice, who it suits and what to consider', () => {
    for (const a of aesthetics) {
      expect(a.notice.length).toBeGreaterThanOrEqual(6);
      expect(a.lovesIf.length).toBeGreaterThanOrEqual(4);
      expect(a.fit.good.length).toBeGreaterThanOrEqual(2);
      expect(a.fit.consider.length).toBeGreaterThanOrEqual(1);
      expect(a.traits.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('keeps the hero and the card free of design jargon', () => {
    const jargon = /limewash|bouclé|boucle|japanese simplicity|scandinavian warmth/i;
    expect(japandi.intro).not.toMatch(jargon);
    expect(japandi.keywords.join(' ')).not.toMatch(jargon);
    expect(japandi.materialsLine).not.toMatch(jargon);
  });
});

describe('room previews', () => {
  it('shows real designs from the room gallery, in this aesthetic only, at most three', () => {
    for (const a of aesthetics) {
      for (const app of roomApplications(a)) {
        expect(app.designs.length).toBe(Math.min(3, app.count));
        for (const d of app.designs) expect(a.roomStyles).toContain(d.style);
      }
    }
    expect(roomApplications(japandi).filter((r) => r.designs.length).length).toBeGreaterThanOrEqual(5);
  });
});

describe('estimates follow the scope', () => {
  it('gives a figure only for a complete home with a rate', () => {
    expect(estimateFor(1450, 'whole-home', 1000)).toBe('₹14,50,000');
    expect(estimateFor(1450, 'rooms', 1000)).toBeNull();
    expect(estimateFor(1450, 'work', 1000)).toBeNull();
    expect(estimateFor(undefined, 'whole-home', 1000)).toBeNull();
  });
});

describe('the plan summary and button follow the choices', () => {
  it('names the scope, the rooms and any room in another style', () => {
    expect(selectionSummary(japandi, { rooms: [], scope: 'whole-home' }).headline).toBe('Your complete home in Japandi');
    expect(selectionSummary(japandi, { rooms: [], scope: 'work' }).headline).toBe('A specific job in Japandi');
    expect(selectionSummary(japandi, { rooms: [], scope: 'rooms' })).toMatchObject({ ready: false, detail: 'Choose at least one room to continue.' });
    const some = selectionSummary(japandi, { rooms: ['Living Room', 'Bedroom'], scope: 'rooms', roomStyles: { Bedroom: 'scandinavian' } });
    expect(some).toMatchObject({ ready: true, headline: '2 rooms in your project', detail: 'Living Room, Bedroom (Scandinavian)' });
  });

  it('words the button for what was chosen', () => {
    expect(applyLabel(japandi, { rooms: [], scope: 'whole-home' })).toBe('Plan my complete Japandi home');
    expect(applyLabel(japandi, { rooms: [], scope: 'work' })).toBe('Plan my Japandi project');
    expect(applyLabel(japandi, { rooms: ['Bedroom'], scope: 'rooms' })).toBe('Plan 1 room in Japandi');
    expect(applyLabel(japandi, { rooms: ['Bedroom', 'Kitchen', 'Bathroom'], scope: 'rooms' })).toBe('Plan 3 rooms in Japandi');
    expect(applyLabel(japandi, { rooms: [], scope: 'rooms' })).toBe('Choose a room to continue');
  });
});

describe('different aesthetics in different rooms', () => {
  it('notes the room style in the room and in the project notes, and keeps the page style as the direction', () => {
    const patch = aestheticToBriefPatch(japandi, brief(), { rooms: ['Living Room', 'Bedroom'], intensity: 'balanced', materials: [], scope: 'rooms', roomStyles: { Bedroom: 'scandinavian' } });
    expect(patch.roomWork?.living.note).toBe('Japandi Serenity, balanced.');
    expect(patch.roomWork?.bedroom.note).toBe('Scandinavian Calm, balanced.');
    expect(patch.answers?.style).toBe('japandi');
    expect(patch.answers?.requirements).toContain('Other styles: Bedroom: Scandinavian Calm.');
  });

  it('a complete home covers every room, and a specific job adds none', () => {
    const whole = aestheticToBriefPatch(japandi, brief(), { rooms: [], intensity: 'full', materials: [], scope: 'whole-home' });
    expect((whole.answers?.rooms as string[]).length).toBeGreaterThanOrEqual(6);
    expect(whole.answers?.requirements).toContain('Scope: complete home.');
    const work = aestheticToBriefPatch(japandi, brief(), { rooms: ['Living Room'], intensity: 'full', materials: [], scope: 'work' });
    expect(work.answers?.rooms).toEqual([]);
    expect(work.answers?.requirements).toContain('Scope: specific work only.');
  });
});

describe('the scope and room styles a customer picks are remembered', () => {
  beforeEach(async () => {
    aestheticStore.reset();
    await AsyncStorage.clear();
  });

  it('starts as a complete home and remembers a change after a restart', async () => {
    expect(aestheticStore.get('japandi').scope).toBe('whole-home');
    aestheticStore.setScope('japandi', 'rooms');
    aestheticStore.setRoomStyle('japandi', 'Bedroom', 'scandinavian');
    await Promise.resolve();

    aestheticStore.reset();
    await aestheticStore.hydrate();
    expect(aestheticStore.get('japandi').scope).toBe('rooms');
    expect(aestheticStore.get('japandi').roomStyles).toEqual({ Bedroom: 'scandinavian' });
  });

  it('choosing the page own style for a room clears the override', () => {
    aestheticStore.setRoomStyle('japandi', 'Bedroom', 'earthy');
    aestheticStore.setRoomStyle('japandi', 'Bedroom', 'japandi');
    expect(aestheticStore.get('japandi').roomStyles).toEqual({});
  });

  it('falls back to a complete home for a saved scope it does not know', async () => {
    await AsyncStorage.setItem('velora.aesthetics.v1', JSON.stringify({ japandi: { scope: 'everything', roomStyles: { Bedroom: 5 } } }));
    await aestheticStore.hydrate();
    expect(aestheticStore.get('japandi').scope).toBe('whole-home');
    expect(aestheticStore.get('japandi').roomStyles).toEqual({});
  });
});
