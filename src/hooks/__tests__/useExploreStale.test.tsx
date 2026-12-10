import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ApiError } from '@/services/apiClient';
import { exploreService } from '@/services/exploreService';
import { queryWrapper } from '@/testing/queryWrapper';
import { useExplore } from '../useExplore';

jest.mock('expo-network', () => ({ getNetworkStateAsync: jest.fn(() => Promise.resolve({ isConnected: true })), addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })) }));
jest.mock('@/services/exploreService', () => ({ EXPLORE_PAGE_SIZE: 20, exploreService: { list: jest.fn(), styles: jest.fn(() => Promise.resolve([])) } }));

const list = exploreService.list as jest.Mock;
const row = (id: number, title: string) => ({ id, title, summary: null, categoryId: 1, categoryName: 'Kitchen', coverImageUrl: 'https://res.cloudinary.com/x/image/upload/v1/a.jpg', coverAspectRatio: 1.5, badge: null, styleTags: [], imageCount: 1, priceEstimate: null, createdAt: null });
const page = (content: unknown[]) => ({ content, page: 0, totalElements: content.length, last: true });

describe('useExplore gallery', () => {
  it('is exactly the published designs; an unpublish shows on refresh and nothing bundled replaces it', async () => {
    list.mockResolvedValue(page([row(1, 'A'), row(2, 'B')]));
    const { result } = await renderHook(() => useExplore([]), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.gallery.map((c) => c.key)).toEqual(['api-1', 'api-2']));
    list.mockResolvedValue(page([row(1, 'A')]));
    await act(async () => result.current.library.refresh());
    await waitFor(() => expect(result.current.gallery.map((c) => c.key)).toEqual(['api-1']));
    list.mockResolvedValue(page([]));
    await act(async () => result.current.library.refresh());
    await waitFor(() => expect(result.current.gallery).toEqual([]));
    expect(result.current.library.failed).toBe(false);
  });

  it('keeps the last fetched designs when a refresh fails', async () => {
    list.mockResolvedValue(page([row(1, 'A')]));
    const { result } = await renderHook(() => useExplore([]), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.gallery).toHaveLength(1));
    list.mockRejectedValue(new ApiError('down', 0));
    await act(async () => result.current.library.refresh());
    expect(result.current.gallery.map((c) => c.key)).toEqual(['api-1']);
    expect(result.current.library.failed).toBe(false);
  });

  it('is empty, and failed, when nothing was ever fetched', async () => {
    list.mockRejectedValue(new ApiError('down', 0));
    const { result } = await renderHook(() => useExplore([]), { wrapper: queryWrapper() });
    await waitFor(() => expect(result.current.library.failed).toBe(true));
    expect(result.current.gallery).toEqual([]);
  });
});
