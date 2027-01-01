import { createHash } from "node:crypto";
import { TIMES } from "../lib/remind.js";
import { keys, ready, redis, send, validSub } from "../lib/store.js";

const id = (e) => createHash("sha256").update(e).digest("hex").slice(0, 24);
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!ready) return res.status(503).json({ error: "no-db" });
  try {
    if (req.method === "GET") return res.json({ key: (await keys()).publicKey });
    if (req.method !== "POST") return res.status(405).end();
    const b = req.body || {};
    if (!validSub(b.sub)) return res.status(400).json({ error: "bad-sub" });
    const k = id(b.sub.endpoint);

    if (b.action === "off") {
      await redis("HDEL", "subs", k);
      return res.json({ ok: true });
    }
    if (b.action === "test") {
      if (!(await redis("HEXISTS", "subs", k))) return res.status(404).json({ error: "unknown" });
      if (!(await redis("SET", `test:${k}`, 1, "NX", "EX", 5))) return res.json({ ok: true });
      await send(b.sub, { title: "Вам письмо!", body: "Напоминания работают. Вот так Анна будет звать вас каждый день." });
      return res.json({ ok: true });
    }
    if (!(await redis("HEXISTS", "subs", k)) && (await redis("HLEN", "subs")) >= 30) return res.status(429).json({ error: "full" });

    let tz = str(b.tz, 60) || "Europe/Dublin";
    try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "Europe/Dublin"; }
    await redis("HSET", "subs", k, JSON.stringify({
      sub: { endpoint: b.sub.endpoint, keys: { p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth } },
      times: Array.isArray(b.times) && b.times.length === 3 && b.times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)) ? b.times : TIMES,
      tz,
      done: /^\d{4}-\d\d-\d\d$/.test(b.done) ? b.done : "",
      title: str(b.title, 80),
      phrase: str(b.phrase, 80),
      ru: str(b.ru, 80),
      streak: Number.isInteger(b.streak) ? b.streak : 0,
      next: Number.isInteger(b.next) && b.next >= 0 ? b.next : 0,
    }));
    return res.json({ ok: true });
  } catch (e) {
    console.error("push", e?.statusCode || "", e?.message);
    return res.status(500).json({ error: "fail" });
  }
}
