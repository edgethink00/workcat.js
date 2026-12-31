/* 웹사이트에 붙이는 고양이 한 파일 만들기.   node scripts/build-web-cat.mjs
   결과: assets/web-cat/workcat.js (공개 저장소와 안내 페이지에서 받는 파일). 읽을 수 있게 압축하지 않는다. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const out = process.argv[2] || at("assets/web-cat/workcat.js");
const banner = `/*! workcat.js 1.0.0 - a pixel cat for your website
 * https://github.com/edgethink00/workcat.js
 * Code: MIT. Cat drawings: free to show on any website (see ART-LICENSE.md). */`;
const [command, first] = process.env.ESBUILD ? [process.env.ESBUILD, []] : ["npx", ["--yes", "esbuild@0.25.0"]];
execFileSync(command, [...first, at("web-cat/embed.mjs"), "--bundle", "--format=iife", "--target=es2022", "--charset=utf8", "--legal-comments=none", `--banner:js=${banner}`, `--outfile=${out}`], { stdio: ["ignore", "ignore", "inherit"] });
const file = readFileSync(out);
console.log(`${out} ${file.length} bytes, gzip ${gzipSync(file).length}`);
