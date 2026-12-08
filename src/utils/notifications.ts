export interface KitchenTimer {
  id: string;
  label: string;
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
  endsAtMs: number | null;
  completedNotified?: boolean;
}

export interface HabitReminder {
  id: string;
  title: string;
  message: string;
  time: string; // HH:MM (24h)
  cadence: 'daily' | 'sundays';
  enabled: boolean;
}

export const TIMERS_STORAGE_KEY = 'maloxie-kitchen-timers-v1';
export const REMINDERS_STORAGE_KEY = 'maloxie-habit-reminders-v1';
export const REMINDER_FIRED_STORAGE_KEY = 'maloxie-habit-reminders-fired-v1';

export const DEFAULT_HABIT_REMINDERS: HabitReminder[] = [
  {
    id: 'breakfast-check',
    title: 'Morning Meal Check-in',
    message: 'Review today’s breakfast plan and daily macro targets in Maloxie.',
    time: '08:00',
    cadence: 'daily',
    enabled: false,
  },
  {
    id: 'midday-prep',
    title: 'Midday Nutrition & Hydration',
    message: 'Check lunch portions and stay on pace with your protein target.',
    time: '12:30',
    cadence: 'daily',
    enabled: false,
  },
  {
    id: 'evening-thaw',
    title: 'Dinner & Overnight Prep',
    message: 'Check dinner ingredients and prep any overnight oats or marinades.',
    time: '17:30',
    cadence: 'daily',
    enabled: false,
  },
  {
    id: 'sunday-batch',
    title: 'Sunday Batch Prep Session',
    message: 'Open your Maloxie Prep Guide to batch-cook proteins and grains for the week.',
    time: '10:00',
    cadence: 'sundays',
    enabled: false,
  },
];

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getBrowserTimeZone(): { timeZone: string; tzOffsetMinutes: number } {
  let timeZone = 'UTC';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    timeZone = 'UTC';
  }
  return {
    timeZone,
    tzOffsetMinutes: new Date().getTimezoneOffset(),
  };
}

function serializeActiveTimers(timers: KitchenTimer[]) {
  return timers
    .filter((t) => t.running && typeof t.endsAtMs === 'number' && t.endsAtMs > Date.now())
    .map((t) => ({
      id: t.id,
      label: t.label,
      endsAtMs: t.endsAtMs,
    }));
}

async function getReadyRegistration(timeoutMs = 1800): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  } catch {
    return null;
  }
}

export async function isPushBackendAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/push/vapid-public-key', { cache: 'no-store' });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) return false;
    const data = (await res.json()) as { publicKey?: string };
    return Boolean(data?.publicKey);
  } catch {
    return false;
  }
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  const registration = await getReadyRegistration();
  if (!registration?.pushManager) return null;
  try {
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeToServerWebPush(options: {
  reminders: HabitReminder[];
  timers: KitchenTimer[];
}): Promise<{ ok: boolean; endpoint?: string; error?: string }> {
  if (!isWebPushSupported()) {
    return { ok: false, error: 'Background Web Push is not supported in this browser.' };
  }

  let permission = getNotificationPermission();
  if (permission === 'default') {
    permission = await requestNotificationPermission();
  }
  if (permission !== 'granted') {
    return {
      ok: false,
      error: 'Allow notifications in your browser settings to enable background push.',
    };
  }

  const registration = await getReadyRegistration(4000);
  if (!registration?.pushManager) {
    return {
      ok: false,
      error: 'Service worker is still initializing. Reload once and try again.',
    };
  }

  try {
    const keyRes = await fetch('/api/push/vapid-public-key');
    const keyCt = (keyRes.headers.get('content-type') || '').toLowerCase();
    if (!keyRes.ok || !keyCt.includes('application/json')) {
      return { ok: false, error: 'Background push server is not active on static hosting.' };
    }
    const { publicKey } = (await keyRes.json()) as { publicKey?: string };
    if (!publicKey) {
      return { ok: false, error: 'Server push key is unavailable.' };
    }

    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    const { timeZone, tzOffsetMinutes } = getBrowserTimeZone();
    const subRes = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        timeZone,
        tzOffsetMinutes,
        reminders: options.reminders,
        timers: serializeActiveTimers(options.timers),
      }),
    });

    if (!subRes.ok) {
      const errData = (await subRes.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: errData.error || 'Could not register push subscription.' };
    }

    return { ok: true, endpoint: subscription.endpoint };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Push registration failed (ensure you are on HTTPS or an installed iOS Home Screen app).';
    return { ok: false, error: msg };
  }
}

export async function syncServerWebPushSchedule(options: {
  reminders: HabitReminder[];
  timers: KitchenTimer[];
}): Promise<boolean> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) return false;

  const { timeZone, tzOffsetMinutes } = getBrowserTimeZone();
  const payload = {
    endpoint: subscription.endpoint,
    timeZone,
    tzOffsetMinutes,
    reminders: options.reminders,
    timers: serializeActiveTimers(options.timers),
  };

  try {
    const res = await fetch('/api/push/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.status === 404) {
      const reSubRes = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          timeZone,
          tzOffsetMinutes,
          reminders: options.reminders,
          timers: serializeActiveTimers(options.timers),
        }),
      });
      return reSubRes.ok;
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function unsubscribeFromServerWebPush(): Promise<boolean> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) return true;

  try {
    await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  } catch {
    // Proceed with browser unsubscribe
  }

  try {
    return await subscription.unsubscribe();
  } catch {
    return false;
  }
}

export async function sendServerTestPush(): Promise<{ sent: boolean; error?: string }> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) {
    return { sent: false, error: 'Enable background push first.' };
  }
  try {
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
    const data = (await res.json().catch(() => ({}))) as { sent?: boolean; error?: string };
    return { sent: Boolean(res.ok && data.sent), error: data.error };
  } catch {
    return { sent: false, error: 'Network error contacting push server.' };
  }
}

export async function sendAppNotification(options: {
  title: string;
  body: string;
  tag?: string;
}): Promise<boolean> {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const payload: NotificationOptions = {
    body: options.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: options.tag || `maloxie-${Date.now()}`,
  };

  try {
    const registration = await getReadyRegistration(600);
    if (registration && typeof registration.showNotification === 'function') {
      await registration.showNotification(options.title, payload);
      return true;
    }
  } catch {
    // Fall back to Window Notification API below
  }

  try {
    new Notification(options.title, payload);
    return true;
  } catch {
    return false;
  }
}

export function playTimerChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 warm kitchen chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.44);
    });
    setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 1200);
  } catch {
    // Ignore audio context autoplay blocks
  }
}

export function formatTimerClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
