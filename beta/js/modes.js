// The three modes of SceneSense v1.2 and the Live page that shows them:
//   scene   names the place: the GROUP first (indoors / outdoors / transport),
//           the exact scene only when the device is sure enough, else "not sure"
//   doctor  Machine doctor: learns a machine's normal sound, then Healthy / Changed / Check soon
//   hunter  Sound hunter: two microphones give left or right, loudness gives nearer or farther
// Doctor and hunter run as clearly marked demos until the firmware reports them in "caps"
// (docs/BLUETOOTH_PROTOCOL.md). Load order: after views.js, before app.js.

// ------------------------------------------------------------ groups ----
const GROUPS = {
  indoor: ["airport", "shopping_mall", "metro_station"],
  outdoor: ["park", "public_square", "street_pedestrian", "street_traffic"],
  transport: ["bus", "metro", "tram"],
};
const GROUP_ICON = {
  indoor: "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6",
  outdoor: "M12 21v-5M12 16c-3.5 0-5.5-2-5.5-4.6S8.6 7 12 7s5.5 1.8 5.5 4.4S15.5 16 12 16zM19 3.5v2M22 6.5h-2M17 6.5h-2",
  transport: "M6 15V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 10h12M9 13.5h.01M15 13.5h.01M8 21l2-4M16 21l-2-4",
};
const CLASS_ORDER = Object.keys(SCENES);   // same order as the device's probabilities
const groupOf = scene => Object.keys(GROUPS).find(g => GROUPS[g].includes(scene));
const groupSvg = g => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round"><path d="${GROUP_ICON[g]}"/></svg>`;

// Group probabilities from the 10 scene probabilities: {group, p, inGroup: [[scene, p], ...]}.
function groupAnswer(d) {
  if (!d || !d.p) return { group: groupOf(d && d.s), p: d ? d.c : 0, inGroup: [] };
  const sums = {};
  Object.entries(GROUPS).forEach(([g, list]) => { sums[g] = list.reduce((a, s) => a + d.p[CLASS_ORDER.indexOf(s)], 0); });
  const group = Object.keys(sums).sort((a, b) => sums[b] - sums[a])[0];
  const inGroup = GROUPS[group].map(s => [s, d.p[CLASS_ORDER.indexOf(s)]]).sort((a, b) => b[1] - a[1]);
  return { group, p: sums[group], inGroup };
}
const GROUP_SURE = 0.6;   // a group is named only above this summed probability

// ------------------------------------------------- device capabilities ----
// Firmware 1.2 lists what it can do in status "caps"; 1.1 sends nothing, which means
// "scene mode only, always listening".
function caps() {
  const c = State.status && State.status.caps;
  return Array.isArray(c) ? c : typeof c === "string" ? c.split(",") : [];
}
const can = what => caps().includes(what);         // the demo device reports caps like a real one
const isDemoMode = m => m !== "scene" && (Device.state === "demo" || !caps().includes(m));

