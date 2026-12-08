import AsyncStorage from '@react-native-async-storage/async-storage';
import { aesthetics } from '@/content/aesthetics';
import { aestheticStore } from '@/state/aestheticStore';
import { changedBoards, cleanItems, isBoardItem, isBoardKey, mergeBoards, MOODBOARD_MAX_ITEMS } from '../moodboard';

describe('moodboard contract', () => {
  it('every aesthetic id and saved-material id fits what the server accepts', () => {
    for (const a of aesthetics) {
      expect(isBoardKey(a.id)).toBe(true);
      for (const group of a.materials) {
        for (const item of group.items) expect(isBoardItem(`${group.id}:${item.id}`)).toBe(true);
      }
    }
  });

  it('cleanItems drops duplicates and anything the server would refuse, keeping order', () => {
    expect(cleanItems(['wood:oak', 'bad item!', 'wood:oak', '', 'walls:lime'])).toEqual(['wood:oak', 'walls:lime']);
  });

  it('cleanItems caps a board at the server limit', () => {
    const many = Array.from({ length: MOODBOARD_MAX_ITEMS + 20 }, (_, i) => `item-${i}`);
    expect(cleanItems(many)).toHaveLength(MOODBOARD_MAX_ITEMS);
  });
});

describe('mergeBoards', () => {
  it('keeps everything from the account and the device, account first, without repeats', () => {
    expect(mergeBoards({ japandi: ['a:1', 'a:2'], luxe: ['b:1'] }, { japandi: ['a:2', 'a:3'], earthy: ['c:1'] })).toEqual({
      japandi: ['a:1', 'a:2', 'a:3'],
      luxe: ['b:1'],
      earthy: ['c:1'],
    });
  });

  it('skips boards with an invalid name or no items', () => {
    expect(mergeBoards({ 'Bad Name': ['a:1'], empty: [] }, {})).toEqual({});
  });
});

describe('changedBoards', () => {
  it('lists boards that gained, lost or reordered items, and boards that were emptied', () => {
    const base = { japandi: ['a:1'], luxe: ['b:1'], earthy: ['c:1'] };
    const next = { japandi: ['a:1', 'a:2'], luxe: ['b:1'] };
    expect(changedBoards(base, next).sort()).toEqual(['earthy', 'japandi']);
  });

  it('is empty when nothing differs', () => {
    expect(changedBoards({ japandi: ['a:1'] }, { japandi: ['a:1'] })).toEqual([]);
  });
});

describe('aestheticStore persistence', () => {
  beforeEach(async () => {
    aestheticStore.reset();
    await AsyncStorage.clear();
  });

  it('saves a choice to the device and restores it after a restart', async () => {
    aestheticStore.toggleMaterial('japandi', 'wood:oak');
    aestheticStore.toggleRoom('japandi', 'Bedroom');
    await Promise.resolve();

    aestheticStore.reset();
    expect(aestheticStore.get('japandi').materials).toEqual([]);
    await aestheticStore.hydrate();
    expect(aestheticStore.get('japandi').materials).toEqual(['wood:oak']);
    expect(aestheticStore.get('japandi').rooms).toEqual(['Bedroom']);
  });

  it('survives corrupted saved data', async () => {
    await AsyncStorage.setItem('velora.aesthetics.v1', '{not json');
    await aestheticStore.hydrate();
    expect(aestheticStore.get('japandi').materials).toEqual([]);
  });

  it('ignores wrong-shaped saved values', async () => {
    await AsyncStorage.setItem('velora.aesthetics.v1', JSON.stringify({ japandi: { rooms: 'x', materials: [1, 'wood:oak'] } }));
    await aestheticStore.hydrate();
    expect(aestheticStore.get('japandi')).toEqual({ rooms: [], intensity: 'balanced', materials: ['wood:oak'], scope: 'whole-home', roomStyles: {} });
  });

  it('adoptBoards replaces the saved materials without counting as an edit', () => {
    const onEdit = jest.fn();
    const off = aestheticStore.onEdit(onEdit);
    aestheticStore.toggleMaterial('japandi', 'wood:oak');
    onEdit.mockClear();

    aestheticStore.adoptBoards({ japandi: ['wood:oak', 'walls:lime'], luxe: ['b:1'] });

    expect(aestheticStore.boards()).toEqual({ japandi: ['wood:oak', 'walls:lime'], luxe: ['b:1'] });
    expect(onEdit).not.toHaveBeenCalled();
    off();
  });

  it('clear forgets everything on the device', async () => {
    aestheticStore.toggleMaterial('japandi', 'wood:oak');
    aestheticStore.clear();
    expect(aestheticStore.boards()).toEqual({});
    expect(await AsyncStorage.getItem('velora.aesthetics.v1')).toBeNull();
  });
});

describe('board summary', () => {
  const { aestheticById } = jest.requireActual('@/content/aesthetics');
  const { boardSummary, savedItems } = jest.requireActual('../aestheticBrief');
  const japandi = aestheticById('japandi');
  const first = japandi.materials[0];
  const other = japandi.materials.find((g: { kind: string }) => g.kind === 'material');

  it('names saved items in the order saved and skips unknown ones', () => {
    const ids = [`${first.id}:${first.items[0].id}`, 'nope:nothing'];
    expect(savedItems(japandi, ids).map((i: { label: string }) => i.label)).toEqual([first.items[0].label]);
  });

  it('counts palette selections and materials separately', () => {
    const saved = [`primary:${japandi.materials.find((g: { id: string }) => g.id === 'primary').items[0].id}`, `${other.id}:${other.items[0].id}`, `${other.id}:${other.items[1].id}`];
    expect(boardSummary(japandi, saved)).toBe('1 palette selection and 2 materials saved');
    expect(boardSummary(japandi, [])).toBe('');
  });
});
