function inventory(x) {
  if (
    !x ||
    typeof x !== "object" ||
    Array.isArray(x) ||
    !(x.name || x.dependencies || x.devDependencies)
  )
    throw Error("Expected a package.json object.");
  const groups = {
    "UI & frameworks": /^(react|vue|next$|svelte|@angular|@radix|nuxt|lucide)/,
    Server: /^(express|koa|fastify|hono|@nestjs)/,
    Data: /^(pg$|mysql|mongodb|mongoose|@supabase|prisma|@prisma|sqlite|@tanstack)/,
    Testing: /^(jest|vitest|playwright|@playwright|cypress|@testing-library)/,
    Styling: /^(tailwind|postcss|sass|styled-|autoprefixer)/,
    Tooling: /^(vite|@vite|eslint|prettier|typescript|webpack|@types|babel)/,
  };
  const rows = [];
  for (const scope of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ]) {
    const obj = x[scope] ?? {};
    if (typeof obj !== "object" || Array.isArray(obj))
      throw Error("Invalid " + scope);
    for (const [name, range] of Object.entries(obj)) {
      if (typeof range !== "string") throw Error("Invalid dependency range.");
      rows.push({
        name,
        range,
        scope,
        category:
          Object.keys(groups).find((k) => groups[k].test(name)) || "Other",
      });
    }
  }
  return {
    name: String(x.name || "Untitled"),
    scripts: Object.keys(x.scripts || {}),
    rows: rows.sort((a, b) => a.name.localeCompare(b.name)),
  };
}
if (typeof module !== "undefined") module.exports = inventory;
else {
  const $ = (id) => document.getElementById(id);
  let result;
  function draw() {
    const body = document.querySelector("tbody");
    body.replaceChildren();
    for (const r of result.rows.filter((r) =>
      r.name.toLowerCase().includes($("search").value.toLowerCase()),
    )) {
      const tr = body.insertRow();
      Object.values(r).forEach((v) => (tr.insertCell().textContent = v));
    }
  }
  function analyze() {
    try {
      result = inventory(JSON.parse($("input").value));
      $("title").textContent = result.name;
      $("counts").textContent =
        result.rows.length +
        " declarations · " +
        new Set(result.rows.map((r) => r.name)).size +
        " unique packages";
      $("scripts").textContent =
        "Scripts · " + (result.scripts.join(", ") || "None");
      $("groups").replaceChildren();
      for (const k of new Set(result.rows.map((r) => r.category))) {
        const n = result.rows.filter((r) => r.category === k).length;
        const label = document.createElement("div"),
          bar = document.createElement("progress");
        label.textContent = k + " · " + n;
        bar.max = result.rows.length;
        bar.value = n;
        $("groups").append(label, bar);
      }
      $("search").value = "";
      draw();
      $("export").disabled = false;
      $("status").textContent = "Analysis complete.";
    } catch (e) {
      $("status").textContent = e.message;
      $("export").disabled = true;
      $("counts").textContent = "Previous report unavailable";
      $("groups").replaceChildren();
      $("scripts").textContent = "";
      result = null;
      document.querySelector("tbody").replaceChildren();
    }
  }
  $("file").onchange = async (e) => {
    const f = e.target.files[0];
    if (f) {
      $("input").value = await f.text();
      analyze();
    }
  };
  $("check").onclick = analyze;
  $("sample").onclick = () => {
    $("input").value = JSON.stringify(
      {
        name: "campus-demo",
        dependencies: { react: "^19", express: "^5", pg: "^8" },
        devDependencies: { vite: "^6", vitest: "^3" },
        scripts: { dev: "vite" },
      },
      null,
      2,
    );
    analyze();
  };
  $("search").oninput = () => result && draw();
  $("export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(result, null, 2)], { type: "application/json" }),
    );
    a.download = "inventory.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
