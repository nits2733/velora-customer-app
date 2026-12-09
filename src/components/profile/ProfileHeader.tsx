import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/requests/ProfessionalLine';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter } from '@/theme';

interface Props {
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl: string | null;
  /** "Member since Mar 2025", already formatted; omitted when the date is unknown. */
  memberSince?: string | null;
  loading: boolean;
  onEdit: () => void;
}

const AVATAR = 80;
const RING = 3;

/** Who is signed in: a forest band with the photo resting on its edge, then name, contact lines and an Edit button on the band. */
export function ProfileHeader({ name, email, phone, avatarUrl, memberSince, loading, onEdit }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.band}>
        <Pressable style={styles.edit} onPress={onEdit} accessibilityRole="button" accessibilityLabel={strings.profile.edit}>
          <Feather name="edit-2" size={13} color={colors.forestDeep} />
          <AppText variant="captionStrong" color={colors.forestDeep}>
            {strings.profile.edit}
          </AppText>
        </Pressable>
      </View>
      <View style={styles.photo}>
        <Avatar name={name || email} url={avatarUrl} size={AVATAR} />
      </View>
      <View style={styles.body}>
        {loading ? (
          <Skeleton height={28} width="60%" />
        ) : (
          <AppText variant="h1" numberOfLines={2} accessibilityRole="header">
            {name}
          </AppText>
        )}
        {memberSince ? (
          <AppText variant="caption" color={colors.clay}>
            {memberSince}
          </AppText>
        ) : null}
        <View style={styles.lines}>
          <View style={styles.line}>
            <Feather name="mail" size={14} color={colors.inkSoft} accessibilityElementsHidden />
            <AppText variant="body" color={colors.inkSoft} numberOfLines={1} style={styles.lineText}>
              {email}
            </AppText>
          </View>
          {phone ? (
            <View style={styles.line}>
              <Feather name="phone" size={14} color={colors.inkSoft} accessibilityElementsHidden />
              <AppText variant="body" color={colors.inkSoft} style={styles.lineText}>
                {phone}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  band: { height: 60, backgroundColor: colors.forestDeep, alignItems: 'flex-end', padding: 12 },
  edit: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.mint },
  /** Pulled up so the photo overlaps the band, with a ring in the card colour. */
  photo: { marginTop: -(AVATAR / 2 + RING), marginLeft: 18, width: AVATAR + RING * 2, height: AVATAR + RING * 2, borderRadius: (AVATAR + RING * 2) / 2, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 16, gap: 2 },
  lines: { gap: 4, marginTop: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineText: { flex: 1 },
});
