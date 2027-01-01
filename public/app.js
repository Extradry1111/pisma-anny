"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (n, from = new Date()) => { const d = new Date(from); d.setHours(12); d.setDate(d.getDate() + n); return d; };
const plain = (s) => s.replace(/[[\]]/g, "");
const mark = (s) => esc(s).replace("[", "<b>").replace("]", "</b>");
const NUM = DAYS.length;

/* ---------- память телефона ---------- */
const DEF = { n: 0, days: {}, cards: {}, mix: [], times: ["10:00", "14:00", "18:30"], push: false, big: false, run: null };
let S = { ...DEF };
try { S = { ...DEF, ...JSON.parse(localStorage.getItem("anna") || "{}") }; } catch {}
const save = () => { try { localStorage.setItem("anna", JSON.stringify(S)); } catch {} };

const WORDS = new Map();
DAYS.forEach((d, day) => d.w.forEach(([en, ru, ic, ex, exr]) => WORDS.set(en, { en, ru, ic, ex, exr, day })));
const word = (k) => WORDS.get(k);
const GAPS = [1, 2, 4, 8, 16, 35];
function grade(k, good) {
  const c = S.cards[k] || { b: 0 };
  // за один день слово поднимается только на одну ступень, сколько бы раз его ни спросили
  if (!good) { c.b = Math.max(0, c.b - 1); c.up = ymd(); }
  else if (c.up !== ymd()) { c.b = Math.min(5, c.b + 1); c.up = ymd(); }
  c.due = ymd(addDays(GAPS[c.b])); S.cards[k] = c; save();
}
const due = () => Object.keys(S.cards).filter((k) => word(k) && S.cards[k].due <= ymd()).sort((a, b) => S.cards[a].b - S.cards[b].b);
function streak() { let n = 0, i = S.days[ymd()] ? 0 : -1; while (S.days[ymd(addDays(i))]) { n++; i--; } return n; }

