import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

const requiredFiles = [
  "index.html",
  "server.js",
  "src/main.js",
  "src/styles.css",
  "supabase/migrations/001_initial_schema.sql",
  "README.md"
];

for (const file of requiredFiles) {
  await stat(file);
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

const jsFiles = (await walk("src")).filter((file) => file.endsWith(".js"));
for (const file of jsFiles) {
  const source = await readFile(file, "utf8");
  if (source.includes("TODO")) {
    throw new Error(`${file} contains TODO`);
  }
}

console.log(`Build check passed for ${requiredFiles.length} required files and ${jsFiles.length} JS modules.`);
