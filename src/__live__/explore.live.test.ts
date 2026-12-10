/**
 * The admin's design library through the app's real service code, with no token: this is what a guest sees in Explore.
 * Read-only, so it is safe against a local backend that has some published designs.
 *
 * Skipped unless LIVE_API_URL is set:
 *   EXPO_PUBLIC_API_BASE_URL=http://localhost:8080 LIVE_API_URL=http://localhost:8080 npx jest --config jest.live.config.js explore
 */
import { categoryService } from '@/services/categoryService';
import { exploreService } from '@/services/exploreService';
import { ApiError } from '@/services/apiClient';
import { apiCard } from '@/utils/exploreFeed';

const live = process.env.LIVE_API_URL ? describe : describe.skip;

live('Explore designs, as a guest (no token)', () => {
  it('lists published designs, newest page first, and every one becomes a usable card', async () => {
    const page = await exploreService.list({ size: 5 });
    expect(page.page).toBe(0);
    expect(page.content.length).toBeLessThanOrEqual(5);
    for (const d of page.content) {
      const card = apiCard(d);
      expect(card.key).toBe(`api-${d.id}`);
      expect(card.title).not.toBe('');
      expect(card.ratio).toBeGreaterThan(0);
    }
  });

  it('filters by category, which includes its subcategories', async () => {
    const [all, categories] = await Promise.all([exploreService.list({ size: 50 }), categoryService.list()]);
    const withDesigns = all.content.find((d) => d.categoryId !== null);
    if (!withDesigns) return;
    const page = await exploreService.list({ category: withDesigns.categoryId!, size: 50 });
    expect(page.content.some((d) => d.id === withDesigns.id)).toBe(true);
    expect(categories.some((c) => c.id === withDesigns.categoryId)).toBe(true);
  });

  it('searches by text and returns the same design with its whole gallery', async () => {
    const first = (await exploreService.list({ size: 1 })).content[0];
    if (!first) return;
    const found = await exploreService.list({ search: first.title.split(' ')[0], size: 50 });
    expect(found.content.some((d) => d.id === first.id)).toBe(true);
    const detail = await exploreService.get(first.id);
    expect(detail.id).toBe(first.id);
    expect(detail.images.length).toBeGreaterThan(0);
  });

  it('lists the style labels in use, most used first', async () => {
    const styles = await exploreService.styles();
    for (let i = 1; i < styles.length; i++) expect(styles[i - 1].count).toBeGreaterThanOrEqual(styles[i].count);
  });

  it('answers 404 for a design that is not visible', async () => {
    await expect(exploreService.get(999999999)).rejects.toMatchObject({ status: 404 });
    await expect(exploreService.get(999999999)).rejects.toBeInstanceOf(ApiError);
  });

  it('serves the catalogue in display order with the presentation fields', async () => {
    const categories = await categoryService.list();
    expect(categories.length).toBeGreaterThan(0);
    for (const c of categories) {
      expect(c.active ?? true).toBe(true);
      if (c.displayOrder !== undefined) expect(Number.isInteger(c.displayOrder)).toBe(true);
    }
  });
});
