// SceneSense companion: tabs, connection, settings, and wiring the device's
// events to the views. Load order: i18n, icons, texts, faults, store, ble,
// demo, voice, views, places, app.

// ------------------------------------------------------------- helpers ----
function toast(text, ms = 2600) {
  const el = $("toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, ms);
}

function openDialog(html, onOk) {
  const dlg = $("dlg"), form = $("dlgForm");
  form.innerHTML = html;
  dlg.onclose = () => { if (dlg.returnValue === "ok") onOk(form); };
  dlg.showModal();
}

function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  document.querySelectorAll(".tabbar button").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  if (name === "timeline") renderTimeline();
  if (name === "device") renderDevice();
  if (name === "places" && Device.connected) Device.send("places");
  window.scrollTo({ top: 0 });
}

function setTheme(name) {
  document.documentElement.dataset.theme = name;
  document.querySelectorAll("[data-theme-pick]").forEach(b => b.classList.toggle("active", b.dataset.themePick === name));
  try { localStorage.setItem("scenesense.theme", name); } catch { /* ignore */ }
  document.querySelector('meta[name="theme-color"]').content = cssVar("--bg") || "#111315";
  renderAll();
}

function renderAll() {
  renderLive();
  renderDevice();
  Places.render();
  if ($("view-timeline").classList.contains("active")) renderTimeline();
  syncSettingsForm();
}

// ---------------------------------------------------------- connection ----
function renderConnection(state) {
  const btn = $("connBtn");
  btn.className = `conn ${state === "on" ? "on" : state === "connecting" ? "busy" : state === "demo" ? "demo" : ""}`;
  $("connText").textContent = state === "on" ? t("c.connected") : state === "connecting" ? t("c.connecting")
    : state === "demo" ? t("c.demoOn") : t("c.connect");
  $("deviceName").textContent = state === "off" ? t("c.notConnected") : state === "demo" ? t("c.demoNote") : Device.name;
  $("demoBtn").textContent = state === "demo" ? t("c.demoStop") : t("c.demo");
}

$("connBtn").onclick = async () => {
  if (Device.connected || Device.state === "connecting") return Device.disconnect();
  if (!Device.supported()) return toast(t("c.noBluetooth"), 6000);
  try { await Device.connect(); } catch (e) { if (e.message !== "no-bluetooth") toast(e.message); renderConnection("off"); }
};
$("demoBtn").onclick = () => (Device.state === "demo" ? Device.disconnect() : (Device.useDemo(), showView("live")));

Device.on("connection", state => {
  renderConnection(state);
  if (state === "on" || state === "demo") {
    Places.reset();
    // Keep phone and device in the same language.
    setTimeout(() => { Device.send(`set lang=${LANG}`); Device.send("places"); Device.send("learning"); }, 400);
  }
  if (state === "off") { State.status = null; renderAll(); }
});

let previousMask = 0;
Device.on("status", s => {
  State.status = s;
  // Record fault changes for the history.
  const changed = (s.f ^ previousMask) >>> 0;
  FAULTS.forEach((f, i) => { if ((changed >>> i) & 1) Store.addFaultEvent(f.code, !!((s.f >>> i) & 1)); });
  const fresh = (s.f & ~previousMask) >>> 0;
  if (FAULTS.some((f, i) => ((fresh >>> i) & 1) && f.sev === "error")) toast(`⚠ ${faultText(activeFaults(fresh)[0]).title}`, 5000);
  previousMask = s.f;
  renderLive();
  if ($("view-device").classList.contains("active")) renderDevice();
  $("faultDot").hidden = !activeFaults(s.f).some(f => f.sev !== "info");
  syncSettingsForm();
});

Device.on("decision", d => {
  // Silent microphone (not wired or broken): firmware 1.1.0+ says so with "ms";
  // older firmware is recognised by its level (-120 dBFS = no signal at all).
  if (d.ms == null) d.ms = d.db != null && d.db <= -90 ? 1 : 0;
  if (d.ms) d.nv = 0;
  State.last = d;
  $("fbBox").hidden = !!d.ms;                 // nothing to learn from silence
  State.lastAt = Date.now();
  if (!d.ms) Store.addDecision({ ...d, at: Date.now() });   // silence is not a place you were in
  EarVoice.onDecision(d);
  if (!d.ms) Places.checkReminders(d);
  renderLive();
  if ($("view-timeline").classList.contains("active") && dayOffset === 0) renderTimeline();
});