// ---------------------------------------------------------- the modes ----
const Modes = (() => {
  let mode = Store.get("mode", "scene");
  function set(m, fromDevice = false) {
    mode = m;
    Store.set("mode", m);
    if (!fromDevice && Device.connected && can("mode")) Device.send(`set mode=${m}`);
    render();
  }
  function render() {
    document.querySelectorAll("#modeSwitch button").forEach(b => {
      b.classList.toggle("active", b.dataset.mode === mode);
      b.querySelector(".demo-tag").hidden = !isDemoMode(b.dataset.mode);
    });
    document.querySelectorAll(".mode-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${mode}`));
    $("modeDemo").hidden = !isDemoMode(mode);
    // In the demo the results are made up (and say so). With a real device whose firmware
    // does not have this mode yet, nothing is made up: say so and offer the demo instead.
    // The 1.2 demo simulates every mode; a device (or the 1.1 demo) without the mode in caps makes nothing up.
    const simulated = Device.state === "demo" && caps().includes(mode);
    if (simulated || !Device.connected) $("modeDemo").textContent = t("m.demoOnly");
    else {
      $("modeDemo").innerHTML = `${esc(t("m.needsFwMode", { fw: (State.status && State.status.fw) || "1.1" }))}
        <button class="ghost small" id="modeTryDemo">${esc(t("c.demo"))}</button>`;
      $("modeTryDemo").onclick = () => { Device.disconnect(); Device.useDemo(); };
    }
    const realButUnsupported = Device.connected && mode !== "scene" && !caps().includes(mode);
    document.querySelectorAll(".mode-panel").forEach(p => p.classList.toggle("unsupported", realButUnsupported));
    if (mode === "doctor") Doctor.render();
    if (mode === "hunter") Hunter.render();
    document.querySelectorAll("#modeSeg button").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  }
  return { get mode() { return mode; }, set, render };
})();

// --------------------------------------------- Ready / Listening state ----
// Phases as the firmware numbers them (device_state.h); 1.2 adds 6 = READY, 7 = learning a
// machine, 8 = hunting. 1.2 also says "run": 1 while listening after START, 0 when READY.
const isRunning = s => !!s && (s.run != null ? s.run === 1 : [1, 4, 5, 7, 8].includes(s.ph));
function phaseText(s) {
  if (!Device.connected || !s) return [t("m.offline"), t("m.offlineSub"), "off"];
  switch (s.ph) {
    case 6: return [t("m.ready"), t("m.readySub"), "ready"];
    case 1: return [t("m.listening"), t("m.listeningT", { t: s.t }), "listening"];
    case 2: return [t("m.speaking"), "", "speaking"];
    case 4: return [t("m.calibrating"), "", "listening"];
    case 5: return [t("m.teaching"), "", "listening"];
    case 7: return [t("m.learningMachine"), "", "listening"];
    case 8: return [t("m.hunting"), "", "listening"];
    case 0: return [t("m.starting"), "", "off"];
    default: return can("start") ? [t("m.ready"), t("m.readySub"), "ready"] : [t("m.paused"), t("m.pausedSub"), "paused"];
  }
}

function renderStart() {
  const s = State.status;
  const [label, , cls] = phaseText(s);
  $("statePill").className = `state-pill ${cls}`;
  $("statePill").textContent = label;
  const listening = isRunning(s);
  const startable = Device.connected && can("start");
  $("startBtn").hidden = !startable;
  $("startBtn").classList.toggle("stop", !!listening);
  $("startBtn").innerHTML = listening ? `■ ${esc(t("m.stop"))}` : `▶ ${esc(t("m.start"))}`;
  $("startNote").textContent = Device.connected && !can("start") && s ? t("m.alwaysOn", { fw: s.fw || "1.1" }) : "";
  document.body.classList.toggle("is-listening", !!listening);
}

// ------------------------------------------------- Live: scene (Lens) ----
function renderLive() {
  renderEmptyStates();
  // Before the first connection the welcome card is the whole page.
  const fresh = !$("welcome").hidden;
  $("modeSwitch").hidden = fresh;
  document.querySelectorAll(".mode-panel").forEach(p => p.classList.toggle("hidden-fresh", fresh));
  renderToday();
  renderStart();
  Modes.render();
  const s = State.status, d = State.last;
  const listening = s && s.ph === 1;
  const teaching = s && s.ph === 5;
  const [phase, phaseSub] = phaseText(s);

  let key = "listening", eyebrow = t("m.sceneSub"), title = phase, sub = phaseSub, conf = null, iconHtml = null;
  if (teaching) {
    eyebrow = t("c.myPlace");
    title = State.teachName || "…";
    sub = t("c.teaching", { name: State.teachName || "…", d: s.td, n: s.tt });
  } else if (d) {
    conf = d.c;
    const ga = groupAnswer(d);
    if (d.ms) {
      key = "unknown"; eyebrow = t("c.micCheck"); title = t("c.micSilent"); sub = t("c.micSilentSub"); conf = null;
    } else if (d.nv) {
      key = "unknown"; eyebrow = t("c.decidedIn", { s: d.sec }); title = t("c.novel");
      sub = t("c.novelSub", { scene: t(`scene.${d.s}`) }); conf = null;
    } else if (d.pl >= 0 && d.pn) {
      key = d.s; eyebrow = `${t("c.myPlace")} · ${t(`g.${groupOf(d.s)}`)}`; title = d.pn;
      sub = `${t(`scene.${d.s}`)} · ${t("c.decidedIn", { s: d.sec })}`;
    } else if (d.sure) {
      // sure: the group as the eyebrow, the exact scene as the title
      key = d.s; eyebrow = t(`g.${ga.group}`); title = t(`scene.${d.s}`);
      sub = t("c.decidedIn", { s: d.sec });
    } else if (ga.p >= GROUP_SURE) {
      // not sure of the scene, but sure of the group: say the group, offer the two likeliest
      key = "unsure"; iconHtml = groupSvg(ga.group); eyebrow = t("g.notSure"); title = t(`g.${ga.group}`); conf = ga.p;
      sub = ga.inGroup.length > 1 ? t("g.whichOf", { a: t(`scene.${ga.inGroup[0][0]}`), b: t(`scene.${ga.inGroup[1][0]}`) }) : "";
    } else {
      key = "unsure"; eyebrow = t("c.decidedIn", { s: d.sec }); title = t("g.notSure");
      sub = t("g.notSureSub", { scene: t(`scene.${d.s}`) }); conf = null;
    }
    if (listening) sub = t("m.listeningT", { t: s.t });
  }
  const color = key === "unsure" ? cssVar("--scene-unsure") : key === "unknown" ? cssVar("--scene-unknown") : sceneColor(key);
  $("hero").style.setProperty("--scene", color);
  $("heroIcon").innerHTML = iconHtml || iconSvg(key);
  $("heroEyebrow").textContent = eyebrow;
  $("heroScene").textContent = title;
  $("heroSub").textContent = sub;
  $("ringValue").textContent = conf == null ? "" : pct(conf);
  // The orange ring: listening progress while listening, otherwise the confidence.
  const frac = listening ? s.t / 10 : teaching ? s.td / Math.max(1, s.tt) : conf == null ? 0 : conf;
  $("ringFg").style.strokeDashoffset = 628.3 * (1 - frac);
  $("listenFill").style.width = listening ? `${(s.t / 10) * 100}%` : teaching ? `${(s.td / s.tt) * 100}%` : "0";
  const trust = d && d.sure && !teaching && !d.nv && !d.ms ? trustOf(d) : "";   // only for a named scene
  $("trust").className = `trust ${trust}`;
  $("trust").textContent = trust ? t(`trust.${trust}`) : "";
  $("heroTime").textContent = State.lastAt ? ago(State.lastAt) : "";
  $("repeatBtn").hidden = !d;
  if (!d) $("fbBox").hidden = true;

  // probabilities, grouped: each group's total, with its scenes under it
  if (d && d.p) {
    const ga = groupAnswer(d);
    $("probs").innerHTML = Object.keys(GROUPS).map(g => {
      const total = GROUPS[g].reduce((a, k) => a + d.p[CLASS_ORDER.indexOf(k)], 0);
      const rows = GROUPS[g].map(k => [k, d.p[CLASS_ORDER.indexOf(k)]]).sort((a, b) => b[1] - a[1]);
      return `<div class="pgroup ${g === ga.group ? "top" : ""}">
        <div class="pg-head">${groupSvg(g)}<b>${esc(t(`g.${g}`))}</b><span class="val">${pct(total)}</span></div>
        ${rows.map(([k, v]) => `<div class="prob ${k === d.s ? "top" : ""}" style="--sc:${sceneColor(k)}">${iconSvg(k)}
          <div><div>${esc(t(`scene.${k}`))}</div><div class="bar"><i style="width:${(v * 100).toFixed(1)}%"></i></div></div>
          <span class="val">${pct(v)}</span></div>`).join("")}</div>`;
    }).join("");
    $("probsNote").textContent = t("c.decidedIn", { s: d.sec });
  } else {
    $("probs").innerHTML = `<div class="empty">${esc(t("c.waitingSub"))}</div>`;
  }
  $("groupInfo").textContent = t("g.info");
  $("liveStats").innerHTML = s ? statsHtml(s, ["battery", "mic", "cal", "decisions"]) : `<div class="empty">–</div>`;
  $("liveHint").textContent = s && !s.cal ? faultText(FAULTS[12]).fix : "";
}

// ------------------------------------------------------ Machine doctor ----
const Doctor = (() => {
  const machines = () => Store.get("machines", [{ name: "" }, { name: "" }, { name: "" }]);
  let selected = Store.get("machineSel", 0);
  const results = {};            // slot -> recent results [{st, sc, at}]
  const learned = Store.get("machinesLearned", {});
  let learning = null;           // {slot, d, n, part}
  // Firmware 1.2 (after the motor test) learns in 3 parts of 20 s, with a machine restart between.
  // parts[slot] = parts done (0-3); partsFw = this firmware reports parts (older 1.2 learns in one go).
  const parts = {};
  let partsFw = false;
  const PARTS = 3;

  const nameOf = i => (machines()[i] && machines()[i].name) || t("d.machineN", { n: i + 1 });

  function onResult(r) {
    const slot = (r.slot || 1) - 1;
    (results[slot] = results[slot] || []).push({ st: r.st, sc: r.sc, raw: r.raw, vc: r.vc, vm: r.vm, at: Date.now() });
    if (results[slot].length > 20) results[slot].shift();
    learned[slot] = true;
    Store.set("machinesLearned", learned);
    EarVoice.onDoctor({ ...r, name: nameOf(slot) });
    render();
  }
  function onLearn(slot, d, n, done, cancelled = false, part = 0) {
    learning = done || cancelled ? null : { slot, d, n, part };
    if (part) partsFw = true;
    if (cancelled) { toast(t("d.cancelled")); render(); return; }
    if (done) {
      learned[slot] = true; parts[slot] = PARTS; Store.set("machinesLearned", learned);
      toast(t("c.taught", { name: nameOf(slot), scene: t("d.healthy") }));
      EarVoice.say(t("d.partAllDone", { name: nameOf(slot) }));
    }
    render();
  }
  // "DOCTOR,part,<slot>,<done>,3": one part finished, the user restarts the machine before the next.
  function onPart(slot, done) {
    partsFw = true; parts[slot] = done; learning = null;
    toast(t("d.partDone", { k: done, n: PARTS }), 5000);
    EarVoice.say(t("d.partDoneSay", { k: done, n: PARTS }));
    render();
  }
  function onStatusParts(s) {
    if (s.dpart == null) return;
    partsFw = true;
    if (parts[(s.ds || 1) - 1] !== s.dpart) { parts[(s.ds || 1) - 1] = s.dpart; render(); }
  }

  function render() {
    const list = machines();
    $("machineChips").innerHTML = list.map((m, i) => `<button class="chip ${i === selected ? "active" : ""}" data-m="${i}">
      ${esc(nameOf(i))}${learned[i] ? "" : " ·"}</button>`).join("") +
      (list.length < 5 ? `<button class="chip add" data-add>+ ${esc(t("d.addMachine"))}</button>` : "");
    $("machineChips").querySelectorAll("[data-m]").forEach(b => b.onclick = () => select(+b.dataset.m));
    const add = $("machineChips").querySelector("[data-add]");
    if (add) add.onclick = () => { const l = machines(); l.push({ name: "" }); Store.set("machines", l); selected = l.length - 1; render(); syncMachineNames(); };

    const res = results[selected] || [];
    const last = res[res.length - 1];
    const st = learning && learning.slot === selected ? "learning" : !learned[selected] ? "new" : last ? last.st : "wait";
    const look = {
      ok: ["d.healthy", "d.healthySub", "--good"], changed: ["d.changed", "d.changedSub", "--early"],
      check: ["d.check", "d.checkSub", "--bad"], new: ["d.notLearned", "d.notLearnedSub", "--muted"],
      wait: ["m.ready", "m.readySub", "--muted"], learning: ["d.learn", "d.learnHint", "--accent"],
    }[st];
    $("docLens").style.setProperty("--scene", cssVar(look[2]));
    $("docName").textContent = nameOf(selected);
    $("docState").textContent = st === "learning" ? t("d.learning", { name: nameOf(selected), d: learning.d, n: learning.n }) : t(look[0]);
    $("docSub").textContent = t(look[1]) + (last && last.vm != null ? ` · ${t("d.vib", { mg: Math.round(last.vm) })}` : "");
    // learning in parts: three dots and what to do next
    const done = parts[selected] || 0;
    const inParts = partsFw && !learned[selected] || (partsFw && done > 0 && done < PARTS);
    $("docParts").hidden = !partsFw;
    if (partsFw) {
      const now = learning && learning.slot === selected ? learning.part || done + 1 : 0;
      $("docParts").innerHTML = `<div class="part-dots">${[1, 2, 3].map(k =>
        `<span class="pd ${k <= done ? "done" : k === now ? "now" : ""}">${k <= done ? "✓" : k}</span>`).join("<i></i>")}</div>
        <p class="small">${esc(learning && learning.slot === selected ? t("d.stepRun", { k: now, n: PARTS })
          : done > 0 && done < PARTS ? t("d.stepRestart", { k: done + 1, n: PARTS }) : learned[selected] ? t("d.stepLearned") : t("d.stepFirst"))}</p>
        ${done > 0 && done < PARTS ? `<p class="muted small">${esc(t("d.keepOn"))}</p>` : ""}`;
    }
    if (st === "learning") $("docState").textContent = learning.part
      ? t("d.learningPart", { k: learning.part, n: PARTS, d: learning.d, total: learning.n })
      : t("d.learning", { name: nameOf(selected), d: learning.d, n: learning.n });
    if (st === "new" && inParts && done > 0) { $("docState").textContent = t("d.partsSoFar", { k: done, n: PARTS }); $("docSub").textContent = ""; }   // the steps below say what to do
    if (last && st !== "learning" && st !== "new" && (last.raw != null || last.vc != null)) {
      $("docSub").textContent += ` · ${t("d.rawNow", { raw: num(last.raw ?? last.sc, 2) })}` +
        (last.vc != null ? ` · ${t("d.vc", { p: (last.vc >= 0 ? "+" : "−") + pct(Math.abs(last.vc)) })}` : "");
    }
    const sc = last && st !== "learning" ? last.sc : null;
    $("docScore").textContent = sc == null ? "" : num(sc, 2);
    $("docRing").style.strokeDashoffset = 628.3 * (1 - (st === "learning" ? learning.d / learning.n : sc == null ? 0 : Math.min(1, sc / 2)));
    $("docLearn").textContent = !partsFw ? (learned[selected] ? t("d.relearn") : t("d.learn"))
      : learned[selected] ? t("d.relearnParts", { n: PARTS }) : t("d.learnPart", { k: done + 1, n: PARTS });
    $("docLearn").disabled = !!(learning && learning.slot === selected);
    $("docRestart").hidden = !(partsFw && done > 0 && done < PARTS);
    // trend: last scores against the limit (1.0)
    const w = 300, h = 70, max = 2;
    const pts = res.map((r, i) => `${(i / Math.max(1, res.length - 1)) * w},${h - (Math.min(max, r.sc) / max) * h}`).join(" ");
    $("docTrend").innerHTML = `<line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" class="limit"/>
      <text x="${w - 2}" y="${h / 2 - 4}" text-anchor="end">${esc(t("d.limit"))}</text>
      ${res.length > 1 ? `<polyline points="${pts}"/>` : ""}
      ${res.map((r, i) => `<circle cx="${(i / Math.max(1, res.length - 1)) * w}" cy="${h - (Math.min(max, r.sc) / max) * h}" r="3"
        style="fill:var(${r.st === "ok" ? "--good" : r.st === "changed" ? "--early" : "--bad"})"/>`).join("")}`;
  }

  // One part of 20 s (firmware with parts), or the whole 60 s (older 1.2). "new" starts again at part 1.
  function learn(startOver = false) {
    if (!Device.connected) return toast(t("c.needConn"));
    const name = nameOf(selected).replace(/\s+/g, "_");
    if (!partsFw) return Device.send(`doctor learn ${selected + 1} ${name} 60`);
    const done = parts[selected] || 0;
    const fresh = startOver || learned[selected] || done === 0 || done >= PARTS;
    if (fresh) { parts[selected] = 0; if (learned[selected]) { learned[selected] = false; Store.set("machinesLearned", learned); } }
    Device.send(`doctor learn ${selected + 1} ${name} 20${fresh ? " new" : ""}`);
  }
  // "MACHINE,<slot>,<name>,<learned>" from "doctor list": the device knows best what it learned.
  // A name stored only on the phone is sent to the device; a name only on the device is adopted.
  function onMachine(slot, name, isLearned, nParts = null) {
    learned[slot] = isLearned;
    if (nParts != null) { partsFw = true; parts[slot] = nParts; }
    Store.set("machinesLearned", learned);
    const l = Store.get("machines", [{ name: "" }, { name: "" }, { name: "" }]);
    const theirsRaw = name.replace(/_/g, " ").trim();
    if (slot >= l.length && !isLearned && !theirsRaw) { render(); return; }   // an empty slot the phone does not show
    while (l.length <= slot) l.push({ name: "" });
    Store.set("machines", l);
    const mine = (l[slot] && l[slot].name) || "";
    const theirs = name.replace(/_/g, " ").trim();
    if (!mine && theirs && !/^Machine \d$/.test(theirs)) { l[slot] = { name: theirs }; Store.set("machines", l); syncMachineNames(); }
    else if (mine && mine !== theirs && Device.connected) Device.send(`doctor name ${slot + 1} ${mine.replace(/\s+/g, "_")}`);
    render();
  }
  function select(i, fromDevice = false) {
    selected = i; Store.set("machineSel", i);
    if (!fromDevice && Device.connected && can("doctor")) Device.send(`doctor select ${i + 1}`);
    render();
  }
  return { render, onResult, onLearn, onPart, onStatusParts, onMachine, select, learn, nameOf, get selected() { return selected; } };
})();

// Machine names live on the phone; firmware 1.2 also gets them for its screen and voice.
function syncMachineNames() {
  const list = Store.get("machines", [{ name: "" }, { name: "" }, { name: "" }]);
  $("machineNames").innerHTML = list.map((m, i) => `<div class="field"><label>${esc(t("d.machineN", { n: i + 1 }))}</label>
    <input type="text" data-mname="${i}" maxlength="20" value="${esc(m.name)}" placeholder="${esc(t("d.machineN", { n: i + 1 }))}"></div>`).join("");
  $("machineNames").querySelectorAll("[data-mname]").forEach(inp => inp.onchange = () => {
    const l = Store.get("machines", []);
    l[+inp.dataset.mname] = { name: inp.value.trim() };
    Store.set("machines", l);
    if (Device.connected && caps().includes("doctor")) Device.send(`doctor name ${+inp.dataset.mname + 1} ${inp.value.trim().replace(/\s+/g, "_")}`);
    Doctor.render();
  });
}

// --------------------------------------------------------- Sound hunter ----
const Hunter = (() => {
  const hist = [];               // {at, lvl, dir}
  let vibTimer = null;
  function onFrame(f) {
    hist.push({ at: Date.now(), lvl: f.lvl, dir: f.dir, q: f.q ?? 1 });
    while (hist.length && Date.now() - hist[0].at > 20000) hist.shift();
    if (Modes.mode === "hunter") render();
    vibrate(f.lvl);
    EarVoice.onHunter(f);
  }
  // 0..1 closeness from loudness (-60 dBFS far away .. -15 dBFS right next to it)
  const near = lvl => Math.max(0, Math.min(1, (lvl + 60) / 45));
  function trend() {
    const now = Date.now();
    const a = hist.filter(h => now - h.at < 3000), b = hist.filter(h => now - h.at >= 3000 && now - h.at < 6000);
    if (a.length < 3 || b.length < 3) return "steady";
    const mean = x => x.reduce((s, h) => s + h.lvl, 0) / x.length;
    const dlt = mean(a) - mean(b);
    return dlt > 1.5 ? "closer" : dlt < -1.5 ? "farther" : "steady";
  }
  function vibrate(lvl) {
    if (!Store.get("hunterVib", true) || Modes.mode !== "hunter" || !navigator.vibrate) return;
    clearInterval(vibTimer);
    const n = near(lvl);
    if (n < 0.1) return;
    const every = 1200 - n * 1050;               // closer = faster pulses
    vibTimer = setInterval(() => navigator.vibrate(30), every);
    setTimeout(() => clearInterval(vibTimer), 1500);
  }
  function render() {
    const f = hist[hist.length - 1];
    const has = f && f.lvl > -62;
    // q = 0: the two microphones disagree, or there is only one (breadboard): show no direction.
    const dirOk = has && f.q > 0.05;
    $("huntNeedle").style.transform = `rotate(${dirOk ? f.dir * 80 : 0}deg)`;
    $("huntNeedle").style.opacity = dirOk ? Math.max(0.35, f.q) : 0.15;
    const oneMic = State.status && State.status.dual === 0 && Device.state === "on";
    $("huntDir").textContent = !has ? t("h.noSound") : !dirOk ? (oneMic ? t("h.oneMic") : t("h.noDir"))
      : f.dir < -0.2 ? `← ${t("h.left")}` : f.dir > 0.2 ? `${t("h.right")} →` : t("h.ahead");
    const n = has ? near(f.lvl) : 0;
    $("huntLevel").style.width = `${n * 100}%`;
    $("huntLevelVal").textContent = has ? `${num(f.lvl, 0)} dBFS` : "–";
    const tr = trend();
    $("huntTrend").className = `trend ${tr}`;
    $("huntTrend").textContent = has ? t(`h.${tr}`) : "";
    const w = 300, h = 60, t0 = Date.now() - 20000;
    const pts = hist.map(x => `${((x.at - t0) / 20000) * w},${h - near(x.lvl) * h}`).join(" ");
    $("huntHist").innerHTML = hist.length > 1 ? `<polyline points="${pts}"/>` : "";
  }
  return { onFrame, render };
})();
