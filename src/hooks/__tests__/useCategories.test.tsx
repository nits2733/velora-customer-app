import { act, renderHook, waitFor } from '@testing-library/react-native';
import { categoryService } from '@/services/categoryService';
import { queryWrapper } from '@/testing/queryWrapper';
import type { Category } from '@/types/api';
import { toService } from '../useServices';
import { useCategories } from '../useCategories';

jest.mock('expo-router', () => ({ useFocusEffect: () => {} }));
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn() } }));

const cat = (over: Partial<Category>): Category => ({ id: 1, name: 'Kitchen', description: null, serviceGroup: 'HOME_PROJECT', imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/velora/categories/k.jpg', ...over });
const list = categoryService.list as jest.Mock;

describe('useCategories', () => {
  it('serves what the backend sends, in its order, and drops any inactive category and subtree', async () => {
    list.mockResolvedValue([cat({ id: 2, name: 'B', active: true, subcategories: [cat({ id: 5, active: false }), cat({ id: 6, active: true })] }), cat({ id: 3, name: 'Hidden', active: false }), cat({ id: 1, name: 'A' })]);
    const { result } = await renderHook(() => useCategories(), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.data).not.toBeNull());
    expect(result.current.data!.map((c) => c.id)).toEqual([2, 1]);
    expect(result.current.data![0].subcategories!.map((c) => c.id)).toEqual([6]);
  });

  it('picks up an admin change on refresh: a rename and a new image', async () => {
    list.mockResolvedValueOnce([cat({ name: 'Kitchen' })]).mockResolvedValueOnce([cat({ name: 'Modern Kitchen', imageUrl: 'https://res.cloudinary.com/demo/image/upload/v2/velora/categories/new.jpg' })]);
    const { result } = await renderHook(() => useCategories(), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.data?.[0].name).toBe('Kitchen'));
    await act(async () => {
      await result.current.refresh();
    });
    expect(result.current.data![0]).toMatchObject({ name: 'Modern Kitchen', imageUrl: expect.stringContaining('/v2/velora/categories/new.jpg') });
  });

  it('reports a failure without data so screens can show their error state', async () => {
    list.mockRejectedValue(new Error('down'));
    const { result } = await renderHook(() => useCategories(), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.data).toBeNull();
  });
});

describe('a service keeps the image the backend sent', () => {
  it('uses the exact category URL, even for a name the app has presentation data for', () => {
    expect(toService(cat({ name: 'Plumbing', serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: 'https://res.cloudinary.com/demo/image/upload/v9/x.jpg' })).image).toBe('https://res.cloudinary.com/demo/image/upload/v9/x.jpg');
  });
  it('has no image, not a borrowed one, when the backend sent none', () => {
    expect(toService(cat({ name: 'Plumbing', serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null })).image).toBe('');
  });
});
