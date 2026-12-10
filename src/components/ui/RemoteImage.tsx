import { Image, type ImageProps } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp } from 'react-native';
import { colors } from '@/theme';
import { optimizedImage } from '@/utils/cloudinary';

interface Props extends Omit<ImageProps, 'source' | 'style'> {
  /** The exact URL the backend sent. Empty or missing shows a plain placeholder, never another picture. */
  src: string | null | undefined;
  /** Rendered width in dp - used to request a right-sized image. */
  width: number;
  height?: number;
  style?: StyleProp<import('react-native').ImageStyle>;
}

/**
 * expo-image with disk+memory caching, fade-in and Cloudinary-optimized delivery. When the URL is missing or the
 * photo genuinely fails to load it shows the muted surface colour, so a card never shows an unrelated photo.
 */
export function RemoteImage({ src, width, height, style, onError, ...rest }: Props) {
  // Remember which URL failed, so a new URL for the same slot (an admin replaced the photo) is tried afresh.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return <View accessibilityElementsHidden style={[styles.base, style as StyleProp<import('react-native').ViewStyle>]} />;
  return (
    <Image
      {...rest}
      source={{ uri: optimizedImage(src, { width, height }) }}
      style={[styles.base, style]}
      contentFit="cover"
      transition={250}
      cachePolicy="memory-disk"
      recyclingKey={src}
      onError={(e) => {
        setFailedSrc(src);
        onError?.(e);
      }}
    />
  );
}

const styles = StyleSheet.create({ base: { backgroundColor: colors.surfaceMuted } });
