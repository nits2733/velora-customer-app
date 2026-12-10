import { ApiError } from '@/services/apiClient';
import type { NewRequest } from '@/services/requests';

/**
 * Sends a request. If the design from the live library the customer liked was taken down in the meantime the server
 * answers 404; the request itself is still good, so it is sent once more without the design instead of failing.
 */
export async function createWithDesignFallback<T>(send: (input: NewRequest) => Promise<T>, input: NewRequest): Promise<T> {
  try {
    return await send(input);
  } catch (error) {
    if (input.portfolioItemId !== undefined && error instanceof ApiError && error.status === 404) {
      const { portfolioItemId: _dropped, ...without } = input;
      return send(without);
    }
    throw error;
  }
}
