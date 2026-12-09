import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useMemo, useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ProfileGuest } from '@/components/guest/ProfileGuest';
import { PageHeader } from '@/components/layout/PageHeader';
import { useTabBarSpace } from '@/components/layout/FloatingTabBar';
import { ActivityTiles } from '@/components/profile/ActivityTiles';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { SettingsGroup, SettingsRow } from '@/components/profile/SettingsRow';
import { ConfirmSheet } from '@/components/requests/ConfirmSheet';
import { RequestsError } from '@/components/requests/states';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { legalLinks } from '@/config/links';
import { supportConfig } from '@/config/support';
import { strings } from '@/content/strings';
import { useProfile, useUnreadCount } from '@/hooks/useAccount';
import { useFavorites } from '@/hooks/useFavorites';
import { useIsOffline, usePinnedRequests, useRequestCounts } from '@/hooks/useRequests';
import { useSupport } from '@/hooks/useSupport';
import { useSession } from '@/session/useSession';
import { colors, radius, screenGutter } from '@/theme';
import { track } from '@/utils/analytics';
import { formatMonthYear } from '@/utils/format';
import { actionNeededOnly, tabCounts } from '@/utils/requestState';

type Sheet = 'logout' | 'delete' | null;

const open = (url: string) => Linking.openURL(url).catch(() => {});

export default function ProfileScreen() {
  const session = useSession();
  const tabBarSpace = useTabBarSpace();
  const support = useSupport();
  const offline = useIsOffline();
  const t = strings.profile;
  const signedIn = session.status === 'signedIn';

  const profile = useProfile(signedIn);
  const counts = useRequestCounts(signedIn);
  const unread = useUnreadCount(signedIn);
  const pinnedQuery = usePinnedRequests(signedIn);
  const saved = useFavorites();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const totals = useMemo(() => (counts.data ? tabCounts(counts.data.byStatus) : null), [counts.data]);
  const completed = counts.data?.byStatus.COMPLETED ?? null;
  const toReview = useMemo(() => actionNeededOnly(pinnedQuery.data?.content ?? []).length, [pinnedQuery.data]);
  const version = Constants.expoConfig?.version ?? '';
  const supportHours = supportConfig.hours;

  const refresh = async () => {
    setRefreshing(true);
    await Promise.allSettled([profile.refetch(), counts.refetch(), unread.refetch(), pinnedQuery.refetch()]);
    setRefreshing(false);
  };

  const logOut = async () => {
    setBusy(true);
    track({ name: 'auth_signed_out' });
    await session.signOut();
    setBusy(false);
    setSheet(null);
    router.replace('/');
  };

  const requestDeletion = () => {
    // The backend has no deletion endpoint yet, so the request goes to support, with the account ID only.
    track({ name: 'account_deletion_requested' });
    support.open('delete_account', strings.deleteAccount.message(session.user?.id ?? 0));
    setSheet(null);
  };

  if (session.status === 'loading') {
    return (
      <View style={styles.root}>
        <PageHeader title={t.title} />
        <View style={styles.guest}>
          <Skeleton height={120} r={radius.lg} />
          <Skeleton height={80} r={radius.lg} />
        </View>
      </View>
    );
  }

  if (!signedIn) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: tabBarSpace + 28, gap: 16, flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <PageHeader title={t.title} />
        <ProfileGuest />
      </ScrollView>
    );
  }

  const user = profile.data;
  const name = user?.fullName || session.user?.fullName || '';
  const email = user?.email ?? session.user?.email ?? '';
  const since = user?.createdAt ? formatMonthYear(user.createdAt) : '';
  const goRequests = (tab?: 'active' | 'past') => router.push(tab ? { pathname: '/requests', params: { tab, t: String(Date.now()) } } : '/requests');

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: tabBarSpace + 40, gap: 18 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.forest} />}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader title={t.title} />

        {profile.isError && !user ? (
          <RequestsError offline={offline} onRetry={refresh} />
        ) : (
          <ProfileHeader
            name={name}
            email={email}
            phone={user?.phone}
            avatarUrl={user?.avatarUrl ?? null}
            memberSince={since ? t.memberSince(since) : null}
            loading={profile.isPending}
            onEdit={() => router.push('/edit-profile')}
          />
        )}

        <ActivityTiles active={totals ? totals.active : null} completed={completed} saved={saved.count} toReview={toReview} onOpenRequests={goRequests} onOpenSaved={() => router.push('/saved')} />

        <SettingsGroup title={t.groups.activity}>
          <SettingsRow icon="clipboard" label={t.rows.requests} onPress={() => goRequests()} />
          <SettingsRow icon="heart" label={strings.saved.row} value={saved.count ? String(saved.count) : undefined} onPress={() => router.push('/saved')} />
          <SettingsRow
            icon="bell"
            label={t.rows.notifications}
            value={unread.data ? t.unread(unread.data) : undefined}
            onPress={() => router.push('/notifications')}
          />
        </SettingsGroup>

        <SettingsGroup title={t.groups.account}>
          <SettingsRow icon="lock" label={t.rows.password} onPress={() => router.push('/change-password')} />
        </SettingsGroup>

        <View style={styles.helpGroup}>
          <SettingsGroup title={t.groups.help}>
            <SettingsRow icon="life-buoy" label={t.rows.help} onPress={() => support.open('profile_row')} />
            <SettingsRow icon="help-circle" label={t.rows.faq} onPress={() => router.push('/faq')} />
            {legalLinks.privacy ? <SettingsRow icon="shield" label={t.rows.privacy} onPress={() => open(legalLinks.privacy!)} /> : null}
            {legalLinks.terms ? <SettingsRow icon="file-text" label={t.rows.terms} onPress={() => open(legalLinks.terms!)} /> : null}
          </SettingsGroup>
          {supportHours ? (
            <AppText variant="caption" color={colors.inkSoft} style={styles.hours}>
              {strings.detail.supportHours(supportHours)}
            </AppText>
          ) : null}
        </View>

        <SettingsGroup>
          <SettingsRow icon="log-out" label={t.rows.logout} destructive onPress={() => setSheet('logout')} />
        </SettingsGroup>

        <Pressable style={styles.deleteLink} onPress={() => setSheet('delete')} accessibilityRole="button" accessibilityLabel={t.rows.delete}>
          <AppText variant="caption" color={colors.inkSoft}>
            {t.rows.delete}
          </AppText>
        </Pressable>

        {version ? (
          <AppText variant="caption" color={colors.inkSoft} style={styles.version}>
            {t.version(version)}
          </AppText>
        ) : null}
      </ScrollView>

      <ConfirmSheet
        visible={sheet === 'logout'}
        title={t.logoutConfirm.title}
        body={t.logoutConfirm.body}
        confirmLabel={t.logoutConfirm.confirm}
        dismissLabel={t.logoutConfirm.keep}
        busy={busy}
        onClose={() => setSheet(null)}
        onConfirm={logOut}
      />
      <ConfirmSheet
        visible={sheet === 'delete'}
        title={strings.deleteAccount.title}
        body={strings.deleteAccount.body}
        confirmLabel={strings.deleteAccount.confirm}
        dismissLabel={strings.deleteAccount.keep}
        destructive
        onClose={() => setSheet(null)}
        onConfirm={requestDeletion}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  guest: { marginTop: 16, gap: 12 },
  helpGroup: { gap: 8 },
  hours: { marginHorizontal: screenGutter + 4 },
  version: { textAlign: 'center' },
  deleteLink: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
