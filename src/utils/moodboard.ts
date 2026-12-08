/** Moodboard names and items must fit what the server accepts (see MoodboardService). */
export const MOODBOARD_MAX_ITEMS = 200;
const KEY = /^[a-z0-9][a-z0-9-]{0,59}$/;
const ITEM = /^[a-z0-9][a-z0-9:_.-]{0,119}$/;

export type Boards = Record<string, string[]>;

export const isBoardKey = (key: string) => KEY.test(key);
export const isBoardItem = (item: string) => ITEM.test(item);

/** Drops duplicates, anything the server would refuse, and anything over the limit, keeping the order. */
export function cleanItems(items: readonly string[]): string[] {
  return [...new Set(items.filter(isBoardItem))].slice(0, MOODBOARD_MAX_ITEMS);
}

/**
 * Joins what a customer saved on this device before signing in with what their account already holds.
 * Nothing is lost on either side: the account's items come first, then the device's new ones.
 */
export function mergeBoards(remote: Boards, local: Boards): Boards {
  const merged: Boards = {};
  for (const key of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    if (!isBoardKey(key)) continue;
    const items = cleanItems([...(remote[key] ?? []), ...(local[key] ?? [])]);
    if (items.length) merged[key] = items;
  }
  return merged;
}

/** The boards whose items differ from `base`, including boards that were emptied. */
export function changedBoards(base: Boards, next: Boards): string[] {
  const same = (a: string[] = [], b: string[] = []) => a.length === b.length && a.every((item, i) => item === b[i]);
  return [...new Set([...Object.keys(base), ...Object.keys(next)])].filter((key) => !same(base[key], next[key]));
}
