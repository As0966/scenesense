// A simulated pocket device, so the app can be explored (and shown) without
// hardware. It speaks the same "protocol" as the firmware: status JSON every
// 2 s, a decision JSON after each listening run, text replies to commands.
const Demo = (() => {
  const CLASSES = ["airport", "bus", "metro", "metro_station", "park", "public_square", "shopping_mall",
    "street_pedestrian", "street_traffic", "tram"];
  // A little "day out": the true scene changes every few decisions.
  const ROUTE = ["park", "street_pedestrian", "tram", "shopping_mall", "metro_station", "metro", "street_traffic"];
  let dev = null, timer = null, statusTimer = null;
  let learned = {};
  const learnLine = () => `LEARN,examples,${st.le || 0},strength,${(st.lst || 0).toFixed(2)},loo_frozen,0.58,` +
    `loo_personal,${(0.58 + (st.lst ? 0.03 : 0)).toFixed(2)},per_scene,${CLASSES.map(c => learned[c] || 0).join("|")}`;
  let st = {}, places = [null, null, null, null, null], routeI = 0, sameFor = 0, teach = null;

  function reset() {
    st = { fw: "1.0.0", ph: 3, t: 0, ls: "park", lc: 0, b: 82, bv: 3.98, ch: 0, bh: 14.5, tc: 39, mic: -42, cal: 1,
      f: 0, st: 1, n: 0, m: "factory", lang: LANG, mute: 0, vol: 80, out: 0, ev: 20, le: 0, lst: 0, ac: 1, nov: 1, hap: 1, early: 0.8, rej: 0.4, pause: 5, td: 0, tt: 0 };
  }

  // Probabilities that look like the real CNN: the true scene usually on top,
  // with its typical confusions (tram/bus/metro, street types) next.
  function fakeProbs(truth, seconds) {
    const p = CLASSES.map(() => Math.random() * 0.15);
    const i = CLASSES.indexOf(truth);
    const right = Math.random() < 0.62;
    const top = right ? i : Math.floor(Math.random() * CLASSES.length);
    p[top] += 0.6 + seconds * 0.12 + Math.random() * 0.8;
    const sum = p.reduce((a, b) => a + b, 0);
    return p.map(v => v / sum);
  }

  function emitStatus() { dev.emit("status", { ...st }); }

  function episode() {
    if (teach) return teachStep();
    if (sameFor-- <= 0) { routeI = (routeI + 1) % ROUTE.length; sameFor = 2 + Math.floor(Math.random() * 3); }
    const truth = ROUTE[routeI];
    let t = 0, probs;
    st.ph = 1;
    const tick = () => {
      t++;
      probs = fakeProbs(truth, t);
      const best = probs.indexOf(Math.max(...probs));
      Object.assign(st, { t, ls: CLASSES[best], lc: probs[best] });
      emitStatus();
      if (probs[best] >= st.early || t >= 10) {
        st.n++;
        st.ph = 2;
        const placeHit = places.findIndex(p => p && p.scene === CLASSES[best] && Math.random() < 0.5);
        const novel = placeHit < 0 && st.nov !== 0 && Math.random() < 0.12;   // now and then an unfamiliar sound
        const d = { n: st.n, s: CLASSES[best], c: +probs[best].toFixed(3), sure: probs[best] >= st.rej || t < 10 ? 1 : 0,
          sec: t, pl: placeHit, nv: novel ? 1 : 0, ns: novel ? 260 : 60, pd: placeHit >= 0 ? 0.21 : 0.62, db: -35 - Math.random() * 15,
          p: probs.map(v => +v.toFixed(3)) };
        if (placeHit >= 0) d.pn = places[placeHit].name;
        Object.assign(st, { last: d.s, lconf: d.c });
        dev.emit("decision", d);
        st.b = Math.max(3, st.b - 0.2);
        timer = setTimeout(() => { st.ph = 3; emitStatus(); timer = setTimeout(episode, 2500); }, 2000);
      } else {
        timer = setTimeout(tick, 1000);
      }
    };
    timer = setTimeout(tick, 1000);
  }

  function teachStep() {
    st.ph = 5;
    st.td++;
    dev.emit("reply", `TEACH,progress,${st.td},${st.tt}`);
    emitStatus();
    if (st.td >= st.tt) {
      const scene = ROUTE[routeI];
      places[teach.slot] = { name: teach.name, scene, seconds: st.tt * 10 };
      dev.emit("reply", `TEACH,done,${teach.slot + 1},${teach.name},${scene}`);
      teach = null;
      st.ph = 3;
      timer = setTimeout(episode, 1500);
    } else {
      timer = setTimeout(teachStep, 1500);       // faster than real life: 1.5 s per 10 s piece
    }
  }

  function command(cmd) {
    const [word, ...restParts] = cmd.trim().split(" ");
    const rest = restParts.join(" ");
    const reply = line => setTimeout(() => dev.emit("reply", line), 150);
    if (word === "set") {
      const [k, v] = rest.split("=");
      const map = { lang: "lang", muted: "mute", volume: "vol", haptics: "hap", early: "early", reject: "rej", pause: "pause" };
      if (map[k]) st[map[k]] = k === "lang" ? v : +v;
      if (k === "output") st.out = v === "earbuds" ? 1 : 0;
      if (k === "earvol") st.ev = +v;
      if (k === "novelty") st.nov = +v;
      reply("OK");
    } else if (word === "feedback") {
      const [n, scene] = rest.split(" ");
      learned[scene] = Math.min(20, (learned[scene] || 0) + 1);
      st.le = Object.values(learned).reduce((a, b) => a + b, 0);
      st.lst = st.le >= 6 ? 0.25 : 0;
      reply(learnLine());
    } else if (word === "learning") {
      reply(learnLine());
    } else if (word === "forget_learning") {
      learned = {}; st.le = 0; st.lst = 0;
      reply(learnLine());
    } else if (word === "places") {
      places.forEach((p, i) => reply(p ? `PLACE,${i + 1},${p.name},${p.scene},${p.seconds}` : `PLACE,${i + 1},,,0`));
    } else if (word === "teach") {
      const m = rest.match(/^(\d)\s+(.+?)(?:\s+(\d+))?$/);
      if (!m) return reply("ERROR,use: teach <1-5> <name> [seconds]");
      clearTimeout(timer);
      teach = { slot: +m[1] - 1, name: m[2] };
      st.tt = Math.ceil((+m[3] || 60) / 10);
      st.td = 0;
      reply(`TEACH,start,${m[1]},${m[2]},${st.tt * 10}`);
      timer = setTimeout(teachStep, 1000);
    } else if (word === "forget") {
      places[+rest - 1] = null;
      reply(`PLACE,forgotten,${rest}`);
    } else if (word === "cal") {
      reply("CAL,start");
      setTimeout(() => { st.cal = 1; reply("CAL,done,total_seconds,30,level_dbfs,-41.0"); }, 2500);
    } else if (word === "reset") {
      st.cal = 0;
      reply("CAL,reset,using_default");
    } else if (word === "selftest") {
      reply("SELFTEST,overall,PASS");
    } else if (word === "repeat") {
      reply("OK");
    } else if (word === "wifi") {
      reply("OK,wifi saved");
    } else if (word === "update") {
      reply("UPDATE,connecting");
      setTimeout(() => reply("UPDATE,error,demo device cannot download models"), 1200);
    } else if (word === "factory") {
      reply("OK,factory models selected");
    } else {
      reply("OK");
    }
    setTimeout(emitStatus, 300);
  }

  return {
    start(device) {
      dev = device;
      reset();
      emitStatus();
      statusTimer = setInterval(emitStatus, 2000);
      // Show off the fault page once: a short "too loud" episode after a while.
      setTimeout(() => { st.f |= 1 << 1; emitStatus(); setTimeout(() => { st.f &= ~(1 << 1); }, 12000); }, 25000);
      timer = setTimeout(episode, 800);
    },
    stop() { clearTimeout(timer); clearInterval(statusTimer); teach = null; },
    command,
  };
})();
