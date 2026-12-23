// Drawing the Live, Timeline and Device views from the latest device data.
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
const sceneColor = key => sceneInfo(key).color;

const State = { status: null, last: null, lastAt: 0 };

// ---------------------------------------------------------------- Live ----
// Welcome card and the "not connected" strip on the other tabs.
function renderEmptyStates() {
  const connected = Device.connected;
  const fresh = !connected && !State.last;
  $("welcome").hidden = !fresh;
  $("hero").hidden = fresh;
  $("liveCards").hidden = fresh;
  if (!$("welcomeIcons").children.length)
    $("welcomeIcons").innerHTML = Object.keys(SCENES).map(k => `<span style="--sc:${sceneColor(k)}">${iconSvg(k)}</span>`).join("");
  $("btNote").textContent = Device.supported() ? "" : t("c.btMissing");
  document.querySelectorAll("[data-cta]").forEach(el => {
    el.innerHTML = connected ? "" : `<p>${esc(t("c.ctaText"))}</p><div class="row-buttons">
      <button class="primary small" data-connect>${esc(t("c.connectDevice"))}</button>
      <button class="ghost small" data-demo>${esc(t("c.demoOn"))}</button></div>`;
  });
  document.querySelectorAll("[data-connect]").forEach(b => b.onclick = () => $("connBtn").click());
  document.querySelectorAll("[data-demo]").forEach(b => b.onclick = () => $("demoBtn").click());
}

