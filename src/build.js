import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Render everything before replacing dist. A failed custom build would otherwise
// block requests to Wrangler's development server until the next successful edit.
let pages;
try {
  ({ pages } = await import("./templates/pages.js"));
} catch (error) {
  console.error(error.message);
  if (process.env.WRANGLER_COMMAND === "dev" && existsSync("dist/index.html")) {
    console.error("Showing the last successful build. Save the corrected file to try again.");
    process.exit(0);
  }
  process.exit(1);
}

rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
cpSync("src/styles", "dist/styles", { recursive: true });
for (const { file, html } of pages) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
