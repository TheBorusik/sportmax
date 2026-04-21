import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")

for (const name of ["index.js", "index.cjs"]) {
  const file = path.join(root, "dist", name)
  let s = fs.readFileSync(file, "utf8")
  if (s.startsWith('"use client"') || s.startsWith("'use client'")) continue
  s = `"use client";\n${s}`
  fs.writeFileSync(file, s)
}