// "Today at a glance": share of today's answers per scene, as one stacked bar.
async function renderToday() {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const rows = (await Store.decisionsBetween(start.getTime(), Date.now())).filter(r => r.sure && !r.nv);
  $("todayCard").hidden = rows.length < 3;
  if (rows.length < 3) return;
  const count = {};
  rows.forEach(r => { count[r.s] = (count[r.s] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]);
  $("todayCount").textContent = t("c.todayCount", { n: rows.length });
  $("todayBar").innerHTML = top.map(([k, n]) => `<i style="width:${(n / rows.length) * 100}%;--sc:${sceneColor(k)}" title="${esc(t(`scene.${k}`))}"></i>`).join("");
  $("todayLegend").innerHTML = top.slice(0, 4).map(([k, n]) =>
    `<span style="--sc:${sceneColor(k)}">${esc(t(`scene.${k}`))} <b>${pct(n / rows.length)}</b></span>`).join("");
}

function renderLive() {
  renderEmptyStates();
  renderToday();
  const s = State.status, d = State.last;
  const hero = $("hero");
  const listening = s && s.ph === 1;
  const teaching = s && s.ph === 5;

  let key = "listening", eyebrow = "", title = t("c.waiting"), sub = t("c.waitingSub"), conf = null;
  if (teaching) {
    eyebrow = t("c.myPlace");
    title = State.teachName || "…";
    sub = t("c.teaching", { name: State.teachName || "…", d: s.td, n: s.tt });
  } else if (d) {
    key = d.sure ? d.s : "unsure";
    conf = d.c;
    if (d.ms) {
      // the microphone gave no signal: the answer means nothing, so say what is wrong
      key = "unknown";
      eyebrow = t("c.micCheck");
      title = t("c.micSilent");
      sub = t("c.micSilentSub");
      conf = null;
    } else if (d.nv) {
      // unlike all 10 scenes (the device's novelty check): show it, with the closest scene as a hint
      key = "unknown";
      eyebrow = t("c.decidedIn", { s: d.sec });
      title = t("c.novel");
      sub = t("c.novelSub", { scene: t(`scene.${d.s}`) });
      conf = null;
    } else if (d.pl >= 0 && d.pn) {
      eyebrow = t("c.myPlace");
      title = d.pn;
      sub = `${t(`scene.${d.s}`)} · ${t("c.decidedIn", { s: d.sec })}`;
      key = d.s;
    } else {
      eyebrow = d.sure ? t("c.decidedIn", { s: d.sec }) : t("c.notSure");
      title = t(`scene.${d.s}`);
      sub = listening ? t("c.listeningSub", { t: s.t }) : "";
    }
  } else if (listening) {
    eyebrow = t("hero.listening");
    title = t("scene.listening") + "…";
    sub = t("c.listeningSub", { t: s.t });
  }
  hero.style.setProperty("--scene", key === "unsure" ? cssVar("--scene-unsure") : key === "unknown" ? cssVar("--scene-unknown") : sceneColor(key));
  $("heroIcon").innerHTML = iconSvg(key);
  $("heroEyebrow").textContent = eyebrow;
  $("heroScene").textContent = title;
  $("heroSub").textContent = sub;
  $("ringValue").textContent = conf == null ? "–" : pct(conf);
  $("ringFg").style.strokeDashoffset = conf == null ? 314.16 : 314.16 * (1 - conf);
  $("listenFill").style.width = listening ? `${(s.t / 10) * 100}%` : teaching ? `${(s.td / s.tt) * 100}%` : "0";
  const trust = d && !teaching && !d.nv && !d.ms ? trustOf(d) : "";
  $("trust").className = `trust ${trust}`;
  $("trust").textContent = trust ? t(`trust.${trust}`) : "";
  $("heroTime").textContent = State.lastAt ? ago(State.lastAt) : "";
  $("repeatBtn").hidden = !d;
  if (!d) $("fbBox").hidden = true;

  // probabilities, highest first
  if (d && d.p) {
    const rows = d.p.map((v, i) => [Object.keys(SCENES)[i], v]).sort((a, b) => b[1] - a[1]);
    $("probs").innerHTML = rows.map(([k, v], i) => `
      <div class="prob ${i === 0 ? "top" : ""}" style="--sc:${sceneColor(k)}">${iconSvg(k)}
        <div><div>${esc(t(`scene.${k}`))}</div><div class="bar"><i style="width:${(v * 100).toFixed(1)}%"></i></div></div>
        <span class="val">${pct(v)}</span></div>`).join("");
    $("probsNote").textContent = t("c.decidedIn", { s: d.sec });
  } else {
    $("probs").innerHTML = `<div class="empty">${esc(t("c.waitingSub"))}</div>`;
  }
  $("liveStats").innerHTML = s ? statsHtml(s, ["battery", "mic", "cal", "decisions"]) : `<div class="empty">–</div>`;
  $("liveHint").textContent = s && !s.cal ? faultText(FAULTS[12]).fix : "";
}

function statsHtml(s, which) {
  const items = {
    battery: [t("c.battery"), s.b < 0 ? t("c.unknown") : `${pct(s.b / 100)}${s.ch ? " · " + t("c.charging") : s.bh > 0 ? " · " + t("c.hoursLeft", { h: Math.round(s.bh) }) : ""}`,
      s.b >= 0 && s.b < 15 ? "warn" : ""],
    mic: [t("c.mic"), `${num(s.mic, 0)} dBFS`, s.mic < -95 ? "bad" : ""],
    cal: [t("c.calState"), s.cal ? t("c.calOk") : t("c.calNo"), s.cal ? "good" : "warn"],
    decisions: [t("c.decisions"), String(s.n), ""],
    temp: [t("c.temp"), `${s.tc} °C`, s.tc > 70 ? "bad" : ""],
    model: [t("c.model"), s.m, ""],
    fw: [t("c.firmware"), s.fw, ""],
    selftest: [t("c.selftestState"), s.st ? t("c.ok") : t("c.failed"), s.st ? "good" : "bad"],
  };
  return which.map(k => `<div class="stat"><div class="k">${esc(items[k][0])}</div>
    <div class="v ${items[k][2]}">${esc(items[k][1])}</div></div>`).join("");
}

// ------------------------------------------------------------ Timeline ----
let dayOffset = 0;   // 0 = today, -1 = yesterday ...

function dayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + dayOffset);
  return [start.getTime(), start.getTime() + 86400000 - 1];
}