/* ---------- картинки ---------- */
const urls = {};
const ICON = (n) => urls[n] ||= URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="256" height="256" viewBox="0 0 32 32">${ICONS[n]}</svg>`], { type: "image/svg+xml" }));
const img = (n) => n ? `<img class="ic" src="${ICON(n)}" alt="">` : "";
const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  play: svg('<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11"/>'),
  mail: svg('<path d="M3 6h18v13H3zM3.500 6.500L12 13l8.500-6.500"/>'),
  album: svg('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'),
  word: svg('<path d="M4 5.500C6.500 4 9.500 4 12 6c2.500-2 5.500-2 8-.5V19c-2.500-1.500-5.500-1.500-8 .5-2.500-2-5.500-2-8-.5zM12 6v13"/>'),
  bell: svg('<path d="M6 10a6 6 0 0112 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.500h4"/>'),
};
const TINT = ["#ffd25e", "#ffb3a7", "#a9dcf5", "#b9e6b0", "#dcc6f5"];
const stamp = (i) => `<span class="stamp" style="--c:${TINT[i % 5]}"><span>${img(DAYS[i].i)}<b>№ ${i + 1}</b></span></span>`;

/* Сцены сериала: фон нарисован, герои стоят на полу */
const BACK = {
  sea: '<path fill="#8fd0f7" d="M0 0h360v230H0z"/><circle cx="300" cy="46" r="24" fill="#ffd94d"/><path fill="#fff" opacity=".9" d="M40 52q6-18 24-12 10-16 26-4 18-2 18 16zM176 36q5-12 17-8 8-11 19-2 12 0 12 10z"/><path fill="#2a78c2" d="M0 108h360v60H0z"/><path stroke="#9fd2f5" stroke-width="4" stroke-linecap="round" d="M30 126h46M130 140h60M250 124h54M210 154h36M60 154h30"/><path fill="#f0d08a" d="M0 166q90-18 180-4t180-6v74H0z"/>',
  sunset: '<path fill="#ff9d6c" d="M0 0h360v230H0z"/><path fill="#ffc27a" d="M0 62h360v60H0z"/><circle cx="180" cy="108" r="42" fill="#fff0b0"/><path fill="#7a3e73" d="M0 108h360v60H0z"/><path stroke="#ffd59b" stroke-width="5" stroke-linecap="round" d="M130 122h100M146 138h68M160 154h40"/><path fill="#c98a62" d="M0 166q90-18 180-4t180-6v74H0z"/>',
  night: '<path fill="#1d2b5a" d="M0 0h360v230H0z"/><circle cx="296" cy="46" r="24" fill="#fff3c4"/><circle cx="286" cy="40" r="22" fill="#1d2b5a"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" d="M50 40h.1M110 66h.1M170 30h.1M230 74h.1M30 92h.1M334 104h.1"/><path fill="#111b3d" d="M24 190v-62l34-28 34 28v62zM250 190v-50l30-24 30 24v50z"/><path fill="#ffd25e" d="M48 138h20v20H48zM272 146h16v16h-16z"/><path fill="#2c3f2f" d="M0 176h360v54H0z"/>',
  home: '<path fill="#f7c9b8" d="M0 0h360v230H0z"/><path fill="#fff" d="M30 26h92v80H30z"/><path fill="#9bd4f5" d="M37 33h36v66H37zM79 33h36v66H79z"/><path fill="#c81d2c" d="M22 18h108v9H22z"/><path fill="#fff" d="M236 34h84v56h-84z"/><path fill="#2a78c2" d="M243 62h70v21h-70z"/><path fill="#ffe08a" d="M243 41h70v21h-70z"/><path fill="#a8643c" d="M0 168h360v62H0z"/><path stroke="#8b4e2b" stroke-width="3" d="M0 190h360M0 212h360"/>',
  street: '<path fill="#bfe6fb" d="M0 0h360v230H0z"/><path fill="#e76f51" d="M0 60h84v116H0z"/><path fill="#ffd25e" d="M84 42h84v134H84z"/><path fill="#6ab7a8" d="M168 66h92v110h-92z"/><path fill="#f3a6b5" d="M260 48h100v128H260z"/><path fill="#fff" d="M16 82h22v28H16zM50 82h22v28H50zM102 66h20v28h-20zM134 66h20v28h-20zM186 86h22v26h-22zM222 86h22v26h-22zM280 72h22v28h-22zM320 72h22v28h-22z"/><path fill="#14213d" opacity=".7" d="M112 128h28v48h-28zM200 130h28v46h-28z"/><path fill="#8b95a8" d="M0 174h360v56H0z"/><path stroke="#fff" stroke-width="5" stroke-dasharray="26 18" d="M0 218h360"/>',
  garden: '<path fill="#bfe6fb" d="M0 0h360v230H0z"/><circle cx="56" cy="44" r="22" fill="#ffd94d"/><path fill="#5aa65a" d="M0 120q30-40 60-14 30-34 64-6 36-30 66 2 34-34 66-2 30-30 60-2 24-20 44-2v70H0z"/><path fill="#fff" d="M0 132h360v8H0zM0 156h360v8H0zM14 118h12v54H14zM64 118h12v54H64zM114 118h12v54h-12zM164 118h12v54h-12zM214 118h12v54h-12zM264 118h12v54h-12zM314 118h12v54h-12z"/><path fill="#7cc36a" d="M0 168h360v62H0z"/>',
};
BACK.rain = BACK.street.replace("#bfe6fb", "#8fa3ba") + `<path stroke="#e8f3ff" stroke-width="3" stroke-linecap="round" opacity=".85" d="${Array.from({ length: 34 }, (_, i) => `M${(i * 53) % 360} ${(i * 37) % 170}l-7 20`).join("")}"/>`;
const WHO = { N: ["Рассказчик", ""], A: ["Анна", "anna"], M: ["Майкл", "michael"], T: ["Том", "tom"], Y: ["Мэри", "mary"], R: ["Роза", "rose"], D: ["Медсестра Мэри", "nurse"] };
const PEOPLE = new Set(["anna", "michael", "tom", "mary", "rose", "nurse", "woman-black"]);
function scene(d, sp) {
  const me = sp && WHO[sp][1];
  let L = d.st[2]; if (me && !L.includes(me)) L = [...L.slice(0, 3), me];
  const size = (x) => PEOPLE.has(x) ? 104 : 76, gap = 360 / L.length;
  return `<svg class="scene" viewBox="0 0 360 230" role="img" aria-label="Сцена серии">${BACK[d.st[1]]}${L.map((x, i) => { const z = size(x), cx = gap * (i + .5); return `<ellipse cx="${cx}" cy="212" rx="${z * .36}" ry="7" fill="#14213d" opacity=".25"/><image class="${x === me ? "me" : ""}" href="${ICON(x)}" x="${cx - z / 2}" y="${212 - z}" width="${z}" height="${z}"/>`; }).join("")}</svg>`;
}

/* ---------- звук ---------- */
const packs = {};
const pack = (day) => packs[day] ||= fetch(`a/${day + 1}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete packs[day]; return {}; });
const player = new Audio();
let playId = 0;
function synth(t, slow) {
  return new Promise((r) => {
    if (!window.speechSynthesis) return r();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = slow ? .55 : .8; u.onend = u.onerror = () => r();
    speechSynthesis.speak(u);
  });
}
function hush() { playId++; player.pause(); window.speechSynthesis?.cancel(); $$(".on").forEach((b) => b.classList.remove("on")); }
/** list: [[ключ, день], ...] */
async function speak(list, { slow = false, btn = null } = {}) {
  hush(); const id = playId; btn?.classList.add("on");
  for (const [key, day] of list) {
    const b = (await pack(day))[key]; if (id !== playId) return;
    if (!b) await synth(key.split("|").pop(), slow);
    else await new Promise((r) => {
      player.onended = player.onerror = () => r(); player.onpause = () => { if (!player.ended) r(); };
      player.src = "data:audio/mpeg;base64," + b; player.playbackRate = player.defaultPlaybackRate = slow ? .7 : 1;
      player.play().catch(() => r());
    });
    if (id !== playId) return;
    await new Promise((r) => setTimeout(r, 250)); if (id !== playId) return;
  }
  btn?.classList.remove("on");
}
const sound = '<div class="sound"><button class="play" data-play>' + IC.play + 'Послушать</button><button class="play" data-slow>Медленно</button></div>';
function bindSound(el, list, auto = true) {
  const p = $("[data-play]", el), s = $("[data-slow]", el);
  if (p) p.onclick = () => speak(list, { btn: p });
  if (s) s.onclick = () => speak(list, { btn: s, slow: true });
  if (auto) speak(list, { btn: p });
}

