/**
 * A plumbing request, end to end, through the app's real code against a LOCAL backend: sign up, send an ordinary and
 * then an urgent request built by the same functions the request form uses, read them back, check the customer's
 * notification, check the admin's queue shows the urgent one first, then cancel both.
 *
 * Skipped unless LIVE_API_URL is set. Needs a LOCAL backend that logs one-time codes (profile "local") and
 * LIVE_BACKEND_LOG pointing at its log file. Never point this at a shared or production database.
 *
 *   EXPO_PUBLIC_API_BASE_URL=http://localhost:8099 LIVE_API_URL=http://localhost:8099 \
 *   LIVE_BACKEND_LOG=C:/path/backend.log npx jest --config jest.live.config.js plumbing
 */
import fs from 'node:fs';
import { serviceCatalog } from '@/content/serviceDetails';
import { accountService } from '@/services/accountService';
import { authService } from '@/services/authService';
import { categoryService } from '@/services/categoryService';
import { requestsApi } from '@/services/requests';
import { sessionStore } from '@/session/sessionStore';
import { tokenStore } from '@/session/tokenStore';
import { emptyBrief, emptyItem, type Brief } from '@/state/briefStore';
import { resolveCategoryId, toProjectRequest, validateStep } from '@/utils/projectBrief';

const live = process.env.LIVE_API_URL ? describe : describe.skip;
const base = process.env.LIVE_API_URL as string;
const email = `plumbing.${Date.now()}@example.com`;
const password = 'Velora123';

function codeFor(address: string): string {
  const log = fs.readFileSync(process.env.LIVE_BACKEND_LOG as string, 'utf8').split('\n');
  const line = [...log].reverse().find((l) => l.includes('NO EMAIL SENT') && l.includes(` for ${address} is `));
  const match = line?.match(/ is (\d{6})/);
  if (!match) throw new Error(`no code logged for ${address}`);
  return match[1];
}

const plumbing = serviceCatalog.plumbing;

let cachedAdminToken: string | undefined;

/** Logs in as the seeded admin: password, then the one-time code the local backend writes to its log. */
async function adminToken(): Promise<string> {
  if (cachedAdminToken) return cachedAdminToken;
  const json = { 'Content-Type': 'application/json' };
  const adminEmail = 'admin@velora.com';
  const login = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: adminEmail, password: 'Admin@123' }) });
  expect(login.status).toBe(200);
  const verify = await fetch(`${base}/api/auth/verify-login-otp`, { method: 'POST', headers: json, body: JSON.stringify({ email: adminEmail, otp: codeFor(adminEmail) }) });
  expect(verify.status).toBe(200);
  cachedAdminToken = (await verify.json()).accessToken as string;
  return cachedAdminToken;
}

const brief = (answers: Brief['answers'], over: Partial<Brief> = {}): Brief => ({
  ...emptyBrief(),
  answers,
  dayOffset: 1,
  slot: 'morning',
  ...over,
});

