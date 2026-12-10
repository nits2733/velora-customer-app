import { defaultServiceIcon, isIconName, OTHER_GROUP } from '@/content/services';
import type { Category } from '@/types/api';
import { orderServices, toService } from '../useServices';

const cat = (over: Partial<Category> & Pick<Category, 'id' | 'name'>): Category => ({ description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null, ...over });

describe('category presentation from the API', () => {
  it('prefers what the admin set: icon, blurb, scope, jobs, group', () => {
    const s = toService(cat({ id: 1, name: 'Plumbing', icon: 'wind', blurb: 'Leaks fixed fast.', scope: 'Pipes and taps.', typicalJobs: ['Tap change', 'Drain clearing'], browseGroup: 'Essentials' }));
    expect(s).toMatchObject({ icon: 'wind', blurb: 'Leaks fixed fast.', scope: 'Pipes and taps.', jobs: ['Tap change', 'Drain clearing'], group: 'Essentials' });
  });

  it('falls back to the built-in entry for a field the API leaves out', () => {
    const s = toService(cat({ id: 1, name: 'Plumbing', blurb: 'Custom blurb' }));
    expect(s.blurb).toBe('Custom blurb');
    expect(s.icon).toBe('droplet');
    expect(s.jobs.length).toBeGreaterThan(0);
    expect(s.group).toBe('Bathrooms & Essential Works');
  });

  it('shows a brand-new category sensibly with only what the API gives it', () => {
    const s = toService(cat({ id: 9, name: 'Pest Control', description: 'Safe pest treatment', icon: 'shield' }));
    expect(s).toMatchObject({ icon: 'shield', blurb: 'Safe pest treatment', scope: 'Safe pest treatment', group: OTHER_GROUP, jobs: [] });
  });

  it('uses the default icon, not a crash, for an icon name the app does not know', () => {
    expect(toService(cat({ id: 9, name: 'Pest Control', icon: 'no-such-icon' })).icon).toBe(defaultServiceIcon);
    expect(toService(cat({ id: 1, name: 'Plumbing', icon: 'no-such-icon' })).icon).toBe('droplet');
    expect(isIconName('droplet')).toBe(true);
    expect(isIconName('no-such-icon')).toBe(false);
    expect(isIconName(undefined)).toBe(false);
  });

  it('ignores blank text and empty job lists from the API', () => {
    const s = toService(cat({ id: 1, name: 'Plumbing', blurb: '   ', typicalJobs: ['', ' '] }));
    expect(s.blurb).toBe('Leak-free fittings and fixtures for kitchens and bathrooms.');
    expect(s.jobs.length).toBeGreaterThan(0);
  });
});

describe('service order', () => {
  const items = ['Electrical', 'Plumbing', 'Painting'].map((name) => ({ item: { name } }));

  it('keeps the order the API sent when the admin has ordered the catalogue', () => {
    const ordered = items.map((x, i) => ({ ...x, displayOrder: i + 1 }));
    expect(orderServices(ordered).map((s) => s.name)).toEqual(['Electrical', 'Plumbing', 'Painting']);
  });

  it('falls back to the built-in order only when no category has a display order', () => {
    expect(orderServices(items).map((s) => s.name)).toEqual(['Painting', 'Plumbing', 'Electrical']);
  });
});
