// Texts for the v1.2 app: three modes, Ready/START, group-first answers, the
// Lens look and the new settings. Loaded after texts.js, so a key here replaces
// an older one of the same name (welcome and about texts).
Object.assign(DICT.en, {
  "m.slogan": "Hear the world. Know the machine.",
  "m.learningMachine": "Learning the machine", "m.hunting": "Hunting",
  "h.noDir": "No clear direction", "h.oneMic": "Direction needs the second microphone (PCB version)",
  "d.vib": "vibration {mg} mg", "d.cancelled": "Learning stopped before the end",
  "s.clamped": "Earbud volume limited to {max} by the device",
  "m.scene": "SceneSense", "m.doctor": "Machine doctor", "m.hunter": "Sound hunter",
  "m.sceneSub": "Where am I?", "m.doctorSub": "Is it healthy?", "m.hunterSub": "Where is that sound?",
  "m.demoBadge": "DEMO",
  "m.demoOnly": "Demo: this mode is shown with made-up results. It works with the real device once its firmware supports it (1.2).",
  "m.demoData": "Demo results · made up",
  "m.needsFwMode": "This device has firmware {fw}, which does not have this mode yet. It arrives with firmware 1.2. Nothing below is measured.",

  // ready / listening
  "m.ready": "Ready", "m.readySub": "Press START on the device, or here, to listen.",
  "m.listening": "Listening", "m.listeningT": "Listening · {t} of 10 s",
  "m.speaking": "Answering", "m.paused": "Short pause", "m.pausedSub": "It listens again in a moment.",
  "m.starting": "Starting", "m.calibrating": "Calibrating the microphone", "m.teaching": "Learning your place",
  "m.start": "START", "m.stop": "STOP",
  "m.alwaysOn": "This device listens all the time (firmware {fw}). START and STOP arrive with firmware 1.2.",
  "m.offline": "Not connected", "m.offlineSub": "Connect the device, or try the demo.",

  // groups first
  "g.indoor": "Indoors", "g.outdoor": "Outdoors", "g.transport": "On transport",
  "g.sure": "{group} · {p}", "g.whichOf": "Not sure which: {a} or {b}?",
  "g.notSure": "Not sure", "g.notSureSub": "Maybe {scene}. It needs more time or a clearer sound.",
  "g.info": "The group (indoors, outdoors, transport) was right about 9 times in 10 in tests; the exact place about 6 in 10. So the app always shows the group, and the exact place only when it is sure enough.",

  // machine doctor
  "d.machines": "Machines", "d.addMachine": "Add a machine", "d.machineN": "Machine {n}",
  "d.learn": "Learn its normal sound", "d.relearn": "Learn again", "d.learning": "Learning “{name}”: {d} of {n} s",
  "d.learnHint": "Put the device on the machine while it runs normally. It learns for 60 seconds.",
  "d.notLearned": "Not learned yet", "d.notLearnedSub": "Teach it the healthy sound first.",
  "d.healthy": "Healthy", "d.changed": "Changed", "d.check": "Check soon",
  "d.healthySub": "Sounds like its normal self.", "d.changedSub": "Something sounds different from normal. Keep an eye on it.",
  "d.checkSub": "Clearly different from normal. Have it checked soon.",
  "d.score": "Difference from normal", "d.trend": "Last answers", "d.limit": "limit",
  "d.scoreInfo": "0 = exactly its normal sound; 1 = the limit learned from the machine itself.",

  // sound hunter
  "h.left": "Left", "h.right": "Right", "h.ahead": "Ahead or behind",
  "h.level": "Loudness", "h.closer": "Getting closer", "h.farther": "Getting farther", "h.steady": "About the same",
  "h.history": "Last 20 seconds",
  "h.turnHint": "Two microphones hear left and right, not front and back. Turn around once: if it gets quieter, the sound is behind you.",
  "h.vibrate": "Phone vibrates faster when closer", "h.start": "Start hunting", "h.noSound": "No clear sound yet",

  // settings
  "s.mode": "Mode", "s.brightness": "Screen brightness", "s.light": "Status light",
  "s.howSure": "How sure before it names the exact place",
  "s.howSureInfo": "Below this it says only the group (or “not sure”).",
  "s.spoken": "Spoken answers in my phone", "s.spokenInfo": "The phone speaks each answer. With wireless earbuds connected to the phone, you hear it privately.",
  "s.outPhone": "Phone",
  "s.outInfo2": "Speaker: the device speaks. Wired earbuds: into the device's jack. Phone: the device stays quiet and the phone speaks (in your wireless earbuds).",
  "s.earLimit": "Earbud volume (the device never goes above {max})",
  "s.machineNames": "Machine names", "s.machineNamesInfo": "Names you give your machines, used in the answers and spoken.",
  "s.needsFw": "Needs firmware 1.2",
  "s.theme": "Look",

  // overrides of older texts
  "c.welcomeTitle": "Hear the world. Know the machine.",
  "c.welcomeText": "SceneSense is a pocket listener with three modes: it names the place you are in, tells whether a machine sounds healthy, and helps you find where a sound comes from. Everything is worked out on the device; only results come to this phone.",
  "c.step3": "Press START on the device: the answer appears here.",
  "c.about": "SceneSense recognises 10 everyday scenes with a tiny neural network running on the device itself (the group right about 9 in 10, the exact place about 6 in 10 on the TAU benchmark). Machine doctor and Sound hunter are shown as demos until the firmware supports them. Audio never leaves the device; the phone only receives results.",
});

