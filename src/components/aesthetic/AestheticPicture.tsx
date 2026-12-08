import { StyleSheet, View } from 'react-native';
import { PaletteBands } from '@/components/serviceDetail/Swatches';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { Aesthetic } from '@/content/aesthetics';

/** The picture for an aesthetic: its photograph, or its palette when it has none. Every place that pictures a style uses this. */
export function AestheticPicture({ aesthetic, width, height }: { aesthetic: Pick<Aesthetic, 'image' | 'palette'>; width: number; height: number }) {
  return aesthetic.image ? (
    <View style={{ width: '100%', height }}>
      <RemoteImage src={aesthetic.image} width={width} contentPosition={{ top: 0 }} style={StyleSheet.absoluteFill} />
    </View>
  ) : (
    <PaletteBands colours={aesthetic.palette} height={height} />
  );
}
