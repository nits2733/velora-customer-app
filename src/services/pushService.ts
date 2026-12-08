import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { request } from './apiClient';

let registeredToken: string | null = null;

function projectId(): string | undefined {
  const fromConfig = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
  return fromConfig ?? Constants.easConfig?.projectId;
}

/**
 * Asks for permission and gives the backend this phone's push token. Does nothing on web, simulators, when the
 * customer says no, or until the app is linked to an EAS project; never throws, since push is optional.
 */
export const pushService = {
  async register(): Promise<void> {
    try {
      if (Platform.OS === 'web' || !Device.isDevice) return;
      const id = projectId();
      if (!id) return;

      let { status } = await Notifications.getPermissionsAsync();
      if (status === 'undetermined') ({ status } = await Notifications.requestPermissionsAsync());
      if (status !== 'granted') return;

      const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: id });
      await request<void>('/api/notifications/devices', {
        method: 'POST',
        body: { token, platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID' },
      });
      registeredToken = token;
    } catch {
      // Push is a convenience; the inbox still works without it.
    }
  },

  /** Call before signing out, while the access token is still valid, so the next user on this phone gets nothing. */
  async unregister(): Promise<void> {
    const token = registeredToken;
    if (!token) return;
    registeredToken = null;
    await request<void>('/api/notifications/devices', { method: 'DELETE', body: { token } }).catch(() => {});
  },
};
