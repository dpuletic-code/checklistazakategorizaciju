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

function extractMedia(css, query) {
  const start = css.indexOf(query);
  assert.notEqual(start, -1, "nema upita " + query);
  let i = css.indexOf("{", start);
  let depth = 0;
  for (let j = i; j < css.length; j++) {
    if (css[j] === "{") depth++;
    else if (css[j] === "}") {
      depth--;
      if (depth === 0) return css.slice(i + 1, j);
    }
  }
  throw new Error("nije zatvoren upit");
}

test("tekst stavke na telefonu dobija punu širinu", () => {
  const html = fs.readFileSync(checklistPath(), "utf8");
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const mobile = extractMedia(css, "@media (max-width:620px)");
  assert.doesNotMatch(mobile, /grid-template-columns:\s*22px\s+1fr/);
  assert.match(mobile, /\.item\{[^}]*display:\s*flex/);
  assert.match(mobile, /\.item \.txt\{[^}]*flex:\s*1\s+1\s+100%/);
  assert.match(mobile, /\.item \.ctrl\{[^}]*flex:\s*1\s+1\s+100%/);
});
