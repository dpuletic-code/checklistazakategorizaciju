const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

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

test("izborna sekcija ne izgleda završeno zbog jednog boda", () => {
  const script = fs.readFileSync(checklistPath(), "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
  const update = extractFunction(script, "updateScore");
  assert.ok(update);
  assert.doesNotMatch(update, /toggle\("done",\s*secScore>0\)/);
  assert.match(update, /secScore\+" b"/);
  const mandatory = extractFunction(script, "updateMandatoryCounts");
  assert.match(mandatory, /toggle\("done"/);
});