/* ---------- экраны ---------- */
let tab = "home";
const TABS = [["home", "Сегодня", IC.mail], ["album", "Серии", IC.album], ["words", "Слова", IC.word], ["set", "Настройки", IC.bell]];
function go(t) {
  tab = t; hush(); document.body.classList.remove("lesson"); app.onclick = null;
  $("#tabs").innerHTML = TABS.map(([k, n, i]) => `<button data-t="${k}" ${k === t ? 'aria-current="page"' : ""}>${i}${n}</button>`).join("");
  ({ home, album, words, set: settings })[t](); scrollTo(0, 0);
}
$("#tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) go(b.dataset.t); };

const framed = (() => { try { return self !== top; } catch { return true; } })();
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let askInstall = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); askInstall = e; if (!document.body.classList.contains("lesson") && tab !== "words") go(tab); });
function installCard() {
  if (installed() || framed) return "";
  if (isIOS) return `<section class="card"><h2>Поставьте на экран телефона</h2><p class="soft">Тогда будут приходить напоминания.</p><ol><li>Откройте эту страницу в Safari.</li><li>Нажмите «Поделиться»: квадрат со стрелкой вверх.</li><li>Выберите «На экран Домой», потом «Добавить».</li><li>Дальше открывайте с иконки с конвертом.</li></ol></section>`;
  return askInstall ? '<section class="card stack"><h2>Поставьте на экран телефона</h2><button class="btn alt" data-install>Установить</button></section>' : "";
}
function bindInstall() { const b = $("[data-install]"); if (b) b.onclick = async () => { const a = askInstall; askInstall = null; await a.prompt(); go(tab); }; }

function home() {
  const did = !!S.days[ymd()], i = S.n % NUM, d = DAYS[i], st = streak(), run = S.run && S.run.n === S.n;
  const showP = did && S.n ? DAYS[(S.n - 1) % NUM] : d, pi = DAYS.indexOf(showP);
  const mon = addDays(-((new Date().getDay() + 6) % 7));
  app.innerHTML = `<div class="stack">
  <section class="env"><div><div class="top2"><div><p class="soft">${did ? "На сегодня всё. Завтра:" : run ? "Вы остановились здесь" : "Вам письмо"}</p><h1>Серия ${i + 1}. ${esc(d.st[0])}</h1></div>${stamp(i)}</div>
  ${did ? "" : `<button class="btn red" data-go="next">${run ? "Продолжить" : "Открыть письмо"}</button><p class="soft small">Минут 10-15. Можно делать по частям.</p>`}</div></section>
  ${did ? `${Object.keys(S.cards).length > 3 ? '<button class="btn" data-go="rep">Повторить слова</button>' : ""}<button class="btn alt" data-go="next">${run ? "Продолжить следующую серию" : "Открыть следующую сейчас"}</button>` : ""}
  <section class="card phrase"><div><span class="soft small">Фраза дня</span><b lang="en">${esc(showP.p[0])}</b><span>${esc(showP.p[1])}</span></div><button class="ib" data-ph aria-label="Послушать фразу дня">${IC.play}</button></section>
  ${installCard()}
  <section class="card"><h2>${st > 1 ? `${st} ${plural(st, "день", "дня", "дней")} подряд` : "Эта неделя"}</h2><div class="week">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((n, j) => { const k = ymd(addDays(j, mon)); return `<div class="${S.days[k] ? "f" : ""} ${k === ymd() ? "now" : ""}"><i role="img" aria-label="${S.days[k] ? "занимались" : "не было"}"></i>${n}</div>`; }).join("")}</div></section></div>`;
  $("[data-ph]").onclick = (e) => speak([[showP.p[0], pi]], { btn: e.currentTarget });
  $$("[data-go]").forEach((b) => { b.onclick = () => b.dataset.go === "rep" ? practice() : lesson(S.n); });
  bindInstall(); pack(i);
}
function album() {
  const open = Math.min(S.n, NUM);
  app.innerHTML = `<h1>Серии</h1><p class="soft" style="margin:6px 0 16px">${open ? `Собрано марок: ${open} из ${NUM}. Нажмите на марку и посмотрите серию ещё раз.` : "За каждую серию вы получите марку. Она появится здесь."}</p>
  <div class="album">${DAYS.map((d, i) => i < open ? `<button data-i="${i}">${stamp(i)}${esc(d.st[0])}</button>` : `<button disabled><span class="no">${i + 1}</span></button>`).join("")}</div>`;
  $$("[data-i]").forEach((b) => { b.onclick = () => start({ n: +b.dataset.i, kind: "watch", q: [{ t: "story", d: +b.dataset.i, i: 0 }] }); });
}
function words() {
  const all = Object.keys(S.cards).filter(word).reverse();
  app.innerHTML = `<h1>Мои слова</h1><p class="soft" style="margin:6px 0 16px">${all.length ? `Уже ${all.length}. Нажмите на синий кружок, чтобы послушать.` : "Слова появятся здесь после первого письма."}</p>
  ${all.length ? `<div class="stack">${all.length > 3 ? '<button class="btn" id="rp">Повторить слова</button>' : ""}<section class="card" style="padding:4px 16px">${all.map((k) => { const w = word(k); return `<div class="w">${img(w.ic) || "<span></span>"}<div><b lang="en">${esc(k)}</b><br>${esc(w.ru)}</div><button class="ib" data-s="${esc(k)}" aria-label="Послушать ${esc(k)}">${IC.play}</button></div>`; }).join("")}</section></div>` : ""}`;
  if ($("#rp")) $("#rp").onclick = practice;
  $$("[data-s]").forEach((b) => { b.onclick = () => { const w = word(b.dataset.s); speak([[w.en, w.day], [plain(w.ex), w.day]], { btn: b }); }; });
}

