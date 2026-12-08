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

test("posle zatvaranja html nema suvišnog slova", () => {
  const html = fs.readFileSync(checklistPath(), "utf8");
  assert.match(html.trimEnd(), /<\/html>$/);
  assert.doesNotMatch(html, /<\/html>\s*h/);
});
