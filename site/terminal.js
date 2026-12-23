// Hero terminal: plays a short intro, then takes real commands.
{
const EMAIL = "roushan9234620012@gmail.com"
const MAILTO = `mailto:${EMAIL}?subject=Hi%20Kumar`
const LINKS = {
  github: "https://github.com/KumarRoushan9234",
  linkedin: "https://www.linkedin.com/in/kumar-roushan-9870b425b/",
  x: "https://x.com/KumarR35261",
}

// A line is a list of parts: plain strings, or { t, c } for a class, or { t, href } for a link.
const COMMANDS = {
  help: () => [
    ["commands:"],
    ...[
      ["whoami", "who I am"],
      ["now", "what I'm working on"],
      ["projects", "things I've shipped"],
      ["stack", "tools I use"],
      ["contact", "ways to reach me"],
      ["deploy", "watch a deploy"],
      ["donut", "spin a 3D donut"],
      ["resume", "print my resume"],
      ["hire", "open your mail app"],
      ["clear", "clear the screen"],
    ].map(([cmd, what]) => ["  ", { t: cmd.padEnd(10), c: "k" }, { t: what, c: "m" }]),
  ],
  whoami: () => [["Kumar Roushan · ", { t: "Founding Engineer at KeiroLabs", c: "k" }], [{ t: "B.Tech CSE, Bennett University · Noida / Remote", c: "m" }]],
  now: () => [
    [{ t: "keirolabs", c: "k" }, { t: "  150k+ requests/day", c: "m" }],
    ["  ├─ search, extract and research APIs"],
    ["  ├─ the MCP server for Claude and other agents"],
    ["  └─ billing, monitoring, SEO and AEO"],
  ],
  projects: () => [
    [{ t: "oss-railway/  ", c: "k" }, { t: "self-hosted deploys, 37-tool MCP  ", c: "m" }, { t: "open ↗", href: "https://kumarroushan9234.github.io/OSS-Railway/" }],
    [{ t: "keirolake/    ", c: "k" }, { t: "local-first AI data lake           ", c: "m" }, { t: "open ↗", href: "https://github.com/KumarRoushan9234/Keirolake" }],
    [{ t: "plancrest/    ", c: "k" }, { t: "self-hosted project management     ", c: "m" }, { t: "open ↗", href: "https://github.com/KumarRoushan9234/PlanCrest" }],
  ],
  stack: () => [
    [{ t: "lang   ", c: "k" }, "Go · TypeScript · Python · SQL"],
    [{ t: "back   ", c: "k" }, "Node.js · Express · FastAPI · Next.js"],
    [{ t: "ai     ", c: "k" }, "MCP · agent browsers · LLM APIs · RAG"],
    [{ t: "infra  ", c: "k" }, "MongoDB · Redis · Docker · AWS · Caddy"],
  ],
  contact: () => [
    [{ t: "email     ", c: "k" }, { t: EMAIL, href: MAILTO }],
    [{ t: "github    ", c: "k" }, { t: "KumarRoushan9234", href: LINKS.github }],
    [{ t: "linkedin  ", c: "k" }, { t: "kumar-roushan", href: LINKS.linkedin }],
  ],
  deploy: () => animate(deployFrame, 34, 90),
  donut: () => animate(donutFrame, 70, 70),
  ls: () => [[{ t: "work/  projects/  stack.txt  contact.txt  resume.pdf", c: "k" }]],
  resume: () => { printResume(); return [[{ t: "opening print dialog…  ", c: "m" }, { t: "or open the PDF ↗", href: "resume.pdf" }]] },
  hire: () => { setTimeout(() => { location.href = MAILTO }, 500); return [[{ t: "✓ ", c: "ok" }, "opening your mail app…"]] },
  github: () => { open(LINKS.github, "_blank", "noopener"); return [[{ t: "opening github…", c: "m" }]] },
  linkedin: () => { open(LINKS.linkedin, "_blank", "noopener"); return [[{ t: "opening linkedin…", c: "m" }]] },
  pwd: () => [["/home/kumar"]],
  date: () => [[new Date().toString()]],
  echo: (arg) => [[arg]],
  exit: () => [[{ t: "there is no escape. try ", c: "m" }, { t: "hire", c: "k" }]],
}
const ALIASES = { email: "hire", mail: "hire", "sudo hire kumar": "hire", "sudo hire": "hire", "cat contact.txt": "contact", "cat stack.txt": "stack", skills: "stack", about: "whoami", work: "now", "cat resume.pdf": "resume", "print resume": "resume" }

const term = document.querySelector("[data-term]")
const out = term.querySelector(".term-out")
const form = term.querySelector(".term-in")
const input = term.querySelector("input")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const history = []
let back = 0
let demo = true
let onScreen = false
let interrupted = false
let queue = Promise.resolve()

const sleep = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms))

// Printing shows only the sheet (see the print styles), so wait until that image is ready.
async function printResume() {
  await document.querySelector(".sheet").decode().catch(() => {})
  print()
}

// Commands that move: one block redrawn frame by frame until it ends or the visitor takes over.
async function animate(draw, frames, ms) {
  const block = document.createElement("pre")
  block.setAttribute("aria-hidden", "true")
  out.append(block)
  for (let f = still ? frames - 1 : 0; f < frames && !interrupted; f++) {
    block.textContent = draw(f, frames)
    out.scrollTop = out.scrollHeight
    await sleep(ms)
  }
}

