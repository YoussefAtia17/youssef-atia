/**
 * Keeps the contact form from flooding the email service when many people send at once.
 *
 * - Global pace: at most PACE_LIMIT emails per PACE_WINDOW_MS (Resend's API allows about 2 a second;
 *   the 14 Dec load test got errors at 10 at once). Extra senders wait their turn
 *   (their button keeps saying "Sending…") instead of getting an error.
 * - If the wait would be longer than MAX_WAIT_MS, the sender is told the form is busy and the
 *   form re-sends by itself after a few seconds.
 * - Per visitor: at most IP_LIMIT emails per IP_WINDOW_MS (stops one bot from using the quota).
 * - Per day: at most DAILY_CAP emails (Resend's free plan allows 100 a day).
 *
 * State lives in memory: one server process, reset on restart. Good enough for one small site.
 */
const PACE_LIMIT = 2;
const PACE_WINDOW_MS = 1_100;
const MAX_WAIT_MS = 6_000;
const IP_LIMIT = 5;
const IP_WINDOW_MS = 10 * 60_000;
const DAILY_CAP = Number(process.env.CONTACT_DAILY_CAP ?? 90);

const slots: number[] = []; // send times, oldest first (some may be in the near future)
const perIp = new Map<string, number[]>();
let day = "";
let sentToday = 0;

export type Ticket =
  | { ok: true; waitMs: number }
  | { ok: false; reason: "busy"; retryInMs: number }
  | { ok: false; reason: "visitor-limit" | "daily-cap" };

export function takeTicket(ip: string, now = Date.now()): Ticket {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    sentToday = 0;
  }
  if (sentToday >= DAILY_CAP) return { ok: false, reason: "daily-cap" };

  const mine = (perIp.get(ip) ?? []).filter((t) => t > now - IP_WINDOW_MS);
  if (mine.length >= IP_LIMIT) {
    perIp.set(ip, mine);
    return { ok: false, reason: "visitor-limit" };
  }

  while (slots.length && slots[0] <= now - PACE_WINDOW_MS) slots.shift();
  const at = slots.length < PACE_LIMIT ? now : slots[slots.length - PACE_LIMIT] + PACE_WINDOW_MS;
  const waitMs = Math.max(0, at - now);
  if (waitMs > MAX_WAIT_MS) return { ok: false, reason: "busy", retryInMs: Math.min(waitMs - MAX_WAIT_MS + 2_000, 5_000) };

  slots.push(Math.max(at, now));
  mine.push(now);
  perIp.set(ip, mine);
  if (perIp.size > 5_000) perIp.clear(); // keep memory bounded
  sentToday++;
  return { ok: true, waitMs };
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
