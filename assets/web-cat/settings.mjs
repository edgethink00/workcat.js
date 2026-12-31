/* workcat.js의 data-* 값과 고양이 설정을 서로 바꾼다. 붙이는 스크립트와 안내 페이지가 함께 쓴다. */
import { DEFAULTS, FIRST_CAT, clean, suggestMark } from "../pixel-cat.mjs";

const KEYS = Object.keys(DEFAULTS).filter((key) => key !== "pose");
export function settings(data = {}) {
  const cat = { ...FIRST_CAT };
  for (const key of KEYS) if (data[key]) cat[key] = data[key];
  if (!data.mark && (data.fur || data.marking)) { const { fur, marking } = clean(cat); cat.mark = suggestMark(fur, marking); }
  return { cat: clean(cat), size: Number(data.size) || 64, wander: data.wander !== "off" };
}

// 기본값과 다른 것만 남긴 data-* 목록.
export function attributes({ cat, size, wander }) {
  const data = {};
  for (const key of ["fur", "marking", "eyes", "extra"]) if (cat[key] !== FIRST_CAT[key]) data[key] = cat[key];
  if (cat.marking !== "solid" && settings(data).cat.mark !== cat.mark) data.mark = cat.mark;
  if (cat.extra !== "none" && cat.extraColor !== FIRST_CAT.extraColor) data.extraColor = cat.extraColor;
  if (size !== 64) data.size = String(size);
  if (!wander) data.wander = "off";
  return data;
}
export const snippet = (src, options) => `<script src="${src}"${Object.entries(attributes(options)).map(([k, v]) => ` data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${v}"`).join("")}></script>`;
