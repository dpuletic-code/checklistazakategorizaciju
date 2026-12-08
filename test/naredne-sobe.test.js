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

test("naredne sobe pristupačnosti donose po 3 boda", () => {
  const file = fs.readFileSync(checklistPath(), "utf8");
  const script = file.match(/<script>([\s\S]*)<\/script>/)[1];
  const data = script.split("/* ===== LOGIKA ===== */")[0].replace(/^[\s\S]*?const MANDATORY/, "const MANDATORY");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(data + "\nthis.OPTIONAL=OPTIONAL;", sandbox);
  const item = sandbox.OPTIONAL.flatMap((sec) => sec.items).find((it) => it.n === 133);
  assert.equal(item.pts.extraEach, 3);
  const fn = extractFunction(script, "extraRoomPoints");
  const unit = extractFunction(script, "unitVal");
  assert.ok(fn, "nedostaje extraRoomPoints");
  assert.ok(unit);
  vm.runInContext(unit + "\n" + fn + "\nthis.extraRoomPoints=extraRoomPoints;", sandbox);
  assert.equal(sandbox.extraRoomPoints(item, true, "2"), 6);
  assert.equal(sandbox.extraRoomPoints(item, true, "1"), 3);
  assert.equal(sandbox.extraRoomPoints(item, false, "4"), 0);
  assert.equal(sandbox.extraRoomPoints(item, true, ""), 0);
  assert.equal(sandbox.extraRoomPoints(item, true, "-4"), 0);
  assert.match(extractFunction(script, "updateScore"), /extraRoomPoints/);
  assert.match(extractFunction(script, "renderOptional"), /data-px/);
});
