import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { servicesHeroImage, servicesIntro } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

const WIDE = 720;

/** Short hero: one line of promise, a search slot and one large interior photo. Side by side on wide screens. */
export function ServicesHero({ search }: { search: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const inner = Math.min(width, 1100) - screenGutter * 2;
  const imgW = wide ? Math.floor((inner - 24) / 2) : inner;
  const imgH = wide ? 360 : Math.round(imgW * 0.62);
  return (
    <View style={[styles.wrap, wide && styles.wide]}>
      <View style={[styles.text, wide && { flex: 1 }]}>
        <AppText variant="eyebrow" color={colors.clay}>
          {servicesIntro.eyebrow}
        </AppText>
        <AppText variant="display" accessibilityRole="header" style={styles.title}>
          {servicesIntro.title}
        </AppText>
        <AppText variant="body" color={colors.inkSoft}>
          {servicesIntro.body}
        </AppText>
        <View style={styles.search}>{search}</View>
      </View>
      <View style={[styles.image, { width: imgW, height: imgH }]}>
        <RemoteImage src={servicesHeroImage} width={imgW} height={imgH} style={StyleSheet.absoluteFill} />
        <View style={styles.caption}>
          <AppText variant="captionStrong" color={colors.forestDeep}>
            {servicesIntro.caption}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20, paddingHorizontal: screenGutter },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 24, alignSelf: 'center', maxWidth: 1100, width: '100%' },
  text: { gap: 10 },
  title: { fontSize: 32, lineHeight: 40 },
  /** The search bar and chips carry their own gutters, so cancel the hero's. */
  search: { marginHorizontal: -screenGutter, gap: 10, marginTop: 6 },
  image: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.surfaceMuted, justifyContent: 'flex-end' },
  caption: { margin: 12, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.94)' },
});
