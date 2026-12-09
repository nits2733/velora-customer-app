import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SearchBar } from '@/components/home/SearchBar';
import { RotatingPlaceholder } from '../RotatingPlaceholder';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const items = ['Try “modular kitchen”', 'Search “plumbing”', 'Search “electrical”'];

/** The hint is hidden from screen readers on purpose, so look for it including hidden elements. */
const hint = (text: string) => screen.queryByText(text, { includeHiddenElements: true });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('RotatingPlaceholder', () => {
  it('starts on the first hint and moves to the next one on its own', async () => {
    await render(<RotatingPlaceholder items={items} active />);
    expect(hint(items[0])).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(3200));
    expect(hint(items[1])).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(3200));
    expect(hint(items[2])).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(3200));
    expect(hint(items[0])).toBeTruthy();
  });

  it('stands still while paused', async () => {
    await render(<RotatingPlaceholder items={items} active={false} />);
    await act(async () => jest.advanceTimersByTime(10000));
    expect(hint(items[0])).toBeTruthy();
    expect(hint(items[1])).toBeNull();
  });
});

describe('SearchBar suggestions', () => {
  const bar = (value: string) => <SearchBar value={value} onChangeText={() => {}} suggestions={items} placeholder="Search services and ideas" />;

  it('shows the rotating hint in an empty field, with no static placeholder underneath', async () => {
    await render(bar(''));
    expect(hint(items[0])).toBeTruthy();
    expect(screen.getByLabelText('Search designs and services').props.placeholder).toBe('');
  });

  it('hides the hint once there is text, and while the field has focus', async () => {
    const { rerender } = await render(bar('plumbing'));
    expect(hint(items[0])).toBeNull();
    await rerender(bar(''));
    await fireEvent(screen.getByLabelText('Search designs and services'), 'focus');
    expect(hint(items[0])).toBeNull();
    expect(screen.getByLabelText('Search designs and services').props.placeholder).toBe('Search services and ideas');
  });

  it('keeps the plain placeholder when no suggestions are given', async () => {
    await render(<SearchBar value="" onChangeText={() => {}} placeholder="Search kitchens" />);
    expect(screen.getByLabelText('Search designs and services').props.placeholder).toBe('Search kitchens');
  });
});

describe('SearchBar filter button', () => {
  it('runs the screen’s own handler, so the sheet opens where you are', async () => {
    const { router } = jest.requireMock('expo-router');
    router.push.mockClear();
    const onFilterPress = jest.fn();
    await render(<SearchBar value="" onChangeText={() => {}} onFilterPress={onFilterPress} />);
    await fireEvent.press(screen.getByLabelText('Filters'));
    expect(onFilterPress).toHaveBeenCalledTimes(1);
    expect(router.push).not.toHaveBeenCalled();
  });
});