const logLines = [];
Device.on("reply", line => {
  logLines.push(`${new Date().toLocaleTimeString()}  ${line}`);
  if (logLines.length > 300) logLines.shift();
  $("log").textContent = logLines.join("\n");
  $("log").scrollTop = 1e9;
  Places.onReply(line);
  const f = line.split(",");
  if (f[0] === "UPDATE" || f[0] === "CAL" || f[0] === "SELFTEST" || line.startsWith("ERROR")) toast(line.replace(/,/g, " · "), 4000);
});

// ------------------------------------------------------------ settings ----
let settingsTouched = 0;   // ignore device echoes for a moment after the user moves a control

function syncSettingsForm() {
  const s = State.status;
  document.querySelectorAll("#langSeg button").forEach(b => b.classList.toggle("active", b.dataset.lang === LANG));
  document.querySelectorAll("#earSeg button").forEach(b => b.classList.toggle("active", b.dataset.ear === EarVoice.mode));
  if (!s || Date.now() - settingsTouched < 3000) return;
  $("setVoice").checked = !s.mute;
  $("setVolume").value = s.vol;
  $("setEarVol").value = s.ev ?? 20;
  document.querySelectorAll("#outSeg button").forEach(b => b.classList.toggle("active", (b.dataset.out === "earbuds") === (s.out === 1)));
  $("setHaptics").checked = !!s.hap;
  $("setEarly").value = s.early;
  $("setReject").value = s.rej;
  $("setPause").value = s.pause;
  updateSettingLabels();
}

// What the thresholds mean, measured for the v1.1 int8 model on the PC (reports/esp32/cnn_final/).
const EARLY_TABLE = { 0.5: [0.486, 2.0], 0.6: [0.530, 3.2], 0.7: [0.572, 4.6], 0.8: [0.593, 6.1], 0.9: [0.611, 7.8] };
const REJECT_TABLE = { 0: [1.000, 0.622], 0.3: [0.940, 0.643], 0.4: [0.808, 0.680], 0.5: [0.629, 0.743], 0.6: [0.470, 0.815], 0.7: [0.343, 0.861] };

function updateSettingLabels() {
  $("volVal").textContent = pct($("setVolume").value / 100);
  $("earVolVal").textContent = pct($("setEarVol").value / 100);
  const e = +$("setEarly").value, r = +$("setReject").value;
  $("earlyVal").textContent = pct(e);
  $("rejVal").textContent = pct(r);
  $("pauseVal").textContent = t("c.seconds", { s: $("setPause").value });
  const er = EARLY_TABLE[e.toFixed(1)] && Math.abs(e - +e.toFixed(1)) < 0.01 ? EARLY_TABLE[e.toFixed(1)] : null;
  $("earlyInfo").textContent = er ? t("set.earlyInfo", { acc: pct(er[0]), s: num(er[1]) }) : t("set.earlyNone");
  const rr = REJECT_TABLE[+r.toFixed(1)] && Math.abs(r - +r.toFixed(1)) < 0.01 ? REJECT_TABLE[+r.toFixed(1)] : null;
  $("rejInfo").textContent = rr ? t("set.unknownInfo", { cov: pct(rr[0]), acc: pct(rr[1]), all: pct(0.622) }) : "";
}

function bindSetting(id, key, value = el => el.value) {
  $(id).addEventListener("input", () => { settingsTouched = Date.now(); updateSettingLabels(); });
  $(id).addEventListener("change", () => {
    settingsTouched = Date.now();
    if (!Device.connected) return toast(t("c.needConn"));
    Device.send(`set ${key}=${value($(id))}`);
  });
}
bindSetting("setVoice", "muted", el => (el.checked ? 0 : 1));
bindSetting("setVolume", "volume");
bindSetting("setEarVol", "earvol");
document.querySelectorAll("#outSeg button").forEach(b => b.onclick = () => {
  if (!Device.connected) return toast(t("c.needConn"));
  settingsTouched = Date.now();
  document.querySelectorAll("#outSeg button").forEach(x => x.classList.toggle("active", x === b));
  Device.send(`set output=${b.dataset.out}`);
});
bindSetting("setHaptics", "haptics", el => (el.checked ? 1 : 0));
bindSetting("setEarly", "early");
bindSetting("setReject", "reject");
bindSetting("setPause", "pause");

document.querySelectorAll("#langSeg button").forEach(b => b.onclick = () => {
  setLang(b.dataset.lang, false);                   // the Pi server is not here; sync the device instead
  if (Device.connected) Device.send(`set lang=${b.dataset.lang}`);
  renderConnection(Device.state);
  renderAll();
});
document.querySelectorAll("[data-theme-pick]").forEach(b => b.onclick = () => setTheme(b.dataset.themePick));
document.querySelectorAll("#earSeg button").forEach(b => b.onclick = () => { EarVoice.setMode(b.dataset.ear); syncSettingsForm(); });
$("earTest").onclick = () => { EarVoice.resume(); EarVoice.say(EarVoice.sentence({ s: "park", c: 0.7, sure: 1, pl: -1 })); };

