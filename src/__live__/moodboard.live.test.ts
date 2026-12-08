/**
 * The moodboard against a real LOCAL backend: a guest saves materials, signs up, and the sync joins them into the
 * account; a second device that signs in sees them; the account refuses bad input.
 *
 * Skipped unless LIVE_API_URL is set. Needs a LOCAL backend that logs one-time codes (profile "local") and
 * LIVE_BACKEND_LOG pointing at its log file. Never point this at a shared or production database.
 *
 *   EXPO_PUBLIC_API_BASE_URL=http://localhost:8099 LIVE_API_URL=http://localhost:8099 \
 *   LIVE_BACKEND_LOG=C:/path/backend.log npx jest --config jest.live.config.js moodboard
 */
import fs from 'node:fs';
import { request } from '@/services/apiClient';
import { authService } from '@/services/authService';
import { moodboardService } from '@/services/moodboardService';
import { sessionStore } from '@/session/sessionStore';
import { tokenStore } from '@/session/tokenStore';
import { aestheticStore } from '@/state/aestheticStore';
import { startMoodboardSync } from '@/state/moodboardSync';

const live = process.env.LIVE_API_URL ? describe : describe.skip;
const email = `moodboard.${Date.now()}@example.com`;
const password = 'Velora123';

function codeFor(address: string): string {
  const log = fs.readFileSync(process.env.LIVE_BACKEND_LOG as string, 'utf8').split('\n');
  const line = [...log].reverse().find((l) => l.includes('NO EMAIL SENT') && l.includes(` for ${address} is `));
  const match = line?.match(/ is (\d{6})/);
  if (!match) throw new Error(`no code logged for ${address}`);
  return match[1];
}

const settle = (ms = 1800) => new Promise((resolve) => setTimeout(resolve, ms));

live('moodboard against a real backend', () => {
  jest.setTimeout(60_000);

  beforeAll(() => {
    jest.spyOn(tokenStore, 'load').mockResolvedValue(null);
    jest.spyOn(tokenStore, 'save').mockResolvedValue();
    jest.spyOn(tokenStore, 'clear').mockResolvedValue();
    startMoodboardSync();
  });

  it('merges what a guest saved into the new account', async () => {
    aestheticStore.toggleMaterial('japandi', 'wood:oak');
    aestheticStore.toggleMaterial('japandi', 'primary:ivory');

    await authService.register({ email, password, fullName: 'Moodboard Tester', phone: '+91 98765 43210' });
    await sessionStore.signIn(await authService.verifyEmail(email, codeFor(email)));
    await settle();

    expect(await moodboardService.list()).toEqual({ japandi: ['wood:oak', 'primary:ivory'] });
  });

  it('sends later edits and removals to the account', async () => {
    aestheticStore.toggleMaterial('japandi', 'wood:oak');
    aestheticStore.toggleMaterial('earthy', 'walls:clay');
    await settle();

    expect(await moodboardService.list()).toEqual({ japandi: ['primary:ivory'], earthy: ['walls:clay'] });
  });

  it('an emptied board disappears from the account', async () => {
    aestheticStore.toggleMaterial('earthy', 'walls:clay');
    await settle();

    expect(await moodboardService.list()).toEqual({ japandi: ['primary:ivory'] });
  });

  it('a new device that signs in gets the saved board, and sign-out clears the old one', async () => {
    await sessionStore.signOut();
    expect(aestheticStore.boards()).toEqual({});

    await authService.login(email, password);
    await sessionStore.signIn(await authService.verifyLoginCode(email, codeFor(email)));
    await settle();

    expect(aestheticStore.boards()).toEqual({ japandi: ['primary:ivory'] });
  });

  it('refuses a bad board name and a bad item', async () => {
    await expect(moodboardService.replace('Bad Name', ['a:1'])).rejects.toMatchObject({ status: 400 });
    // cleanItems drops the bad item client-side, so send it raw to prove the server also refuses it.
    await expect(request('/api/moodboards/japandi', { method: 'PUT', body: { items: ['bad item!'] } })).rejects.toMatchObject({ status: 400 });
  });
});
