/* 32×32 도트 고양이.

   브라우저의 만들기 도구와 정적 그림 모음(scripts/build-pixel-cats.mjs)이 같은
   함수를 쓴다. 그림은 이 파일에서 새로 그린 것이며 앱의 고양이 애셋이나 앱
   액세서리를 옮긴 것이 아니다. render()는 '#rrggbb' 또는 null(투명) 1,024칸을 돌려준다. */

export const SIZE = 32;

// 털색 6종은 사이트의 놀이터(assets/cat.js)에 공개된 값과 같다.
export const COATS = {
  ivory: "#e8e5da", charcoal: "#33332f", grey: "#a3a199",
  apricot: "#d9b18c", sage: "#93a88e", plum: "#7a5f6b",
};
export const EYES = { dark: null, green: "#7fbf6a", amber: "#eab03d", blue: "#6fb2e6" };
export const POSES = {
  sit: { frames: 8, delay: 180 },
  walk: { frames: 8, delay: 90 },
  sleep: { frames: 4, delay: 480 },
};
export const MARKINGS = ["solid", "tabby", "tuxedo", "calico", "points"];
export const EXTRAS = ["none", "bow", "scarf", "bell", "crown"];
export const DEFAULTS = {
  pose: "sit", fur: COATS.apricot, marking: "tabby", mark: "#a9703f",
  eyes: "dark", extra: "none", extraColor: "#c9483f",
};

// 확장이 처음 보여 주는 고양이. 아이콘과 같다.
export const FIRST_CAT = { ...DEFAULTS, fur: "#eba65c", mark: "#b8642c" };

