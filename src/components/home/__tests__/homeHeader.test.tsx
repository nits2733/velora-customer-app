import { render, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { HomeHeader } from '../HomeHeader';
import { StatusBarScrim } from '@/components/motion/HeaderMotion';

jest.mock('@/components/layout/TopBar', () => ({ TopBar: () => null }));

function Scrim({ height }: { height: number }) {
  const y = useSharedValue(0);
  return (
    <View testID="holder">
      <StatusBarScrim scrollY={y} height={height} />
    </View>
  );
}

describe('Home header', () => {
  it('greets the customer by first name and keeps the tagline', async () => {
    await render(<HomeHeader firstName="Nitish" />);
    expect(screen.getByText(/Nitish/)).toBeTruthy();
    expect(screen.getByText(/craft your sanctuary/)).toBeTruthy();
  });

  it('draws the status-bar strip only when the phone has an inset to cover', async () => {
    const { rerender } = await render(<Scrim height={0} />);
    expect(screen.getByTestId('holder').children).toHaveLength(0);
    await rerender(<Scrim height={44} />);
    expect(screen.getByTestId('holder').children).toHaveLength(1);
  });
});
