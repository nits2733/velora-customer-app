import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { colors, radius, screenGutter } from '@/theme';

const HEIGHT = 340;

interface Props {
  images: string[];
  title: string;
  category: string;
  tagline: string;
}

/** Swipeable photo header with the service name over it. */
export function ServiceHeroGallery({ images, title, category, tagline }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={{ height: HEIGHT }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        scrollEventThrottle={32}
        accessibilityLabel={`${title} photos, ${images.length} in total`}
      >
        {images.map((src, i) => (
          <RemoteImage key={`${src}-${i}`} src={src} width={width} height={HEIGHT} style={{ width, height: HEIGHT }} />
        ))}
      </ScrollView>
      <LinearGradient colors={['rgba(8,24,16,0.45)', 'transparent']} style={styles.top} pointerEvents="none" />
      <LinearGradient colors={['transparent', 'rgba(8,24,16,0.78)']} style={styles.bottom} pointerEvents="none" />
      <Pressable
        style={[styles.back, { top: insets.top + 8 }]}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/services'))}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Feather name="arrow-left" size={20} color={colors.ink} />
      </Pressable>
      <View style={styles.copy} pointerEvents="none">
        <AppText variant="eyebrow" color={colors.peach}>
          {category}
        </AppText>
        <AppText variant="h1" color={colors.white} accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="body" color="rgba(255,255,255,0.9)" numberOfLines={2}>
          {tagline}
        </AppText>
        {images.length > 1 ? (
          <View style={styles.dots}>
            {images.map((_, i) => (
              <View key={i} style={[styles.dot, i === index && styles.dotOn]} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, height: 110 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 210 },
  back: {
    position: 'absolute',
    left: screenGutter,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { position: 'absolute', left: screenGutter, right: screenGutter, bottom: 18, gap: 4 },
  dots: { flexDirection: 'row', gap: 6, marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotOn: { width: 18, backgroundColor: colors.white },
});
