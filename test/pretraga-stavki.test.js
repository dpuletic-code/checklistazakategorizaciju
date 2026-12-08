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

test("pretraga nalazi stavku po broju i bez kvačica", () => {
  const html = fs.readFileSync(checklistPath(), "utf8");
  assert.match(html, /id="q"/);
  assert.match(html, /Nema poklapanja/);
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const src = ["foldSr", "itemMatches"].map((name) => extractFunction(script, name)).join("\n");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(src + "\nthis.foldSr=foldSr; this.itemMatches=itemMatches;", sandbox);
  assert.equal(sandbox.foldSr("Šampon"), sandbox.foldSr("sampon"));
  assert.equal(sandbox.foldSr("Đakuzi"), sandbox.foldSr("djakuzi"));
  assert.equal(sandbox.foldSr("Doručak"), sandbox.foldSr("dorucak"));
  assert.equal(sandbox.foldSr("Čaša"), sandbox.foldSr("casa"));
  assert.equal(sandbox.foldSr("Žalbe"), sandbox.foldSr("zalbe"));
  assert.equal(sandbox.itemMatches("113", "Šampon.", "sampon"), true);
  assert.equal(sandbox.itemMatches("113", "Šampon.", "113"), true);
  assert.equal(sandbox.itemMatches("113", "Šampon.", "dorucak"), false);
  assert.equal(sandbox.itemMatches("35", "Usluživanje doručka najmanje 3 sata.", "dorucka"), true);
  assert.equal(sandbox.itemMatches("", "Doručak i piće (doručkovaonica)", "dorucak"), true);
  assert.equal(sandbox.itemMatches("46a", "Apartmani bez kuhinje.", ""), true);
  const apply = extractFunction(script, "applySearch");
  assert.match(apply, /sec-title/);
  assert.match(apply, /panel\.active/);
  assert.match(apply, /ovoj kartici/);
  assert.match(apply, /search-note/);
  assert.match(html, /class="conclusion search-note"/);
  assert.match(html, /class="srclist search-note"/);
  assert.doesNotMatch(html, /<thead class="search-note"/);
  assert.match(apply, /tbl-wrap/);
  assert.match(html, /\.item\.filtered-out\{display:none\}/);
  const itemRule = html.indexOf(".item{display:grid");
  const hideRule = html.indexOf(".item.filtered-out{display:none}");
  assert.ok(hideRule > itemRule, "pravilo za skrivanje mora biti posle mreže stavke");
});
