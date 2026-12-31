// Every label of the dashboard in English and Turkish.
// Use t("key", {param: value}) in code, and data-i18n="key" (text),
// data-i18n-ph="key" (placeholder) or data-i18n-title="key" (tooltip) in HTML.
// Sentences the device itself produces (explanations, voice) come from the
// server in both languages (app/texts.py).

const DICT = {
  en: {
    "brand.sub": "On-device acoustic scene recognition",
    "theme.graphite": "Graphite", "theme.daylight": "Daylight", "theme.slate": "Slate", "theme.lens": "Lens", "theme.lensnight": "Lens night",
    "theme.title": "Appearance", "theme.note": "Each screen remembers its own choice; the last one chosen becomes the device default for new screens.",
    "tab.live": "Live", "tab.file": "Analyse a file", "tab.guide": "Guide", "tab.about": "About",
    "status.idle": "Idle", "status.live": "Listening", "status.browser": "Listening (this device)",
    "status.replay": "Replaying", "status.calib": "Calibrating",
    "mic.chip": "Mic: {name}", "mic.average": "not calibrated", "mic.calibrated": "calibrated",
    "mic.tau": "TAU device {d}", "mic.browser": "This device's microphone (browser)", "mic.server": "Server: {name}",

    "ctl.start": "Start listening", "ctl.stop": "Stop", "ctl.mic": "Microphone",
    "ctl.calibrate": "Calibrate mic", "ctl.calibrate.tip": "Listens to whatever is around for 30 s and learns this microphone's colouring. No labels needed.",
    "ctl.reset": "Reset", "ctl.reset.tip": "Forget the calibration", "ctl.replayLabel": "Replay a TAU test clip live", "ctl.replay": "Replay",
    "demo.option": "{scene} · {city} · device {d}",

    "hero.ready": "Ready", "hero.press": "Press “Start listening”",
    "hero.intro": "Early decision from the first seconds, final verdict at 10 s.",
    "hero.listening": "Listening", "hero.listeningDots": "Listening…", "hero.replaying": "Replaying {name}",
    "hero.profile": "Microphone profile: {name}", "hero.stopped": "Stopped", "hero.stoppedLast": "Stopped · last verdict",
    "hero.earlyEyebrow": "Early decision · locked at {t} s",
    "hero.earlySub": "Decided after {t} s instead of {T} s: {p} less listening. Final check at {T} s.",
    "hero.tooQuiet": "Too quiet", "hero.quietSub": "The microphone hears almost nothing (under {db} dBFS). Check that it is on and not muted.",
    "hero.listeningT": "Listening · {t} s", "hero.notSure": "Not sure yet: needs {p} to lock an early decision.",
    "hero.finalEyebrow": "Final verdict · take {n}", "hero.confirms": "Confirms the early decision made at {t} s.",
    "hero.changed": "The early decision at {t} s said {scene}; the full 10 s changed it.",
    "hero.noEarly": "No early decision this take; answered after the full 10 s.",
    "hero.unknownSub": "Top guess {scene} at {p} is under the {thr} threshold, so it is rejected instead of guessed.",
    "hero.unsureSub": "Top guess {scene} at {p} is under the {thr} threshold, so it is not given instead of guessed.",
    "hero.novelLive": "Unfamiliar sound…", "hero.novelLiveSub": "So far this sounds unlike the 10 scenes it knows, so no early decision is made. The final check comes at 10 s.",
    "hero.novelSub": "This sound is unlike all 10 scenes it was trained on (distance {d}, limit {limit}), so no scene is given. Closest guess: {scene}.",
    "hero.quietFinal": "Level {db} dBFS is under {limit} dBFS: nothing to classify.",
    "hero.calibrating": "Calibrating microphone", "hero.secondsLeft": "{s} s left",
    "hero.calibSub": "Learning this microphone's colouring from whatever it hears. No labels needed.",
    "hero.calibrated": "Calibrated", "hero.calibratedSub": "Calibrated from {s} s of audio.",
    "hero.error": "Error", "hero.noServer": "Server not reachable",
    "ring.label": "confidence",
    "take.current": "Current take", "take.legendEarly": "Early decision ({name}, locks at ≥ {thr})",
    "take.legendFinal": "Final verdict at 10 s ({name}, {prec})",

    "probs.title": "Scene probabilities", "probs.early": "early system · {t} s heard", "probs.final": "final system · 10 s",
    "insight.title": "Insight", "insight.wait": "waiting", "insight.ask": "Ask the assistant",
    "insight.empty": "An explanation appears after each 10 s verdict: how far to trust it, what it might be confused with, and what to do.",
    "trust.high": "High trust", "trust.medium": "Medium trust", "trust.low": "Low trust", "trust.none": "No answer", "tip": "Tip",
    "spec.title": "Live spectrogram", "spec.sub": "64 mel bands · 22.05 kHz",
    "perf.title": "Performance on this CPU", "perf.ms": "ms per decision", "perf.rt": "of real time used",
    "perf.mem": "MB memory (whole app)", "perf.cpu": "% CPU (100 = one core)",
    "perf.features": "Features", "perf.logistic": "Logistic", "perf.cnn": "CNN",
    "perf.spark": "last {n} decisions · max {ms} ms",
    "perf.facts": "Early system {e} KB · final system {f} KB · CNNs in {prec} ({eng}) · {th} CPU threads · models loaded in {ms} ms",
    "set.title": "Decision settings", "set.unknown": "“Not sure” below", "set.early": "Early decision at",
    "set.unknownInfo": "On the TAU test set this answers {cov} of clips, {acc} of them correctly (all clips: {all}).",
    "set.earlyInfo": "Paper result at this setting: {acc} accuracy, decided after {s} s on average.",
    "set.earlyNone": "Not measured in the paper at this setting.",
    "voice.title": "Voice announcements", "voice.off": "Off", "voice.change": "When the scene changes", "voice.every": "Every take",
    "voice.early": "Say the early decision", "voice.test": "Test voice",
    "voice.info": "Speaks offline with {engine} in the selected language. The microphone ignores the voice while it talks.",
    "voice.none": "No speech engine installed: pip install piper-tts (natural) or sudo apt install espeak-ng.",
    "voice.piper": "Piper (natural voice)", "voice.espeak": "eSpeak NG",
    "tl.title": "Timeline", "tl.sub": "one row per 10 s take", "tl.empty": "Verdicts will appear here.",
    "tl.early": "early {scene} at {t} s", "tl.noEarly": "no early decision", "tl.agrees": "agrees", "tl.changed": "changed",
    "tl.best": "best guess {scene} {p}", "tl.novel": "unlike the known scenes", "tl.summary": "{n} takes · mostly {scene} ({c})", "tl.summaryNone": "{n} takes · no confident answer yet",

    "file.drop": "Drop an audio file", "file.click": "or click to choose",
    "file.formats": "WAV, FLAC, OGG or MP3 · up to 2 minutes, analysed in 10 s takes",
    "file.demo": "…or a TAU test clip", "file.device": "Recording device", "file.auto": "Auto (TAU device from the file name)",
    "file.average": "Unknown device (TAU average)", "file.calibrated": "This computer's calibrated mic", "file.analyse": "Analyse clip",
    "file.busy": "Analysing {name} on this CPU…", "file.error": "Could not analyse: {msg}", "file.clip": "clip",
    "file.truth": "true scene: {scene}", "file.takes": "{s} s · {n} takes", "file.take1": "{s} s · 1 take", "file.profile": "device profile: {name}",
    "file.computed": "computed in {s} s ({p} of real time)", "file.memory": "{mb} MB memory", "file.replay": "Replay live",
    "file.take": "Take {n} · {a}–{b} s", "file.final": "final verdict", "file.rejected": "best guess {scene}, rejected", "file.novel": "unfamiliar sound, closest {scene}", "file.noEarlyNovel": "no early decision (unfamiliar sound)",
    "file.correct": "correct", "file.wrong": "wrong", "file.earlyTag": "early decision: {scene} at {t} s ({p})",
    "file.noEarlyTag": "no early decision (never reached {p})", "file.timing": "Features {f} ms · CNN {c} ms · logistic {l} ms",
    "file.curve": "Confidence while listening", "file.curveSub": "early system", "file.finalProbs": "Final probabilities",

    "chat.button": "Ask", "chat.title": "SceneSense assistant", "chat.powered": "Powered by Claude ({model})", "chat.off": "Not configured",
    "chat.hello": "Ask me about what SceneSense hears, how reliable an answer is, or how to get better results. I see the latest decisions and the test-set facts, never the audio itself.",
    "chat.disabled": "The assistant is off. {reason} Everything else in SceneSense works offline without it.",
    "chat.placeholder": "Ask about what it hears…", "chat.send": "Send", "chat.error": "Could not reach the assistant: {msg}",
    "chat.q1": "Why did it give this answer?", "chat.q2": "How much can I trust it?", "chat.q3": "How do I get better results?",
    "chat.q4": "What is the early decision?", "chat.why": "Why did it give the latest answer, and how much can I trust it?",

    "welcome.title": "Welcome to SceneSense", "welcome.lang": "Choose your language",
    "welcome.s1": "Pick a microphone and press <b>Start listening</b>.",
    "welcome.s2": "Press <b>Calibrate mic</b> once, in a normal place, for 30 seconds.",
    "welcome.s3": "Read the answer: an early decision in the first seconds, the final verdict at 10 s, and an explanation of how far to trust it.",
    "welcome.go": "Get started", "welcome.guide": "Open the guide",
    "footer": "SceneSense runs fully offline on this device. Models are frozen from the study “Real Time, Device Robust Acoustic Scene Classification with Lightweight Classifiers”, trained on TAU Urban Acoustic Scenes 2020 Mobile (10 scenes, 10 European cities).",

    "scene.airport": "Airport", "scene.bus": "Bus", "scene.metro": "Metro", "scene.metro_station": "Metro station",
    "scene.park": "Park", "scene.public_square": "Public square", "scene.shopping_mall": "Shopping mall",
    "scene.street_pedestrian": "Pedestrian street", "scene.street_traffic": "Street traffic", "scene.tram": "Tram",
    "scene.unknown": "Unknown scene", "scene.too_quiet": "Too quiet", "scene.listening": "Listening", "scene.unsure": "Not sure",
    "set.noveltyInfo": "“Unknown scene” is decided separately: by how far the sound is from every training recording. It keeps 95% of familiar scenes and caught about 9 in 10 unfamiliar sounds (ESC-50) in tests.",
  },

  tr: {
    "brand.sub": "Cihaz üzerinde akustik ortam tanıma",
    "theme.graphite": "Grafit", "theme.daylight": "Gündüz", "theme.slate": "Arduvaz", "theme.lens": "Lens", "theme.lensnight": "Lens gece",
    "theme.title": "Görünüm", "theme.note": "Her ekran kendi seçimini hatırlar; en son seçilen görünüm yeni ekranlar için cihazın varsayılanı olur.",
    "tab.live": "Canlı", "tab.file": "Dosya analizi", "tab.guide": "Kılavuz", "tab.about": "Hakkında",
    "status.idle": "Beklemede", "status.live": "Dinliyor", "status.browser": "Dinliyor (bu cihaz)",
    "status.replay": "Oynatılıyor", "status.calib": "Kalibre ediliyor",
    "mic.chip": "Mikrofon: {name}", "mic.average": "kalibre edilmedi", "mic.calibrated": "kalibre edildi",
    "mic.tau": "TAU cihazı {d}", "mic.browser": "Bu cihazın mikrofonu (tarayıcı)", "mic.server": "Sunucu: {name}",

    "ctl.start": "Dinlemeye başla", "ctl.stop": "Durdur", "ctl.mic": "Mikrofon",
    "ctl.calibrate": "Mikrofonu kalibre et", "ctl.calibrate.tip": "Ortamdaki sesleri 30 saniye dinler ve bu mikrofonun ses rengini öğrenir. Etiket gerekmez.",
    "ctl.reset": "Sıfırla", "ctl.reset.tip": "Kalibrasyonu unut", "ctl.replayLabel": "TAU test kaydını canlı oynat", "ctl.replay": "Oynat",
    "demo.option": "{scene} · {city} · cihaz {d}",

    "hero.ready": "Hazır", "hero.press": "“Dinlemeye başla” düğmesine basın",
    "hero.intro": "İlk saniyelerde erken karar, 10. saniyede nihai karar.",
    "hero.listening": "Dinliyor", "hero.listeningDots": "Dinliyor…", "hero.replaying": "Oynatılıyor: {name}",
    "hero.profile": "Mikrofon profili: {name}", "hero.stopped": "Durduruldu", "hero.stoppedLast": "Durduruldu · son karar",
    "hero.earlyEyebrow": "Erken karar · {t}. saniyede kilitlendi",
    "hero.earlySub": "{T} saniye yerine {t} saniyede karar verdi: {p} daha az dinleme. Son kontrol {T}. saniyede.",
    "hero.tooQuiet": "Çok sessiz", "hero.quietSub": "Mikrofon neredeyse hiçbir şey duymuyor ({db} dBFS altında). Açık ve sesinin kapalı olmadığını kontrol edin.",
    "hero.listeningT": "Dinliyor · {t} sn", "hero.notSure": "Henüz emin değil: erken karar için {p} güven gerekiyor.",
    "hero.finalEyebrow": "Nihai karar · çekim {n}", "hero.confirms": "{t}. saniyedeki erken kararı doğruluyor.",
    "hero.changed": "{t}. saniyedeki erken karar {scene} demişti; 10 saniyenin tamamı kararı değiştirdi.",
    "hero.noEarly": "Bu çekimde erken karar yok; 10 saniyenin sonunda yanıt verdi.",
    "hero.unknownSub": "En iyi tahmin {scene} ({p}), {thr} eşiğinin altında; bu yüzden tahmin yürütmek yerine reddedildi.",
    "hero.unsureSub": "En iyi tahmin {scene} ({p}), {thr} eşiğinin altında; bu yüzden tahmin yürütmek yerine yanıt verilmedi.",
    "hero.novelLive": "Tanıdık olmayan ses…", "hero.novelLiveSub": "Şimdiye kadar bu ses bildiği 10 sahneye benzemiyor; bu yüzden erken karar verilmiyor. Son kontrol 10. saniyede.",
    "hero.novelSub": "Bu ses eğitildiği 10 sahnenin hiçbirine benzemiyor (uzaklık {d}, sınır {limit}); bu yüzden sahne söylenmedi. En yakın tahmin: {scene}.",
    "hero.quietFinal": "Seviye {db} dBFS, {limit} dBFS sınırının altında: sınıflandırılacak ses yok.",
    "hero.calibrating": "Mikrofon kalibre ediliyor", "hero.secondsLeft": "{s} sn kaldı",
    "hero.calibSub": "Bu mikrofonun ses rengini duyduğu seslerden öğreniyor. Etiket gerekmez.",
    "hero.calibrated": "Kalibre edildi", "hero.calibratedSub": "{s} saniyelik sesle kalibre edildi.",
    "hero.error": "Hata", "hero.noServer": "Sunucuya ulaşılamıyor",
    "ring.label": "güven",
    "take.current": "Geçerli çekim", "take.legendEarly": "Erken karar ({name}, ≥ {thr} olunca kilitlenir)",
    "take.legendFinal": "10. saniyede nihai karar ({name}, {prec})",

    "probs.title": "Sahne olasılıkları", "probs.early": "erken sistem · {t} sn dinlendi", "probs.final": "nihai sistem · 10 sn",
    "insight.title": "Yorum", "insight.wait": "bekleniyor", "insight.ask": "Asistana sor",
    "insight.empty": "Her 10 saniyelik karardan sonra bir açıklama görünür: ne kadar güvenebileceğiniz, neyle karışabileceği ve ne yapmanız gerektiği.",
    "trust.high": "Yüksek güven", "trust.medium": "Orta güven", "trust.low": "Düşük güven", "trust.none": "Yanıt yok", "tip": "İpucu",
    "spec.title": "Canlı spektrogram", "spec.sub": "64 mel bandı · 22,05 kHz",
    "perf.title": "Bu işlemcideki performans", "perf.ms": "karar başına ms", "perf.rt": "gerçek zamanın kullanılan kısmı",
    "perf.mem": "MB bellek (tüm uygulama)", "perf.cpu": "% CPU (100 = bir çekirdek)",
    "perf.features": "Öznitelikler", "perf.logistic": "Logistic", "perf.cnn": "CNN",
    "perf.spark": "son {n} karar · en çok {ms} ms",
    "perf.facts": "Erken sistem {e} KB · nihai sistem {f} KB · CNN'ler {prec} ({eng}) · {th} CPU iş parçacığı · model yükleme {ms} ms",
    "set.title": "Karar ayarları", "set.unknown": "“Emin değil” eşiği", "set.early": "Erken karar eşiği",
    "set.unknownInfo": "TAU test setinde bu ayar kayıtların {cov} kadarına yanıt verir; bunların {acc} kadarı doğrudur (tüm kayıtlar: {all}).",
    "set.earlyInfo": "Makaledeki sonuç: {acc} doğruluk, ortalama {s} saniyede karar.",
    "set.earlyNone": "Makalede bu ayar ölçülmedi.",
    "voice.title": "Sesli bildirimler", "voice.off": "Kapalı", "voice.change": "Sahne değiştiğinde", "voice.every": "Her çekimde",
    "voice.early": "Erken kararı söyle", "voice.test": "Sesi dene",
    "voice.info": "Seçili dilde {engine} ile çevrimdışı konuşur. Cihaz konuşurken mikrofon kendi sesini dinlemez.",
    "voice.none": "Ses motoru kurulu değil: pip install piper-tts (doğal ses) ya da sudo apt install espeak-ng.",
    "voice.piper": "Piper (doğal ses)", "voice.espeak": "eSpeak NG",
    "tl.title": "Zaman çizelgesi", "tl.sub": "her 10 saniyelik çekim için bir satır", "tl.empty": "Kararlar burada görünecek.",
    "tl.early": "erken: {scene} ({t}. sn)", "tl.noEarly": "erken karar yok", "tl.agrees": "aynı", "tl.changed": "değişti",
    "tl.best": "en iyi tahmin {scene} {p}", "tl.novel": "bilinen sahnelere benzemiyor", "tl.summary": "{n} çekim · çoğunlukla {scene} ({c})", "tl.summaryNone": "{n} çekim · henüz emin bir yanıt yok",

    "file.drop": "Bir ses dosyası sürükleyin", "file.click": "ya da seçmek için tıklayın",
    "file.formats": "WAV, FLAC, OGG veya MP3 · en fazla 2 dakika, 10 saniyelik çekimlerle analiz edilir",
    "file.demo": "…ya da bir TAU test kaydı", "file.device": "Kayıt cihazı", "file.auto": "Otomatik (dosya adındaki TAU cihazı)",
    "file.average": "Bilinmeyen cihaz (TAU ortalaması)", "file.calibrated": "Bu bilgisayarın kalibre edilmiş mikrofonu", "file.analyse": "Kaydı analiz et",
    "file.busy": "{name} bu işlemcide analiz ediliyor…", "file.error": "Analiz edilemedi: {msg}", "file.clip": "kayıt",
    "file.truth": "gerçek sahne: {scene}", "file.takes": "{s} sn · {n} çekim", "file.take1": "{s} sn · 1 çekim", "file.profile": "cihaz profili: {name}",
    "file.computed": "{s} sn'de hesaplandı (gerçek zamanın {p} kadarı)", "file.memory": "{mb} MB bellek", "file.replay": "Canlı oynat",
    "file.take": "Çekim {n} · {a}–{b} sn", "file.final": "nihai karar", "file.rejected": "en iyi tahmin {scene}, reddedildi", "file.novel": "tanıdık olmayan ses, en yakın {scene}", "file.noEarlyNovel": "erken karar yok (tanıdık olmayan ses)",
    "file.correct": "doğru", "file.wrong": "yanlış", "file.earlyTag": "erken karar: {scene}, {t}. sn ({p})",
    "file.noEarlyTag": "erken karar yok ({p} hiç aşılmadı)", "file.timing": "Öznitelikler {f} ms · CNN {c} ms · logistic {l} ms",
    "file.curve": "Dinlerken güven", "file.curveSub": "erken sistem", "file.finalProbs": "Nihai olasılıklar",

    "chat.button": "Sor", "chat.title": "SceneSense asistanı", "chat.powered": "Claude ile çalışır ({model})", "chat.off": "Ayarlanmadı",
    "chat.hello": "SceneSense'in ne duyduğunu, bir yanıtın ne kadar güvenilir olduğunu ya da daha iyi sonuç almanın yollarını sorabilirsiniz. Son kararları ve test sonuçlarını görürüm; sesin kendisini asla görmem.",
    "chat.disabled": "Asistan kapalı. {reason} SceneSense'in geri kalanı onsuz, çevrimdışı çalışır.",
    "chat.placeholder": "Ne duyduğunu sorun…", "chat.send": "Gönder", "chat.error": "Asistana ulaşılamadı: {msg}",
    "chat.q1": "Bu yanıtı neden verdi?", "chat.q2": "Ne kadar güvenebilirim?", "chat.q3": "Daha iyi sonuç nasıl alırım?",
    "chat.q4": "Erken karar nedir?", "chat.why": "Son yanıtı neden verdi ve ona ne kadar güvenebilirim?",

    "welcome.title": "SceneSense'e hoş geldiniz", "welcome.lang": "Dilinizi seçin",
    "welcome.s1": "Bir mikrofon seçin ve <b>Dinlemeye başla</b> düğmesine basın.",
    "welcome.s2": "Normal bir ortamda bir kez, 30 saniyeliğine <b>Mikrofonu kalibre et</b> düğmesine basın.",
    "welcome.s3": "Yanıtı okuyun: ilk saniyelerde erken karar, 10. saniyede nihai karar ve ne kadar güvenebileceğinizi anlatan bir açıklama.",
    "welcome.go": "Başlayalım", "welcome.guide": "Kılavuzu aç",
    "footer": "SceneSense bu cihazda tamamen çevrimdışı çalışır. Modeller “Real Time, Device Robust Acoustic Scene Classification with Lightweight Classifiers” çalışmasından alınmış, değiştirilmemiş haliyle kullanılır; TAU Urban Acoustic Scenes 2020 Mobile ile eğitildi (10 sahne, 10 Avrupa şehri).",

    "scene.airport": "Havalimanı", "scene.bus": "Otobüs", "scene.metro": "Metro", "scene.metro_station": "Metro istasyonu",
    "scene.park": "Park", "scene.public_square": "Meydan", "scene.shopping_mall": "Alışveriş merkezi",
    "scene.street_pedestrian": "Yaya caddesi", "scene.street_traffic": "Trafikli cadde", "scene.tram": "Tramvay",
    "scene.unknown": "Bilinmeyen ortam", "scene.too_quiet": "Çok sessiz", "scene.listening": "Dinliyor", "scene.unsure": "Emin değil",
    "set.noveltyInfo": "“Bilinmeyen ortam” ayrıca belirlenir: sesin tüm eğitim kayıtlarına ne kadar uzak olduğuna bakılır. Testlerde tanıdık sahnelerin %95'ini kabul etti ve tanıdık olmayan seslerin (ESC-50) yaklaşık 10'da 9'unu yakaladı.",
  },
};

