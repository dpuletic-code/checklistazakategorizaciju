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

test("količina mora biti ceo broj da bi dala bodove", () => {
  const script = fs.readFileSync(checklistPath(), "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
  const names = script.includes("function commitQty") ? ["commitQty", "unitVal"] : ["unitVal"];
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(names.map((name) => extractFunction(script, name)).join("\n") + "\nthis.unitVal=unitVal;" + (names.length > 1 ? "\nthis.commitQty=commitQty;" : ""), sandbox);
  assert.equal(sandbox.unitVal("2.9", 3, 9), 0);
  assert.equal(sandbox.unitVal("2e2", 2, 6), 6);
  assert.equal(sandbox.unitVal("-3", 2, 8), 0);
  assert.equal(sandbox.unitVal("4", 2, 8), 8);
  assert.equal(sandbox.unitVal("5", 2, 8), 8);
  assert.equal(sandbox.unitVal("999", 3, 6), 6);
  assert.equal(sandbox.unitVal("", 2, 8), 0);
  assert.equal(sandbox.unitVal("2,5", 4, 12), 0);
  assert.equal(sandbox.unitVal("0", 2, 8), 0);
  if (names.length > 1) {
    assert.equal(sandbox.commitQty("2.9"), "");
    assert.equal(sandbox.commitQty("-3"), "");
    assert.equal(sandbox.commitQty("2e2"), "200");
    assert.equal(sandbox.commitQty("4"), "4");
    assert.equal(sandbox.commitQty(""), "");
    assert.match(script, /function applyQty/);
    assert.match(extractFunction(script, "applyQty"), /badInput/);
    assert.match(extractFunction(script, "applyQty"), /el\.value="0"/);
    assert.match(extractFunction(script, "renderOptional"), /commitQty\(/);
  }
});
