// Что и когда напоминать. Чистые функции, чтобы их было легко проверить.
// Время фиксированное: оно же записано в vercel.json (schedules), менять надо в обоих местах.
// Так выходит 3 запуска в день: лимит бесплатного Vercel, 5000 в месяц, почти весь отдан «Режиму».
export const TZ = "Europe/Dublin";
export const TIMES = ["10:00", "14:00", "18:30"];
const at = (t) => +t.slice(0, 2) * 60 + +t.slice(3);

/** Номер напоминания 1, 2 или 3, либо 0: сейчас не время или урок на сегодня уже сделан. */
export function slot(rec, now) {
  if (rec.done >= now.date) return 0;
  const t = TIMES;
  for (let i = t.length - 1; i >= 0; i--) if (now.min >= at(t[i]) && now.min < at(t[i]) + 120) return i + 1;
  return 0;
}

export function message(rec, n) {
  const ep = `Серия ${(rec.next || 0) % 30 + 1}: ${rec.title || "новая"}`;
  if (n === 2) return { title: "Вам письмо от Анны", body: `${ep}. Можно по чуть-чуть, с остановками.` };
  if (n === 3) return { title: "Сегодня ещё успеете", body: rec.streak > 1 ? `${ep}. Вы занимаетесь уже ${rec.streak} дн. подряд.` : `${ep}. Узнаете, что было дальше.` };
  return { title: rec.phrase ? `Фраза дня: ${rec.phrase}` : "Вам письмо от Анны", body: rec.ru ? `${rec.ru} ${ep}.` : ep };
}
