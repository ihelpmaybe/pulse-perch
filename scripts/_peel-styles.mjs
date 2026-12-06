import fs from "fs";

const raw = fs.readFileSync("src/styles.css", "utf8");
const lines = raw.split(/\r?\n/);
const targets = [
  { name: "tokens-shell.css", soft: 450 },
  { name: "desk-chrome.css", soft: 550 },
  { name: "panels.css", soft: 650 },
  { name: "accounts-modals.css", soft: 550 },
  { name: "vision-wc.css", soft: 99999 },
];
fs.mkdirSync("src/styles", { recursive: true });
let depth = 0;
let start = 0;
let ti = 0;
let inComment = false;
const chunks = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  let j = 0;
  while (j < line.length) {
    if (!inComment && line[j] === "/" && line[j + 1] === "*") {
      inComment = true;
      j += 2;
      continue;
    }
    if (inComment && line[j] === "*" && line[j + 1] === "/") {
      inComment = false;
      j += 2;
      continue;
    }
    if (!inComment) {
      if (line[j] === "{") depth++;
      else if (line[j] === "}") depth--;
    }
    j++;
  }
  const soft = targets[ti].soft;
  const atSoft = i - start + 1 >= soft;
  const last = ti === targets.length - 1;
  const closedRule = depth === 0 && line.includes("}");
  if (!last && atSoft && closedRule) {
    chunks.push({ name: targets[ti].name, from: start, to: i });
    start = i + 1;
    ti++;
  }
}
chunks.push({ name: targets[ti].name, from: start, to: lines.length - 1 });
for (const c of chunks) {
  const slice = lines.slice(c.from, c.to + 1);
  const body =
    [`/* Extracted from styles.css — ${c.name} */`, ...slice].join("\n") + "\n";
  fs.writeFileSync(`src/styles/${c.name}`, body);
  console.log(c.name, "lines", slice.length, "range", `${c.from + 1}-${c.to + 1}`);
}
const agg = [
  "/* Pulse Perch styles — modular sheets; keep import order. */",
  '@import "./styles/tokens-shell.css";',
  '@import "./styles/desk-chrome.css";',
  '@import "./styles/panels.css";',
  '@import "./styles/accounts-modals.css";',
  '@import "./styles/vision-wc.css";',
  "",
].join("\n");
fs.writeFileSync("src/styles.css", agg);
console.log("depth_end", depth);