/* ---------- напоминания ---------- */
const canPush = () => !framed && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
async function api(body) {
  const r = await fetch("api/push", body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "fail"); return j;
}
const subNow = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
async function sync(sub) {
  if (!S.push || !canPush()) return;
  sub = sub || await subNow(); if (!sub) { S.push = false; save(); return; }
  const d = DAYS[S.n % NUM];
  await api({ sub: sub.toJSON(), times: S.times, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, done: Object.keys(S.days).sort().pop() || "", title: d.st[0], phrase: d.p[0], ru: d.p[1], streak: streak(), next: S.n });
}
async function pushOn() {
  if (await Notification.requestPermission() !== "granted") throw new Error("denied");
  const { key } = await api();
  const raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const pm = (await navigator.serviceWorker.ready).pushManager;
  const sub = await pm.getSubscription() || await pm.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  S.push = true; save();
  try { await sync(sub); } catch (e) { S.push = false; save(); throw e; }
  await api({ action: "test", sub: sub.toJSON() });
}
const pushErr = (e) => ({ denied: "Телефон запретил уведомления. Разрешите их в настройках телефона.", "no-db": "Напоминания на сайте ещё не подключены. Это сделает Паша." })[e.message] || "Не получилось. Проверьте интернет и попробуйте ещё раз.";

function settings() {
  const need = isIOS && !installed();
  app.innerHTML = `<h1>Настройки</h1><div class="stack" style="margin-top:16px">${installCard()}
  <section class="card stack"><h2>Напоминания</h2>
  ${framed ? '<p class="soft">Заработают, когда приложение будет стоять на телефоне.</p>' : need ? '<p class="soft">Заработают, когда откроете приложение с иконки на экране.</p>' : !canPush() ? '<p class="soft">Этот браузер не умеет присылать уведомления. На Android откройте страницу в Chrome.</p>' : `
  <p><b>В 10:00, 14:00 и 18:30</b> по ирландскому времени.</p><p class="soft">Посмотрели серию, и сегодня больше не побеспокоим.</p>
  <button class="btn ${S.push ? "alt" : ""}" id="pb">${S.push ? "Выключить" : "Включить напоминания"}</button>`}<p role="status" id="pm">${S.push ? "Включены. Могут прийти минут на 15 позже." : ""}</p></section>
  <section class="card stack"><h2>Размер букв</h2><div class="two"><button class="btn ${S.big ? "alt" : ""}" data-big="">Обычный</button><button class="btn ${S.big ? "" : "alt"}" data-big="1">Крупнее</button></div></section></div>`;
  bindInstall();
  $$("[data-big]").forEach((b) => { b.onclick = () => { S.big = !!b.dataset.big; save(); size(); settings(); }; });
  const msg = (t) => { $("#pm").textContent = t; };
  if (!$("#pb")) return;
  $("#pb").onclick = async (e) => {
    const b = e.currentTarget; b.disabled = true; msg("Минутку…");
    try {
      if (S.push) { const s = await subNow(); if (s) { await api({ action: "off", sub: s.toJSON() }); await s.unsubscribe(); } S.push = false; save(); settings(); }
      else { await pushOn(); settings(); $("#pm").textContent = "Включены. Сейчас придёт пробное уведомление."; }
    } catch (x) { msg(pushErr(x)); b.disabled = false; }
  };
}
const size = () => document.documentElement.classList.toggle("big", S.big);

/* ---------- занятие ----------
   Каждый шаг это простые данные, поэтому занятие можно сохранить и продолжить с того же места. */