live('plumbing request against a real backend', () => {
  jest.setTimeout(90_000);
  const created: number[] = [];

  beforeAll(() => {
    jest.spyOn(tokenStore, 'load').mockResolvedValue(null);
    jest.spyOn(tokenStore, 'save').mockResolvedValue();
    jest.spyOn(tokenStore, 'clear').mockResolvedValue();
  });

  it('signs up and signs in as a customer', async () => {
    await authService.register({ email, password, fullName: 'Plumbing Tester', phone: '+91 98765 43210' });
    await sessionStore.signIn(await authService.verifyEmail(email, codeFor(email)));
    expect(sessionStore.snapshot()).toMatchObject({ status: 'signedIn' });
  });

  it('finds the Plumbing service in the real catalogue', async () => {
    const list = await categoryService.list();
    const match = list.find((c) => c.name.toLowerCase() === 'plumbing' && c.serviceGroup === 'INDIVIDUAL_SERVICE');
    expect(match).toBeDefined();
  });

  it('sends an ordinary repair request the form would accept, and the backend stores it', async () => {
    const list = await categoryService.list();
    const b = brief(
      { work: ['leak'], problem: ['tap'], now: 'sometimes', urgency: 'soon', areas: ['kitchen'], requirements: 'Drips overnight' },
      { itemWork: { kitchen: { ...emptyItem(), type: 'tap', note: 'under the sink', choices: { affects: 'one', state: 'existing' } } }, location: 'Madhapur, Hyderabad', propertyType: 'apartment', area: '1200' },
    );
    expect(validateStep(1, plumbing, b, '')).toEqual({});
    expect(validateStep(2, plumbing, b, 'Madhapur, Hyderabad')).toEqual({});
    expect(validateStep(3, plumbing, b, 'Madhapur, Hyderabad')).toEqual({});

    const body = toProjectRequest(plumbing, b, 'Madhapur, Hyderabad', resolveCategoryId(plumbing, b, list), { floorPlans: [], photos: [] });
    expect(body.urgent).toBeUndefined();

    const booking = await requestsApi.create(body);
    created.push(booking.id);
    expect(booking).toMatchObject({ status: 'PENDING_ASSIGNMENT', requestType: 'INDIVIDUAL_SERVICE', categoryName: 'Plumbing', urgent: false, location: 'Madhapur, Hyderabad' });
    expect(booking.notes).toContain('Service: Plumbing');
    expect(booking.notes).toContain('How urgent is your plumbing issue?: Needs attention soon');
    expect(booking.notes).toContain('Kitchen: Tap or faucet');
  });

  it('then an urgent request with a brief longer than the old 1000-character limit', async () => {
    const list = await categoryService.list();
    const b = brief(
      { work: ['leak', 'bathroom'], problem: ['pipe', 'overflow'], now: 'now', affects: 'one', since: 'today', urgency: 'urgent', areas: ['bathroom', 'kitchen'], bathWork: ['taps', 'basin'], installType: ['replace'], requirements: 'Water is coming through the ceiling below. '.repeat(15) },
      {
        itemWork: {
          bathroom: { ...emptyItem(), type: 'basin', note: 'Leaking underneath the basin, getting worse. '.repeat(4), choices: { affects: 'several', state: 'existing' } },
          kitchen: { ...emptyItem(), type: 'sink', note: 'Slow drain as well', choices: { affects: 'one', state: 'existing' } },
        },
        extra: 'Please call before coming. Society office is closed on Sundays.',
      },
    );
    const body = toProjectRequest(plumbing, b, 'Madhapur, Hyderabad', resolveCategoryId(plumbing, b, list), { floorPlans: [], photos: [] });
    expect(body.urgent).toBe(true);
    expect((body.notes ?? '').length).toBeGreaterThan(1000);

    const booking = await requestsApi.create(body);
    created.push(booking.id);
    expect(booking.urgent).toBe(true);
    expect(booking.notes).toBe(body.notes);
  });

  it('reads both back, with the urgent one flagged', async () => {
    const [ordinary, urgent] = await Promise.all(created.map((id) => requestsApi.get(id)));
    expect(ordinary.urgent).toBe(false);
    expect(urgent.urgent).toBe(true);
    const list = await requestsApi.list({ status: ['PENDING_ASSIGNMENT'], size: 20 });
    expect(list.content.map((r) => r.id)).toEqual(expect.arrayContaining(created));
    expect((await requestsApi.counts()).byStatus.PENDING_ASSIGNMENT).toBeGreaterThanOrEqual(2);
  });

  it('shows the customer a "Request received" notification for each', async () => {
    const page = await accountService.notifications(0, 20);
    const received = page.content.filter((n) => n.title === 'Request received');
    expect(received.map((n) => n.relatedRequestId).sort()).toEqual([...created].sort());
    expect(await accountService.unreadCount()).toBeGreaterThanOrEqual(2);
  });

  it('puts the urgent request first in the admin queue, ahead of the older ordinary one, and notifies the admin', async () => {
    const auth = { Authorization: `Bearer ${await adminToken()}` };

    const queue = (await (await fetch(`${base}/api/bookings/awaiting-assignment?size=20`, { headers: auth })).json()) as { content: { id: number; urgent: boolean }[] };
    const ids = queue.content.map((b) => b.id);
    const [ordinaryId, urgentId] = created;
    expect(ids).toEqual(expect.arrayContaining(created));
    expect(ids.indexOf(urgentId)).toBeLessThan(ids.indexOf(ordinaryId));
    expect(queue.content.find((b) => b.id === urgentId)?.urgent).toBe(true);

    const notes = (await (await fetch(`${base}/api/notifications?size=20`, { headers: auth })).json()) as { content: { title: string; relatedBookingId: number }[] };
    expect(notes.content.find((n) => n.relatedBookingId === urgentId)?.title).toBe('Urgent request to assign');
    expect(notes.content.find((n) => n.relatedBookingId === ordinaryId)?.title).toBe('New request to assign');
  });

  it('lets the customer cancel both, which clears them from the admin queue', async () => {
    for (const id of created) {
      const cancelled = await requestsApi.cancel(id, 'Test request, please ignore');
      expect(cancelled.status).toBe('CANCELLED');
    }
    const token = await adminToken();
    const queue = (await (await fetch(`${base}/api/bookings/awaiting-assignment?size=50`, { headers: { Authorization: `Bearer ${token}` } })).json()) as { content: { id: number }[] };
    for (const id of created) expect(queue.content.map((b) => b.id)).not.toContain(id);
  });
});
