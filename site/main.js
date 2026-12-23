// Hero: the name drawn in characters. It is drawn once and only redrawn when the width changes.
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
const PAD_ROWS = 1

const art = document.querySelector(".art")
const nameEl = art.querySelector(".name")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches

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

function draw() {
  const lit = bitmap(art.clientWidth < 900 ? ["KUMAR", "ROUSHAN"] : ["KUMAR ROUSHAN"])
  const pad = "".padEnd(lit[0].length, ".")
  const grid = [...Array(PAD_ROWS).fill(pad), ...lit, ...Array(PAD_ROWS).fill(pad)]
  nameEl.textContent = grid.map((row) => row.replace(/\./g, " ").replace(/1/g, "#")).join("\n")

  // Size the font so one row of the grid fills the width exactly (measured, since small sizes round).
  const probe = document.createElement("span")
  probe.textContent = "0".repeat(lit[0].length)
  nameEl.append(probe)
  let size = 10
  for (let i = 0; i < 3; i++) {
    nameEl.style.fontSize = size + "px"
    size *= art.clientWidth / probe.getBoundingClientRect().width
  }
  probe.remove()
  nameEl.style.fontSize = Math.floor(size * 100) / 100 + "px"
}

draw()
let width = art.clientWidth, resizeTimer
new ResizeObserver(() => {
  if (art.clientWidth === width) return
  width = art.clientWidth
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(draw, 120)
}).observe(art)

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

// Motion: sections rise in, cards follow the pointer, nav tracks the section.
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
