import { DESIGN_IMG } from '../designImages';
import { balconyConfig } from './balcony';
import { bathroomConfig } from './bathroom';
import { bedroomConfig } from './bedroom';
import { diningConfig } from './dining';
import { kitchenConfig } from './kitchen';
import { livingConfig } from './living';
import { officeConfig } from './office';
import type { RoomConfig, RoomDesign } from './types';

export type { RoomConfig, RoomDesign } from './types';

/** A design keeps the photo it already has; otherwise it gets the reviewed photo for its id, if there is one (content/designImages.ts). */
const withPhotos = (config: RoomConfig): RoomConfig => ({
  ...config,
  designs: config.designs.map((d) => (d.image || !DESIGN_IMG[d.id] ? d : { ...d, image: DESIGN_IMG[d.id] })),
});

const configs: Record<string, RoomConfig> = Object.fromEntries(
  [bedroomConfig, officeConfig, diningConfig, bathroomConfig, livingConfig, kitchenConfig, balconyConfig].map((c) => [c.key, withPhotos(c)]),
);

/** The rich page for a room, or null when that room still uses the simple page. */
export function roomConfigFor(roomName: string): RoomConfig | null {
  return configs[roomName.toLowerCase()] ?? null;
}

export const allRoomDesigns = (): RoomDesign[] => Object.values(configs).flatMap((c) => c.designs);

export function roomDesignById(id: string): { design: RoomDesign; config: RoomConfig } | null {
  for (const config of Object.values(configs)) {
    const design = config.designs.find((x) => x.id === id);
    if (design) return { design, config };
  }
  return null;
}
