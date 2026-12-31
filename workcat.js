/*! workcat.js 1.0.0 - a pixel cat for your website
 * https://github.com/edgethink00/workcat.js
 * Code: MIT. Cat drawings: free to show on any website (see ART-LICENSE.md). */
(() => {
  // assets/pixel-cat.mjs
  var SIZE = 32;
  var COATS = {
    ivory: "#e8e5da",
    charcoal: "#33332f",
    grey: "#a3a199",
    apricot: "#d9b18c",
    sage: "#93a88e",
    plum: "#7a5f6b"
  };
  var EYES = { dark: null, green: "#7fbf6a", amber: "#eab03d", blue: "#6fb2e6" };
  var POSES = {
    sit: { frames: 8, delay: 180 },
    walk: { frames: 8, delay: 90 },
    sleep: { frames: 4, delay: 480 }
  };
  var MARKINGS = ["solid", "tabby", "tuxedo", "calico", "points"];
  var EXTRAS = ["none", "bow", "scarf", "bell", "crown"];
  var DEFAULTS = {
    pose: "sit",
    fur: COATS.apricot,
    marking: "tabby",
    mark: "#a9703f",
    eyes: "dark",
    extra: "none",
    extraColor: "#c9483f"
  };
  var FIRST_CAT = { ...DEFAULTS, fur: "#eba65c", mark: "#b8642c" };
  var HEX = /^#[0-9a-f]{6}$/i;
  var rgb = (hex2) => [1, 3, 5].map((i) => parseInt(hex2.slice(i, i + 2), 16));
  var hex = (values) => "#" + values.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  var mix = (a, b, t) => {
    const y = rgb(b);
    return hex(rgb(a).map((v, i) => v + (y[i] - v) * t));
  };
  var luminance = (color) => {
    const [r, g, b] = rgb(color);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  function suggestMark(fur, marking) {
    if (marking === "tuxedo") return luminance(fur) > 0.82 ? "#4a4642" : "#f7f4ec";
    if (marking === "calico") return "#d98a45";
    if (marking === "points") return luminance(fur) < 0.35 ? mix(fur, "#ffffff", 0.3) : mix(fur, "#3a2a24", 0.68);
    return luminance(fur) < 0.35 ? mix(fur, "#ffffff", 0.22) : mix(fur, "#4a2412", 0.42);
  }
  function clean(options = {}) {
    const o = { ...DEFAULTS, ...options };
    const color = (value, fallback) => HEX.test(value) ? value.toLowerCase() : fallback;
    return {
      pose: Object.hasOwn(POSES, o.pose) ? o.pose : DEFAULTS.pose,
      fur: color(o.fur, DEFAULTS.fur),
      marking: MARKINGS.includes(o.marking) ? o.marking : DEFAULTS.marking,
      mark: color(o.mark, DEFAULTS.mark),
      eyes: Object.hasOwn(EYES, o.eyes) ? o.eyes : DEFAULTS.eyes,
      extra: EXTRAS.includes(o.extra) ? o.extra : DEFAULTS.extra,
      extraColor: color(o.extraColor, DEFAULTS.extraColor)
    };
  }
  var HEAD = [
    ".FF..............FF.",
    ".FFF............FFF.",
    ".FFFF..........FFFF.",
    ".FFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    ".FFFFFFFFFFFFFFFFFF.",
    "...FFFFFFFFFFFFFF..."
  ];
  function render(options, frame = 0) {
    const o = clean(options);
    const grid = Array(SIZE * SIZE).fill(null);
    const dark = luminance(o.fur) < 0.35;
    const outline = mix(o.fur, "#1d1518", dark ? 0.68 : 0.8);
    const ink = dark ? "#f4efe4" : "#231b1d";
    const darkPatch = "#4b4140";
    const shade = (color) => luminance(color) < 0.35 ? mix(color, "#000000", 0.25) : mix(color, "#5b3b4a", 0.2);
    const put = (x, y, color) => {
      if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) grid[y * SIZE + x] = color;
    };
    function part(cells, color) {
      const inside = new Set(cells.map(([x, y]) => `${x},${y}`));
      for (const [x, y] of cells)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!inside.has(`${x + dx},${y + dy}`)) put(x + dx, y + dy, outline);
      for (const [x, y, info] of cells) {
        const base = color(x, y, info);
        put(x, y, inside.has(`${x},${y + 1}`) ? base : shade(base));
      }
    }
    const rows = (list) => list.flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]));
    function tail(points) {
      const seen = /* @__PURE__ */ new Map();
      points.forEach(([x, y], i) => {
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) seen.set(`${x + dx},${y + dy}`, i);
      });
      part([...seen].map(([key, i]) => [...key.split(",").map(Number), i]), (x, y, i) => {
        if (o.marking === "tabby") return i % 4 > 1 ? o.mark : o.fur;
        if (o.marking === "tuxedo") return i >= points.length - 3 ? o.mark : o.fur;
        if (o.marking === "calico") return i > points.length / 2 ? darkPatch : o.mark;
        return o.marking === "points" ? o.mark : o.fur;
      });
    }
    function neck(ox, oy) {
      if (o.extra !== "scarf" && o.extra !== "bell") return;
      const y = oy + 13;
      const c = o.extraColor;
      if (o.extra === "scarf") {
        part(rows([[y, ox + 3, ox + 16], [y + 1, ox + 3, ox + 16], [y + 2, ox + 4, ox + 7], ...o.pose === "sleep" ? [] : [[y + 3, ox + 4, ox + 7], [y + 4, ox + 4, ox + 7]]]), (x) => (x - ox) % 5 === 0 ? mix(c, "#ffffff", 0.55) : c);
      } else {
        part(rows([[y, ox + 4, ox + 15]]), () => c);
        part(rows([[y + 1, ox + 9, ox + 10], [y + 2, ox + 9, ox + 10]]), () => "#f0c04a");
      }
    }
    function head(ox, oy, look, closed) {
      const cells = HEAD.flatMap((row, y) => [...row].flatMap((c, x) => c === "F" ? [[ox + x, oy + y]] : []));
      part(cells, (gx, gy) => {
        const x = gx - ox, y = gy - oy, side = Math.min(x, 19 - x), fx = x - look;
        if (o.marking === "tabby") {
          if (y >= 3 && y <= 5 && (fx === 6 || fx === 13)) return y < 5 ? o.mark : o.fur;
          if (y >= 3 && y <= 5 && (fx === 9 || fx === 10)) return o.mark;
          if ((y === 7 || y === 9) && side < 2) return o.mark;
        }
        if (o.marking === "tuxedo") {
          if (y >= 9 && fx >= 5 && fx <= 14) return o.mark;
          if (y === 8 && fx >= 7 && fx <= 12) return o.mark;
          if (y >= 5 && y < 8 && (fx === 9 || fx === 10)) return o.mark;
        }
        if (o.marking === "calico") {
          if (x <= 7 - Math.max(0, y - 7) && y <= 9) return o.mark;
          if (x >= 12 + Math.max(0, y - 8) && y <= 9) return darkPatch;
        }
        if (o.marking === "points") {
          if (y <= 2) return o.mark;
          if (y >= 7 && fx >= 6 && fx <= 13) return o.mark;
          if (y >= 9 && fx >= 5 && fx <= 14) return o.mark;
        }
        return o.fur;
      });
      const pink = mix(o.fur, "#e58d8d", dark ? 0.45 : 0.62);
      for (const [x, y] of [[2, 1], [2, 2], [3, 2], [17, 1], [17, 2], [16, 2]]) put(ox + x, oy + y, pink);
      if (!dark) for (const x of [3, 4, 15, 16]) put(ox + x + (x < 10 ? Math.max(0, look - 1) : Math.min(1, look)), oy + 10, mix(o.fur, "#ee8f88", 0.5));
      const mouthOn = o.marking === "tuxedo" || o.marking === "points" ? o.mark : o.fur;
      const mouth = luminance(mouthOn) < 0.42 ? "#f4efe4" : "#231b1d";
      for (const [cx, inner] of [[5, 1], [13, 0]]) {
        const x = ox + cx + look, y = oy + 6;
        const patch = o.marking === "calico" && cx === 13 ? darkPatch : o.fur;
        const line = luminance(patch) < 0.35 ? "#f4efe4" : ink;
        if (closed) {
          put(x - 1, y + 1, line);
          put(x, y + 2, line);
          put(x + 1, y + 2, line);
          put(x + 2, y + 1, line);
          continue;
        }
        const iris = EYES[o.eyes];
        for (let i = 0; i < 6; i++) put(x + i % 2, y + (i >> 1), iris || line);
        if (iris) {
          put(x + inner, y + 1, "#1c1718");
          put(x + inner, y + 2, "#1c1718");
        }
        put(x, y, iris ? mix(iris, "#ffffff", 0.7) : line === ink && !dark ? "#ffffff" : mix(line, "#231b1d", 0.75));
      }
      put(ox + 9 + look, oy + 8, "#d9706f");
      put(ox + 10 + look, oy + 8, "#d9706f");
      for (const x of [8, 11]) put(ox + x + look, oy + 9, mouth);
      for (const x of [9, 10]) put(ox + x + look, oy + 10, mouth);
      if (o.extra === "bow") {
        part(
          [[13, 0], [13, 1], [13, 2], [14, 1], [15, 1], [16, 1], [17, 0], [17, 1], [17, 2], [14, 0], [14, 2], [16, 0], [16, 2]].map(([x, y]) => [ox + x, oy + y]),
          (x, y) => x - ox === 15 ? mix(o.extraColor, "#ffffff", 0.45) : o.extraColor
        );
        put(ox + 15, oy + 1, mix(o.extraColor, "#ffffff", 0.45));
      }
      if (o.extra === "crown") {
        part([[6, -2], [9, -3], [10, -3], [13, -2], ...[6, 7, 9, 10, 12, 13].map((x) => [x, -1]), ...[6, 7, 8, 9, 10, 11, 12, 13].flatMap((x) => [[x, 0], [x, 1]])].map(([x, y]) => [ox + x, oy + y]), (x, y) => y - oy === 0 && [7, 12].includes(x - ox) ? "#fff0b5" : "#efbd45");
        for (const x of [9, 10]) put(ox + x, oy, o.extraColor);
      }
    }
    const coat = (x, y, kind) => {
      if (o.marking === "tuxedo" && kind) return o.mark;
      if (o.marking === "points" && kind === "paw") return o.mark;
      return o.fur;
    };
    if (o.pose === "sit") {
      const sway = [0, 0, 1, 1, 2, 2, 1, 1][frame % 8];
      const tip = [[[27, 20], [26, 19]], [[27, 20], [27, 19]], [[28, 20], [28, 19]]][sway];
      tail([[22, 27], [23, 27], [24, 27], [25, 27], [26, 26], [27, 25], [27, 24], [27, 23], [27, 22], [27, 21], ...tip]);
      const cells = rows([[17, 10, 21], [18, 10, 21], [19, 9, 22], [20, 9, 22], ...[21, 22, 23, 24, 25, 26, 27, 28].map((y) => [y, y < 22 ? 9 : 8, y < 22 ? 22 : 23])]);
      part(cells, (x, y) => {
        const side = Math.min(x, 31 - x);
        if (o.marking === "tabby" && side <= 10 && [20, 23, 26].includes(y)) return o.mark;
        if (o.marking === "calico" && x >= 18 && y >= 19 && y <= 24 && x + y >= 40) return o.mark;
        if (o.marking === "calico" && x <= 10 && y >= 23) return darkPatch;
        return coat(x, y, y >= 27 && side >= 11 ? "paw" : side >= 13 && y < 24 ? "chest" : side >= 12 && y < 22 ? "chest" : "");
      });
      for (let y = 24; y <= 28; y++) {
        put(15, y, outline);
        put(16, y, outline);
      }
      for (const [x, y] of [[11, 25], [10, 26], [10, 27], [10, 28]]) {
        put(x, y, outline);
        put(31 - x, y, outline);
      }
      neck(6, 4);
      head(6, 4, 0, frame % 8 === 5);
    }
    if (o.pose === "walk") {
      const f = frame % 8, bob = f % 4 === 1 || f % 4 === 2 ? 1 : 0;
      const wag = [0, 0, 1, 1, 1, 1, 0, 0][f];
      tail([[4, 18 - bob], [3, 17 - bob], [2, 16 - bob], [2, 15 - bob], [1, 14 - bob], [1, 13 - bob], [1, 12 - bob], [1 + wag, 11 - bob], [2 + wag, 10 - bob]]);
      const step = [2, 1, 0, -1, -2, -1, 0, 1], lift = [0, 0, 0, 0, 0, 1, 2, 1];
      const leg = (hip, phase) => {
        const p = (f + phase) % 8, bottom = 29 - lift[p], out = [];
        for (let y = 24; y <= bottom; y++) {
          const x = hip + Math.round(step[p] * (y - 24) / 5);
          for (let i = 0; i < 3; i++) out.push([x + i, y, y >= bottom - 1 ? "paw" : ""]);
        }
        return out;
      };
      const far = (x, y, kind) => shade(coat(x, y, kind));
      part(leg(18, 4), far);
      part(leg(10, 0), far);
      const cells = /* @__PURE__ */ new Map();
      for (const c of [...rows([[17 - bob, 6, 21], ...[18, 19, 20, 21, 22, 23].map((y) => [y - bob, 4, 23]), [24 - bob, 5, 22], [24, 5, 22]]), ...leg(15, 0), ...leg(5, 4)]) cells.set(`${c[0]},${c[1]}`, c);
      part([...cells.values()], (x, y, kind) => {
        const by = y + bob;
        if (!kind && o.marking === "tabby" && by <= 21 && [6, 9, 12].includes(x)) return o.mark;
        if (!kind && o.marking === "calico" && by <= 21 && x <= 8) return o.mark;
        if (!kind && o.marking === "calico" && by >= 20 && by <= 24 && x >= 10 && x <= 13) return darkPatch;
        return coat(x, y, kind || (by >= 23 && y < 25 && x > 8 ? "chest" : ""));
      });
      neck(10, 6 - bob);
      head(10, 6 - bob, 2, false);
    }
    if (o.pose === "sleep") {
      const up = [0, 1, 1, 0][frame % 4];
      const mound = [[14, 14, 24], [15, 12, 26], [16, 11, 27], [17, 10, 28], [18, 9, 28]].map(([y, a, b]) => [y - up, a, b]);
      const cells = new Map(rows([...mound, ...Array.from({ length: 11 }, (_, i) => [18 + i, 9, i > 8 ? 28 : 29])]).map((c) => [`${c[0]},${c[1]}`, c]));
      part([...cells.values()], (x, y) => {
        if (o.marking === "tabby" && y <= 20 && [17, 21, 25].includes(x)) return o.mark;
        if (o.marking === "calico" && x >= 23 && y <= 21) return o.mark;
        return o.fur;
      });
      neck(2, 12);
      tail([[27, 26], [26, 27], [25, 27], [24, 27], [23, 27], [22, 27], [21, 27], [20, 27], [19, 27], [18, 27], [17, 27]]);
      head(2, 12, 0, true);
    }
    return grid;
  }

  // assets/pixel-cat-roam.mjs
  var TAG = "workcat-pixel-cat";
  var SIZES = [64, 96, 128];
  var HEART = [".H.H.", "HHHHH", "HHHHH", ".HHH.", "..H.."];
  var between = (a, b) => a + Math.random() * (b - a);
  function paint(canvas, width, pixels) {
    canvas.width = width;
    canvas.height = pixels.length / width;
    const ctx = canvas.getContext("2d");
    pixels.forEach((color, i) => {
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(i % width, Math.floor(i / width), 1, 1);
      }
    });
  }
  function focused() {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) ? el : null;
  }
  var CONTROLS = "a[href],button,input,select,textarea,label,summary,audio[controls],video,iframe,[role=button],[role=link],[tabindex]:not([tabindex='-1'])";
  var crosses = (r, b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
  function covers(b) {
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2, seen = /* @__PURE__ */ new Set();
    for (let x = b.left + 4; x < b.right; x += 12) for (let y = b.top + 4; y < b.bottom; y += 10) {
      const el = document.elementFromPoint(x, y);
      if (!el || seen.has(el)) continue;
      seen.add(el);
      if (el.closest(CONTROLS)) return true;
      if (!end) continue;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.data.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        if ([...range.getClientRects()].some((r) => crosses(r, b))) return true;
      }
    }
    return false;
  }
  function roam(settings2, alive = () => true, { avoid = false, onHide, hideLabel = "Hide the cat" } = {}) {
    document.querySelectorAll(TAG).forEach((old) => old.remove());
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const host = document.createElement(TAG);
    const style = (el, values) => {
      for (const [k, v] of Object.entries(values)) el.style.setProperty(k, v, "important");
    };
    style(host, { all: "initial", position: "fixed", left: "0", bottom: "0", width: "0", height: "0", "z-index": "2147483646", "pointer-events": "none" });
    const root = host.attachShadow({ mode: "closed" });
    const canvas = document.createElement("canvas"), heart = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    paint(heart, 5, HEART.flatMap((row) => [...row].map((c) => c === "H" ? "#e0525e" : null)));
    style(canvas, { position: "absolute", left: "0", "image-rendering": "pixelated", "transform-origin": "50% 50%", transition: "opacity .15s" });
    style(heart, { position: "absolute", "image-rendering": "pixelated" });
    heart.style.opacity = "0";
    canvas.setAttribute("aria-hidden", "true");
    heart.setAttribute("aria-hidden", "true");
    root.append(canvas, heart);
    const close = onHide && document.createElement("button");
    let closing;
    const reveal = (on) => {
      if (close) style(close, { opacity: on ? "1" : "0", "pointer-events": on ? "auto" : "none" });
    };
    if (close) {
      Object.assign(close, { type: "button", textContent: "×", title: hideLabel });
      close.setAttribute("aria-label", hideLabel);
      style(close, { all: "initial", position: "absolute", width: "32px", height: "32px", "box-sizing": "border-box", border: "2px solid #231b1d", "border-radius": "50%", background: "#fff", color: "#231b1d", font: "700 20px/26px system-ui, sans-serif", "text-align": "center", cursor: "pointer" });
      close.addEventListener("focus", () => {
        if (pose === "walk") rest("sit", 4, 7);
        reveal(true);
        if (close.matches(":focus-visible")) style(close, { outline: "3px solid #2f5d8a", "outline-offset": "2px" });
        draw();
      });
      close.addEventListener("blur", () => {
        reveal(false);
        close.style.removeProperty("outline");
      });
      close.addEventListener("click", () => {
        remove();
        onHide();
      });
      reveal(false);
      root.append(close);
    }
    let cat, size, wander, frames, pose = "sit", frame = 0, x = null, left = false, until = 0, target = 0, timer, gone = false;
    const width = () => document.documentElement.clientWidth;
    const limit = () => Math.max(0, width() - size);
    function set2(next) {
      cat = clean(next.cat);
      size = SIZES.includes(next.size) ? next.size : SIZES[0];
      wander = next.wander !== false;
      frames = {};
      if (!wander && pose === "walk") rest("sit", 6, 14);
      style(canvas, { width: `${size}px`, height: `${size}px` });
      style(heart, { width: `${size * 5 / 32}px`, height: `${size * 5 / 32}px` });
      if (x === null) x = limit() * between(0.6, 0.85);
      draw();
    }
    const pixels = () => frames[`${pose}${frame}`] ||= render({ ...cat, pose }, frame);
    function rest(next, min, max) {
      pose = next;
      frame = 0;
      until = performance.now() + between(min, max) * 1e3;
    }
    function choose() {
      if (pose === "walk") return rest("sit", 6, 14);
      if (pose === "sleep") return rest("sit", 3, 6);
      if (!wander) return rest("sleep", 40, 90);
      if (Math.random() < 0.3 || limit() < size) return rest("sleep", 25, 60);
      const far = Math.min(limit() * 0.3, 160);
      const spots = Array.from({ length: 12 }, () => between(0, limit())).filter((s) => Math.abs(s - x) >= far);
      go((avoid && spots.find((s) => !covers(box(s)))) ?? spots[0] ?? (x > limit() / 2 ? 0 : limit()));
    }
    function go(to) {
      target = to;
      left = target < x;
      pose = "walk";
      frame = 0;
      until = Infinity;
    }
    let faint = false, looked = 0;
    const held = () => !!close && close.style.opacity === "1";
    function makeRoom() {
      if (!avoid || pose === "walk" || held() || performance.now() - looked < 950) return;
      looked = performance.now();
      faint = false;
      if (!covers(box())) return;
      const free = Array.from({ length: Math.floor(limit() / 24) + 1 }, (_, i) => i * 24).filter((s) => !covers(box(s))).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
      if (free === void 0) faint = true;
      else if (reduced.matches || !wander) x = free;
      else go(free);
    }
    const box = (at = x) => ({ left: at, right: at + size, top: innerHeight - size, bottom: innerHeight });
    function hidden() {
      if (document.fullscreenElement) return true;
      const rect = focused()?.getBoundingClientRect();
      return !!rect && crosses(rect, box());
    }
    function draw() {
      x = Math.min(Math.max(0, x), limit());
      const grid = pixels();
      paint(canvas, SIZE, grid);
      const low = Math.floor(grid.findLastIndex(Boolean) / SIZE);
      style(canvas, {
        bottom: `${-(SIZE - 1 - low) * size / SIZE}px`,
        transform: `translateX(${Math.round(x)}px)${left ? " scaleX(-1)" : ""}`,
        opacity: hidden() ? "0" : faint ? ".3" : "1"
      });
      if (close) style(close, { left: `${Math.min(Math.max(2, left ? x - 24 : x + size - 8), width() - 34)}px`, bottom: `${size * 0.72}px` });
    }
    function tick() {
      clearTimeout(timer);
      if (gone) return;
      if (!alive()) return remove();
      if (!host.isConnected) document.documentElement.append(host);
      if (document.hidden) return;
      if (reduced.matches) {
        if (pose !== "sit") rest("sit", 0, 0);
        frame = 0;
        makeRoom();
        draw();
        timer = setTimeout(tick, 1e3);
        return;
      }
      if (performance.now() >= until && !held()) choose();
      else frame = (frame + 1) % POSES[pose].frames;
      if (pose === "walk") {
        const step = size / SIZE;
        if (Math.abs(target - x) <= step) rest("sit", 6, 14);
        else x += left ? -step : step;
      }
      makeRoom();
      draw();
      timer = setTimeout(tick, POSES[pose].delay);
    }
    function press(event) {
      if (!event.isTrusted || event.button !== 0 || event.target === host || canvas.style.opacity === "0") return;
      const b = canvas.getBoundingClientRect(), unit = size / SIZE;
      let cx = Math.floor((event.clientX - b.left) / unit);
      const cy = Math.floor((event.clientY - b.top) / unit);
      if (cx < 0 || cy < 0 || cx >= SIZE || cy >= SIZE) return;
      if (left) cx = SIZE - 1 - cx;
      if (!pixels()[cy * SIZE + cx]) return;
      rest("sit", 4, 7);
      clearTimeout(timer);
      draw();
      reveal(true);
      clearTimeout(closing);
      closing = setTimeout(() => {
        if (root.activeElement !== close) reveal(false);
      }, 4e3);
      timer = setTimeout(tick, POSES.sit.delay);
      style(heart, { left: `${x + size * 0.42}px`, bottom: `${size * 0.96}px` });
      heart.getAnimations().forEach((a) => a.cancel());
      heart.animate(reduced.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 1, transform: "none" }, { opacity: 1, offset: 0.6 }, { opacity: 0, transform: `translateY(${-size * 0.3}px)` }], 1e3);
    }
    const beforePrint = () => style(host, { display: "none" }), afterPrint = () => host.style.removeProperty("display");
    const events = [
      [window, "pointerdown", press, true],
      [window, "resize", draw],
      [window, "beforeprint", beforePrint],
      [window, "afterprint", afterPrint],
      [document, "visibilitychange", tick],
      [document, "focusin", draw],
      [document, "focusout", draw],
      [document, "fullscreenchange", draw],
      [reduced, "change", tick]
    ];
    function remove() {
      gone = true;
      clearTimeout(timer);
      clearTimeout(closing);
      host.remove();
      for (const [on, name, run, capture] of events) on.removeEventListener(name, run, capture);
    }
    for (const [on, name, run, capture] of events) on.addEventListener(name, run, { capture: !!capture, passive: true });
    until = performance.now() + 3500;
    set2(settings2);
    tick();
    return { set: set2, remove };
  }

  // assets/web-cat/settings.mjs
  var KEYS = Object.keys(DEFAULTS).filter((key) => key !== "pose");
  function settings(data = {}) {
    const cat = { ...FIRST_CAT };
    for (const key of KEYS) if (data[key]) cat[key] = data[key];
    if (!data.mark && (data.fur || data.marking)) {
      const { fur, marking } = clean(cat);
      cat.mark = suggestMark(fur, marking);
    }
    return { cat: clean(cat), size: Number(data.size) || 64, wander: data.wander !== "off" };
  }

  // web-cat/embed.mjs
  var KEY = "workcat-hidden";
  var tag = document.currentScript;
  var read = () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  };
  var write = (hidden) => {
    try {
      if (hidden) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    } catch {
    }
  };
  var pet = null;
  var now = settings(tag?.dataset);
  var buttons = () => {
    for (const b of document.querySelectorAll("[data-workcat-toggle]")) b.setAttribute("aria-pressed", String(!!pet));
  };
  function show() {
    write(false);
    pet ||= roam(now, void 0, { avoid: true, onHide: () => {
      pet = null;
      write(true);
      buttons();
    }, hideLabel: tag?.dataset.hideLabel });
    buttons();
  }
  function hide() {
    pet?.remove();
    pet = null;
    write(true);
    buttons();
  }
  function set(options) {
    now = settings(options);
    pet?.set(now);
  }
  if (!globalThis.Workcat) {
    globalThis.Workcat = { show, hide, toggle: () => pet ? hide() : show(), set };
    document.addEventListener("click", (event) => {
      if (event.target.closest?.("[data-workcat-toggle]")) globalThis.Workcat.toggle();
    });
    const start = () => read() ? buttons() : show();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
