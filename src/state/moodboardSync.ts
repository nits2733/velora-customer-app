import { moodboardService } from '@/services/moodboardService';
import { sessionStore } from '@/session/sessionStore';
import { aestheticStore } from './aestheticStore';
import { changedBoards, mergeBoards, type Boards } from '@/utils/moodboard';

const PUSH_DELAY_MS = 800;

/** What the account is known to hold, so only boards that changed are sent. */
let known: Boards = {};
let signedInAs: number | string | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;

async function push() {
  timer = null;
  const next = aestheticStore.boards();
  const keys = changedBoards(known, next);
  await Promise.all(
    keys.map((key) =>
      moodboardService
        .replace(key, next[key] ?? [])
        .then(() => {
          if (next[key]?.length) known = { ...known, [key]: next[key] };
          else delete known[key];
        })
        // Stays unsent; the next change or sign-in tries again, and the device copy is safe meanwhile.
        .catch(() => {}),
    ),
  );
}

/** On sign-in: join the device's moodboard with the account's, show it, and send back what the account lacked. */
async function pull() {
  try {
    await aestheticStore.hydrate();
    const remote = await moodboardService.list();
    known = remote;
    aestheticStore.adoptBoards(mergeBoards(remote, aestheticStore.boards()));
    await push();
  } catch {
    // Offline or the server is down: keep working from the device and sync on the next change.
  }
}

/**
 * Keeps the moodboard on the account while signed in and on the device always. A guest's saved materials are
 * merged into their account when they sign in; signing out clears the device so the next person starts clean.
 * Call once at launch.
 */
export function startMoodboardSync() {
  if (started) return;
  started = true;
  void aestheticStore.hydrate();

  const onSession = () => {
    const { status, user } = sessionStore.snapshot();
    const who = status === 'signedIn' ? ((user as { id?: number | string } | null)?.id ?? 'me') : null;
    if (who === signedInAs) return;
    signedInAs = who;
    if (who !== null) void pull();
    else known = {};
  };
  sessionStore.subscribe(onSession);
  onSession();

  sessionStore.onSignOut(() => {
    if (timer) clearTimeout(timer);
    timer = null;
    aestheticStore.clear();
  });

  aestheticStore.onEdit(() => {
    if (signedInAs === null) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void push(), PUSH_DELAY_MS);
  });
}
