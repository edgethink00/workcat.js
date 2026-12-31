/* 웹사이트에 붙이는 고양이. scripts/build-web-cat.mjs가 그림·움직임 코드와 묶어 assets/web-cat/workcat.js로 만든다. */
import { roam } from "../assets/pixel-cat-roam.mjs";
import { settings } from "../assets/web-cat/settings.mjs";

const KEY = "workcat-hidden";
const tag = document.currentScript;
// 저장소가 막힌 브라우저에서도 고양이는 나와야 한다.
const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const write = (hidden) => { try { if (hidden) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch {} };

let pet = null, now = settings(tag?.dataset);
const buttons = () => { for (const b of document.querySelectorAll("[data-workcat-toggle]")) b.setAttribute("aria-pressed", String(!!pet)); };
function show() {
  write(false);
  pet ||= roam(now, undefined, { avoid: true, onHide: () => { pet = null; write(true); buttons(); }, hideLabel: tag?.dataset.hideLabel });
  buttons();
}
function hide() { pet?.remove(); pet = null; write(true); buttons(); }
function set(options) { now = settings(options); pet?.set(now); }

if (!globalThis.Workcat) {
  globalThis.Workcat = { show, hide, toggle: () => pet ? hide() : show(), set };
  document.addEventListener("click", (event) => { if (event.target.closest?.("[data-workcat-toggle]")) globalThis.Workcat.toggle(); });
  const start = () => read() ? buttons() : show();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}
