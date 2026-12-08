import { aestheticById, aestheticRooms } from '@/content/aesthetics';
import { roomApplications } from '../aestheticBrief';

const luxe = aestheticById('contemporary')!;
const group = (id: string) => luxe.materials.find((g) => g.id === id)!;
const labels = (id: string) => group(id).items.map((i) => i.label);

describe('Contemporary Luxe for someone who has never heard the name', () => {
  it('describes the look in plain words, with no unexplained material names in the hero', () => {
    expect(luxe.tagline).toBe('A modern home with a beautifully premium feel.');
    const hero = [luxe.intro, ...luxe.lovesIf, ...luxe.keywords, luxe.materialsLine].join(' ');
    expect(hero).not.toMatch(/statuario|brushed brass|champagne|architectural|bouclé/i);
    expect(luxe.lovesIf).toContain('A premium, hotel-inspired appearance.');
  });

  it('explains what you will notice, and who may prefer another style', () => {
    expect(luxe.notice.map((x) => x.what)).toEqual([
      'Stone-look surfaces',
      'Gold-toned details',
      'Premium-looking furniture',
      'Layered lighting',
      'Rich colour combinations',
      'Coordinated finishes',
    ]);
    const consider = luxe.fit.consider.join(' ');
    expect(consider).toMatch(/rustic/);
    expect(consider).toMatch(/bohemian/);
    expect(consider).toMatch(/understated/);
  });

  it('answers the worries: flashy, natural marble, normal apartment, budget', () => {
    expect(luxe.philosophy.body).toMatch(/does not mean white marble everywhere, gold furniture or a flashy look/);
    const answers = (id: string) => luxe.faqs.find((f) => f.id === id)!.answer;
    expect(answers('marble')).toMatch(/No\. Marble-look porcelain and quartz/);
    expect(answers('apartment')).toMatch(/apartments of any size/);
    expect(answers('flashy')).toMatch(/You choose where the premium touches go/);
  });
});

describe('Luxe materials, explained', () => {
  it('has the four categories with the options customers will meet', () => {
    expect(labels('stone')).toEqual(['Natural marble', 'Marble-look porcelain', 'Quartz and engineered surfaces', 'Travertine-inspired finish']);
    expect(labels('metal')).toEqual(['Brushed brass', 'Champagne gold', 'Matte black', 'Chrome']);
    expect(labels('wood')).toEqual(['Walnut', 'Smoked oak', 'Natural dark wood', 'Wood-look laminate or veneer']);
    expect(labels('finishes')).toEqual(['Matte wall finish', 'Textured wall finish', 'Velvet upholstery', 'Soft neutral fabrics']);
  });

  it('describes appearance, upkeep and cost where they differ', () => {
    const about = (id: string, item: string) => group(id).items.find((i) => i.id === item)!.about;
    expect(about('stone', 'natural')).toMatch(/costs more.*needs sealing and care|costs more, can stain/);
    expect(about('stone', 'porcelain')).toMatch(/easy to clean/);
    expect(about('metal', 'champagne')).toMatch(/softer, muted gold/);
    expect(group('stone').alternatives).toMatch(/Marble-look porcelain and engineered quartz/);
  });
});

describe('Luxe rooms', () => {
  it('describes six rooms, each with what changes and who it suits', () => {
    const apps = roomApplications(luxe);
    expect(apps.map((a) => a.room)).toEqual([...aestheticRooms]);
    for (const room of ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Bathroom', 'Office/Study']) {
      const app = apps.find((a) => a.room === room)!;
      expect(app.looks.length).toBeGreaterThanOrEqual(4);
      expect(app.suits).toBeTruthy();
    }
    expect(apps.find((a) => a.room === 'Living Room')!.looks[0]).toBe('A marble-look TV feature wall.');
  });
});

describe('Luxe cost and levels', () => {
  it('explains why it costs more than a simpler style, in words and without new figures', () => {
    expect(luxe.costWhy).toMatch(/budget-friendly alternatives/);
    expect(luxe.costDrivers!.map((d) => d.decision)).toEqual([
      'Natural marble or a marble-look surface',
      'Premium cabinetry or standard finishes',
      'Brass or other metal details',
      'Decorative ceiling and lighting',
      'Custom furniture',
    ]);
    expect(JSON.stringify(luxe.costDrivers)).not.toMatch(/₹|\d{3,}/);
    expect(luxe.rate).toBe(2100);
  });

  it('words the three levels as the customer would, and compares them', () => {
    expect(luxe.intensities.map((i) => i.label)).toEqual(['A touch of luxury', 'A balanced luxury look', 'A complete luxury look']);
    expect(luxe.intensities.map((i) => i.tagline)).toEqual(['Premium details, minimal decoration.', 'Marble-look surfaces and elegant accents.', 'Statement surfaces and dramatic detailing.']);
  });
});
