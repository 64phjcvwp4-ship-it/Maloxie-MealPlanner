import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type webpushTypes from 'web-push';

const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof webpushTypes;

export interface StoredReminder {
  id: string;
  title: string;
  message: string;
  time: string; // HH:MM
  cadence: 'daily' | 'sundays';
  enabled: boolean;
}

export interface StoredTimer {
  id: string;
  label: string;
  endsAtMs: number;
  notified: boolean;
}

export interface StoredPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

interface SubscriberRecord {
  id: string;
  subscription: StoredPushSubscription;
  timeZone: string;
  tzOffsetMinutes: number;
  reminders: StoredReminder[];
  timers: StoredTimer[];
  lastFiredByReminderId: Record<string, string>;
  updatedAt: number;
}

interface PushStoreData {
  vapidKeys?: {
    publicKey: string;
    privateKey: string;
  };
  subscribers: Record<string, SubscriberRecord>;
}

const DATA_DIR = path.resolve(process.cwd(), '.maloxie-data');
const STORE_PATH = path.join(DATA_DIR, 'push-store.json');
const MAX_URL_LEN = 2048;
const MAX_SUBSCRIBERS = 500;
const BASE64URL_RE = /^[A-Za-z0-9_-]{8,256}={0,2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function hashEndpoint(endpoint: string): string {
  return crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 24);
}

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function sanitizeReminders(raw: unknown): StoredReminder[] {
  if (!Array.isArray(raw)) return [];
  const out: StoredReminder[] = [];
  for (const item of raw.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
    const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 100) : '';
    const message = typeof obj.message === 'string' ? obj.message.trim().slice(0, 240) : '';
    const time = typeof obj.time === 'string' ? obj.time.trim() : '';
    const cadence = obj.cadence === 'sundays' ? 'sundays' : 'daily';
    const enabled = Boolean(obj.enabled);
    if (!id || !title || !TIME_RE.test(time)) continue;
    out.push({ id, title, message, time, cadence, enabled });
  }
  return out;
}

function sanitizeTimers(raw: unknown, existingTimers: StoredTimer[] = []): StoredTimer[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const existingMap = new Map(existingTimers.map((t) => [t.id, t]));
  const out: StoredTimer[] = [];
  for (const item of raw.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 120) : '';
    const endsAtMs = typeof obj.endsAtMs === 'number' ? Math.round(obj.endsAtMs) : 0;
    if (!id || !label || !Number.isFinite(endsAtMs)) continue;
    if (endsAtMs < now - 120_000 || endsAtMs > now + 48 * 60 * 60 * 1000) continue;
    const prev = existingMap.get(id);
    const alreadyNotified = Boolean(prev && prev.notified && prev.endsAtMs === endsAtMs);
    out.push({ id, label, endsAtMs, notified: alreadyNotified });
  }
  return out;
}

function getLocalWallClock(
  timeZone: string,
  tzOffsetMinutes: number,
  nowMs: number
): { dateStr: string; hhmm: string; isSunday: boolean } {
  if (timeZone && isValidTimeZone(timeZone)) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        weekday: 'short',
      });
      const parts = formatter.formatToParts(new Date(nowMs));
      const map: Record<string, string> = {};
      for (const p of parts) {
        if (p.type !== 'literal') map[p.type] = p.value;
      }
      if (map.year && map.month && map.day && map.hour && map.minute) {
        const hour = map.hour === '24' ? '00' : map.hour;
        return {
          dateStr: `${map.year}-${map.month}-${map.day}`,
          hhmm: `${hour}:${map.minute}`,
          isSunday: map.weekday === 'Sun',
        };
      }
    } catch {
      // Fall back to numeric offset below
    }
  }

  const shifted = new Date(nowMs - tzOffsetMinutes * 60_000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return {
    dateStr: `${year}-${month}-${day}`,
    hhmm: `${hh}:${mm}`,
    isSunday: shifted.getUTCDay() === 0,
  };
}

