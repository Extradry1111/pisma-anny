// Хранилище Redis (Upstash) и push. Ключи для push создаются сами при первом обращении.
import * as webpush from "web-push";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const ready = Boolean(URL_ && TOKEN);
const P = "anna:"; // приставка, чтобы можно было жить в одной базе с другим приложением

export async function redis(cmd, key, ...args) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify([cmd, P + key, ...args]),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `redis ${r.status}`);
  return j.result;
}

export async function keys() {
  let raw = await redis("GET", "vapid");
  if (!raw) {
    await redis("SET", "vapid", JSON.stringify(webpush.generateVAPIDKeys()), "NX");
    raw = await redis("GET", "vapid");
  }
  return JSON.parse(raw);
}

export async function send(sub, payload) {
  const k = await keys();
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL || "example.com";
  return webpush.sendNotification(sub, JSON.stringify(payload), {
    TTL: 3 * 3600,
    urgency: "high",
    vapidDetails: { subject: `https://${site}`, publicKey: k.publicKey, privateKey: k.privateKey },
  });
}

const HOSTS = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
/** Принимаем только адреса настоящих push-служб. */
export function validSub(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === "https:" && s.endpoint.length < 1000 && HOSTS.some((h) => h.test(u.hostname)) &&
      typeof s.keys?.p256dh === "string" && typeof s.keys?.auth === "string";
  } catch {
    return false;
  }
}

export function local(tz, now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
