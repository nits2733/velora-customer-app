import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { SettingsGroup, SettingsRow } from '@/components/profile/SettingsRow';
import { AppText } from '@/components/ui/AppText';
import { legalLinks } from '@/config/links';
import { strings } from '@/content/strings';
import { useFavorites } from '@/hooks/useFavorites';
import { useSupport } from '@/hooks/useSupport';
import { colors } from '@/theme';
import { track } from '@/utils/analytics';
import { HeroIllustration } from './HeroIllustration';
import { HowItWorksRow } from './HowItWorksRow';
import { SignedOutHero } from './SignedOutHero';

const open = (url: string) => Linking.openURL(url).catch(() => {});

/**
 * The Profile tab for someone who is not logged in. Everything account-specific (stats, notifications,
 * edit, delete, log out) is left out; what remains is what a visitor can use: browse, get help, and read the legal pages.
 */
export function ProfileGuest() {
  const g = strings.guest;
  const support = useSupport();
  const saved = useFavorites();
  const version = Constants.expoConfig?.version ?? '';

  useEffect(() => {
    track({ name: 'signed_out_profile_viewed' });
  }, []);

  return (
    <SignedOutHero source="profile" next="/profile" card dark actionsFirst visual={<HeroIllustration size={96} />} headline={g.profile.headline} support={g.profile.support}>
      <HowItWorksRow onOpen={() => track({ name: 'browse_services_tapped', source: 'profile' })} />
      <SettingsGroup>
        <SettingsRow
          icon="grid"
          label={g.browseServices}
          onPress={() => {
            track({ name: 'browse_services_tapped', source: 'profile' });
            router.push('/services');
          }}
        />
        <SettingsRow icon="heart" label={strings.saved.row} value={saved.count ? String(saved.count) : undefined} onPress={() => router.push('/saved')} />
        <SettingsRow icon="compass" label={g.browseIdeas} onPress={() => router.push('/explore')} />
        <SettingsRow icon="life-buoy" label={g.rows.help} onPress={() => support.open('profile_guest')} />
        {legalLinks.privacy ? <SettingsRow icon="shield" label={g.rows.privacy} onPress={() => open(legalLinks.privacy!)} /> : null}
        {legalLinks.terms ? <SettingsRow icon="file-text" label={g.rows.terms} onPress={() => open(legalLinks.terms!)} /> : null}
      </SettingsGroup>
      {version ? (
        <AppText variant="caption" color={colors.inkSoft} style={styles.version}>
          {strings.profile.version(version)}
        </AppText>
      ) : null}
    </SignedOutHero>
  );
}

const styles = StyleSheet.create({
  version: { textAlign: 'center' },
});
