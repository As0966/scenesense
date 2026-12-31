// "My places" (taught on the device) and reminders (kept in the phone).
const Places = (() => {
  let list = [null, null, null, null, null];   // from the device's PLACE lines

  let learn = null;   // last LEARN line from the device

  function renderLearning() {
    const s = State.status;
    const n = learn ? learn.examples : (s ? s.le : 0) || 0;
    const on = learn ? learn.strength > 0 : s && s.lst > 0;
    $("learnBadge").className = `badge ${on ? "ok" : ""}`;
    $("learnBadge").textContent = `${t("c.learnExamples", { n })} · ${on ? t("c.learnOn") : t("c.learnOff")}`;
    const per = learn ? learn.per : [];
    $("learnBars").innerHTML = per.length ? Object.keys(SCENES).map((k, i) => `
      <div class="prob" style="--sc:${sceneColor(k)}">${iconSvg(k)}<div><div>${esc(t(`scene.${k}`))}</div>
      <div class="bar"><i style="width:${(per[i] / 20) * 100}%"></i></div></div><span class="val">${per[i]}/20</span></div>`).join("") : "";
    $("learnInfo").textContent = learn && learn.examples >= 4 ? t("c.learnInfo", { a: pct(learn.looF), b: pct(Math.max(learn.looF, learn.looP)) }) : "";
    if (s) $("setAutocal").checked = !!s.ac;
    if (s) $("setNovelty").checked = s.nov !== 0;
  }

  function onReply(line) {
    const f = line.split(",");
    if (f[0] === "LEARN") {
      learn = { examples: +f[2], strength: +f[4], looF: +f[6], looP: +f[8], per: (f[10] || "").split("|").map(Number) };
      renderLearning();
      return;
    }
    if (f[0] === "PLACE" && /^\d$/.test(f[1])) {
      list[+f[1] - 1] = f[2] ? { name: f[2], scene: f[3], seconds: +f[4] } : null;
      render();
    } else if (f[0] === "TEACH" && f[1] === "start") {
      State.teachName = f[3];
    } else if (f[0] === "TEACH" && f[1] === "done") {
      list[+f[2] - 1] = { name: f[3], scene: f[4], seconds: 0 };
      toast(t("c.taught", { name: f[3], scene: t(`scene.${f[4]}`) }));
      Device.send("places");
      render();
    }
  }

  function render() {
    $("placeList").innerHTML = list.map((p, i) => {
      const k = p ? p.scene : "listening";
      return `<div class="item" style="--sc:${sceneColor(k)}"><div class="ic">${p ? iconSvg(k)
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>`}</div>
        <div class="body"><div class="title">${p ? esc(p.name) : esc(t("c.slot", { n: i + 1 }))}</div>
        <div class="sub">${p ? esc(t("c.taughtWith", { s: p.seconds || "…", scene: t(`scene.${p.scene}`) })) : esc(t("c.empty"))}</div></div>
        <button class="ghost small" data-teach="${i}">${esc(p ? t("c.reteach") : t("c.teach"))}</button>
        ${p ? `<button class="ghost small danger" data-forget="${i}">${esc(t("c.forget"))}</button>` : ""}</div>`;
    }).join("");
    document.querySelectorAll("[data-teach]").forEach(b => b.onclick = () => teachDialog(+b.dataset.teach));
    document.querySelectorAll("[data-forget]").forEach(b => b.onclick = () => {
      Device.send(`forget ${+b.dataset.forget + 1}`).then(() => Device.send("places"));
    });
    renderReminders();
    renderLearning();
  }

  function teachDialog(slot) {
    if (!Device.connected) return toast(t("c.needConn"));
    openDialog(`<h3>${esc(t("c.teachTitle", { n: slot + 1 }))}</h3>
      <p class="muted small">${esc(t("c.placesIntro"))}</p>
      <div class="field"><label>${esc(t("c.placeName"))}</label><input id="pName" maxlength="24" required></div>
      <div class="field"><label>${esc(t("c.teachSeconds"))}</label>
        <div class="seg" id="pSecs"><button type="button" data-s="30">30 s</button><button type="button" class="active" data-s="60">60 s</button></div></div>
      <div class="row-buttons"><button class="primary" value="ok">${esc(t("c.teachStart"))}</button>
        <button class="ghost" value="cancel" formnovalidate>${esc(t("c.cancel"))}</button></div>`,
    form => {
      const name = form.querySelector("#pName").value.trim().replace(/[,|]/g, " ");
      const secs = form.querySelector("#pSecs .active").dataset.s;
      if (name) Device.send(`teach ${slot + 1} ${name} ${secs}`);
      showView("live");
    });
    const seg = document.getElementById("pSecs");
    seg.querySelectorAll("button").forEach(b => b.onclick = () => {
      seg.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
    });
  }

  // ------------------------------------------------------------ reminders --
  // A reminder fires when a decision matches its target (a scene or a taught
  // place) after a different one, at most once per cooldown.
  function reminders() { return Store.get("reminders", []); }

  function renderReminders() {
    const r = reminders();
    $("reminderList").innerHTML = r.map((x, i) => `<div class="item" style="--sc:${sceneColor(x.scene || "listening")}">
      <div class="ic">${iconSvg(x.scene || "listening")}</div><div class="body">
      <div class="title">${esc(x.text)}</div><div class="sub">${esc(targetName(x))} · ${esc(t("c.minutes", { m: x.cooldown }))}</div></div>
      <button class="ghost small danger" data-del="${i}">${esc(t("c.delete"))}</button></div>`).join("")
      || `<div class="empty">${esc(t("c.noReminders"))}</div>`;
    document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      const all = reminders();
      all.splice(+b.dataset.del, 1);
      Store.set("reminders", all);
      renderReminders();
    });
  }

  function targetName(x) {
    return x.place != null ? `${t("c.myPlace")}: ${list[x.place] ? list[x.place].name : t("c.slot", { n: x.place + 1 })}`
      : t(`scene.${x.scene}`);
  }

  function addReminder() {
    const opts = Object.keys(SCENES).map(k => `<option value="s:${k}">${esc(t(`scene.${k}`))}</option>`)
      .concat(list.map((p, i) => p ? `<option value="p:${i}">${esc(t("c.myPlace"))}: ${esc(p.name)}</option>` : "")).join("");
    openDialog(`<h3>${esc(t("c.addReminder"))}</h3>
      <div class="field"><label>${esc(t("c.when"))}</label><select id="rTarget">${opts}</select></div>
      <div class="field"><label>${esc(t("c.say"))}</label><input id="rText" required placeholder="${esc(t("c.reminderExample"))}"></div>
      <div class="field"><label>${esc(t("c.cooldown"))}</label><select id="rCool">
        ${[15, 60, 240, 720].map(m => `<option value="${m}">${esc(t("c.minutes", { m }))}</option>`).join("")}</select></div>
      <div class="row-buttons"><button class="primary" value="ok">${esc(t("c.save"))}</button>
        <button class="ghost" value="cancel" formnovalidate>${esc(t("c.cancel"))}</button></div>`,
    form => {
      const [kind, v] = form.querySelector("#rTarget").value.split(":");
      const text = form.querySelector("#rText").value.trim();
      if (!text) return;
      const all = reminders();
      all.push({ scene: kind === "s" ? v : (list[+v] ? list[+v].scene : null), place: kind === "p" ? +v : null, text,
        cooldown: +form.querySelector("#rCool").value, lastAt: 0 });
      Store.set("reminders", all);
      renderReminders();
      if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    });
  }

  let previousKey = "";
  function checkReminders(d) {
    const key = d.nv ? "" : d.pl >= 0 ? `p${d.pl}` : d.sure ? `s${d.s}` : "";
    const arrived = key && key !== previousKey;
    previousKey = key;
    if (!arrived) return;
    const all = reminders();
    let changed = false;
    all.forEach(r => {
      const hit = r.place != null ? d.pl === r.place : (d.sure && d.pl < 0 && d.s === r.scene);
      if (!hit || Date.now() - r.lastAt < r.cooldown * 60000) return;
      r.lastAt = Date.now();
      changed = true;
      EarVoice.say(r.text);
      toast(r.text);
      if ("Notification" in window && Notification.permission === "granted") {
        navigator.serviceWorker?.ready.then(reg => reg.showNotification("SceneSense", { body: r.text, tag: "reminder" }))
          .catch(() => new Notification("SceneSense", { body: r.text }));
      }
    });
    if (changed) Store.set("reminders", all);
  }

  return { onReply, render, addReminder, checkReminders, renderLearning,
    reset: () => { list = [null, null, null, null, null]; learn = null; render(); } };
})();
