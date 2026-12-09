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

/** Who is signed in: photo, name, contact lines and a quiet Edit button. Only fields the account really has are shown. */
export function ProfileHeader({ name, email, phone, avatarUrl, memberSince, loading, onEdit }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar name={name || email} url={avatarUrl} size={72} />
        <View style={styles.copy}>
          {loading ? (
            <Skeleton height={26} width="70%" />
          ) : (
            <AppText variant="h1" numberOfLines={2} accessibilityRole="header">
              {name}
            </AppText>
          )}
          {memberSince ? (
            <AppText variant="eyebrow" color={colors.clay}>
              {memberSince.toUpperCase()}
            </AppText>
          ) : null}
        </View>
      </View>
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
      <Pressable style={styles.edit} onPress={onEdit} accessibilityRole="button" accessibilityLabel={strings.profile.edit}>
        <Feather name="edit-2" size={14} color={colors.forest} />
        <AppText variant="captionStrong" color={colors.forest}>
          {strings.profile.edit}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, padding: 18, gap: 14, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  top: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  copy: { flex: 1, gap: 4 },
  lines: { gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineText: { flex: 1 },
  edit: { alignSelf: 'flex-start', minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.forestSoft },
});
