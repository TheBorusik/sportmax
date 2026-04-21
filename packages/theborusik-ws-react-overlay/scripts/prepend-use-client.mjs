import { readFileSync, writeFileSync } from "node:fs"

const paths = ["dist/index.js", "dist/index.cjs"]

for (const p of paths) {
  const s = readFileSync(p, "utf8")
  if (!s.startsWith('"use client"')) {
    writeFileSync(p, `"use client"\n\n${s}`, "utf8")
  }
}

