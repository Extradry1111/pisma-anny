import { local, ready, redis, send } from "../lib/store.js";
import { message, slot } from "../lib/remind.js";

// Вызывается раз в полчаса с 6 до 21:30 по Дублину: на бесплатном Vercel лимит 5000 запусков в месяц на все проекты. Лишний вызов безвреден: каждое напоминание уходит один раз в день.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!ready) return res.status(503).json({ error: "no-db" });
  const all = (await redis("HGETALL", "subs")) || [];
  let sent = 0;
  for (let i = 0; i < all.length; i += 2) {
    const k = all[i];
    try {
      const rec = JSON.parse(all[i + 1]);
      const now = local(rec.tz);
      const n = slot(rec, now);
      if (!n) continue;
      const lock = `sent:${k}:${now.date}:${n}`;
      if (!(await redis("SET", lock, 1, "NX", "EX", 172800))) continue;
      try {
        await send(rec.sub, message(rec, n));
        sent++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) await redis("HDEL", "subs", k);
        else await redis("DEL", lock); // попробуем в следующий раз
        console.error("send", e.statusCode, e.message);
      }
    } catch (e) {
      console.error("rec", e.message);
    }
  }
  res.json({ ok: true, sent });
}
