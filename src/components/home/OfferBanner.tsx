import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Nudge, Shimmer } from '@/components/motion/HeaderMotion';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { offer as fallback } from '@/content/home';
import { useCategories } from '@/hooks/useCategories';
import { useActiveOffer } from '@/hooks/useOffers';
import { colors, radius, screenGutter } from '@/theme';
import { offerPrice } from '@/utils/offerPrice';
import { offerRoute } from '@/utils/offerTarget';

/** Deep forest at the top left easing to a soft sage at the bottom right, so the card has depth rather than one flat green. */
const GRADIENT = [colors.forestDeep, colors.forest, '#6F9380'] as const;
const GRADIENT_AT = [0, 0.55, 1] as const;

/** "SEASON SPECIAL · 100% Escrow Protected" reads as a badge plus a side note; with no separator it is all badge. */
export function splitEyebrow(eyebrow: string | null): { badge: string | null; note: string | null } {
  if (!eyebrow) return { badge: null, note: null };
  const [badge, ...rest] = eyebrow.split('·');
  return { badge: badge.trim() || null, note: rest.join('·').trim() || null };
}

/**
 * The admin's first live offer from `/api/offers/active`, as a feature card. With none (nothing published, loading,
 * or a failed request with nothing cached) it shows the plain "Get started" pointer to the Services tab, which makes
 * no offer, price or deadline claim. Optional parts (badge, note, picture, button text) are left out when missing,
 * and nothing is parsed out of the text: any price is shown exactly as the admin wrote it.
 */
export function OfferBanner() {
  const { width } = useWindowDimensions();
  const live = useActiveOffer();
  const categories = useCategories();

  const route = live ? offerRoute(live, categories.data) : '/services';
  const subtitle = live?.subtitle ?? null;
  const cta = live?.ctaLabel ?? null;
  const image = live?.imageUrl ?? null;
  const price = live ? offerPrice(live) : null;
  const { badge, note } = splitEyebrow(live ? live.eyebrow : fallback.eyebrow);
  const title = live ? live.title : fallback.title;

  return (
    <Pressable
      onPress={route ? () => router.push(route) : undefined}
      disabled={!route}
      accessibilityRole={route ? 'button' : undefined}
      accessibilityLabel={[badge, note, title, subtitle, price && `${price.label ?? ''} ${price.price}`.trim(), price?.footnote, cta].filter(Boolean).join('. ')}
      style={styles.outer}
    >
      <LinearGradient colors={GRADIENT} locations={GRADIENT_AT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View pointerEvents="none" style={styles.discOuter} />
        <View pointerEvents="none" style={styles.discInner} />
        {live ? (
          <>
            {image ? (
              <>
                <RemoteImage src={image} width={width} style={styles.bgImage} />
                <LinearGradient colors={[colors.forestDeep, `${colors.forestDeep}E6`, `${colors.forestDeep}33`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              </>
            ) : null}
            {badge || note ? (
              <View style={styles.tagRow}>
                {badge ? (
                  <View style={styles.badge}>
                    <Feather name="tag" size={12} color={colors.clay} />
                    <AppText variant="eyebrow" color={colors.clay} style={styles.badgeText}>
                      {badge}
                    </AppText>
                  </View>
                ) : null}
                {note ? (
                  <AppText variant="captionStrong" color={colors.mint} numberOfLines={1} style={styles.note}>
                    {note}
                  </AppText>
                ) : null}
              </View>
            ) : null}
            <AppText variant="h2" color={colors.white} numberOfLines={2}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="caption" color="rgba(255,255,255,0.82)" numberOfLines={3}>
                {subtitle}
              </AppText>
            ) : null}
            {price || cta || route ? (
              <View style={styles.footer}>
                {price ? (
                  <View style={styles.priceBlock}>
                    {price.original ? (
                      <AppText variant="captionStrong" color={colors.mint} style={styles.struck}>
                        {price.original}
                      </AppText>
                    ) : null}
                    <View style={styles.priceRow}>
                      <AppText variant="h2" color={colors.white}>
                        {price.price}
                      </AppText>
                      {price.label ? (
                        <AppText variant="captionStrong" color={colors.white}>
                          {price.label}
                        </AppText>
                      ) : null}
                    </View>
                    {price.footnote ? (
                      <AppText variant="caption" color={colors.mint} numberOfLines={2}>
                        {price.footnote}
                      </AppText>
                    ) : null}
                  </View>
                ) : null}
                <View style={styles.cta}>
                  {cta ? (
                    <AppText variant="bodyStrong" color={colors.white}>
                      {cta}
                    </AppText>
                  ) : null}
                  <Nudge>
                    <Feather name={cta ? 'zap' : 'arrow-right'} size={15} color={colors.white} />
                  </Nudge>
                </View>
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.plain}>
            <View style={styles.iconWrap}>
              <Feather name="user-check" size={16} color={colors.clay} />
            </View>
            <View style={styles.copy}>
              {badge ? (
                <AppText variant="eyebrow" color={colors.mint} style={styles.badgeText}>
                  {badge}
                </AppText>
              ) : null}
              <AppText variant="bodyStrong" color={colors.white}>
                {title}
              </AppText>
            </View>
            <Nudge>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </Nudge>
          </View>
        )}
        <Shimmer width={width - screenGutter * 2} />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { marginHorizontal: screenGutter },
  card: { gap: 8, padding: 16, borderRadius: radius.xl, overflow: 'hidden' },
  bgImage: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  discOuter: { position: 'absolute', right: -56, bottom: -64, width: 190, height: 190, borderRadius: 95, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.16)' },
  discInner: { position: 'absolute', right: -26, bottom: -34, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.1)' },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: colors.peach },
  badgeText: { fontSize: 10 },
  note: { flexShrink: 1 },
  footer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  priceBlock: { flex: 1, gap: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  struck: { textDecorationLine: 'line-through' },
  cta: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 11, borderRadius: radius.lg, backgroundColor: colors.clay },
  plain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
});
