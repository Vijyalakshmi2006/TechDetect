# TechDetect · Local project inventory

**[Open the live app](https://div68143.github.io/heart-and-home-web/)**

Open [studio/index.html](studio/index.html) in a browser. This standalone edition needs no account, server or API key. The original React and Supabase interface remains in the repository as an earlier prototype.

Choose a package.json file from a project you manage or paste its JSON. **Load example** provides a small demonstration. Review package counts, categories and build script names. Filter by package name and export the inventory as JSON.

The analyzer reads declared production, development, peer and optional dependencies. A local ruleset labels common tools and groups unrecognized packages under Other. Version ranges are declarations. To establish installed versions, compare with your own lockfile. No remote website scanning or script execution is involved.

For a repeatable check, run `node studio/test.cjs` from the repository root.
