import { aesthetics } from './data';
import type { Aesthetic } from './types';

export { aesthetics } from './data';
export type { Aesthetic, Intensity, Material, MaterialGroup, Notice, Pillar, RoomLook, ScopeLine } from './types';

export const aestheticById = (id: string | undefined): Aesthetic | null => aesthetics.find((a) => a.id === id) ?? null;

/** The rooms an aesthetic can be applied to, in the order they are shown. Names match the room pages and the request form. */
export const aestheticRooms = ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Office/Study', 'Bathroom', 'Balcony/Outdoor'] as const;
export type AestheticRoom = (typeof aestheticRooms)[number];