const HEX = /^#[0-9a-f]{6}$/i;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (values) => "#" + values.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => { const y = rgb(b); return hex(rgb(a).map((v, i) => v + (y[i] - v) * t)); };
export const luminance = (color) => { const [r, g, b] = rgb(color); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// 털색이나 무늬를 고르면 어울리는 무늬 색을 먼저 채워 준다.
export function suggestMark(fur, marking) {
  if (marking === "tuxedo") return luminance(fur) > .82 ? "#4a4642" : "#f7f4ec";
  if (marking === "calico") return "#d98a45";
  if (marking === "points") return luminance(fur) < .35 ? mix(fur, "#ffffff", .3) : mix(fur, "#3a2a24", .68);
  return luminance(fur) < .35 ? mix(fur, "#ffffff", .22) : mix(fur, "#4a2412", .42);
}

export function clean(options = {}) {
  const o = { ...DEFAULTS, ...options };
  const color = (value, fallback) => HEX.test(value) ? value.toLowerCase() : fallback;
  return {
    pose: Object.hasOwn(POSES, o.pose) ? o.pose : DEFAULTS.pose,
    fur: color(o.fur, DEFAULTS.fur),
    marking: MARKINGS.includes(o.marking) ? o.marking : DEFAULTS.marking,
    mark: color(o.mark, DEFAULTS.mark),
    eyes: Object.hasOwn(EYES, o.eyes) ? o.eyes : DEFAULTS.eyes,
    extra: EXTRAS.includes(o.extra) ? o.extra : DEFAULTS.extra,
    extraColor: color(o.extraColor, DEFAULTS.extraColor),
  };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
export function randomCat() {
  const fur = pick([...Object.values(COATS), "#eba65c", "#f4f1e8", "#8c6a53"]), marking = pick(MARKINGS);
  return clean({ fur, marking, mark: suggestMark(fur, marking), eyes: pick(Object.keys(EYES)), extra: pick(EXTRAS), extraColor: pick(["#c9483f", "#3f6f9f", "#5b8a5a", "#d9799a"]) });
}

const HEAD = [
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
  "...FFFFFFFFFFFFFF...",
];

export function render(options, frame = 0) {
  const o = clean(options);
  const grid = Array(SIZE * SIZE).fill(null);
  const dark = luminance(o.fur) < .35;
  const outline = mix(o.fur, "#1d1518", dark ? .68 : .8);
  const ink = dark ? "#f4efe4" : "#231b1d";
  const darkPatch = "#4b4140";
  const shade = (color) => luminance(color) < .35 ? mix(color, "#000000", .25) : mix(color, "#5b3b4a", .2);

  const put = (x, y, color) => { if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) grid[y * SIZE + x] = color; };

  /* 칸 모음 하나를 칠하고 바깥 한 칸을 외곽선으로 두른다. 겹치는 부위는 뒤에서
     앞 순서로 불러서 앞쪽 외곽선이 뒤쪽 털을 자연스럽게 가른다. */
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

  // 꼬리: 두 칸 굵기의 점 목록. 마지막 네 점이 끝부분이다.
  function tail(points) {
    const seen = new Map();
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
      part(rows([[y, ox + 3, ox + 16], [y + 1, ox + 3, ox + 16], [y + 2, ox + 4, ox + 7], ...(o.pose === "sleep" ? [] : [[y + 3, ox + 4, ox + 7], [y + 4, ox + 4, ox + 7]])]), (x) =>
        (x - ox) % 5 === 0 ? mix(c, "#ffffff", .55) : c);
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

    // 귓속, 볼
    const pink = mix(o.fur, "#e58d8d", dark ? .45 : .62);
    for (const [x, y] of [[2, 1], [2, 2], [3, 2], [17, 1], [17, 2], [16, 2]]) put(ox + x, oy + y, pink);
    if (!dark) for (const x of [3, 4, 15, 16]) put(ox + x + (x < 10 ? Math.max(0, look - 1) : Math.min(1, look)), oy + 10, mix(o.fur, "#ee8f88", .5));

    // 눈·코·입. 무늬가 얼굴을 덮으면 그 위에서 보이는 색으로 바꾼다.
    const mouthOn = o.marking === "tuxedo" || o.marking === "points" ? o.mark : o.fur;
    const mouth = luminance(mouthOn) < .42 ? "#f4efe4" : "#231b1d";
    for (const [cx, inner] of [[5, 1], [13, 0]]) {
      const x = ox + cx + look, y = oy + 6;
      const patch = o.marking === "calico" && cx === 13 ? darkPatch : o.fur;
      const line = luminance(patch) < .35 ? "#f4efe4" : ink;
      if (closed) { put(x - 1, y + 1, line); put(x, y + 2, line); put(x + 1, y + 2, line); put(x + 2, y + 1, line); continue; }
      const iris = EYES[o.eyes];
      for (let i = 0; i < 6; i++) put(x + (i % 2), y + (i >> 1), iris || line);
      if (iris) { put(x + inner, y + 1, "#1c1718"); put(x + inner, y + 2, "#1c1718"); }
      put(x, y, iris ? mix(iris, "#ffffff", .7) : line === ink && !dark ? "#ffffff" : mix(line, "#231b1d", .75));
    }
    put(ox + 9 + look, oy + 8, "#d9706f"); put(ox + 10 + look, oy + 8, "#d9706f");
    for (const x of [8, 11]) put(ox + x + look, oy + 9, mouth);
    for (const x of [9, 10]) put(ox + x + look, oy + 10, mouth);

    if (o.extra === "bow") {
      part([[13, 0], [13, 1], [13, 2], [14, 1], [15, 1], [16, 1], [17, 0], [17, 1], [17, 2], [14, 0], [14, 2], [16, 0], [16, 2]].map(([x, y]) => [ox + x, oy + y]),
        (x, y) => x - ox === 15 ? mix(o.extraColor, "#ffffff", .45) : o.extraColor);
      put(ox + 15, oy + 1, mix(o.extraColor, "#ffffff", .45));
    }
    if (o.extra === "crown") {
      part([[6, -2], [9, -3], [10, -3], [13, -2], ...[6, 7, 9, 10, 12, 13].map((x) => [x, -1]), ...[6, 7, 8, 9, 10, 11, 12, 13].flatMap((x) => [[x, 0], [x, 1]])]
        .map(([x, y]) => [ox + x, oy + y]), (x, y) => y - oy === 0 && [7, 12].includes(x - ox) ? "#fff0b5" : "#efbd45");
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
    // 앞발 사이와 뒷다리 선
    for (let y = 24; y <= 28; y++) { put(15, y, outline); put(16, y, outline); }
    for (const [x, y] of [[11, 25], [10, 26], [10, 27], [10, 28]]) { put(x, y, outline); put(31 - x, y, outline); }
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
    const cells = new Map();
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

// 몇 프레임이든 가로로 이어 붙인 한 장으로 만든다.
export function sheet(options) {
  const { frames } = POSES[clean(options).pose];
  const list = Array.from({ length: frames }, (_, i) => render(options, i));
  const pixels = [];
  for (let y = 0; y < SIZE; y++) for (const f of list) pixels.push(...f.slice(y * SIZE, (y + 1) * SIZE));
  return { width: SIZE * frames, height: SIZE, pixels };
}

// 도안용: 눈으로 가르기 힘든 색은 더 많이 쓴 쪽으로 합쳐 준비할 실과 비즈 수를 줄인다.
export function simplify(pixels) {
  const kept = [], swap = new Map();
  for (const { color } of palette(pixels)) {
    const near = kept.find((k) => Math.hypot(...rgb(k).map((v, i) => v - rgb(color)[i])) < 34);
    swap.set(color, near || color);
    if (!near) kept.push(color);
  }
  return pixels.map((color) => color && swap.get(color));
}

// 도안: 색마다 기호와 칸 수. 많이 쓰는 색부터 나열한다.
export function palette(pixels) {
  const count = new Map();
  for (const color of pixels) if (color) count.set(color, (count.get(color) || 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([color, cells], i) => ({ color, cells, symbol: String.fromCharCode(65 + i) }));
}
