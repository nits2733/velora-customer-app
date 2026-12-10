import { fireEvent, render } from '@testing-library/react-native';
import { LoadMoreFooter } from '../LoadMoreFooter';

describe('LoadMoreFooter', () => {
  it('shows a See more button that loads the next page on press', async () => {
    const onLoadMore = jest.fn();
    const view = await render(<LoadMoreFooter loading={false} hasMore total={8} onLoadMore={onLoadMore} />);
    await fireEvent.press(view.getByLabelText('See more designs'));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('hides the button while a page loads', async () => {
    const view = await render(<LoadMoreFooter loading hasMore total={8} onLoadMore={jest.fn()} />);
    expect(view.queryByLabelText('See more designs')).toBeNull();
  });

  it('shows the end message when nothing is left', async () => {
    const view = await render(<LoadMoreFooter loading={false} hasMore={false} total={8} onLoadMore={jest.fn()} />);
    expect(view.getByText('You have seen all 8 designs')).toBeTruthy();
    expect(view.queryByLabelText('See more designs')).toBeNull();
  });
});
