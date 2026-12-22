// Hero: the name drawn as an ASCII field that settles on load and ripples under the pointer.
const FONT = {
  K: ["1...1", "1..1.", "1.1..", "11...", "1.1..", "1..1.", "1...1"],
  U: ["1...1", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."],
  M: ["1...1", "11.11", "1.1.1", "1.1.1", "1...1", "1...1", "1...1"],
  A: [".111.", "1...1", "1...1", "11111", "1...1", "1...1", "1...1"],
  R: ["1111.", "1...1", "1...1", "1111.", "1.1..", "1..1.", "1...1"],
  O: [".111.", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."],
  S: [".1111", "1....", "1....", ".111.", "....1", "....1", "1111."],
  H: ["1...1", "1...1", "1...1", "11111", "1...1", "1...1", "1...1"],
  N: ["1...1", "11..1", "1.1.1", "1.1.1", "1..11", "1...1", "1...1"],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
}
const DENSE = "####@%8"
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#"
const FIELD = " ..::-"
const PAD_ROWS = 2

const art = document.querySelector(".art")
const fieldEl = art.querySelector(".field")
const nameEl = art.querySelector(".name")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches

let grid, cols, rows, settleAt, glyph, start, pointer = null, visible = true, timer = 0

function bitmap(lines) {
  // Each pixel is two characters wide so cells come out close to square.
  const out = []
  for (const line of lines) {
    for (let r = 0; r < 7; r++) {
      const row = line.split("").map((ch) => FONT[ch][r]).join(".")
      out.push(row.replace(/./g, (p) => p + p))
    }
    out.push("")
  }
  out.pop()
  const width = Math.max(...out.map((r) => r.length))
  return out.map((r) => r.padEnd(width, "."))
}

function layout() {
  const narrow = art.clientWidth < 900
  const lit = bitmap(narrow ? ["KUMAR", "ROUSHAN"] : ["KUMAR ROUSHAN"])
  cols = lit[0].length
  rows = lit.length + PAD_ROWS * 2
  grid = Array.from({ length: rows }, (_, r) => lit[r - PAD_ROWS] || "".padEnd(cols, "."))
  settleAt = grid.map((row) => [...row].map((_, c) => c * 6 + Math.random() * 380))
  glyph = grid.map((row) => [...row].map(() => DENSE[(Math.random() * DENSE.length) | 0]))

  // Size the font so one row of the grid fills the width exactly (measured, since small sizes round).
  const probe = document.createElement("span")
  probe.textContent = "0".repeat(cols)
  nameEl.textContent = ""
  nameEl.append(probe)
  let size = 10
  for (let i = 0; i < 3; i++) {
    nameEl.style.fontSize = size + "px"
    size *= art.clientWidth / probe.getBoundingClientRect().width
  }
  probe.remove()
  size = Math.floor(size * 100) / 100
  for (const el of [fieldEl, nameEl]) el.style.fontSize = size + "px"
  art.style.height = rows * size + "px"
}

function frame(now) {
  const t = (now - start) / 1000
  let field = ""
  let name = ""
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const on = grid[r][c] === "1"
      const dx = pointer ? (c - pointer.c) / 2 : 99
      const dy = pointer ? r - pointer.r : 99
      const d = Math.hypot(dx, dy)
      const ripple = pointer && d < 12 ? Math.cos(d * 0.9 - t * 8) * (1 - d / 12) : 0
      if (on) {
        field += " "
        const ms = now - start
        if (ms < settleAt[r][c]) {
          name += SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]
        } else {
          if (Math.random() < 0.004) glyph[r][c] = DENSE[(Math.random() * DENSE.length) | 0]
          name += ripple > 0.35 ? `<b class="hot">${glyph[r][c]}</b>` : glyph[r][c]
        }
      } else {
        name += " "
        const v = Math.sin(c * 0.07 + t * 0.9) + Math.sin(r * 0.5 - t * 0.6 + c * 0.02) + ripple * 2.2
        const i = Math.max(0, Math.min(FIELD.length - 1, Math.floor((v - 0.1) * 2)))
        field += FIELD[i]
      }
    }
    field += "\n"
    name += "\n"
  }
  fieldEl.textContent = field
  nameEl.innerHTML = name
}

function loop(now) {
  if (!visible || document.hidden) return
  frame(now)
  timer = setTimeout(() => requestAnimationFrame(loop), 50)
}

