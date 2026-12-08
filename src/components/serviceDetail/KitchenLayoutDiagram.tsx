import Svg, { Rect } from 'react-native-svg';
import { colors } from '@/theme';

/** Counter rectangles for each layout, on a 64 x 48 plan of the room. Doors and windows are left out on purpose. */
const COUNTERS: Record<string, [number, number, number, number][]> = {
  straight: [[6, 6, 52, 9]],
  l: [
    [6, 6, 52, 9],
    [6, 6, 9, 36],
  ],
  u: [
    [6, 6, 52, 9],
    [6, 6, 9, 36],
    [49, 6, 9, 36],
  ],
  parallel: [
    [6, 6, 52, 9],
    [6, 33, 52, 9],
  ],
  island: [
    [6, 6, 52, 9],
    [18, 26, 28, 9],
  ],
};

export const hasLayoutDiagram = (id: string | undefined): id is string => !!id && id in COUNTERS;

/** A small floor plan of a kitchen layout: the room outline with the counters filled in. */
export function KitchenLayoutDiagram({ layout, active, width = 112 }: { layout: string; active?: boolean; width?: number }) {
  const counters = COUNTERS[layout] ?? [];
  const height = (width * 48) / 64;
  const fill = active ? colors.forest : colors.inkSoft;
  return (
    <Svg width={width} height={height} viewBox="0 0 64 48" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect x={2} y={2} width={60} height={44} rx={3} fill={colors.white} stroke={colors.border} strokeWidth={1.5} />
      {counters.map(([x, y, w, h]) => (
        <Rect key={`${x}-${y}-${w}-${h}`} x={x} y={y} width={w} height={h} rx={1.5} fill={fill} opacity={0.85} />
      ))}
    </Svg>
  );
}
