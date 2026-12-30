const assert = require("node:assert/strict");
const analyze = require("./inventory.js");
const x = analyze({
  name: "demo",
  dependencies: { react: "^19" },
  devDependencies: { vite: "^6" },
  scripts: { test: "sample" },
});
assert.equal(x.rows.length, 2);
assert.equal(x.rows[0].category, "UI & frameworks");
assert.deepEqual(x.scripts, ["test"]);
assert.throws(() => analyze({}));
assert.throws(() => analyze({ dependencies: { test: null } }));
console.log("Manifest checks passed");