let LANG = (() => {
  try { return localStorage.getItem("scenesense.lang") || (navigator.language || "en").slice(0, 2); }
  catch { return "en"; }
})();
if (!DICT[LANG]) LANG = "en";

function t(key, params = {}) {
  const text = DICT[LANG][key] ?? DICT.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? `{${k}}`));
}

// 77% in English, %77 in Turkish.
const pct = v => (LANG === "tr" ? `%${Math.round(v * 100)}` : `${Math.round(v * 100)}%`);
const num = (v, digits = 1) => v.toLocaleString(LANG === "tr" ? "tr-TR" : "en-US",
  { minimumFractionDigits: digits, maximumFractionDigits: digits });

function applyI18n(root = document) {
  document.documentElement.lang = LANG;
  root.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll(".lang-switch button").forEach(b => b.classList.toggle("active", b.dataset.lang === LANG));
}

// Switch the language here, and (sync=true) on the device: voice and other open screens follow.
function setLang(lang, sync = true) {
  if (!DICT[lang]) return;
  LANG = lang;
  try { localStorage.setItem("scenesense.lang", lang); } catch { /* private mode: fine */ }
  applyI18n();
  window.dispatchEvent(new Event("langchange"));
  if (sync) fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language: lang }) }).catch(() => {});
}
