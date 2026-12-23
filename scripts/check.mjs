// Checks the site before it deploys. Run: node scripts/check.mjs
import { existsSync, readFileSync } from "node:fs"

const dir = new URL("../site/", import.meta.url)
const read = (f) => readFileSync(new URL(f, dir), "utf8")
const errors = []

for (const f of ["index.html", "style.css", "main.js", "terminal.js", "favicon.svg", "robots.txt", "sitemap.xml", "llms.txt", "404.html", "og.png", "resume.pdf", "resume.png", "logos.js", "skills.js"]) {
  if (!existsSync(new URL(f, dir))) errors.push(`missing site/${f}`)
}

const html = read("index.html")

// Every in-page link points at an element that exists.
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.has(id)) errors.push(`link to #${id} has no matching id`)
}

// Local files referenced by the page exist.
for (const [, ref] of html.matchAll(/(?:src|href)="(?!https?:|mailto:|#)([^"]+)"/g)) {
  if (!existsSync(new URL(ref, dir))) errors.push(`missing local file ${ref}`)
}

// Structured data parses.
const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
try { JSON.parse(ld?.[1] ?? "") } catch { errors.push("JSON-LD does not parse") }

// Wording and privacy rules for every public text file.
for (const f of ["index.html", "llms.txt"]) {
  const text = read(f)
  if (/founder/i.test(text)) errors.push(`${f} mentions "founder"`)
  if (/\+?91[\s-]?\d{10}|\b\d{10}\b/.test(text.replace(/roushan\d+@/g, ""))) errors.push(`${f} contains a phone number`)
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"))
  process.exit(1)
}
console.log("✓ site checks passed")
