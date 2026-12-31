// The link to the pocket device over Bluetooth Low Energy (Web Bluetooth).
// UUIDs must match esp32/scenesense_esp32/ble_link.h.
//
// Device is a tiny event source used by the rest of the app, whether the
// other end is the real device (BLE) or the simulated one (demo.js):
//   Device.on("status", json)     every ~2 s
//   Device.on("decision", json)   after every decision
//   Device.on("reply", line)      text replies to commands
//   Device.on("live", json)       fast frames, ~5 per second (firmware 1.2 Sound hunter)
//   Device.on("connection", state)   "off" | "connecting" | "on" | "demo"
//   Device.send("set lang=tr")    a command, exactly like the serial monitor
const BLE_UUID = {
  service: "5c3a0001-7b1e-4c3e-9d2a-5ce0e5e05e01",
  status: "5c3a0002-7b1e-4c3e-9d2a-5ce0e5e05e01",
  decision: "5c3a0003-7b1e-4c3e-9d2a-5ce0e5e05e01",
  command: "5c3a0004-7b1e-4c3e-9d2a-5ce0e5e05e01",
  reply: "5c3a0005-7b1e-4c3e-9d2a-5ce0e5e05e01",
  live: "5c3a0006-7b1e-4c3e-9d2a-5ce0e5e05e01",      // firmware 1.2+: fast frames (Sound hunter), optional
};

const Device = (() => {
  const handlers = {};
  let state = "off", name = "", bt = null, cmdChar = null, backend = null;
  let queue = Promise.resolve(), wantConnected = false, retry = 0;
  const decoder = new TextDecoder();

  const emit = (ev, data) => (handlers[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });
  const setState = s => { state = s; emit("connection", s); };

  function parseJson(text) {
    try { return JSON.parse(text); } catch { return null; }
  }

  async function subscribe(service, uuid, onText) {
    const ch = await service.getCharacteristic(uuid);
    ch.addEventListener("characteristicvaluechanged", e => onText(decoder.decode(e.target.value)));
    await ch.startNotifications();
    return ch;
  }

  async function openGatt() {
    setState("connecting");
    const server = await bt.gatt.connect();
    const svc = await server.getPrimaryService(BLE_UUID.service);
    const status = await subscribe(svc, BLE_UUID.status, txt => { const j = parseJson(txt); if (j) emit("status", j); });
    await subscribe(svc, BLE_UUID.decision, txt => { const j = parseJson(txt); if (j) emit("decision", j); });
    await subscribe(svc, BLE_UUID.reply, line => emit("reply", line));
    // Older firmware has no "live" characteristic: that is fine, the app just shows the demo.
    await subscribe(svc, BLE_UUID.live, txt => { const j = parseJson(txt); if (j) emit("live", j); }).catch(() => {});
    cmdChar = await svc.getCharacteristic(BLE_UUID.command);
    backend = "ble";
    retry = 0;
    setState("on");
    const first = parseJson(decoder.decode(await status.readValue()));   // don't wait 2 s for the first status
    if (first) emit("status", first);
  }

  async function reconnect() {
    if (!wantConnected || !bt) return;
    emit("reply", "· " + t("c.lost"));
    setState("connecting");
    // Back off: 1 s, 2 s, 4 s ... up to 30 s between attempts.
    const wait = Math.min(30000, 1000 * 2 ** retry++);
    setTimeout(() => openGatt().catch(reconnect), wait);
  }

  return {
    on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
    emit,
    get state() { return state; },
    get name() { return name; },
    supported: () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice),

    async connect() {
      if (!this.supported()) throw new Error("no-bluetooth");
      bt = await navigator.bluetooth.requestDevice({
        filters: [{ services: [BLE_UUID.service] }, { namePrefix: "SceneSense" }],
        optionalServices: [BLE_UUID.service],
      });
      name = bt.name || "SceneSense";
      wantConnected = true;
      bt.addEventListener("gattserverdisconnected", () => { cmdChar = null; setState("off"); reconnect(); });
      await openGatt();
    },

    disconnect() {
      wantConnected = false;
      if (backend === "ble" && bt && bt.gatt.connected) bt.gatt.disconnect();
      if (backend === "demo") Demo.stop();
      backend = null;
      cmdChar = null;
      setState("off");
    },

    // opts.old = true: behave like firmware 1.1 (no caps, always listening), for testing.
    useDemo(opts = {}) {
      backend = "demo";
      name = opts.old ? "SceneSense-DEMO-1.1" : "SceneSense-DEMO";
      setState("demo");
      Demo.start(this, opts);
    },

    get connected() { return state === "on" || state === "demo"; },

    // Commands are written one after another (BLE allows one write at a time).
    send(command) {
      emit("reply", "> " + command);
      if (backend === "demo") { Demo.command(command); return Promise.resolve(); }
      if (!cmdChar) return Promise.reject(new Error("not-connected"));
      const data = new TextEncoder().encode(command);
      queue = queue.then(() => cmdChar.writeValueWithResponse(data)).catch(err => emit("reply", "! " + err.message));
      return queue;
    },
  };
})();
