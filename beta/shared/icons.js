// Scene names, colours and line icons (24 x 24, drawn with strokes so they
// take the colour of the text around them). No external icon library, so the
// dashboard works offline, e.g. on a Raspberry Pi without internet.

const SCENES = {
  airport: { name: "Airport", color: "#38bdf8",
    path: "M2.5 13.5l7-1.5L14 4.5c.6-1 2-.8 2 .4L15 11l5.5 1.2c.9.2.9 1.4 0 1.6L15 15l1 6.1c0 1.2-1.4 1.4-2 .4L9.5 15l-7-1.5" },
  bus: { name: "Bus", color: "#f59e0b",
    path: "M5 17V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11M5 17h14M5 11h14M8 20v-3M16 20v-3M8 14h.01M16 14h.01" },
  metro: { name: "Metro", color: "#a78bfa",
    path: "M6 15V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 10h12M9 13.5h.01M15 13.5h.01M8 21l2-4M16 21l-2-4" },
  metro_station: { name: "Metro station", color: "#818cf8",
    path: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h6" },
  park: { name: "Park", color: "#22c55e",
    path: "M12 21v-6M12 15c-3.9 0-6-2.2-6-5 0-2 1.3-3.6 3-4.2C9.4 3.6 10.6 3 12 3s2.6.6 3 2.8c1.7.6 3 2.2 3 4.2 0 2.8-2.1 5-6 5zM8 21h8" },
  public_square: { name: "Public square", color: "#2dd4bf",
    path: "M4 21h16M6 21v-8M18 21v-8M10 21v-5h4v5M3 13h18L12 5z" },
  shopping_mall: { name: "Shopping mall", color: "#f472b6",
    path: "M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2" },
  street_pedestrian: { name: "Pedestrian street", color: "#fb923c",
    path: "M13 4.5a1.5 1.5 0 1 0 0-.01M10 21l2-6-2-3 1-4 3 2 3 1M12 15l3 6M11 8l-3 3" },
  street_traffic: { name: "Street traffic", color: "#ef4444",
    path: "M5 16v-4l2-5h10l2 5v4M3 16h18v3H3zM7 19v1.5M17 19v1.5M7 13.5h.01M17 13.5h.01M5 12h14" },
  tram: { name: "Tram", color: "#eab308",
    path: "M9 3h6M12 3v3M7 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM5 12h14M8 21l1.5-3M16 21l-1.5-3" },
};

const SPECIAL = {
  unknown: { name: "Unknown scene", color: "#f97316",
    path: "M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5M12 18h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" },
  unsure: { name: "Not sure", color: "#b08f4a",
    path: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12h.01M12 12h.01M15.5 12h.01" },
  too_quiet: { name: "Too quiet", color: "#8a9bb0",
    path: "M11 5L6 9H3v6h3l5 4V5zM16 9l5 6M21 9l-5 6" },
  listening: { name: "Listening", color: "#14b8a6",
    path: "M3 12h2l2-5 3 10 3-8 2 5 2-2h4" },
};

// A colour token of the current theme (themes.css), e.g. cssVar("--accent").
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function sceneInfo(key) {
  const base = SCENES[key] || SPECIAL[key] || SPECIAL.listening;
  const k = SCENES[key] || SPECIAL[key] ? key : "listening";
  // Colour from the theme (calm themes keep every scene on the accent); name in the chosen language.
  const color = cssVar(`--scene-${k}`) || cssVar("--scene-default") || base.color;
  return { ...base, color, name: typeof t === "function" ? t(`scene.${k}`) : base.name };
}

function iconSvg(key) {
  const s = sceneInfo(key);
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"><path d="${s.path}"/></svg>`;
}