async function renderTimeline() {
  const [from, to] = dayBounds();
  const fmt = new Intl.DateTimeFormat(LANG === "tr" ? "tr-TR" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
  $("dayLabel").textContent = dayOffset === 0 ? `${t("c.today")} · ${fmt.format(from)}` : fmt.format(from);
  $("dayNext").disabled = dayOffset >= 0;
  const rows = await Store.decisionsBetween(from, to);

  // Each decision "covers" the time until the next one (at most 10 minutes).
  const spans = rows.map((r, i) => {
    const end = Math.min(rows[i + 1] ? rows[i + 1].at : r.at + 60000, r.at + 600000);
    return { key: r.nv ? "unknown" : r.pl >= 0 ? r.s : r.sure ? r.s : "unsure", start: r.at, end };
  });
  $("dayBand").innerHTML = spans.map(sp => `<i style="left:${((sp.start - from) / 864e5) * 100}%;
    width:${Math.max(0.15, ((sp.end - sp.start) / 864e5) * 100)}%;--sc:${sp.key === "unsure" ? cssVar("--scene-unsure") : sp.key === "unknown" ? cssVar("--scene-unknown") : sceneColor(sp.key)}"></i>`).join("");

  const total = {};
  spans.forEach(sp => { total[sp.key] = (total[sp.key] || 0) + (sp.end - sp.start); });
  const sum = Object.values(total).reduce((a, b) => a + b, 0) || 1;
  const fmtDur = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} ${LANG === "tr" ? "sa" : "h"} ${m % 60} ${LANG === "tr" ? "dk" : "min"}` : `${m} ${LANG === "tr" ? "dk" : "min"}`; };
  $("daySummary").innerHTML = Object.entries(total).sort((a, b) => b[1] - a[1]).map(([k, ms]) => `
    <div class="prob" style="--sc:${k === "unsure" ? cssVar("--scene-unsure") : k === "unknown" ? cssVar("--scene-unknown") : sceneColor(k)}">${iconSvg(k)}
      <div><div>${esc(t(`scene.${k}`))}</div><div class="bar"><i style="width:${(ms / sum) * 100}%"></i></div></div>
      <span class="val">${fmtDur(ms)}</span></div>`).join("") || `<div class="empty">${esc(t("c.noEntries"))}</div>`;

  const time = new Intl.DateTimeFormat(LANG === "tr" ? "tr-TR" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  $("dayList").innerHTML = rows.slice(-60).reverse().map(r => {
    const k = r.nv ? "unknown" : r.sure ? r.s : "unsure";
    const name = r.nv ? t("c.novel") : r.pl >= 0 && r.pn ? `${t("c.myPlace")}: ${r.pn}` : r.sure ? t(`scene.${r.s}`) : `${t("c.notSure")} ${t(`scene.${r.s}`)}`;
    return `<div class="item" style="--sc:${k === "unsure" ? cssVar("--scene-unsure") : k === "unknown" ? cssVar("--scene-unknown") : sceneColor(k)}">
      <div class="ic">${iconSvg(k)}</div><div class="body"><div class="title">${esc(name)}</div>
      <div class="sub">${time.format(r.at)} · ${pct(r.c)} · ${r.sec} s</div></div></div>`;
  }).join("") || `<div class="empty">${esc(t("c.noEntries"))}</div>`;
}

async function exportCsv() {
  const [from, to] = dayBounds();
  const rows = await Store.decisionsBetween(from, to);
  const lines = ["time,scene,confidence,sure,seconds,place"].concat(rows.map(r =>
    `${new Date(r.at).toISOString()},${r.s},${r.c},${r.sure},${r.sec},${(r.pn || "").replace(/,/g, " ")}`));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  a.download = `scenesense-${new Date(from).toISOString().slice(0, 10)}.csv`;
  a.click();
}

// -------------------------------------------------------------- Device ----
function renderDevice() {
  const s = State.status;
  const faults = s ? activeFaults(s.f) : [];
  const serious = faults.filter(f => f.sev !== "info");
  $("healthBadge").className = `badge ${!s ? "" : serious.some(f => f.sev === "error") ? "bad" : serious.length ? "warn" : "ok"}`;
  $("healthBadge").textContent = !s ? "–" : faults.length ? t("c.problemsN", { n: faults.length }) : t("c.allGood");
  $("faultDot").hidden = !serious.length;
  $("faultList").innerHTML = faults.map(f => {
    const x = faultText(f);
    return `<div class="item ${f.sev}"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16.5h.01M12 3l9.5 17h-19z"/></svg></div>
      <div class="body"><div class="title">${f.code} · ${esc(x.title)}</div><div class="sub">${esc(x.what)}</div>
      <div class="fix"><b>${esc(t("tip"))}:</b> ${esc(x.fix)}</div></div></div>`;
  }).join("") || `<div class="empty">${esc(s ? t("c.noProblems") : t("c.needConn"))}</div>`;
  $("diagStats").innerHTML = s ? statsHtml(s, ["battery", "temp", "mic", "cal", "selftest", "model", "fw", "decisions"]) : "";

  const time = new Intl.DateTimeFormat(LANG === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const hist = Store.get("faultHistory", []);
  $("faultHistory").innerHTML = hist.slice(0, 30).map(h => {
    const f = FAULTS.find(x => x.code === h.code);
    return `<div class="item ${h.on ? f.sev : ""}"><div class="body"><div class="title">${h.code} · ${esc(faultText(f).title)}</div>
      <div class="sub">${time.format(h.at)} · ${esc(h.on ? t("c.started") : t("c.cleared"))}</div></div></div>`;
  }).join("") || `<div class="empty">${esc(t("c.noHistory"))}</div>`;
}
