// Generated from reports/esp32/cnn_v2/int8_probs.npz (2,968 TAU test clips, int8 model at 10 s).
// RELIABILITY[i] = share of answers that were right when the confidence was between i/10 and (i+1)/10.
const RELIABILITY = [0.301, 0.301, 0.301, 0.366, 0.472, 0.605, 0.686, 0.841, 0.877, 0.959];
// Same rule as the Pi dashboard (app/insight.py): high >= 75 % right, medium >= 55 %, else low.
function trustOf(d) {
  if (!d || !d.sure) return "none";
  const r = RELIABILITY[Math.min(9, Math.floor(d.c * 10))];
  return r >= 0.75 ? "high" : r >= 0.55 ? "medium" : "low";
}
