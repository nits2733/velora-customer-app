import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { ApiError, request } from './apiClient';

const MAX_WIDTH = 1600;
const JPEG_QUALITY = 0.75;
export const MAX_PHOTOS = 6;
export const MAX_FLOOR_PLANS = 2;

export type PhotoPick = { status: 'picked'; uris: string[] } | { status: 'cancelled' } | { status: 'denied' };

/** Asks for photo access (not needed on web) and lets the customer choose several photos or floor plans. */
export async function pickPhotos(remaining: number): Promise<PhotoPick> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return { status: 'denied' };
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: remaining,
    quality: 1,
  });
  if (result.canceled || !result.assets.length) return { status: 'cancelled' };
  return { status: 'picked', uris: result.assets.slice(0, remaining).map((a) => a.uri) };
}

async function compress(uri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: MAX_WIDTH } }], {
    compress: JPEG_QUALITY,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return result.uri;
}

export const uploadService = {
  /** Resizes the photo on the device, uploads it as booking inspiration and returns its public URL. */
  async uploadInspiration(uri: string): Promise<string> {
    const small = await compress(uri);
    const form = new FormData();
    if (Platform.OS === 'web') {
      form.append('file', await (await fetch(small)).blob(), 'inspiration.jpg');
    } else {
      form.append('file', { uri: small, name: 'inspiration.jpg', type: 'image/jpeg' } as unknown as Blob);
    }
    form.append('purpose', 'BOOKING_INSPIRATION');
    const dto = await request<{ url?: string }>('/api/uploads', { method: 'POST', body: form, timeoutMs: 60_000 });
    if (!dto.url) throw new ApiError('Unexpected response from the server.', 502);
    return dto.url;
  },
};