Object.assign(DICT.tr, {
  "m.slogan": "Dünyayı duy. Makineyi tanı.",
  "m.learningMachine": "Makineyi öğreniyor", "m.hunting": "Arıyor",
  "h.noDir": "Net bir yön yok", "h.oneMic": "Yön için ikinci mikrofon gerekir (PCB sürümü)",
  "d.vib": "titreşim {mg} mg", "d.cancelled": "Öğrenme bitmeden durdu",
  "s.clamped": "Kulaklık sesi cihaz tarafından {max} ile sınırlandı",
  "m.scene": "SceneSense", "m.doctor": "Makine doktoru", "m.hunter": "Ses avcısı",
  "m.sceneSub": "Neredeyim?", "m.doctorSub": "Sağlıklı mı?", "m.hunterSub": "Ses nereden geliyor?",
  "m.demoBadge": "DEMO",
  "m.demoOnly": "Demo: bu mod uydurma sonuçlarla gösteriliyor. Cihazın yazılımı desteklediğinde (1.2) gerçek cihazla çalışır.",
  "m.demoData": "Demo sonuçları · uydurma",
  "m.needsFwMode": "Bu cihazdaki yazılım {fw}; bu mod henüz yok. 1.2 yazılımıyla geliyor. Aşağıdakilerin hiçbiri ölçülmüş değil.",

  "m.ready": "Hazır", "m.readySub": "Dinlemek için cihazda ya da burada START düğmesine basın.",
  "m.listening": "Dinliyor", "m.listeningT": "Dinliyor · 10 saniyenin {t}. saniyesi",
  "m.speaking": "Yanıtlıyor", "m.paused": "Kısa ara", "m.pausedSub": "Birazdan yeniden dinler.",
  "m.starting": "Açılıyor", "m.calibrating": "Mikrofon kalibre ediliyor", "m.teaching": "Yerinizi öğreniyor",
  "m.start": "START", "m.stop": "DUR",
  "m.alwaysOn": "Bu cihaz sürekli dinliyor (yazılım {fw}). START ve DUR, 1.2 yazılımıyla geliyor.",
  "m.offline": "Bağlı değil", "m.offlineSub": "Cihazı bağlayın ya da demoyu deneyin.",

  "g.indoor": "İç mekân", "g.outdoor": "Dış mekân", "g.transport": "Ulaşım aracında",
  "g.sure": "{group} · {p}", "g.whichOf": "Hangisi, emin değil: {a} mı, {b} mi?",
  "g.notSure": "Emin değil", "g.notSureSub": "Belki {scene}. Daha fazla zamana ya da daha net bir sese ihtiyacı var.",
  "g.info": "Testlerde grup (iç mekân, dış mekân, ulaşım) yaklaşık 10'da 9, tam yer ise yaklaşık 10'da 6 doğruydu. Bu yüzden uygulama her zaman grubu, tam yeri ise yalnızca yeterince emin olduğunda gösterir.",

  "d.machines": "Makineler", "d.addMachine": "Makine ekle", "d.machineN": "Makine {n}",
  "d.learn": "Normal sesini öğren", "d.relearn": "Yeniden öğren", "d.learning": "“{name}” öğreniliyor: {n} saniyenin {d}. saniyesi",
  "d.learnHint": "Makine normal çalışırken cihazı üzerine koyun. 60 saniye öğrenir.",
  "d.notLearned": "Henüz öğrenilmedi", "d.notLearnedSub": "Önce sağlıklı sesini öğretin.",
  "d.healthy": "Sağlıklı", "d.changed": "Değişti", "d.check": "Yakında kontrol et",
  "d.healthySub": "Her zamanki sesi gibi.", "d.changedSub": "Normalden farklı bir şey var. Göz kulak olun.",
  "d.checkSub": "Normalden açıkça farklı. Yakında kontrol ettirin.",
  "d.score": "Normalden fark", "d.trend": "Son yanıtlar", "d.limit": "sınır",
  "d.scoreInfo": "0 = tam her zamanki sesi; 1 = makinenin kendisinden öğrenilen sınır.",

  "h.left": "Sol", "h.right": "Sağ", "h.ahead": "Önde ya da arkada",
  "h.level": "Ses gücü", "h.closer": "Yaklaşıyorsunuz", "h.farther": "Uzaklaşıyorsunuz", "h.steady": "Aşağı yukarı aynı",
  "h.history": "Son 20 saniye",
  "h.turnHint": "İki mikrofon sağı ve solu duyar, önü ve arkayı değil. Bir kez arkanızı dönün: ses azalırsa kaynak arkanızdadır.",
  "h.vibrate": "Yaklaştıkça telefon daha sık titreşsin", "h.start": "Aramaya başla", "h.noSound": "Henüz net bir ses yok",

  "s.mode": "Mod", "s.brightness": "Ekran parlaklığı", "s.light": "Durum ışığı",
  "s.howSure": "Tam yeri söylemeden önce ne kadar emin olsun",
  "s.howSureInfo": "Bunun altında yalnızca grubu (ya da “emin değil”) söyler.",
  "s.spoken": "Telefonumda sesli yanıt", "s.spokenInfo": "Telefon her yanıtı söyler. Telefona bağlı kablosuz kulaklıkla bunu yalnızca siz duyarsınız.",
  "s.outPhone": "Telefon",
  "s.outInfo2": "Hoparlör: cihaz konuşur. Kablolu kulaklık: cihazın girişinden. Telefon: cihaz sessiz kalır, telefon konuşur (kablosuz kulaklığınızda).",
  "s.earLimit": "Kulaklık sesi (cihaz asla {max} üstüne çıkmaz)",
  "s.machineNames": "Makine adları", "s.machineNamesInfo": "Makinelerinize verdiğiniz adlar; yanıtlarda kullanılır ve söylenir.",
  "s.needsFw": "1.2 yazılımı gerekir",
  "s.theme": "Görünüm",

  "c.welcomeTitle": "Dünyayı duy. Makineyi tanı.",
  "c.welcomeText": "SceneSense üç modlu bir cep dinleyicisidir: bulunduğunuz yeri söyler, bir makinenin sesinin sağlıklı olup olmadığını anlar ve bir sesin nereden geldiğini bulmanıza yardım eder. Her şey cihazda hesaplanır; bu telefona yalnızca sonuçlar gelir.",
  "c.step3": "Cihazda START düğmesine basın: yanıt burada görünür.",
  "c.about": "SceneSense, cihazın üzerinde çalışan küçük bir sinir ağıyla 10 günlük ortamı tanır (TAU karşılaştırma setinde grup yaklaşık 10'da 9, tam yer yaklaşık 10'da 6 doğru). Makine doktoru ve Ses avcısı, yazılım destekleyene kadar demo olarak gösterilir. Ses cihazdan hiç çıkmaz; telefon yalnızca sonuçları alır.",
});
