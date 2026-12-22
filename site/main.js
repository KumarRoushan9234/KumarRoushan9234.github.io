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

// Project cards lean toward the mouse.
if (!still) {
  for (const card of document.querySelectorAll(".feature")) {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return
      const box = card.getBoundingClientRect()
      const x = (e.clientX - box.left) / box.width - 0.5
      const y = (e.clientY - box.top) / box.height - 0.5
      card.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 5}deg`
    })
    card.addEventListener("pointerleave", () => { card.style.rotate = "none" })
  }
}

// Globe: points on a sphere, joined to their neighbours, turning slowly in perspective.
{
  const canvas = document.querySelector(".globe")
  const ctx = canvas.getContext("2d")
  const COUNT = 160
  const points = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT
    const r = Math.sqrt(1 - y * y)
    const a = i * Math.PI * (3 - Math.sqrt(5))
    return [Math.cos(a) * r, y, Math.sin(a) * r]
  })
  const links = []
  points.forEach((p, i) => {
    for (let j = i + 1; j < COUNT; j++) {
      if (Math.hypot(p[0] - points[j][0], p[1] - points[j][1], p[2] - points[j][2]) < 0.34) links.push([i, j])
    }
  })
  let shown = false

  function draw(now) {
    const size = canvas.clientWidth
    const dpr = Math.min(2, devicePixelRatio)
    if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)
    const a = now / 5000, tilt = 0.4
    const flat = points.map(([x, y, z]) => {
      const x1 = x * Math.cos(a) - z * Math.sin(a)
      const z1 = x * Math.sin(a) + z * Math.cos(a)
      const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt)
      const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt)
      const k = 3 / (3 + z2)
      return [size / 2 + x1 * k * size * 0.34, size / 2 + y1 * k * size * 0.34, (1 - z2) / 2]
    })
    const style = getComputedStyle(canvas)
    ctx.strokeStyle = ctx.fillStyle = style.getPropertyValue("--accent")
    for (const [i, j] of links) {
      ctx.globalAlpha = 0.05 + 0.3 * flat[i][2]
      ctx.beginPath()
      ctx.moveTo(flat[i][0], flat[i][1])
      ctx.lineTo(flat[j][0], flat[j][1])
      ctx.stroke()
    }
    for (const [x, y, near] of flat) {
      ctx.globalAlpha = 0.2 + 0.8 * near
      ctx.beginPath()
      ctx.arc(x, y, 0.6 + near * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
    if (shown && !still) requestAnimationFrame(draw)
  }

  new IntersectionObserver(([entry]) => {
    const was = shown
    shown = entry.isIntersecting
    if (shown && !was) requestAnimationFrame(draw)
  }).observe(canvas)
}
