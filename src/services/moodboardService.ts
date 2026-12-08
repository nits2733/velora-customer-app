import { request } from './apiClient';
import { cleanItems, type Boards } from '@/utils/moodboard';

interface BoardDto {
  key?: string;
  items?: string[];
}

/** The signed-in customer's moodboards, kept on the account so they survive a reinstall or a new phone. */
export const moodboardService = {
  async list(): Promise<Boards> {
    const dto = await request<{ moodboards?: BoardDto[] }>('/api/moodboards');
    const boards: Boards = {};
    for (const board of dto.moodboards ?? []) {
      if (board.key) boards[board.key] = board.items ?? [];
    }
    return boards;
  },

  /** Makes the board hold exactly these items. Repeating the same call changes nothing. */
  async replace(key: string, items: readonly string[]): Promise<void> {
    await request<BoardDto>(`/api/moodboards/${encodeURIComponent(key)}`, { method: 'PUT', body: { items: cleanItems(items) } });
  },
};
