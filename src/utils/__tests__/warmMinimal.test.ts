import { aestheticById, aestheticRooms } from '@/content/aesthetics';
import { roomApplications } from '../aestheticBrief';

const warm = aestheticById('warm-minimal')!;
const group = (id: string) => warm.materials.find((g) => g.id === id)!;
const labels = (id: string) => group(id).items.map((i) => i.label);

describe('Warm Minimalism for someone who has never heard the name', () => {
  it('describes the look in plain words', () => {
    expect(warm.tagline).toBe('Less clutter. More warmth. Beautifully balanced.');
    expect(warm.intro).toMatch(/without looking empty or overly decorated/);
    expect(warm.lovesIf).toHaveLength(5);
    const hero = [warm.intro, ...warm.lovesIf, ...warm.keywords, warm.materialsLine].join(' ');
    expect(hero).not.toMatch(/ribbed|greige|architectural|bouclé|limewash/i);
  });

  it('explains what you will notice and the idea that sets it apart', () => {
    expect(warm.notice.slice(0, 4).map((x) => x.what)).toEqual(['Soft neutral interiors', 'Light wooden furniture', 'Subtle wall detailing', 'Comfortable textures']);
    expect(warm.fit.good[0]).toMatch(/do not want them to feel cold, plain or empty/);
    expect(warm.philosophy.pillars.map((x) => x.title)).toEqual(['Warm and neutral colours', 'Clean wooden furniture', 'Subtle wall details', 'A comfortable atmosphere']);
  });
});

describe('Warm Minimalism materials, explained', () => {
  it('has the seven categories with the options customers will meet', () => {
    expect(labels('primary')).toEqual(['Warm beige', 'Cream', 'Ivory', 'Greige']);
    expect(labels('accent')).toEqual(['Muted taupe', 'Soft brown', 'Muted sage']);
    expect(labels('wood')).toEqual(['Light oak finish', 'Natural ash', 'Pale wood-look laminate']);
    expect(labels('walls')).toEqual(['Matte paint', 'Subtle textured finish', 'Ribbed wall panels']);
    expect(labels('fabrics')).toEqual(['Linen', 'Cotton', 'Bouclé']);
    expect(labels('flooring')).toEqual(['Light wood-look floor', 'Beige stone-look tiles']);
    expect(labels('metal')).toEqual(['Minimal matte black', 'Brushed nickel']);
  });

  it('explains the words a newcomer will not know, with a lower-cost route for wood', () => {
    const about = (g: string, i: string) => group(g).items.find((x) => x.id === i)!.about;
    expect(about('walls', 'ribbed')).toMatch(/Vertical textured panels that add depth/);
    expect(about('primary', 'greige')).toMatch(/grey and beige/);
    expect(about('wood', 'oak')).toMatch(/laminates or veneers/);
    expect(group('wood').alternatives).toMatch(/cost less/);
  });
});

describe('Warm Minimalism rooms and package', () => {
  it('describes all seven rooms', () => {
    const apps = roomApplications(warm);
    expect(apps.map((a) => a.room)).toEqual([...aestheticRooms]);
    for (const app of apps) expect(app.looks.length).toBeGreaterThanOrEqual(3);
    expect(apps.find((a) => a.room === 'Living Room')!.looks).toEqual(['Beige seating.', 'A light oak TV unit.', 'Ribbed wall panels.', 'Subtle ambient lighting.']);
  });

  it('lists six signature elements', () => {
    expect(warm.elements.map((e) => e.title)).toEqual(['Light oak furniture', 'Ribbed wall panels', 'Soft wall finishes', 'Layered lighting', 'Concealed storage', 'Natural fabrics']);
  });

  it('defines the package without claiming a reason for the higher rate', () => {
    expect(warm.rate).toBe(1750);
    expect(warm.scope.map((s) => s.component)).toEqual(['Design', 'Carpentry', 'Wall finishes', 'Ceiling', 'Lighting', 'Execution']);
    expect(warm.costWhy).toBeUndefined();
    expect(warm.costDrivers).toBeUndefined();
  });

  it('words the three levels as the customer would', () => {
    expect(warm.intensities.map((i) => i.label)).toEqual(['A few warm touches', 'A balanced warm minimal look', 'A complete warm minimal home']);
  });
});