function run() {
  clearTimeout(timer)
  if (still) {
    start = -1e6
    frame(0)
    return
  }
  requestAnimationFrame(loop)
}

layout()
start = performance.now()
run()

let resizeTimer
new ResizeObserver(() => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => { layout(); run() }, 120)
}).observe(art)

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  if (visible) run()
}).observe(art)

document.addEventListener("visibilitychange", () => { if (!document.hidden) run() })

art.parentElement.addEventListener("pointermove", (e) => {
  const box = art.getBoundingClientRect()
  pointer = { c: ((e.clientX - box.left) / box.width) * cols, r: ((e.clientY - box.top) / box.height) * rows }
})
art.parentElement.addEventListener("pointerleave", () => { pointer = null })

document.querySelector("[data-print]").addEventListener("click", () => print())

// Copy email.
for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy)
      btn.textContent = "Copied ✓"
    } catch {
      btn.textContent = btn.dataset.copy
    }
    setTimeout(() => { btn.textContent = "Copy email" }, 1800)
  })
}

// Skills: each chip shows how many roles and projects use it, and lights them up on hover or tap.
const tagged = [...document.querySelectorAll("[data-tags]")]
const chips = [...document.querySelectorAll("[data-skill]")]
let pinned = null

function light(skill) {
  document.body.classList.toggle("lit", Boolean(skill))
  for (const el of tagged) el.classList.toggle("hit", Boolean(skill) && el.dataset.tags.split(" ").includes(skill))
  for (const chip of chips) chip.classList.toggle("on", chip.dataset.skill === skill)
  used.textContent = ""
  if (!skill) return
  const hits = tagged.filter((el) => el.classList.contains("hit"))
  if (!hits.length) return
  used.append("used at  ")
  for (const el of hits) {
    const b = document.createElement("b")
    b.textContent = el.dataset.name
    used.append(b)
  }
}
const used = document.querySelector(".used")

for (const chip of chips) {
  const uses = tagged.filter((el) => el.dataset.tags.split(" ").includes(chip.dataset.skill)).length
  if (uses) {
    const n = document.createElement("span")
    n.className = "n"
    n.textContent = uses
    n.setAttribute("aria-label", `used in ${uses}`)
    chip.append(n)
  }
  chip.setAttribute("aria-pressed", "false")
  chip.addEventListener("pointerenter", () => { if (!pinned) light(chip.dataset.skill) })
  chip.addEventListener("pointerleave", () => { if (!pinned) light(null) })
  chip.addEventListener("click", () => {
    pinned = pinned === chip.dataset.skill ? null : chip.dataset.skill
    for (const c of chips) c.setAttribute("aria-pressed", String(c.dataset.skill === pinned))
    light(pinned)
  })
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pinned) { pinned = null; light(null) } })

// Motion: sections rise in, stats count up, cards follow the pointer, nav tracks the section.
if (!still) {
  document.documentElement.classList.add("motion")

  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add("in")
      reveal.unobserve(entry.target)
    }
  }, { rootMargin: "0px 0px -10% 0px" })
  for (const el of document.querySelectorAll(".reveal")) reveal.observe(el)

  const counter = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      counter.unobserve(entry.target)
      const el = entry.target
      const end = Number(el.dataset.count)
      const t0 = performance.now()
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 1200)
        const v = Math.round(end * (1 - Math.pow(1 - p, 3)))
        el.textContent = (el.dataset.prefix || "") + v + (el.dataset.suffix || "")
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  })
  for (const el of document.querySelectorAll("[data-count]")) counter.observe(el)
}

for (const card of document.querySelectorAll(".feature, .term")) {
  card.addEventListener("pointermove", (e) => {
    const box = card.getBoundingClientRect()
    card.style.setProperty("--x", `${e.clientX - box.left}px`)
    card.style.setProperty("--y", `${e.clientY - box.top}px`)
  })
}

const navLinks = [...document.querySelectorAll(".bar nav a")]
const spy = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    for (const a of navLinks) a.classList.toggle("here", a.hash === `#${entry.target.id}`)
  }
}, { rootMargin: "-45% 0px -50% 0px" })
for (const a of navLinks) {
  const target = document.querySelector(a.hash)
  if (target) spy.observe(target)
}

// The last section is too short to reach the middle of the screen, so mark it at the bottom.
addEventListener("scroll", () => {
  if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return
  for (const a of navLinks) a.classList.toggle("here", a === navLinks.at(-1))
}, { passive: true })
