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

test("klik na tekst izborne stavke štiklira kvadratić", () => {
  const script = fs.readFileSync(checklistPath(), "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
  const render = extractFunction(script, "renderOptional");
  assert.ok(render);
  assert.match(render, /<label class="item/);
  assert.match(render, /class="box optbox"/);
  assert.match(render, /optbox[\s\S]*class="txt"/);
});
