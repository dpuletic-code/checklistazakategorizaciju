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

test("oštećen zapis ne postaje stanje liste", () => {
  const script = fs.readFileSync(checklistPath(), "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
  let read;
  if (script.includes("function stateFromStorage")) {
    const src = ["normalizeState", "stateFromStorage"].map((name) => extractFunction(script, name)).join("\n");
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(src + "\nthis.stateFromStorage=stateFromStorage;", sandbox);
    read = sandbox.stateFromStorage;
    assert.match(extractFunction(script, "save"), /try\s*\{/);
    assert.match(extractFunction(script, "load"), /try\s*\{/);
    assert.match(extractFunction(script, "load"), /stateFromStorage/);
  } else {
    read = (raw) => {
      try { return JSON.parse(raw) || {}; }
      catch (e) { return {}; }
    };
  }
  const plain = (v) => JSON.parse(JSON.stringify(v));
  assert.deepEqual(plain(read('"nije-objekat"')), {});
  assert.deepEqual(plain(read("[]")), {});
  assert.deepEqual(plain(read("null")), {});
  assert.deepEqual(plain(read("{")), {});
  assert.deepEqual(plain(read("42")), {});
  assert.deepEqual(plain(read('{"m_m01-0":true}')), { "m_m01-0": true });
});
