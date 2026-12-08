import { DESIGN_IMG } from '@/content/designImages';
import { aesthetics } from '@/content/aesthetics';
import { roomFallbackImages } from '@/content/home';
import { CLOUD_IMG } from '@/content/images';
import { allRoomDesigns, roomConfigFor } from '@/content/rooms';
import { serviceCatalog } from '@/content/serviceDetails';
import { optimizedImage } from '../cloudinary';
import { photosFirst } from '../roomBrief';

const urls = Object.values(CLOUD_IMG);
const roomNames = ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Office/Study', 'Bathroom', 'Balcony/Outdoor'];

describe('hosted photographs', () => {
  it('all live on Cloudinary under velora/app or velora/popular-services, so the app bundle carries no photo files', () => {
    expect(urls).toHaveLength(189);
    for (const url of urls) expect(url).toMatch(/^https:\/\/res\.cloudinary\.com\/pcxvleoa\/image\/upload\/v\d+\/velora\/(app\/(aesthetics|rooms|services)|popular-services)\/[a-z0-9-]+\.jpg$/);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('are delivered optimised and right-sized', () => {
    const out = optimizedImage(CLOUD_IMG.roomsLiving, { width: 400 });
    expect(out).toContain('/upload/');
    expect(out).toMatch(/f_auto/);
    expect(out).toMatch(/q_auto/);
    expect(out).toMatch(/w_\d+/);
  });
});

describe('every aesthetic has its own photograph', () => {
  it('gives each of the five styles a different Cloudinary photo', () => {
    const images = aesthetics.map((a) => a.image);
    for (const image of images) expect(urls).toContain(image);
    expect(new Set(images).size).toBe(5);
  });
});

describe('every room page shows a photo of that room', () => {
  it('gives each room page its own hero from the rooms folder, shared with nothing else', () => {
    const heroes = roomNames.map((name) => roomConfigFor(name)!.hero.image);
    for (const hero of heroes) expect(hero).toMatch(/\/velora\/app\/rooms\//);
    expect(new Set(heroes).size).toBe(7);
    expect(heroes[0]).toBe(CLOUD_IMG.roomsLiving);
    expect(heroes[4]).toBe(CLOUD_IMG.roomsOffice);
  });

  it('uses the same photo for the room card on Home', () => {
    expect(roomFallbackImages['living room']).toBe(CLOUD_IMG.roomsLiving);
    expect(roomFallbackImages['office/study']).toBe(CLOUD_IMG.roomsOffice);
    expect(roomFallbackImages['dining room']).toBe(CLOUD_IMG.roomsDining);
    expect(roomFallbackImages['balcony/outdoor']).toBe(CLOUD_IMG.roomsBalcony);
  });
});

describe('services show their own work', () => {
  it('shows each service its own work and nothing else in those galleries', () => {
    expect(serviceCatalog['false ceiling'].heroImages).toEqual([CLOUD_IMG.servicesFalseCeiling1, CLOUD_IMG.servicesFalseCeiling2, CLOUD_IMG.servicesFalseCeiling3]);
    expect(serviceCatalog['modular kitchen'].heroImages).toEqual([CLOUD_IMG.servicesModularKitchen1, CLOUD_IMG.servicesModularKitchen2, CLOUD_IMG.servicesModularKitchen3]);
    expect(serviceCatalog.carpentry.heroImages).toEqual([CLOUD_IMG.servicesCarpentry1, CLOUD_IMG.servicesCarpentry2, CLOUD_IMG.servicesCarpentry3, CLOUD_IMG.servicesCarpentry4]);
    expect(serviceCatalog.electrical.heroImages).toEqual([CLOUD_IMG.servicesElectrical1, CLOUD_IMG.servicesElectrical2, CLOUD_IMG.servicesElectrical3, CLOUD_IMG.servicesElectrical4]);
    expect(serviceCatalog.plumbing.heroImages).toEqual([CLOUD_IMG.servicesPlumbing1, CLOUD_IMG.servicesPlumbing2, CLOUD_IMG.servicesPlumbing3]);
  });

  it('never shows a service photo, an aesthetic photo or a room photo anywhere it does not belong', () => {
    const everyService = Object.entries(serviceCatalog).flatMap(([key, s]) => [...(s.heroImages ?? []), ...s.included.map((i) => i.image)].map((url) => ({ key, url })));
    for (const { key, url } of everyService) {
      if (url?.includes('/velora/app/services/')) expect(url).toContain(`/services/${key.replace(' ', '-')}-`);
      expect(url?.includes('/velora/app/aesthetics/') || url?.includes('/velora/app/rooms/')).toBeFalsy();
    }
  });
});

describe('room design photos', () => {
  const designs = allRoomDesigns();

  it('only attaches a reviewed photo to a design that exists, and every photo is on Cloudinary', () => {
    const ids = new Set(designs.map((d) => d.id));
    for (const [id, url] of Object.entries(DESIGN_IMG)) {
      expect(ids.has(id)).toBe(true);
      expect(url).toMatch(/^https:\/\/res\.cloudinary\.com\/pcxvleoa\/image\/upload\/v\d+\/velora\/app\/designs\/[a-z-]+\/[a-z0-9-]+\.jpg$/);
    }
    expect(Object.keys(DESIGN_IMG)).toHaveLength(19);
  });

  it('shows each reviewed photo on its design, and keeps the palette for every design without one', () => {
    for (const d of designs) {
      if (DESIGN_IMG[d.id]) expect(d.image).toBe(DESIGN_IMG[d.id]);
      expect(d.swatches.length).toBeGreaterThan(0);
    }
    expect(designs.find((d) => d.id === 'bathroom-luxury-marble')?.image).toBe(DESIGN_IMG['bathroom-luxury-marble']);
    expect(designs.find((d) => d.id === 'kitchen-handleless-run')?.image).toBe(DESIGN_IMG['kitchen-handleless-run']);
    expect(designs.find((d) => d.id === 'bedroom-japandi-master')?.image).toBe(CLOUD_IMG.popularFullhomeBedroomWoodLinen);
  });

  it('never uses one photo for two designs, or a design photo as a hero', () => {
    const photos = designs.map((d) => d.image).filter((u): u is string => !!u);
    expect(new Set(photos).size).toBe(photos.length);
    const heroes = new Set(roomNames.map((n) => roomConfigFor(n)!.hero.image));
    for (const p of photos) expect(heroes.has(p)).toBe(false);
  });

  it('lists designs with a photo first and keeps the order inside each group', () => {
    const bathroom = roomConfigFor('Bathroom')!.designs;
    const ordered = photosFirst(bathroom);
    expect(ordered).toHaveLength(bathroom.length);
    const firstWithout = ordered.findIndex((d) => !d.image);
    expect(ordered.slice(0, firstWithout).every((d) => d.image)).toBe(true);
    expect(ordered.slice(firstWithout).every((d) => !d.image)).toBe(true);
    expect(ordered.slice(0, firstWithout).map((d) => d.id)).toEqual(bathroom.filter((d) => d.image).map((d) => d.id));
    expect(ordered.slice(firstWithout).map((d) => d.id)).toEqual(bathroom.filter((d) => !d.image).map((d) => d.id));
    expect(firstWithout).toBe(13);
  });

  it('does not attach the photos that were looked at and rejected', () => {
    for (const rejected of ['bedroom-japandi-master', 'dining-minimal-plain', 'office-warm-ivory-office', 'bathroom-wetroom-open', 'kitchen-island-seating']) {
      expect(DESIGN_IMG[rejected]).toBeUndefined();
    }
  });
});