export class PushNotificationService {
  private store: PushStoreData = { subscribers: {} };
  private vapidPublicKey = '';
  private vapidPrivateKey = '';
  private vapidSubject = 'mailto:alerts@maloxie.app';
  private assertPublicUrl: (url: URL) => Promise<void>;
  private intervalHandle: NodeJS.Timeout | null = null;
  private tickInProgress = false;

  constructor(assertPublicUrlFn: (url: URL) => Promise<void>) {
    this.assertPublicUrl = assertPublicUrlFn;
    this.loadStore();
    this.initVapid();
  }

  private loadStore(): void {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as PushStoreData;
        if (parsed && typeof parsed === 'object' && parsed.subscribers) {
          this.store = {
            vapidKeys: parsed.vapidKeys,
            subscribers: parsed.subscribers,
          };
        }
      }
    } catch {
      this.store = { subscribers: {} };
    }
  }

  private saveStore(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
      }
      const tmpPath = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.store, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      fs.renameSync(tmpPath, STORE_PATH);
    } catch (err) {
      console.error('Failed to persist push notification store:', err);
    }
  }

  private initVapid(): void {
    const envPub = process.env.VAPID_PUBLIC_KEY?.trim();
    const envPriv = process.env.VAPID_PRIVATE_KEY?.trim();
    const rawSubj = process.env.VAPID_SUBJECT?.trim();
    if (rawSubj) {
      if (rawSubj.startsWith('mailto:') || rawSubj.startsWith('https://')) {
        this.vapidSubject = rawSubj;
      } else if (rawSubj.includes('@') && !rawSubj.includes(':')) {
        this.vapidSubject = `mailto:${rawSubj}`;
      }
    }

    if (envPub && envPriv) {
      try {
        webpush.setVapidDetails(this.vapidSubject, envPub, envPriv);
        this.vapidPublicKey = envPub;
        this.vapidPrivateKey = envPriv;
        return;
      } catch (err) {
        console.error('Invalid VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY in environment, falling back:', err);
      }
    }

    if (this.store.vapidKeys?.publicKey && this.store.vapidKeys?.privateKey) {
      this.vapidPublicKey = this.store.vapidKeys.publicKey;
      this.vapidPrivateKey = this.store.vapidKeys.privateKey;
    } else {
      const generated = webpush.generateVAPIDKeys();
      this.vapidPublicKey = generated.publicKey;
      this.vapidPrivateKey = generated.privateKey;
      this.store.vapidKeys = generated;
      this.saveStore();
    }

    webpush.setVapidDetails(this.vapidSubject, this.vapidPublicKey, this.vapidPrivateKey);
  }

  public getPublicKey(): string {
    return this.vapidPublicKey;
  }

  private async validateSubscription(rawSub: unknown): Promise<StoredPushSubscription> {
    if (!rawSub || typeof rawSub !== 'object') {
      throw new Error('Missing push subscription payload.');
    }
    const obj = rawSub as Record<string, unknown>;
    const endpoint = typeof obj.endpoint === 'string' ? obj.endpoint.trim() : '';
    if (!endpoint || endpoint.length > MAX_URL_LEN) {
      throw new Error('Invalid push endpoint.');
    }

    let parsed: URL;
    try {
      parsed = new URL(endpoint);
    } catch {
      throw new Error('Invalid push endpoint URL.');
    }

    if (parsed.protocol !== 'https:') {
      throw new Error('Push endpoint must use https://.');
    }
    await this.assertPublicUrl(parsed);

    const keys =
      obj.keys && typeof obj.keys === 'object' ? (obj.keys as Record<string, unknown>) : null;
    const p256dh = keys && typeof keys.p256dh === 'string' ? keys.p256dh.trim() : '';
    const auth = keys && typeof keys.auth === 'string' ? keys.auth.trim() : '';

    if (!BASE64URL_RE.test(p256dh) || !BASE64URL_RE.test(auth)) {
      throw new Error('Invalid Web Push encryption keys.');
    }

    return {
      endpoint: parsed.toString(),
      keys: { p256dh, auth },
    };
  }

  public async subscribe(input: {
    subscription: unknown;
    timeZone?: unknown;
    tzOffsetMinutes?: unknown;
    reminders?: unknown;
    timers?: unknown;
  }): Promise<{ id: string }> {
    const subscription = await this.validateSubscription(input.subscription);
    const id = hashEndpoint(subscription.endpoint);
    const prev = this.store.subscribers[id];

    const rawTz = typeof input.timeZone === 'string' ? input.timeZone.trim() : '';
    const timeZone = rawTz && isValidTimeZone(rawTz) ? rawTz : prev?.timeZone || 'UTC';
    const rawOffset =
      typeof input.tzOffsetMinutes === 'number' && Number.isFinite(input.tzOffsetMinutes)
        ? Math.max(-840, Math.min(840, Math.round(input.tzOffsetMinutes)))
        : prev?.tzOffsetMinutes ?? 0;

    if (!prev && Object.keys(this.store.subscribers).length >= MAX_SUBSCRIBERS) {
      const oldest = Object.values(this.store.subscribers).sort(
        (a, b) => a.updatedAt - b.updatedAt
      )[0];
      if (oldest) delete this.store.subscribers[oldest.id];
    }

    this.store.subscribers[id] = {
      id,
      subscription,
      timeZone,
      tzOffsetMinutes: rawOffset,
      reminders:
        input.reminders !== undefined
          ? sanitizeReminders(input.reminders)
          : prev?.reminders || [],
      timers:
        input.timers !== undefined
          ? sanitizeTimers(input.timers, prev?.timers)
          : prev?.timers || [],
      lastFiredByReminderId: prev?.lastFiredByReminderId || {},
      updatedAt: Date.now(),
    };

    this.saveStore();
    return { id };
  }

  public syncSchedule(input: {
    endpoint: unknown;
    timeZone?: unknown;
    tzOffsetMinutes?: unknown;
    reminders?: unknown;
    timers?: unknown;
  }): boolean {
    const endpoint = typeof input.endpoint === 'string' ? input.endpoint.trim() : '';
    if (!endpoint) return false;
    const id = hashEndpoint(endpoint);
    const existing = this.store.subscribers[id];
    if (!existing || existing.subscription.endpoint !== endpoint) {
      return false;
    }

    const rawTz = typeof input.timeZone === 'string' ? input.timeZone.trim() : '';
    if (rawTz && isValidTimeZone(rawTz)) {
      existing.timeZone = rawTz;
    }
    if (typeof input.tzOffsetMinutes === 'number' && Number.isFinite(input.tzOffsetMinutes)) {
      existing.tzOffsetMinutes = Math.max(-840, Math.min(840, Math.round(input.tzOffsetMinutes)));
    }
    if (input.reminders !== undefined) {
      existing.reminders = sanitizeReminders(input.reminders);
    }
    if (input.timers !== undefined) {
      existing.timers = sanitizeTimers(input.timers, existing.timers);
    }
    existing.updatedAt = Date.now();
    this.saveStore();
    return true;
  }

  public unsubscribe(endpointRaw: unknown): boolean {
    const endpoint = typeof endpointRaw === 'string' ? endpointRaw.trim() : '';
    if (!endpoint) return false;
    const id = hashEndpoint(endpoint);
    const existing = this.store.subscribers[id];
    if (!existing || existing.subscription.endpoint !== endpoint) return false;
    delete this.store.subscribers[id];
    this.saveStore();
    return true;
  }

  private async deliverPush(
    record: SubscriberRecord,
    payload: { title: string; body: string; tag: string; url?: string }
  ): Promise<'sent' | 'expired' | 'failed'> {
    try {
      await webpush.sendNotification(
        record.subscription,
        JSON.stringify({
          ...payload,
          url: payload.url || '/',
        }),
        { TTL: 300 }
      );
      return 'sent';
    } catch (err: unknown) {
      const statusCode =
        err && typeof err === 'object' && 'statusCode' in err
          ? Number((err as { statusCode?: number }).statusCode)
          : 0;
      if (statusCode === 404 || statusCode === 410) {
        return 'expired';
      }
      return 'failed';
    }
  }

  public async sendTestPush(endpointRaw: unknown): Promise<{ sent: boolean; reason?: string }> {
    const endpoint = typeof endpointRaw === 'string' ? endpointRaw.trim() : '';
    if (!endpoint) {
      return { sent: false, reason: 'Missing push endpoint.' };
    }
    const id = hashEndpoint(endpoint);
    const record = this.store.subscribers[id];
    if (!record || record.subscription.endpoint !== endpoint) {
      return { sent: false, reason: 'Push subscription not registered on server.' };
    }

    const result = await this.deliverPush(record, {
      title: 'Maloxie Background Push Active',
      body: 'Timers and meal reminders will alert you even when the browser is closed.',
      tag: 'maloxie-server-test',
      url: '/',
    });

    if (result === 'expired') {
      delete this.store.subscribers[id];
      this.saveStore();
      return { sent: false, reason: 'Push subscription expired. Please re-enable background push.' };
    }
    if (result === 'failed') {
      return { sent: false, reason: 'Push service rejected delivery.' };
    }
    return { sent: true };
  }

  public startScheduler(): void {
    if (this.intervalHandle) return;
    this.intervalHandle = setInterval(() => {
      void this.runSchedulerTick();
    }, 15_000);
    // Keep clean shutdown behavior
    this.intervalHandle.unref?.();
  }

  public async runSchedulerTick(): Promise<void> {
    if (this.tickInProgress) return;
    this.tickInProgress = true;
    let mutated = false;
    const nowMs = Date.now();

    try {
      const records = Object.values(this.store.subscribers);
      for (const record of records) {
        // 1. Check expired running cooking timers
        for (const timer of record.timers) {
          if (!timer.notified && nowMs >= timer.endsAtMs) {
            timer.notified = true;
            mutated = true;
            const status = await this.deliverPush(record, {
              title: 'Timer Complete — Maloxie',
              body: `${timer.label} is finished.`,
              tag: `timer-${timer.id}`,
              url: '/',
            });
            if (status === 'expired') {
              delete this.store.subscribers[record.id];
              mutated = true;
              break;
            }
          }
        }

        if (!this.store.subscribers[record.id]) continue;

        // Prune timers finished over 2 hours ago
        const prevTimerLen = record.timers.length;
        record.timers = record.timers.filter(
          (t) => !(t.notified && nowMs - t.endsAtMs > 2 * 60 * 60 * 1000)
        );
        if (record.timers.length !== prevTimerLen) mutated = true;

        // 2. Check scheduled daily & Sunday habit reminders in subscriber's timezone
        const { dateStr, hhmm, isSunday } = getLocalWallClock(
          record.timeZone,
          record.tzOffsetMinutes,
          nowMs
        );
        const stamp = `${dateStr} ${hhmm}`;

        for (const rem of record.reminders) {
          if (!rem.enabled) continue;
          if (rem.cadence === 'sundays' && !isSunday) continue;
          if (rem.time !== hhmm) continue;
          if (record.lastFiredByReminderId[rem.id] === stamp) continue;

          record.lastFiredByReminderId[rem.id] = stamp;
          mutated = true;

          const status = await this.deliverPush(record, {
            title: `${rem.title} — Maloxie`,
            body: rem.message,
            tag: `habit-${rem.id}`,
            url: '/',
          });
          if (status === 'expired') {
            delete this.store.subscribers[record.id];
            mutated = true;
            break;
          }
        }
      }
    } finally {
      if (mutated) {
        this.saveStore();
      }
      this.tickInProgress = false;
    }
  }
}
