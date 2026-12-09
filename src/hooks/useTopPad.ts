import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Native devices report the real status-bar / notch inset; web reports 0, so it gets a floor. */
const WEB_TOP_FLOOR = 16;
/** A phone-sized browser window (or device emulation) is previewing a phone, so leave status-bar room like one. */
const WEB_PHONE_FLOOR = 40;
const PHONE_MAX_WIDTH = 500;

/** Top padding that clears the status bar / cutout, plus breathing room. */
export function useTopPad(extra = 8) {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const floor = Platform.OS !== 'web' ? 0 : width <= PHONE_MAX_WIDTH ? WEB_PHONE_FLOOR : WEB_TOP_FLOOR;
  return Math.max(top, floor) + extra;
}
