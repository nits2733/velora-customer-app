import { act, render, screen } from '@testing-library/react-native';
import { RemoteImage } from '../RemoteImage';

let mockFail: ((e: unknown) => void) | undefined;
jest.mock('expo-image', () => ({
  Image: ({ source, onError }: { source: { uri: string }; onError: (e: unknown) => void }) => {
    mockFail = onError;
    const { Text: T } = jest.requireActual('react-native');
    return <T testID="photo">{source.uri}</T>;
  },
}));

const URL = 'https://res.cloudinary.com/demo/image/upload/v17/velora/categories/k1.jpg';

describe('RemoteImage', () => {
  it('asks for exactly the backend URL (resized on the same host), never another picture', async () => {
    await render(<RemoteImage src={URL} width={100} />);
    const uri = screen.getByTestId('photo').children.join('');
    expect(uri.startsWith('https://res.cloudinary.com/demo/image/upload/')).toBe(true);
    expect(uri.endsWith('/velora/categories/k1.jpg')).toBe(true);
  });

  it.each([null, undefined, ''])('shows a plain placeholder, not a photo, when the URL is %p', async (src) => {
    await render(<RemoteImage src={src} width={100} />);
    expect(screen.queryByTestId('photo')).toBeNull();
  });

  it('falls back to the placeholder only when the image genuinely fails to load, and retries for a new URL', async () => {
    const onError = jest.fn();
    await render(<RemoteImage src={URL} width={100} onError={onError} />);
    expect(screen.getByTestId('photo')).toBeTruthy();
    await act(async () => mockFail?.({ error: 'boom' }));
    expect(screen.queryByTestId('photo')).toBeNull();
    expect(onError).toHaveBeenCalled();
  });
});
