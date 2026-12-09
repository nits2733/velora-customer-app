import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { ResolvedPromo } from '@/hooks/useServices';
import { colors, radius, screenGutter } from '@/theme';
import { useTileWidth } from './ServiceTile';

interface Props {
  promos: ResolvedPromo[];
  /** Live service names, so the "includes" tags only name services that exist. */
  live: string[];
  onOpen: (promo: ResolvedPromo) => void;
  onStart: () => void;
}

/** Editorial project cards: one large card for the full renovation, smaller ones for the focused projects. */
/** Service names a project brings together, limited to those in the live catalogue, with the catalogue's own spelling. */
const tagsFor = (p: ResolvedPromo, live: string[]) => p.includes.flatMap((k) => live.filter((n) => n.toLowerCase() === k));

export function ProjectCards({ promos, live, onOpen, onStart }: Props) {
  const { inner } = useTileWidth();
  const [lead, ...rest] = promos;
  const small = Math.floor((inner - 12) / 2);
  const leadH = Math.round((inner * 9) / 16);
  const smallH = Math.round((small * 3) / 4);
  if (!lead) return null;
  return (
    <View style={styles.wrap}>
      <View style={styles.lead}>
        <Pressable onPress={() => onOpen(lead)} haptic accessibilityRole="button" accessibilityLabel={`${lead.title}. ${lead.promise}`}>
          <RemoteImage src={lead.image} width={inner} height={leadH} style={{ width: inner, height: leadH }} />
        </Pressable>
        <View style={styles.leadBody}>
          <AppText variant="eyebrow" color={colors.clay}>
            COMPLETE PROJECT
          </AppText>
          <AppText variant="h2">{lead.title}</AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {lead.promise}
          </AppText>
          {tagsFor(lead, live).length ? (
            <View style={styles.tags}>
              {tagsFor(lead, live).map((n) => (
                <View key={n} style={styles.tag}>
                  <AppText variant="caption" color={colors.forestDeep}>
                    {n}
                  </AppText>
                </View>
              ))}
            </View>
          ) : null}
          <Button label="Start a Home Project" onPress={onStart} right={<Feather name="arrow-right" size={16} color={colors.white} />} />
        </View>
      </View>
      {rest.length ? (
        <View style={styles.row}>
          {rest.map((p) => (
            <Pressable
              key={p.id}
              style={[styles.card, { width: small }]}
              haptic
              onPress={() => onOpen(p)}
              accessibilityRole="button"
              accessibilityLabel={`${p.title}. ${p.promise}`}
            >
              <RemoteImage src={p.image} width={small} height={smallH} style={{ width: small, height: smallH }} />
              <View style={styles.body}>
                <AppText variant="h3" numberOfLines={1}>
                  {p.title}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={3}>
                  {p.promise}
                </AppText>
                <View style={styles.tags}>
                  {tagsFor(p, live).map((n) => (
                    <View key={n} style={styles.tag}>
                      <AppText variant="caption" color={colors.forestDeep}>
                        {n}
                      </AppText>
                    </View>
                  ))}
                </View>
                <View style={styles.go}>
                  <AppText variant="captionStrong" color={colors.forest}>
                    Explore project
                  </AppText>
                  <Feather name="arrow-right" size={13} color={colors.forest} />
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, marginHorizontal: screenGutter, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  lead: { borderRadius: radius.xl, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  leadBody: { padding: 16, gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 4 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.sm, backgroundColor: colors.forestSoft },
  row: { flexDirection: 'row', gap: 12 },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  body: { padding: 12, gap: 3 },
  go: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, minHeight: 28 },
});
