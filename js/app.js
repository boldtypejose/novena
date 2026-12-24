"use strict";
const $ = (s, r = document) => r.querySelector(s);
const main = $("#main"), root = document.documentElement;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("novena." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("novena." + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l15-8.5z"/></svg>';
const STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>';

// Some hosts (Claude artifacts) block YouTube players. With <meta name="novena:audio" content="links">
// the play buttons become links that open YouTube, unless the entry has its own MP3 file.
const LINKS = $('meta[name="novena:audio"]')?.content === "links";
const playControl = (src, attrs, label) => LINKS && !src.file
  ? `<a class="play" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${src.videos[0]}">${PLAY}<span>${label} en YouTube</span></a>`
  : `<button class="play" ${attrs}>${PLAY}<span>${label}</span></button>`;

/* ---------- Text ---------- */
const pair = ([es, en], tag = "p", cls = "") =>
  `<div class="pair ${cls}"><${tag} lang="es">${es}</${tag}><${tag} lang="en">${en}</${tag}></div>`;
const heading = t => `<header class="heading">${pair(t, "h1")}</header>`;
const body = rows => rows.map(r => r.r ? pair(r.r, "p", "rubric") : pair(r)).join("");

/* ---------- Steps ---------- */
const STEPS = ["inicio", "consideracion", "virgen", "jose", "gozos", "nino", "villancicos"];
const LABELS = { inicio: "Empezar", consideracion: "Consideración", virgen: "A la Virgen", jose: "A San José", gozos: "Gozos", nino: "Al Niño Jesús", villancicos: "Villancicos" };

function today() {
  const d = new Date();
  return d.getMonth() === 11 && d.getDate() >= 16 && d.getDate() <= 24 ? d.getDate() - 15 : null;
}

// Routes: #dia-9  ·  #dia-9-gozos  ·  #dia-9-villancicos-tutaina
function route() {
  const [d, step, song] = location.hash.replace(/^#(dia-)?/, "").split("-");
  const day = Math.min(9, Math.max(1, parseInt(d, 10) || today() || 1));
  return { day, step: STEPS.includes(step) ? step : null, song: VILLANCICOS.find(v => v.id === song) };
}
const go = (day, step, song) => { location.hash = "dia-" + [day, step, song].filter(Boolean).join("-"); };

function home(day) {
  const now = today();
  const lantern = '<svg viewBox="0 0 46 62" aria-hidden="true"><path class="cap" d="M17 4h12v7H17zM15 55h16v4H15z"/><path class="frame" d="M12 11h22l7 14-7 30H12L5 25z"/><path class="flame" d="M23 22c6 8 7 11 7 15a7 7 0 0 1-14 0c0-4 1-7 7-15z"/></svg>';
  const days = Array.from({ length: 9 }, (_, i) => i + 1).map(n =>
    `<li><button class="day ${n <= day ? "lit" : ""} ${n === day ? "today" : ""}" data-day="${n}" ${n === day ? 'aria-current="true"' : ""}>
      ${lantern}<span>Día ${n}</span><small>${n + 15} dic</small></button></li>`).join("");
  return `<section class="home"><h1>Novena de Aguinaldos</h1>
    <p class="sub" lang="en">The Colombian Christmas novena, in Spanish and English</p>
    <h2>${now ? `Hoy es el día ${now}` : "Elige el día"} <span lang="en" style="color:var(--soft);font-weight:400">· ${now ? `Today is day ${now}` : "Choose the day"}</span></h2>
    <ul class="days">${days}</ul>
    <div class="go"><button class="solid" data-go="inicio">Empezar el día ${day}</button><button class="line" data-go="villancicos">Villancicos</button></div>
    <p class="tip">Para verla en el televisor, abre el Centro de Control del iPhone, toca «Duplicar pantalla» y gira el teléfono. <span lang="en">To show it on a TV, open Control Center on your iPhone, tap Screen Mirroring and turn the phone sideways.</span></p>
  </section>`;
}

function gozos() {
  const button = i => playControl(CORO, `data-coro="${i}"`, "«Ven, ven, ven»");
  return heading(GOZOS.title) + pair(GOZOS.response) + "<br>" + GOZOS.verses.map((v, i) =>
    `<section class="gozo" id="gozo-${i}">${pair(v)}<div class="chorus">${pair(GOZOS.chorus)}${button(i)}</div></section>`).join("") +
    (CORO.file || LINKS ? "" : `<details class="adjust"><summary>Ajustar el coro · Set where the chorus starts and stops</summary>
      Toca un botón de coro y marca aquí el principio y el final. Se guarda en este dispositivo.<br>
      <span lang="en">Play a chorus, then mark its beginning and end here. This device remembers it.</span>
      <div class="go"><button class="line" data-mark="start">Empieza aquí</button><button class="line" data-mark="end">Termina aquí</button><button class="line" data-mark="reset">Borrar</button></div>
      <p id="marks" role="status"></p></details>`);
}

// Songs written in English lead with the English; the Spanish is their translation
const inEnglish = v => v.original === "en";
const songItem = v => {
  const [first, second] = inEnglish(v) ? [1, 0] : [0, 1], langs = ["es", "en"];
  return `<li><button class="song" data-song="${v.id}">${PLAY}<span lang="${langs[first]}">${v.title[first]}${
    v.title[0] === v.title[1] ? "" : `<small lang="${langs[second]}">${v.title[second]}</small>`}</span></button></li>`;
};
const songs = list => `<ul class="songs">${list.map(songItem).join("")}</ul>`;
const songList = () => heading(["Villancicos", "Christmas carols"]) + songs(VILLANCICOS.filter(v => !inEnglish(v))) +
  `<h2 class="group">En inglés <span lang="en">· In English</span></h2>` + songs(VILLANCICOS.filter(inEnglish));

// Songs with our own recording show every verse in the order it is played, so the words can follow along
const timing = v => TIEMPOS[v.id] ?? null;
const SPEEDS = { lento: "Lento", medio: "Medio", rapido: "Rápido" };
const KEYS = { bajo: "−1 tono", original: "Original", alto: "+1 tono" };
for (const v of VILLANCICOS) if (timing(v))
  Object.defineProperty(v, "file", { get: () => `audio/${v.id}-${prefs.speed}-${prefs.key}.mp3` });

const choice = (name, title, en, options) => `<div class="choice" role="group" aria-label="${title} / ${en}"><span>${title}</span><div class="seg">${
  Object.entries(options).map(([k, label]) => `<button data-${name}="${k}" aria-pressed="${prefs[name] === k}">${label}</button>`).join("")}</div></div>`;

// Every speed is the same performance scaled in time, so a moment in one maps exactly onto the others
const atSpeed = (t, seconds, from, to) => t.lead + (seconds - t.lead) * t.tempos[from] / t.tempos[to];

function retune(v, name, value) {
  if (prefs[name] === value) return;
  const from = prefs.speed;
  prefs[name] = value; store.set("prefs", prefs);
  main.querySelectorAll(`[data-${name}]`).forEach(b => b.setAttribute("aria-pressed", b.dataset[name] === value));
  if (!playing) return;
  const at = Math.max(0, atSpeed(timing(v), audio.currentTime, from, prefs.speed));
  audio.src = v.file;
  audio.onloadedmetadata = () => { audio.onloadedmetadata = null; audio.currentTime = at; };
  const p = playing;
  audio.play().catch(e => { if (playing === p && e.name !== "AbortError") fail(v); });
}
const spanLines = (text, n) => text.split("\n").map((l, i) => `<span class="ln" data-n="${n + i}">${l}</span>`).join("\n");
function songPage(v) {
  const t = timing(v);
  let n = 0;
  const verses = (t ? t.order : v.verses.map((_, i) => i)).map(i => {
    const [es, en, ref] = v.verses[i];
    const text = t ? [spanLines(es, n), spanLines(en, n)] : [es, en];
    n += es.split("\n").length;
    return `<div class="verse ${ref ? "ref" : ""}">${pair(text)}</div>`;
  });
  if (!verses.length) verses.push(pair(["La letra tiene derechos de autor, así que aquí solo está el video.", "The lyrics are under copyright, so only the video is here."], "p", "note"));
  return `<div class="${inEnglish(v) ? "from-en" : ""}"><div class="song-title">${heading(v.title)}</div>` +
    `<div class="actions">${playControl(v, "data-toggle-song", "Tocar")}${v.verses.length ? `<button class="line" data-solo>${soloLabel(v)}</button>` : ""}<button class="line" data-all-songs>Todos los villancicos</button></div>
     ${t ? `<div class="choices">${choice("speed", "Velocidad", "Speed", SPEEDS)}${choice("key", "Tono", "Key", KEYS)}</div>` : ""}
     <div class="${v.verses.length ? "lyrics" : ""}">${verses.join("")}</div></div>`;
}
const soloLabel = v => {
  const [own, other] = inEnglish(v) ? ["inglés", "español"] : ["español", "inglés"];
  return prefs.solo ? `Mostrar ${other}` : `Solo ${own}, letra grande`;
};

function follow(v) {
  const t = timing(v); if (!t) return;
  let n = -1;
  if (audio.readyState < 1 || audio.seeking || audio.onloadedmetadata) return;
  const sung = atSpeed(t, audio.currentTime, prefs.speed, "lento") + 0.15;
  while (n + 1 < t.lines.length && t.lines[n + 1] <= sung) n++;
  if (n === follow.line) return;
  follow.line = n;
  main.querySelectorAll(".ln.now").forEach(e => e.classList.remove("now"));
  const now = main.querySelectorAll(`.ln[data-n="${n}"]`);
  now.forEach(e => e.classList.add("now"));
  const verse = now[0]?.closest(".verse");
  if (verse && verse !== follow.verse) { follow.verse = verse; verse.scrollIntoView({ block: "center" }); }
}

let current;
function render() {
  const r = current = route();
  stop();
  if (!r.step) main.innerHTML = home(r.day);
  else if (r.step === "consideracion") {
    const c = CONSIDERACIONES[r.day - 1];
    main.innerHTML = heading([`Consideración del día ${r.day}`, `Meditation for day ${r.day}`]) + body(c);
  } else if (r.step === "gozos") { main.innerHTML = gozos(); showMarks(); }
  else if (r.step === "villancicos") main.innerHTML = r.song ? songPage(r.song) : songList();
  else main.innerHTML = heading(ORACIONES[r.step].title) + body(ORACIONES[r.step].body);

  const i = STEPS.indexOf(r.step), next = r.song ? (n => n.title[inEnglish(n) ? 1 : 0])(nextSong(r.song)) : LABELS[STEPS[i + 1]];
  $("#prev").disabled = !r.step;
  $("#home").disabled = !r.step;
  $("#next").classList.toggle("empty", !next);
  $("#next-label").textContent = next || "";
  window.scrollTo({ top: 0, behavior: "instant" });
  main.focus({ preventScroll: true });
}
const nextSong = v => VILLANCICOS[(VILLANCICOS.indexOf(v) + 1) % VILLANCICOS.length];

function move(delta) {
  const { day, step, song } = current, i = STEPS.indexOf(step);
  if (song) return delta > 0 ? go(day, step, nextSong(song).id) : go(day, step);
  const j = i + delta;
  if (j >= STEPS.length) return;
  go(day, j < 0 ? null : STEPS[j]);
}

/* ---------- Audio: a local file when there is one, YouTube otherwise ---------- */
const box = $("#player"), msg = $("#player-msg");
const audio = new Audio();
let yt = null, ytReady = null, playing = null, timer = null;

function loadYT() {
  return ytReady ??= new Promise((ok, fail) => {
    window.onYouTubeIframeAPIReady = ok;
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { ytReady = null; fail(new Error("youtube")); };
    document.head.append(s);
  });
}

function setButton(btn, on, idle) {
  if (!btn?.isConnected) return;
  btn.innerHTML = (on ? STOP : PLAY) + `<span>${on ? "Detener" : idle}</span>`;
}

function stop() {
  if (!playing) return;
  const p = playing; playing = null;
  clearInterval(timer);
  follow.line = follow.verse = null;
  main.querySelectorAll(".ln.now").forEach(e => e.classList.remove("now"));
  audio.pause();
  try { yt?.destroy(); } catch { /* already gone */ }
  yt = null;
  box.hidden = true; msg.textContent = "";
  document.body.classList.remove("playing", "playing-song");
  setButton(p.btn, false, p.idle);
}

function finish() { const p = playing; stop(); p?.onEnd?.(); }

async function play(src, btn, onEnd) {
  stop();
  const p = playing = { src, btn, onEnd, idle: btn.textContent };
  setButton(btn, true);
  // Keep the stop button clear of the video, which sits at the bottom of the screen
  if (!src.file && btn.getBoundingClientRect().bottom > innerHeight - 290) btn.scrollIntoView({ block: "center" });
  if (src.file) {
    audio.onloadedmetadata = null; audio.src = src.file; audio.onended = finish;
    audio.onerror = () => { if (playing === p) fail(src); };
    audio.play().catch(e => { if (playing === p && e.name !== "AbortError") fail(src); });
    if (timing(src)) document.body.classList.add("playing-song");
    if (src.id) timer = setInterval(() => follow(src), 80);
    return;
  }
  box.hidden = false; document.body.classList.add("playing");
  msg.textContent = "Cargando… Loading…";
  try { await loadYT(); } catch { if (playing === p) fail(src); return; }
  if (playing === p) tryVideo(p, 0);
}

function tryVideo(p, i) {
  const id = p.src.videos[i];
  if (!id) return fail(p.src);
  try { yt?.destroy(); } catch { /* already gone */ }
  $("#yt")?.remove();
  box.prepend(Object.assign(document.createElement("div"), { id: "yt" }));
  yt = new YT.Player("yt", {
    videoId: id, width: "100%", height: "200", host: "https://www.youtube-nocookie.com",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: Math.floor(p.src.start || 0) },
    events: {
      // iOS may still want one tap on the video itself the first time
      onReady: e => { if (playing === p) { msg.textContent = "Si no suena, toca el video. If it is silent, tap the video."; e.target.playVideo(); } },
      onStateChange: e => {
        if (playing !== p) return;
        if (e.data === YT.PlayerState.PLAYING) msg.textContent = "";
        if (e.data === YT.PlayerState.ENDED) finish();
      },
      onError: () => { if (playing === p) tryVideo(p, i + 1); },
    },
  });
  clearInterval(timer);
  timer = setInterval(() => {
    if (p.src.end && yt?.getCurrentTime?.() >= p.src.end) finish();
  }, 150);
}

function fail(src) {
  try { yt?.destroy(); } catch { /* already gone */ }
  yt = null; $("#yt")?.remove();
  box.hidden = false; document.body.classList.add("playing");
  msg.innerHTML = src.videos?.length
    ? `No se pudo reproducir aquí. <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${src.videos[0]}">Abrir en YouTube</a>`
    : "No se pudo reproducir el audio. The audio could not be played.";
}

const coroSource = () => ({ ...CORO, ...store.get("coro", {}) });
function showMarks() {
  const el = $("#marks"); if (!el) return;
  const c = coroSource(), f = s => s.toFixed(1) + " s";
  el.textContent = c.end ? `El coro va de ${f(c.start)} a ${f(c.end)}.` : `El coro empieza en ${f(c.start)} y suena hasta que lo detengas.`;
}
function mark(which) {
  if (which === "reset") { store.set("coro", {}); return showMarks(); }
  const t = yt?.getCurrentTime?.();
  if (t == null) { $("#marks").textContent = "Primero toca un botón de coro. Play a chorus first."; return; }
  const c = { ...store.get("coro", {}), [which]: t };
  if (c.end && c.end <= (c.start ?? CORO.start)) delete c.end;
  store.set("coro", c); showMarks();
  if (which === "end") stop();
}

/* ---------- Events ---------- */
main.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset, { day, song } = current;
  if (d.day) go(d.day);
  else if (d.go) go(day, d.go);
  else if (d.song) go(day, "villancicos", d.song);
  else if (d.speed) retune(song, "speed", d.speed);
  else if (d.key) retune(song, "key", d.key);
  else if ("solo" in d) { prefs.solo = !prefs.solo; store.set("prefs", prefs); applyPrefs(); b.textContent = soloLabel(song); }
  else if ("allSongs" in d) go(day, "villancicos");
  else if (d.mark) mark(d.mark);
  else if (playing?.btn === b) stop();
  else if (d.coro) play(coroSource(), b, () => $(`#gozo-${+d.coro + 1}`)?.scrollIntoView());
  else if ("toggleSong" in d) play(song, b);
});
$("#home").onclick = () => go(current.day);
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
addEventListener("hashchange", render);
addEventListener("keydown", e => {
  if ($("#settings").open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowRight" && current.step) move(1);
  if (e.key === "ArrowLeft" && current.step) move(-1);
});

/* ---------- Settings ---------- */
const prefs = { size: 0, lang: "both", solo: false, speed: "lento", key: "original", theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", ...store.get("prefs", {}) };
function applyPrefs() {
  root.style.setProperty("--scale", (1.12 ** prefs.size).toFixed(3));
  root.dataset.lang = prefs.lang; root.toggleAttribute("data-solo", prefs.solo || prefs.lang === "es"); root.dataset.theme = prefs.theme;
  $('meta[name="theme-color"]').content = prefs.theme === "dark" ? "#0b1c23" : "#f6f8f7";
  document.querySelectorAll("#settings [data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === prefs.lang));
  document.querySelectorAll("[data-theme-set]").forEach(b => b.setAttribute("aria-pressed", b.dataset.themeSet === prefs.theme));
}
$("#settings-btn").onclick = () => $("#settings").showModal();
$("#settings").addEventListener("click", e => {
  if (e.target === e.currentTarget) return e.currentTarget.close();
  const d = e.target.closest("button")?.dataset; if (!d) return;
  if (d.size) prefs.size = Math.max(-2, Math.min(6, prefs.size + +d.size));
  if (d.lang) prefs.lang = d.lang;
  if (d.themeSet) prefs.theme = d.themeSet;
  store.set("prefs", prefs); applyPrefs();
});

// Keep the phone awake while it is being read from or mirrored
async function stayAwake() {
  try { if (document.visibilityState === "visible") await navigator.wakeLock?.request("screen"); } catch { /* not allowed right now */ }
}
document.addEventListener("visibilitychange", stayAwake);
document.addEventListener("click", stayAwake, { once: true });
stayAwake();

applyPrefs();
render();
