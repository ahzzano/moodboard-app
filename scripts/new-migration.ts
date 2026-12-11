// Usage: node scripts/new-migration.ts <name>   (creates server/migrations/NNNN_<name>.ts from _template.ts)
import { readdir, readFile, writeFile } from "node:fs/promises"

const DIR = new URL("../server/migrations/", import.meta.url)

const name = process.argv.slice(2).join("_").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
if (name === "") {
    console.error("usage: pnpm db:new <name>   e.g. pnpm db:new add_tag_table")
    process.exit(1)
}

const files = await readdir(DIR)
const last = Math.max(0, ...files.filter((f) => f.endsWith(".ts") && !f.startsWith("_")).map((f) => parseInt(f.slice(0, 4)) || 0))
const filename = `${String(last + 1).padStart(4, "0")}_${name}.ts`

// Drop the template's leading "Copy to..." instruction comments.
const template = (await readFile(new URL("_template.ts", DIR), "utf8")).replace(/^(\/\/.*\n)+/, "")

await writeFile(new URL(filename, DIR), template, { flag: "wx" })
console.log(`created server/migrations/${filename}\nfill in Commit and Rollback`)
