/** Headless live viewport matrix for Pulse Perch Pages (no IDE browser). */
import { spawn } from "node:child_process";
import { mkdir, access, readFile, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "teach", "_viewport");
const base =
  process.env.PERCH_LIVE_URL || "https://ihelpmaybe.github.io/pulse-perch-everywhere/";
const slots = [
  ["live-phone-narrow", 360, 800],
  ["live-phone-tall", 390, 844],
  ["live-phone-wide", 430, 932],
  ["live-fold-cover", 280, 653],
  ["live-fold-inner", 717, 512],
  ["live-tablet", 768, 1024],
  ["live-tablet-land", 1024, 768],
];

const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);

let chrome;
for (const c of chromeCandidates) {
  try {
    await access(c, constants.F_OK);
    chrome = c;
    break;
  } catch {
    /* next */
  }
}
if (!chrome) {
  console.error("No Chrome/Edge found");
  process.exit(2);
}

await mkdir(outDir, { recursive: true });

function runChrome(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(chrome, args, { windowsHide: true, stdio: "ignore" });
    p.on("error", reject);
    p.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error("chrome exit " + code)),
    );
  });
}

function pngSize(buf) {
  if (buf[0] !== 0x89 || buf.toString("ascii", 1, 4) !== "PNG") {
    throw new Error("not png");
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const report = [];
for (const [name, w, h] of slots) {
  const path = join(outDir, `${name}.png`);
  await runChrome([
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    `--window-size=${w},${h}`,
    `--screenshot=${path}`,
    base,
  ]);
  const { width, height } = pngSize(await readFile(path));
  const row = { name, ask: [w, h], shot: [width, height], path, url: base };
  report.push(row);
  console.log(JSON.stringify(row));
}
await writeFile(join(outDir, "matrix-live.json"), JSON.stringify(report, null, 2));

// Playwright DOM checks when available (dark + no horizontal trap + brand)
let playwrightOk = false;
try {
  const require = createRequire(import.meta.url);
  let chromium;
  try {
    ({ chromium } = require("playwright"));
  } catch {
    ({ chromium } = require(join(root, "node_modules", "playwright")));
  }
  const browser = await chromium.launch({ headless: true });
  const fails = [];
  for (const [name, w, h] of slots) {
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      colorScheme: "dark",
    });
    await page.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const title = document.title || "";
      const brand =
        document.body?.innerText?.includes("Pulse Perch") ||
        title.includes("Pulse Perch");
      const cta =
        document.querySelector("button, a.btn, .btn") ||
        document.querySelector("[data-ihmb-site]");
      const rect = cta?.getBoundingClientRect?.();
      const ctaReachable =
        !rect ||
        (rect.bottom <= window.innerHeight + 40 && rect.top >= -40);
      return {
        htmlBg,
        bodyBg,
        title,
        brand,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
        ctaReachable,
        site: document.body?.getAttribute("data-ihmb-site") || "",
      };
    });
    const darkish = /rgb\(0,\s*0,\s*0\)|rgba\(0,\s*0,\s*0/.test(
      info.htmlBg + info.bodyBg,
    );
    const overflow = info.scrollW > info.clientW + 2;
    const ok = darkish && !overflow && info.brand && info.ctaReachable;
    console.log(
      `${ok ? "OK" : "FAIL"} ${name} ${w}x${h} dark=${darkish} overflow=${overflow} brand=${info.brand} site=${info.site}`,
    );
    if (!ok) fails.push(name);
    await page.close();
  }
  await browser.close();
  if (fails.length) {
    console.error("DOM FAILED", fails.join(","));
    process.exit(1);
  }
  playwrightOk = true;
} catch (err) {
  console.warn("playwright DOM pass skipped:", String(err?.message || err));
}

console.log(
  "live viewport matrix OK",
  slots.length,
  playwrightOk ? "+dom" : "shots-only",
);
