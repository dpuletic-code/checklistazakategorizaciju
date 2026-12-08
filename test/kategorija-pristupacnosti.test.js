const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function checklistPath() {
  const root = path.join(__dirname, "..");
  for (const name of ["index.html", "index"]) {
    const p = path.join(root, name);
    if (fs.existsSync(p)) return p;
  }
  throw new Error("nema checklist fajla");
}

function extractFunction(src, name) {
  const start = src.indexOf("function " + name);
  if (start < 0) return null;
  let i = src.indexOf("{", start);
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") {
      depth--;
      if (depth === 0) return src.slice(start, j + 1);
    }
  }
  return null;
}

function loadOptional(script) {
  const data = script.split("/* ===== LOGIKA ===== */")[0].replace(/^[\s\S]*?const MANDATORY/, "const MANDATORY");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(data + "\nthis.OPTIONAL=OPTIONAL;", sandbox);
  return sandbox.OPTIONAL;
}

function loadFns(script, names) {
  const sandbox = {};
  vm.createContext(sandbox);
  const src = names.map((name) => extractFunction(script, name)).join("\n");
  vm.runInContext(src + "\n" + names.map((name) => "this." + name + "=" + name + ";").join("\n"), sandbox);
  return sandbox;
}

test("izbor kategorije C ostaje kategorija C", () => {
  const script = fs.readFileSync(checklistPath(), "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
  const item = loadOptional(script).flatMap((sec) => sec.items).find((it) => it.n === 133);
  const cIndex = item.pts.opts.findIndex((o) => o.l.startsWith("Kategorija C"));
  let restored;
  if (script.includes("function variantSelection")) {
    const fns = loadFns(script, ["variantToken", "variantSelection", "renderVariantOptions"]);
    const token = fns.variantToken(cIndex);
    restored = fns.variantSelection(item, token);
    assert.equal(restored.v, 5);
    const html = fns.renderVariantOptions(item, token);
    const selected = [...html.matchAll(/<option value="([^"]*)"([^>]*)>([^<]*)/g)].filter((m) => m[2].includes("selected"));
    assert.equal(selected.length, 1);
    assert.equal(selected[0][3], "Kategorija C (5)");
    const values = [...html.matchAll(/value="([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
    assert.equal(new Set(values).size, values.length);
    assert.equal(fns.variantSelection(item, "5"), null);
    assert.equal(fns.variantSelection(item, "6").l, "Kategorija B (6)");
    const update = extractFunction(script, "updateScore");
    assert.match(update, /variantSelection/);
  } else {
    const stored = String(item.pts.opts[cIndex].v);
    const selected = item.pts.opts.filter((o) => String(o.v) === stored);
    restored = selected[selected.length - 1];
  }
  assert.equal(restored.l, "Kategorija C (5)");
});