function deployFrame(f, frames) {
  const spin = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[f % 10]
  return ["clone", "build", "health check"].map((step, i) => {
    const p = Math.max(0, Math.min(1, (f / (frames - 4)) * 3 - i))
    const fill = Math.round(p * 16)
    return `${p === 1 ? "✓" : p ? spin : "·"} ${step.padEnd(13)}${"#".repeat(fill)}${"·".repeat(16 - fill)}`
  }).join("\n") + (f >= frames - 1 ? "\n✓ live" : "")
}

// The classic ASCII torus: project points on a rotating ring and shade them by their normal.
function donutFrame(f) {
  const W = 34, H = 13, A = f * 0.09, B = f * 0.05
  const chars = Array(W * H).fill(" "), depth = Array(W * H).fill(0)
  for (let j = 0; j < 6.28; j += 0.09) {
    for (let i = 0; i < 6.28; i += 0.03) {
      const h = Math.cos(j) + 2
      const D = 1 / (Math.sin(i) * h * Math.sin(A) + Math.sin(j) * Math.cos(A) + 5)
      const u = Math.sin(i) * h * Math.cos(A) - Math.sin(j) * Math.sin(A)
      const x = Math.floor(W / 2 + 26 * D * (Math.cos(i) * h * Math.cos(B) - u * Math.sin(B)))
      const y = Math.floor(H / 2 + 10 * D * (Math.cos(i) * h * Math.sin(B) + u * Math.cos(B)))
      const at = x + W * y
      if (x < 0 || x >= W || y < 0 || y >= H || D <= depth[at]) continue
      const light = 8 * ((Math.sin(j) * Math.sin(A) - Math.sin(i) * Math.cos(j) * Math.cos(A)) * Math.cos(B) - Math.sin(i) * Math.cos(j) * Math.sin(A) - Math.sin(j) * Math.cos(A) - Math.cos(i) * Math.cos(j) * Math.sin(B))
      depth[at] = D
      chars[at] = ".,-~:;=!*#$@"[Math.max(0, Math.floor(light))]
    }
  }
  return Array.from({ length: H }, (_, y) => chars.slice(y * W, y * W + W).join("")).join("\n")
}

function line(parts, cls) {
  const row = document.createElement("div")
  if (cls) row.className = cls
  for (const p of parts) {
    if (typeof p === "string") { row.append(p); continue }
    const el = document.createElement(p.href ? "a" : "span")
    el.textContent = p.t
    if (p.c) el.className = p.c
    if (p.href) {
      el.href = p.href
      if (!p.href.startsWith("mailto:")) { el.target = "_blank"; el.rel = "noopener" }
    }
    row.append(el)
  }
  out.append(row)
  out.scrollTop = out.scrollHeight
  return row
}

function resolve(raw) {
  const cmd = raw.trim().replace(/\s+/g, " ").toLowerCase()
  if (ALIASES[cmd]) return [ALIASES[cmd], ""]
  const [name, ...rest] = cmd.split(" ")
  return [name, raw.trim().slice(name.length + 1)]
}

async function run(raw, typed = false) {
  interrupted = false
  const echo = line([{ t: "$ ", c: "p" }, ""], "cmd")
  if (typed) {
    for (const ch of raw) { echo.lastChild.textContent += ch; await sleep(55 + Math.random() * 45) }
    await sleep(250)
  } else {
    echo.lastChild.textContent = raw
  }
  if (!raw.trim()) return
  const [name, arg] = resolve(raw)
  if (name === "clear") { out.textContent = ""; return }
  const cmd = COMMANDS[name]
  const lines = cmd ? cmd(arg) : [[{ t: `command not found: ${name}. try `, c: "m" }, { t: "help", c: "k" }]]
  if (!Array.isArray(lines)) return lines
  for (const l of lines) { line(l, "o"); await sleep(40) }
}

function enqueue(raw, typed) {
  queue = queue.then(() => run(raw, typed))
  return queue
}

// The first touch ends the demo and hands the terminal to the visitor.
function takeOver() {
  demo = false
  interrupted = true
  out.setAttribute("aria-live", "polite")
}

form.addEventListener("submit", (e) => {
  e.preventDefault()
  takeOver()
  const raw = input.value
  input.value = ""
  if (raw.trim()) history.push(raw)
  back = history.length
  enqueue(raw)
})

input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && back > 0) { input.value = history[--back]; e.preventDefault() }
  if (e.key === "ArrowDown") { back = Math.min(history.length, back + 1); input.value = history[back] || "" }
  if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.textContent = "" }
})
input.addEventListener("focus", takeOver)

term.querySelector(".term-try").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cmd]")
  if (!btn) return
  takeOver()
  enqueue(btn.dataset.cmd, true)
})

out.addEventListener("click", () => {
  // Not on touch screens: a stray tap should not open the keyboard.
  if (matchMedia("(pointer: fine)").matches && !getSelection().toString()) input.focus({ preventScroll: true })
})

term.addEventListener("click", takeOver)

// Demo loops while the terminal is on screen and nobody has touched it.
new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting }).observe(term)

async function play() {
  if (still) { for (const cmd of ["whoami", "now"]) await enqueue(cmd, true); return }
  const script = ["whoami", "now", "deploy", "projects", "donut", "stack"]
  out.setAttribute("aria-live", "off")
  await sleep(900)
  for (let i = 0; demo; ) {
    if (!onScreen || document.hidden) { await sleep(500); continue }
    out.textContent = ""
    await enqueue(script[i++ % script.length], true)
    await sleep(2600)
  }
}
play()
}
