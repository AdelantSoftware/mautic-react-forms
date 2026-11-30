import { readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";

const externals = ["react", "react-dom", "react/jsx-runtime", "next", "next/*", "typescript"];
const common = {
  entryPoints: ["./src/index.ts"],
  bundle: true,
  minify: true,
  jsx: "automatic",
  jsxDev: false,
  external: externals,
  banner: { js: '"use client"' },
  define: { "process.env.NODE_ENV": '"production"' },
  platform: "neutral",
  mainFields: ["module", "main"],
  logLevel: "warning",
};

rmSync("dist", { recursive: true, force: true });

console.log("Building ESM version...");
await build({ ...common, format: "esm", outfile: "dist/index.js" });

console.log("Building CJS version...");
await build({ ...common, format: "cjs", outfile: "dist/index.cjs" });

for (const p of ["dist/index.js", "dist/index.cjs"]) {
  const c = readFileSync(p, "utf8");
  if (c.includes("jsxDEV") || c.includes("react/jsx-dev-runtime")) {
    throw new Error(`Build emitted development JSX runtime in ${p}.`);
  }
}

console.log("Generating TypeScript declarations...");
execFileSync("npx", ["tsc", "--emitDeclarationOnly"], { stdio: "inherit" });
console.log("Build completed!");
