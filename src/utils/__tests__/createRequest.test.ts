import { ApiError } from '@/services/apiClient';
import type { NewRequest } from '@/services/requests';
import { createWithDesignFallback } from '../createRequest';

const input: NewRequest = { requestType: 'INDIVIDUAL_SERVICE', categoryId: 1, scheduledAt: '2030-01-01T10:00:00Z', portfolioItemId: 12 };

describe('createWithDesignFallback', () => {
  it('sends the design with the request', async () => {
    const send = jest.fn().mockResolvedValue({ id: 5 });
    await expect(createWithDesignFallback(send, input)).resolves.toEqual({ id: 5 });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(input);
  });

  it('sends the request once more without the design when it was unpublished (404)', async () => {
    const send = jest.fn().mockRejectedValueOnce(new ApiError('Not found', 404)).mockResolvedValueOnce({ id: 6 });
    await expect(createWithDesignFallback(send, input)).resolves.toEqual({ id: 6 });
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][0]).not.toHaveProperty('portfolioItemId');
    expect(send.mock.calls[1][0]).toMatchObject({ categoryId: 1 });
  });

  it('does not retry other failures', async () => {
    const send = jest.fn().mockRejectedValue(new ApiError('This service is not available right now', 400));
    await expect(createWithDesignFallback(send, input)).rejects.toThrow('not available');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('does not retry a 404 when no design was attached', async () => {
    const send = jest.fn().mockRejectedValue(new ApiError('Not found', 404));
    const { portfolioItemId: _unused, ...plain } = input;
    await expect(createWithDesignFallback(send, plain)).rejects.toBeInstanceOf(ApiError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('gives up if the second attempt fails too', async () => {
    const send = jest.fn().mockRejectedValueOnce(new ApiError('Not found', 404)).mockRejectedValueOnce(new ApiError('boom', 500));
    await expect(createWithDesignFallback(send, input)).rejects.toThrow('boom');
    expect(send).toHaveBeenCalledTimes(2);
  });
});
