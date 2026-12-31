/* 화면 아래를 돌아다니는 도트 고양이.

   크롬 확장, 소개 페이지, 웹사이트에 붙이는 workcat.js가 같은 코드를 쓴다. 고양이는 클릭을 가로채지 않는다.
   누른 자리가 고양이의 칠해진 칸이면 반응만 하고, 클릭은 원래 페이지로 간다. */
import { POSES, SIZE, clean, render } from "./pixel-cat.mjs";

const TAG = "workcat-pixel-cat";
export const SIZES = [64, 96, 128];
const HEART = [".H.H.", "HHHHH", "HHHHH", ".HHH.", "..H.."];
const between = (a, b) => a + Math.random() * (b - a);

function paint(canvas, width, pixels) {
  canvas.width = width; canvas.height = pixels.length / width;
  const ctx = canvas.getContext("2d");
  pixels.forEach((color, i) => { if (color) { ctx.fillStyle = color; ctx.fillRect(i % width, Math.floor(i / width), 1, 1); } });
}

function focused() {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) ? el : null;
}

const CONTROLS = "a[href],button,input,select,textarea,label,summary,audio[controls],video,iframe,[role=button],[role=link],[tabindex]:not([tabindex='-1'])";
const crosses = (r, b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
// 고양이 밑에 버튼이나 링크가 있는지. 더 내릴 수 없는 페이지 끝에서는 글자도 본다.
function covers(b) {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2, seen = new Set();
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

/* avoid: 버튼·링크 위에 자리 잡지 않는다. onHide: 고양이 옆에 숨기기 버튼을 두고, 누르면 부른다. */
export function roam(settings, alive = () => true, { avoid = false, onHide, hideLabel = "Hide the cat" } = {}) {
  document.querySelectorAll(TAG).forEach((old) => old.remove());
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const host = document.createElement(TAG);
  // 페이지의 CSS와 보안 정책(CSP)에 영향받지 않도록 스타일은 속성으로만 넣는다.
  const style = (el, values) => { for (const [k, v] of Object.entries(values)) el.style.setProperty(k, v, "important"); };
  style(host, { all: "initial", position: "fixed", left: "0", bottom: "0", width: "0", height: "0", "z-index": "2147483646", "pointer-events": "none" });
  const root = host.attachShadow({ mode: "closed" });
  const canvas = document.createElement("canvas"), heart = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  paint(heart, 5, HEART.flatMap((row) => [...row].map((c) => c === "H" ? "#e0525e" : null)));
  style(canvas, { position: "absolute", left: "0", "image-rendering": "pixelated", "transform-origin": "50% 50%", transition: "opacity .15s" });
  style(heart, { position: "absolute", "image-rendering": "pixelated" });
  heart.style.opacity = "0";
  canvas.setAttribute("aria-hidden", "true"); heart.setAttribute("aria-hidden", "true");
  root.append(canvas, heart);

  // 숨기기 버튼은 고양이를 누르거나 Tab으로 닿았을 때만 보인다.
  const close = onHide && document.createElement("button");
  let closing;
  const reveal = (on) => { if (close) style(close, { opacity: on ? "1" : "0", "pointer-events": on ? "auto" : "none" }); };
  if (close) {
    Object.assign(close, { type: "button", textContent: "×", title: hideLabel });
    close.setAttribute("aria-label", hideLabel);
    style(close, { all: "initial", position: "absolute", width: "32px", height: "32px", "box-sizing": "border-box", border: "2px solid #231b1d", "border-radius": "50%", background: "#fff", color: "#231b1d", font: "700 20px/26px system-ui, sans-serif", "text-align": "center", cursor: "pointer" });
    close.addEventListener("focus", () => { if (pose === "walk") rest("sit", 4, 7); reveal(true); if (close.matches(":focus-visible")) style(close, { outline: "3px solid #2f5d8a", "outline-offset": "2px" }); draw(); });
    close.addEventListener("blur", () => { reveal(false); close.style.removeProperty("outline"); });
    close.addEventListener("click", () => { remove(); onHide(); });
    reveal(false);
    root.append(close);
  }

  let cat, size, wander, frames, pose = "sit", frame = 0, x = null, left = false, until = 0, target = 0, timer, gone = false;
  const width = () => document.documentElement.clientWidth;
  const limit = () => Math.max(0, width() - size);

  function set(next) {
    cat = clean(next.cat);
    size = SIZES.includes(next.size) ? next.size : SIZES[0];
    wander = next.wander !== false;
    frames = {};
    if (!wander && pose === "walk") rest("sit", 6, 14);
    style(canvas, { width: `${size}px`, height: `${size}px` });
    style(heart, { width: `${size * 5 / 32}px`, height: `${size * 5 / 32}px` });
    if (x === null) x = limit() * between(.6, .85);
    draw();
  }
  const pixels = () => (frames[`${pose}${frame}`] ||= render({ ...cat, pose }, frame));
  function rest(next, min, max) { pose = next; frame = 0; until = performance.now() + between(min, max) * 1000; }

  function choose() {
    if (pose === "walk") return rest("sit", 6, 14);
    if (pose === "sleep") return rest("sit", 3, 6);
    if (!wander) return rest("sleep", 40, 90);
    if (Math.random() < .3 || limit() < size) return rest("sleep", 25, 60);
    const far = Math.min(limit() * .3, 160);
    const spots = Array.from({ length: 12 }, () => between(0, limit())).filter((s) => Math.abs(s - x) >= far);
    go((avoid && spots.find((s) => !covers(box(s)))) ?? spots[0] ?? (x > limit() / 2 ? 0 : limit()));
  }
  function go(to) { target = to; left = target < x; pose = "walk"; frame = 0; until = Infinity; }
  // 자리 잡은 곳에 버튼이나 링크가 있으면 가장 가까운 빈자리로 옮긴다. 없으면 비쳐 보이게 한다.
  // 자리는 1초에 한 번만 살피고, 숨기기 버튼이 보이는 동안에는 움직이지 않는다.
  let faint = false, looked = 0;
  const held = () => !!close && close.style.opacity === "1";
  function makeRoom() {
    if (!avoid || pose === "walk" || held() || performance.now() - looked < 950) return;
    looked = performance.now(); faint = false;
    if (!covers(box())) return;
    const free = Array.from({ length: Math.floor(limit() / 24) + 1 }, (_, i) => i * 24).filter((s) => !covers(box(s))).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
    if (free === undefined) faint = true;
    else if (reduced.matches || !wander) x = free;
    else go(free);
  }

  const box = (at = x) => ({ left: at, right: at + size, top: innerHeight - size, bottom: innerHeight });
  // 전체 화면이거나, 글을 쓰는 칸과 겹치면 비켜 준다.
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
      opacity: hidden() ? "0" : faint ? ".3" : "1",
    });
    if (close) style(close, { left: `${Math.min(Math.max(2, left ? x - 24 : x + size - 8), width() - 34)}px`, bottom: `${size * .72}px` });
  }

  function tick() {
    clearTimeout(timer);
    if (gone) return;
    if (!alive()) return remove();
    if (!host.isConnected) document.documentElement.append(host);
    if (document.hidden) return;
    if (reduced.matches) { if (pose !== "sit") rest("sit", 0, 0); frame = 0; makeRoom(); draw(); timer = setTimeout(tick, 1000); return; }
    if (performance.now() >= until && !held()) choose();
    else frame = (frame + 1) % POSES[pose].frames;
    if (pose === "walk") {
      // 발이 미끄러지지 않도록 한 프레임에 도트 한 칸만 나아간다.
      const step = size / SIZE;
      if (Math.abs(target - x) <= step) rest("sit", 6, 14); else x += left ? -step : step;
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
    // 누른 동안 고양이가 숨기기 버튼을 들고 걸어가지 않도록 앉아 있는 시간과 맞춘다.
    reveal(true); clearTimeout(closing); closing = setTimeout(() => { if (root.activeElement !== close) reveal(false); }, 4000);
    timer = setTimeout(tick, POSES.sit.delay);
    style(heart, { left: `${x + size * .42}px`, bottom: `${size * .96}px` });
    heart.getAnimations().forEach((a) => a.cancel());
    heart.animate(reduced.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 1, transform: "none" }, { opacity: 1, offset: .6 }, { opacity: 0, transform: `translateY(${-size * .3}px)` }], 1000);
  }

  // 인쇄물에는 찍히지 않게 한다.
  const beforePrint = () => style(host, { display: "none" }), afterPrint = () => host.style.removeProperty("display");
  const events = [[window, "pointerdown", press, true], [window, "resize", draw], [window, "beforeprint", beforePrint], [window, "afterprint", afterPrint],
    [document, "visibilitychange", tick], [document, "focusin", draw], [document, "focusout", draw], [document, "fullscreenchange", draw], [reduced, "change", tick]];
  function remove() {
    gone = true; clearTimeout(timer); clearTimeout(closing); host.remove();
    for (const [on, name, run, capture] of events) on.removeEventListener(name, run, capture);
  }

  for (const [on, name, run, capture] of events) on.addEventListener(name, run, { capture: !!capture, passive: true });
  until = performance.now() + 3500;
  set(settings);
  tick();
  return { set, remove };
}
