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
      ["resume", "print a one-page resume"],
      ["hire", "open your mail app"],
      ["clear", "clear the screen"],
    ].map(([cmd, what]) => ["  ", { t: cmd.padEnd(10), c: "k" }, { t: what, c: "m" }]),
  ],
  whoami: () => [["Kumar Roushan · ", { t: "Founding Engineer at KeiroLabs", c: "k" }], [{ t: "B.Tech CSE, Bennett University · Noida / Remote", c: "m" }]],
  now: () => [
    [{ t: "keirolabs", c: "k" }, { t: "  1,500 users · 105k+ requests/day", c: "m" }],
    ["  ├─ search, extract and research APIs"],
    ["  ├─ an agent browser driven over MCP"],
    ["  ├─ the MCP server for Claude and other agents"],
    ["  └─ billing, monitoring, SEO and AEO"],
  ],
  projects: () => [
    [{ t: "oss-railway/  ", c: "k" }, { t: "self-hosted deploys, 35-tool MCP  ", c: "m" }, { t: "open ↗", href: "https://kumarroushan9234.github.io/OSS-Railway/" }],
    [{ t: "keirolake/    ", c: "k" }, { t: "local-first AI data lake           ", c: "m" }, { t: "open ↗", href: "https://kumarroushan9234.github.io/Keirolake/" }],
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
  ls: () => [[{ t: "work/  projects/  stack.txt  contact.txt  resume.pdf", c: "k" }]],
  resume: () => { setTimeout(() => print(), 300); return [[{ t: "opening print dialog…", c: "m" }]] },
  hire: () => { setTimeout(() => { location.href = MAILTO }, 500); return [[{ t: "✓ ", c: "ok" }, "opening your mail app…"]] },
  github: () => { open(LINKS.github, "_blank", "noopener"); return [[{ t: "opening github…", c: "m" }]] },
  linkedin: () => { open(LINKS.linkedin, "_blank", "noopener"); return [[{ t: "opening linkedin…", c: "m" }]] },
  pwd: () => [["/home/kumar"]],
  date: () => [[new Date().toString()]],
  echo: (arg) => [[arg]],
  exit: () => [[{ t: "there is no escape. try ", c: "m" }, { t: "hire", c: "k" }]],
}
const ALIASES = { email: "hire", mail: "hire", "sudo hire kumar": "hire", "sudo hire": "hire", "cat contact.txt": "contact", "cat stack.txt": "stack", skills: "stack", about: "whoami", work: "now", "cat resume.pdf": "resume" }

const term = document.querySelector("[data-term]")
const out = term.querySelector(".term-out")
const form = term.querySelector(".term-in")
const input = term.querySelector("input")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const history = []
let back = 0
let intro = true
let queue = Promise.resolve()

const sleep = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms))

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
  for (const l of lines) { line(l, "o"); await sleep(40) }
}

function enqueue(raw, typed) {
  queue = queue.then(() => run(raw, typed))
  return queue
}

function stopIntro() {
  intro = false
}

form.addEventListener("submit", (e) => {
  e.preventDefault()
  stopIntro()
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
input.addEventListener("focus", stopIntro)

term.querySelector(".term-try").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cmd]")
  if (!btn) return
  stopIntro()
  enqueue(btn.dataset.cmd, true)
})

out.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }) })

// Intro plays once, when the terminal first scrolls into view.
const seen = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return
  seen.disconnect()
  await sleep(900)
  for (const cmd of ["whoami", "now"]) { if (intro) await enqueue(cmd, true); await sleep(500) }
  intro = false
})
seen.observe(term)
}