$("updateBtn").onclick = () => {
  if (!Device.connected) return toast(t("c.needConn"));
  const ssid = $("wifiSsid").value.trim(), url = $("updateUrl").value.trim();
  if (ssid) Device.send(`wifi ${ssid}|${$("wifiPass").value}`);
  if (url) Device.send(`update ${url}`);
  Store.set("updateUrl", url);
};
$("factoryBtn").onclick = () => {
  if (!Device.connected) return toast(t("c.needConn"));
  if (confirm(t("c.confirmFactory"))) Device.send("factory");
};

// ------------------------------------------------------- other buttons ----
// "Was this right?": ✓ confirms the answer, ✗ asks for the right scene. Either way the
// device stores it as an example for its personal layer (learning.cpp).
let feedbackFor = 0;
function sendFeedback(n, scene) {
  Device.send(`feedback ${n} ${scene}`);
  feedbackFor = n;
  $("fbBox").hidden = true;
  toast(t("c.thanks"));
}
$("fbYes").onclick = () => { if (State.last) sendFeedback(State.last.n, State.last.s); };
$("fbNo").onclick = () => {
  if (!State.last) return;
  const n = State.last.n;
  openDialog(`<h3>${esc(t("c.whichScene"))}</h3><div class="list">${Object.keys(SCENES).map(k =>
    `<button type="button" class="item" data-scene="${k}" style="--sc:${sceneColor(k)};cursor:pointer;color:var(--text)">
      <span class="ic">${iconSvg(k)}</span><span class="title">${esc(t(`scene.${k}`))}</span></button>`).join("")}</div>
    <div class="row-buttons"><button class="ghost" value="cancel">${esc(t("c.cancel"))}</button></div>`, () => {});
  document.querySelectorAll("#dlgForm [data-scene]").forEach(b => b.onclick = () => {
    $("dlg").close("cancel");
    sendFeedback(n, b.dataset.scene);
  });
};
$("learnReset").onclick = () => { if (!Device.connected) return toast(t("c.needConn")); if (confirm(t("c.learnConfirm"))) Device.send("forget_learning"); };
$("setNovelty").onchange = () => Device.connected ? Device.send(`set novelty=${$("setNovelty").checked ? 1 : 0}`) : toast(t("c.needConn"));
$("setAutocal").onchange = () => Device.connected ? Device.send(`set autocal=${$("setAutocal").checked ? 1 : 0}`) : toast(t("c.needConn"));
$("repeatBtn").onclick = () => { if (Device.connected) Device.send("repeat"); EarVoice.repeat(); };
$("selftestBtn").onclick = () => Device.connected ? Device.send("selftest") : toast(t("c.needConn"));
$("calBtn").onclick = () => Device.connected ? Device.send("cal") : toast(t("c.needConn"));
$("calResetBtn").onclick = () => Device.connected ? Device.send("reset") : toast(t("c.needConn"));
$("copyLog").onclick = () => navigator.clipboard?.writeText($("log").textContent).then(() => toast(t("c.copied")));
$("addReminder").onclick = () => Places.addReminder();
$("dayPrev").onclick = () => { dayOffset--; renderTimeline(); };
$("dayNext").onclick = () => { if (dayOffset < 0) { dayOffset++; renderTimeline(); } };
$("exportBtn").onclick = exportCsv;
document.querySelectorAll(".tabbar button").forEach(b => b.onclick = () => showView(b.dataset.view));
window.addEventListener("earmode", syncSettingsForm);
setInterval(() => { if (State.lastAt) $("heroTime").textContent = ago(State.lastAt); }, 5000);

// "Install app" button where the browser offers it (Chrome/Edge on Android and desktop).
let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; $("installBtn").hidden = false; });
window.addEventListener("appinstalled", () => { $("installBtn").hidden = true; installPrompt = null; });
$("installBtn").onclick = async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $("installBtn").hidden = true;
};

// ---------------------------------------------------------------- start ----
(function start() {
  let theme = "graphite";
  try { theme = localStorage.getItem("scenesense.theme") || theme; } catch { /* ignore */ }
  applyI18n();
  setTheme(theme);
  renderConnection("off");
  $("updateUrl").value = Store.get("updateUrl", "");
  updateSettingLabels();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  if (new URLSearchParams(location.search).has("demo")) Device.useDemo();
})();
