// Private voice in the earbuds: the phone's own speech engine says each answer,
// and the earbud buttons control it (Media Session API).
//
// Why a silent sound: phones only send earbud button presses to an app that is
// "playing" something. A quiet looping clip keeps the app the active media
// session while earbud voice is on; it is inaudible.
const EarVoice = (() => {
  let mode = Store.get("earMode", "off");      // off | change | every
  let lastSpoken = "", lastSentence = "", silent = null;

  function sentence(d) {
    const tr = LANG === "tr";
    if (d.ms) return tr ? "Mikrofon sessiz. Kabloları kontrol edin." : "The microphone is silent. Please check the wiring.";
    if (d.nv) return tr ? "Tanıdık olmayan ses" : "Unfamiliar sound";
    if (d.pl >= 0 && d.pn) return tr ? `Yerim: ${d.pn}` : `My place: ${d.pn}`;
    // Group first (right ~9 in 10), the exact place only when the device is sure.
    const ga = typeof groupAnswer === "function" ? groupAnswer(d) : { group: null, p: 0 };
    const group = ga.group ? t(`g.${ga.group}`) : "";
    const scene = t(`scene.${d.s}`).toLowerCase();
    const p = Math.round(d.c * 100);
    if (d.sure) return tr ? `${group}: ${scene}, yüzde ${p}` : `${group}: ${scene}, ${p} percent`;
    if (ga.p >= 0.6) return tr ? `${group}. Tam yerden emin değilim.` : `${group}. Not sure which place.`;
    return tr ? "Emin değilim." : "Not sure.";
  }

  function say(text) {
    if (!("speechSynthesis" in window) || !text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG === "tr" ? "tr-TR" : "en-US";
    const voice = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-").startsWith(u.lang.slice(0, 2)));
    if (voice) u.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  // A one-second silent WAV, built in memory (no file to ship).
  function silentUrl() {
    const rate = 8000, n = rate, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }

  function startMediaSession() {
    if (!("mediaSession" in navigator)) return;
    if (!silent) {
      silent = new Audio(silentUrl());
      silent.loop = true;
      silent.volume = 0.01;
    }
    silent.play().catch(() => {});             // needs a tap first; called from the settings button
    navigator.mediaSession.metadata = new MediaMetadata({ title: "SceneSense", artist: t("c.earVoice") });
    const repeat = () => say(lastSentence);
    navigator.mediaSession.setActionHandler("play", repeat);
    navigator.mediaSession.setActionHandler("pause", repeat);
    navigator.mediaSession.setActionHandler("previoustrack", repeat);
    navigator.mediaSession.setActionHandler("nexttrack", () => {
      setMode(mode === "off" ? Store.get("earModeLast", "change") : "off");
      say(mode === "off" ? (LANG === "tr" ? "Kulaklık sesi kapalı" : "Earbud voice off")
        : (LANG === "tr" ? "Kulaklık sesi açık" : "Earbud voice on"));
    });
  }

  function setMode(m) {
    mode = m;
    Store.set("earMode", m);
    if (m !== "off") {
      Store.set("earModeLast", m);
      startMediaSession();
    } else if (silent) {
      silent.pause();
    }
    window.dispatchEvent(new Event("earmode"));
  }

  function onDecision(d) {
    lastSentence = sentence(d);
    if (mode === "off") return;
    const key = d.pl >= 0 ? `place${d.pl}` : `${d.s}${d.sure}`;
    if (mode === "change" && key === lastSpoken) return;
    lastSpoken = key;
    say(lastSentence);
  }

  // Machine doctor: say the machine's state when it changes (or every time).
  let lastDoctor = "", lastHunt = { at: 0, dir: "" };
  function onDoctor(r) {
    if (mode === "off") return;
    const key = `${r.slot}${r.st}`;
    if (mode === "change" && key === lastDoctor) return;
    lastDoctor = key;
    const st = t(r.st === "ok" ? "d.healthy" : r.st === "changed" ? "d.changed" : "d.check");
    lastSentence = `${r.name}: ${st}`;
    say(lastSentence);
  }
  // Sound hunter: a short word when the direction changes, at most every 3 s.
  function onHunter(f) {
    if (mode === "off" || f.lvl < -60) return;
    const dir = f.dir < -0.2 ? "h.left" : f.dir > 0.2 ? "h.right" : "h.ahead";
    if (dir === lastHunt.dir || Date.now() - lastHunt.at < 3000) return;
    lastHunt = { at: Date.now(), dir };
    say(t(dir));
  }

  return { get mode() { return mode; }, setMode, onDecision, onDoctor, onHunter, say, sentence,
    repeat: () => say(lastSentence), resume: () => mode !== "off" && startMediaSession() };
})();
