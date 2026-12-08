const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

test("checklista se otvara kao html stranica", () => {
  const htmlPath = path.join(root, "index.html");
  const barePath = path.join(root, "index");
  assert.equal(fs.existsSync(htmlPath), true, "nedostaje index.html");
  assert.equal(fs.existsSync(barePath), false, "fajl bez ekstenzije i dalje postoji");
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /<html lang="sr">/);
  assert.match(html, /OV15/);
  assert.match(html, /renderMandatory\(/);
});