let L = null;
const near = (w, n, ok) => { // неверные варианты: сначала из этого урока, потом из пройденных
  const same = DAYS[w.day].w.map((x) => word(x[0])), past = shuffle([...WORDS.values()].filter((x) => x.day < Math.max(w.day, 3)));
  const r = [], seen = new Set([w.ic || w.ru]);
  for (const x of [...shuffle(same), ...past]) { if (r.length === n) break; if (x.en === w.en || !ok(x) || seen.has(x.ic || x.ru)) continue; seen.add(x.ic || x.ru); r.push(x.en); }
  return r;
};
const qHear = (w) => w.ic ? { t: "pic", w: w.en, o: shuffle([w.en, ...near(w, 3, (x) => x.ic)]) } : { t: "ru", w: w.en, o: shuffle([w.en, ...near(w, 3, () => true)]) };
const qHole = (w) => ({ t: "hole", w: w.en, o: shuffle([w.en, ...near(w, 3, () => true)]) });
const qSay = (w) => ({ t: "say", w: w.en, o: shuffle([w.en, ...near(w, 3, () => true)]) });
/** лишние слова для сборки фразы: сначала одно, с десятого урока два */
const spare = (en, day) => { const have = new Set(en.toLowerCase().replace(/[^a-z' ]/g, "").split(" ")); return shuffle(DAYS[day].w.map((x) => x[0]).filter((x) => !have.has(x.toLowerCase()))).slice(0, day < 9 ? 1 : 2); };
const qBuild = (w) => ({ t: "build", w: w.en, en: plain(w.ex), ru: w.exr, d: w.day, x: spare(plain(w.ex), w.day) });
const qSpell = (w) => /^[a-zA-Z]{3,7}$/.test(w.en) ? { t: "spell", w: w.en } : qSay(w);
const qOld = (k) => { const w = word(k), b = S.cards[k].b; return b < 1 ? qHear(w) : b === 1 ? (Math.random() < .5 ? qHole(w) : qSay(w)) : b === 2 ? qBuild(w) : qSpell(w); };
const qMix = ([a, b]) => [{ t: "cmp", a, b }, { t: "two", w: a, o: shuffle([a, b]) }, { t: "two", w: b, o: shuffle([a, b]) }];

function lesson(n) {
  if (S.run && S.run.n === n) return start(S.run);
  const day = n % NUM, d = DAYS[day], W = d.w.map((x) => word(x[0])), again = n >= NUM;
  const card = (w) => again ? [] : [{ t: "card", w: w.en }];
  const old = due().filter((k) => word(k).day !== day).slice(0, 4).map(qOld);
  const mix = S.mix.length ? qMix(S.mix[0]) : [];
  start({ n, kind: "lesson", q: [
    ...old, ...mix,
    ...card(W[0]), ...card(W[1]), ...card(W[2]), qHear(W[1]), qHole(W[0]), qHear(W[2]),
    ...card(W[3]), ...card(W[4]), qHole(W[4]), qHear(W[3]),
    qSay(W[0]), qBuild(W[2]), qSpell(W[1]), qBuild(W[4]),
    { t: "phrase", d: day }, { t: "build", en: d.p[0], ru: d.p[1], d: day, x: spare(d.p[0], day) }, { t: "reply", d: day, o: shuffle([2, 4, 5]) },
    { t: "tip", d: day }, { t: "gram", d: day, i: 0, o: shuffle([1, 2, 3]) }, { t: "gram", d: day, i: 1, o: shuffle([1, 2, 3]) },
    { t: "pair", d: day }, { t: "ear", d: day, a: 2 }, { t: "ear", d: day, a: 0 },
    { t: "story", d: day, i: 0 }, { t: "q", d: day, i: 0, o: shuffle([2, 3, 4]) }, { t: "q", d: day, i: 1, o: shuffle([2, 3, 4]) }, { t: "tf", d: day },
  ] });
}
function practice() {
  const all = Object.keys(S.cards).filter(word), ks = [...new Set([...due(), ...shuffle(all)])].slice(0, 10);
  start({ n: -1, kind: "rep", q: [...(S.mix.length ? qMix(S.mix[0]) : []), ...ks.map((k, i) => S.cards[k].b > 1 ? qOld(k) : [qHole, qSay, qBuild][i % 3](word(k)))] });
}
function start(run) {
  L = { done: 0, ok: 0, all: 0, ...run };
  document.body.classList.add("lesson"); app.onclick = null;
  app.innerHTML = `<div class="bar0"><button class="pause">${L.kind === "watch" ? "Назад" : "Пауза"}</button><div class="bar" role="progressbar" aria-label="Сколько пройдено" aria-valuemin="0" aria-valuemax="100"><i style="width:0"></i></div></div><section class="step"></section><div class="foot" aria-live="polite"></div>`;
  $(".pause").onclick = () => {
    if (L.kind === "watch") return go("album");
    hush(); const ft = $(".foot"); ft.className = "foot";
    $(".step").innerHTML = `<div class="card stack" style="margin-top:8vh"><h1>Отдохните</h1><p>${L.kind === "lesson" ? "Всё сохранится. Потом продолжите с этого же места." : "Слова, на которые уже ответили, сохранятся."}</p></div>`;
    ft.innerHTML = '<button class="btn" id="q2">Заниматься дальше</button><button class="btn alt" id="q1">Выйти</button>';
    $("#q1").onclick = () => go("home"); $("#q2").onclick = show;
  };
  L.q.forEach((s) => pack(s.d ?? word(s.w || s.a).day));
  show();
}
function next() { L.q.shift(); L.done++; show(); }
function show() {
  hush(); scrollTo(0, 0);
  if (L.kind === "lesson") { S.run = { n: L.n, kind: L.kind, q: L.q, done: L.done, ok: L.ok, all: L.all }; save(); }
  const p = Math.round(100 * L.done / (L.done + L.q.length || 1));
  $(".bar i").style.width = p + "%"; $(".bar").setAttribute("aria-valuenow", p);
  if (!L.q.length) return finish();
  const s = L.q[0], el = $(".step"), ft = $(".foot");
  ft.className = "foot"; ft.innerHTML = ""; el.style.animation = "none"; el.offsetWidth; el.style.animation = "";
  V[s.t](s, el, ft);
}
const PRAISE = ["Верно!", "Отлично!", "Молодец!", "Точно!", "Правильно!"];
/** why: html, list: что произнести */
function result(s, good, why, list) {
  const ft = $(".foot");
  ft.className = "foot " + (good ? "ok" : "no");
  ft.innerHTML = `<div><p class="res">${good ? PRAISE[Math.random() * PRAISE.length | 0] : "Почти. Смотрите:"}</p><div class="why">${why}</div></div>${img(word(s.w)?.ic)}<button class="btn" id="nx">Дальше</button>`;
  if (list) speak(list);
  if (!s.re) { L.all++; if (good) L.ok++; if (WORDS.has(s.w)) grade(s.w, good); }
  // ошиблась: тот же вопрос вернётся через пару шагов, но не больше двух раз
  if (!good && (s.re || 0) < 2) L.q.splice(Math.min(4, L.q.length), 0, { ...s, re: (s.re || 0) + 1 });
  // если закрыть телефон прямо сейчас, этот вопрос уже не повторится
  if (L.kind === "lesson") { S.run = { n: L.n, kind: L.kind, q: L.q.slice(1), done: L.done + 1, ok: L.ok, all: L.all }; save(); }
  $("#nx").onclick = next; $("#nx").focus({ preventScroll: true });
}
function confuse(a, b) {
  if (!WORDS.has(a) || !WORDS.has(b)) return;
  if (!S.mix.some((m) => m.includes(a) && m.includes(b))) { S.mix.push([a, b]); S.mix = S.mix.slice(-12); save(); }
}
const wl = (w) => [[w.en, w.day]];
const eq = (w) => `<b lang="en">${esc(w.en)}</b>: ${esc(w.ru)}`;
/** Варианты ответа. fin(индекс, верно?) */
function choose(el, sel, right, fin) {
  const b = $$(sel, el);
  b.forEach((x, i) => { x.onclick = () => { b.forEach((y, j) => { y.disabled = true; y.classList.add(j === right ? "good" : j === i ? "wrong" : "dim"); }); fin(i, i === right); }; });
}
function pickWord(s, el, play) {
  const w = word(s.w);
  choose(el, "[data-o]", s.o.indexOf(s.w), (i, good) => {
    const x = word(s.o[i]); if (!good) confuse(s.w, x.en);
    result(s, good, good ? eq(w) : `${eq(w)}<br>А вы выбрали <span lang="en">${esc(x.en)}</span>, это ${esc(x.ru)}.`, play || wl(w));
  });
}
function tiles(s, el, ft, bits, join, fin, extra = []) {
  const t = shuffle([...bits, ...extra]), out = [];
  ft.innerHTML = '<button class="btn" id="ck" disabled>Проверить</button>';
  const o = $(".out", el), n = $(".in", el);
  const draw = () => {
    o.innerHTML = out.map((i) => `<button class="tile" lang="en" data-x="${i}">${esc(t[i])}</button>`).join("");
    n.innerHTML = t.map((x, i) => `<button class="tile ${out.includes(i) ? "used" : ""}" lang="en" data-n="${i}">${esc(x)}</button>`).join("");
    $("#ck").disabled = !out.length || (!extra.length && out.length !== t.length);
    $$("[data-n]", n).forEach((b) => { b.onclick = () => { out.push(+b.dataset.n); draw(); }; });
    $$("[data-x]", o).forEach((b) => { b.onclick = () => { out.splice(out.indexOf(+b.dataset.x), 1); draw(); }; });
  };
  draw();
  $("#ck").onclick = () => { $$(".tile", el).forEach((b) => { b.disabled = true; }); // «Can you please help me» и «Can you help me please» одинаково верны
    const noPl = (w) => w.filter((x) => x.toLowerCase() !== "please").join(join), mine = out.map((i) => t[i]);
    fin(mine.length === bits.length && noPl(mine) === noPl(bits) && mine.filter((x) => /^please$/i.test(x)).length === bits.filter((x) => /^please$/i.test(x)).length); };
}
const contBtn = (ft, label = "Дальше") => { ft.innerHTML = `<button class="btn" id="nx">${label}</button>`; $("#nx").onclick = next; };
const hole = '<span class="gap" role="img" aria-label="пропуск"></span>';

const bindTr = (el) => { const b = $("[data-tr]", el); b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }; };
const V = {
  card(s, el, ft) {
    const w = word(s.w);
    el.innerHTML = `<p class="task">Новое слово. Повторите вслух</p><div class="card wordcard">${img(w.ic)}<p class="en" lang="en">${esc(w.en)}</p><p class="ru">${esc(w.ru)}</p>${sound}<div class="ex"><p lang="en">${mark(w.ex)}</p><p class="soft">${esc(w.exr)}</p></div></div>`;
    if (!S.cards[w.en]) { S.cards[w.en] = { b: 0, due: ymd(addDays(1)) }; save(); }
    bindSound(el, [[w.en, w.day], [plain(w.ex), w.day]]); contBtn(ft);
  },
  pic(s, el) {
    el.innerHTML = `<p class="task">Послушайте и найдите картинку</p>${sound}<div class="pics">${s.o.map((k, i) => `<button data-o aria-label="Картинка ${i + 1}">${img(word(k).ic)}</button>`).join("")}</div>`;
    bindSound(el, wl(word(s.w))); pickWord(s, el);
  },
  ru(s, el) {
    el.innerHTML = `<p class="task">Послушайте. Что это значит?</p>${sound}<div class="opts">${s.o.map((k) => `<button class="opt" data-o>${esc(word(k).ru)}</button>`).join("")}</div>`;
    bindSound(el, wl(word(s.w))); pickWord(s, el);
  },
  say(s, el) {
    const w = word(s.w);
    el.innerHTML = `<p class="task">Как это по-английски?</p><div class="card wordcard sm">${img(w.ic)}<p class="say">${esc(w.ru)}</p></div><div class="opts">${s.o.map((k) => `<button class="opt" lang="en" data-o>${esc(k)}</button>`).join("")}</div>`;
    pickWord(s, el);
  },
  hole(s, el) {
    const w = word(s.w);
    el.innerHTML = `<p class="task">Какое слово пропущено?</p><div class="card"><p class="say" lang="en">${esc(w.ex).replace(/\[.+?\]/, hole)}</p><p class="soft" style="text-align:center;margin-top:8px">${esc(w.exr)}</p></div><div class="opts">${s.o.map((k) => `<button class="opt" lang="en" data-o>${esc(k)}</button>`).join("")}</div>`;
    pickWord(s, el, [[plain(w.ex), w.day]]);
  },
  spell(s, el, ft) {
    const w = word(s.w);
    el.innerHTML = `<p class="task">Соберите слово из букв</p><div class="card wordcard sm">${img(w.ic)}<p class="say">${esc(w.ru)}</p><div class="sound"><button class="play" data-play>${IC.play}Послушать</button></div></div><div class="tiles out" aria-label="Ваше слово"></div><div class="tiles in"></div>`;
    bindSound(el, wl(w)); tiles(s, el, ft, [...w.en], "", (g) => result(s, g, eq(w), wl(w)));
  },
  build(s, el, ft) {
    el.innerHTML = `<p class="task">Соберите фразу по-английски${s.x?.length ? (s.x.length > 1 ? ". Два слова лишние" : ". Одно слово лишнее") : ""}</p><div class="card"><p class="say">${esc(s.ru)}</p></div><div class="sound" style="margin-top:12px"><button class="play" data-play>${IC.play}Подсказка</button></div><div class="tiles out" aria-label="Ваша фраза"></div><div class="tiles in"></div>`;
    bindSound(el, [[s.en, s.d]], false);
    tiles(s, el, ft, s.en.replace(/[.,!?]/g, "").split(" "), " ", (g) => result(s, g, `<b lang="en">${esc(s.en)}</b>`, [[s.en, s.d]]), s.x);
  },
  phrase(s, el, ft) {
    const p = DAYS[s.d].p;
    el.innerHTML = `<p class="task">Фраза дня. Скажите её вслух два раза</p><div class="card wordcard">${img("love-letter")}<p class="en" lang="en" style="font-size:1.7rem">${esc(p[0])}</p><p class="ru">${esc(p[1])}</p>${sound}</div>`;
    bindSound(el, [[p[0], s.d]]); contBtn(ft);
  },
  reply(s, el) {
    const p = DAYS[s.d].p;
    el.innerHTML = `<p class="task">Вам говорят это. Что вы ответите?</p><div class="bub a"><span lang="en">${esc(p[0])}</span><button class="ib" data-play aria-label="Послушать">${IC.play}</button></div><div class="opts">${s.o.map((i) => `<button class="opt" lang="en" data-o>${esc(p[i])}</button>`).join("")}</div>`;
    bindSound(el, [[p[0], s.d]]);
    choose(el, "[data-o]", s.o.indexOf(2), (_, g) => result(s, g, `<b lang="en">${esc(p[2])}</b><br>${esc(p[3])}`, [[p[2], s.d]]));
  },
  tip(s, el, ft) {
    el.innerHTML = `<p class="task">Маленькая подсказка</p><div class="card" style="font-size:1.2rem;line-height:1.5">${esc(DAYS[s.d].tip).replace(/[A-Za-z][A-Za-z' ]*[A-Za-z']|\b[A-Za-z]\b/g, '<b lang="en">$&</b>')}</div>`;
    contBtn(ft, "Понятно");
  },
  gram(s, el) {
    const g = DAYS[s.d].g[s.i], full = g[0].replace("___", g[1]);
    el.innerHTML = `<p class="task">Какое слово пропущено?</p><div class="card"><p class="say" lang="en">${esc(g[0]).replace("___", hole)}</p><p class="soft" style="text-align:center;margin-top:8px">${esc(g[4])}</p></div><div class="opts">${s.o.map((i) => `<button class="opt" lang="en" data-o>${esc(g[i])}</button>`).join("")}</div>`;
    choose(el, "[data-o]", s.o.indexOf(1), (_, ok) => result(s, ok, `<b lang="en">${esc(full)}</b><br>${esc(g[4])}`, [[full, s.d]]));
  },
  pair(s, el, ft) {
    const x = DAYS[s.d].x;
    el.innerHTML = `<p class="task">Эти слова легко перепутать. Нажмите на каждое и послушайте разницу</p><div class="vs">${[0, 2].map((i) => `<button data-i="${i}">${IC.play}<b lang="en">${esc(x[i])}</b><span>${esc(x[i + 1])}</span></button>`).join("")}</div>`;
    $$("[data-i]", el).forEach((b) => { b.onclick = () => speak([[x[b.dataset.i], s.d]]); });
    speak([[x[0], s.d], [x[2], s.d]]); contBtn(ft);
  },
  ear(s, el) {
    const x = DAYS[s.d].x;
    el.innerHTML = `<p class="task">Какое слово вы слышите?</p>${sound}<div class="opts">${[0, 2].map((i) => `<button class="opt" data-o><b lang="en">${esc(x[i])}</b><br><span class="soft">${esc(x[i + 1])}</span></button>`).join("")}</div>`;
    bindSound(el, [[x[s.a], s.d]]);
    choose(el, "[data-o]", s.a / 2, (_, g) => result(s, g, `<b lang="en">${esc(x[s.a])}</b>: ${esc(x[s.a + 1])}`, g ? null : [[x[0], s.d], [x[2], s.d]]));
  },
  cmp(s, el, ft) {
    const p = [word(s.a), word(s.b)];
    el.innerHTML = `<p class="task">Эти два слова вы недавно перепутали. Посмотрите ещё раз</p><div class="vs">${p.map((w, i) => `<button data-i="${i}">${img(w.ic)}<b lang="en">${esc(w.en)}</b><span>${esc(w.ru)}</span>${IC.play}</button>`).join("")}</div>`;
    $$("[data-i]", el).forEach((b) => { b.onclick = () => speak(wl(p[b.dataset.i])); });
    S.mix = S.mix.filter((m) => !(m.includes(s.a) && m.includes(s.b))); save();
    speak([...wl(p[0]), ...wl(p[1])]); contBtn(ft);
  },
  two(s, el) {
    el.innerHTML = `<p class="task">Послушайте. Что это?</p>${sound}<div class="opts">${s.o.map((k) => `<button class="opt" data-o>${esc(word(k).ru)}</button>`).join("")}</div>`;
    bindSound(el, wl(word(s.w))); pickWord(s, el);
  },
  story(s, el, ft) {
    const d = DAYS[s.d], x = d.s[s.i], last = s.i === d.s.length - 1;
    el.innerHTML = `<p class="task">Серия ${s.d + 1}. ${esc(d.st[0])}</p>${scene(d, x[0])}<div class="sub"><p class="who">${WHO[x[0]][0]}</p><p class="t" lang="en">${esc(x[1])}</p><p class="soft" id="tr" hidden>${esc(x[2])}</p><button class="link" id="tb" style="padding-left:0">Показать перевод</button></div><div class="sound" style="margin-top:12px"><button class="play" data-play>${IC.play}Ещё раз</button><button class="play" data-slow>Медленно</button></div><div class="dots" aria-hidden="true">${d.s.map((_, i) => `<i class="${i <= s.i ? "f" : ""}"></i>`).join("")}</div>`;
    $("#tb").onclick = () => { $("#tr").hidden = false; $("#tb").remove(); };
    bindSound(el, [[x[0] + "|" + x[1], s.d]]);
    ft.innerHTML = `<div class="${s.i ? "two" : ""}">${s.i ? '<button class="btn alt" id="bk">Назад</button>' : ""}<button class="btn" id="nx">${last ? (L.kind === "watch" ? "Конец серии" : "К вопросам") : "Дальше"}</button></div>`;
    if (s.i) $("#bk").onclick = () => { s.i--; show(); };
    $("#nx").onclick = () => { if (last) next(); else { s.i++; show(); } };
  },
  q(s, el) {
    const q = DAYS[s.d].q[s.i];
    el.innerHTML = `<p class="task">Вопрос по серии</p><div class="bub a"><span lang="en">${esc(q[0])}</span><button class="ib" data-play aria-label="Послушать">${IC.play}</button></div><button class="link" data-tr>Перевести вопрос</button><p class="soft" hidden>${esc(q[1])}</p><div class="opts">${s.o.map((i) => `<button class="opt" lang="en" data-o>${esc(q[i])}</button>`).join("")}</div>`;
    bindTr(el); bindSound(el, [[q[0], s.d]]);
    choose(el, "[data-o]", s.o.indexOf(2), (_, g) => result(s, g, `<b lang="en">${esc(q[2])}</b>`, [[q[2], s.d]]));
  },
  tf(s, el) {
    const v = DAYS[s.d].v, yes = v[0] === "+";
    el.innerHTML = `<p class="task">Так было в серии или нет?</p><div class="bub a"><span lang="en">${esc(v[1])}</span><button class="ib" data-play aria-label="Послушать">${IC.play}</button></div><button class="link" data-tr>Перевести</button><p class="soft" hidden>${esc(v[2])}</p><div class="opts"><button class="opt" data-o>Да, правда</button><button class="opt" data-o>Нет, неправда</button></div>`;
    bindTr(el); bindSound(el, [[v[1], s.d]]);
    choose(el, "[data-o]", yes ? 0 : 1, (_, g) => result(s, g, `<b lang="en">${esc(v[1])}</b><br>${esc(v[2])} ${yes ? "Это правда." : "Это неправда."}`));
  },
};

function finish() {
  if (L.kind === "watch") return go("album");
  const les = L.kind === "lesson", day = les ? L.n % NUM : 0, d = DAYS[day], more = S.n + 1 >= NUM && day === NUM - 1;
  if (les) { S.days[ymd()] = 1; if (L.n === S.n) S.n++; S.run = null; save(); sync().catch(() => {}); }
  $(".bar0").remove();
  $(".step").innerHTML = les ? `<div class="fin" style="padding-top:12px">${stamp(day)}<h1>Марка № ${day + 1} ваша!</h1>
    <div class="card" style="width:100%"><p class="soft">Сегодня вы занимались словами</p><p style="font-size:1.15rem;font-weight:700" lang="en">${d.w.map((w) => esc(w[0])).join(", ")}</p></div>
    <div class="card" style="width:100%"><p class="soft">${more ? "Финал" : "В следующей серии"}</p><p style="font-size:1.15rem">${esc(d.c)}</p>${more ? "<p>Завтра начнём сначала, но уже посложнее.</p>" : ""}</div></div>`
    : `<div class="fin" style="padding-top:8vh">${`<img class="ic" style="width:150px" src="${ICON("party-popper")}" alt="">`}<h1>Повторили!</h1><p class="ru">С первого раза верно ${L.ok} из ${L.all}.</p></div>`;
  const ft = $(".foot"); ft.className = "foot";
  ft.innerHTML = `${les && !S.push && canPush() && !(isIOS && !installed()) ? '<button class="btn alt" id="rm">Напоминать каждый день</button>' : ""}<button class="btn" id="hm">Готово</button>`;
  $("#hm").onclick = () => go("home"); if ($("#rm")) $("#rm").onclick = () => go("set");
}

/* ---------- запуск ---------- */
size();
if (!framed && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
try { navigator.storage?.persist?.().catch(() => {}); } catch {}
let shown = ymd();
document.addEventListener("visibilitychange", () => { if (document.hidden) return hush(); if (shown !== ymd()) { shown = ymd(); if (!document.body.classList.contains("lesson")) go(tab); } });
go("home");
sync().catch(() => {});
