// Real logos on the skill chips, tech lines and running strip, plus a 3D sphere of them.
{
const SVG = "http://www.w3.org/2000/svg"
// Lower-case name as written on the page → [logo, brand colour]. No colour means it follows the text.
const TECH = {
  go: ["go", "#00ADD8"], typescript: ["typescript", "#3178C6"], javascript: ["javascript", "#E3B505"], python: ["python", "#3776AB"],
  "c++": ["cplusplus", "#5C8DBC"], "node.js": ["nodedotjs", "#5FA04E"], express: ["express"], flask: ["flask"], fastapi: ["fastapi", "#009688"],
  "next.js": ["nextdotjs"], react: ["react", "#1C9FC4"], electron: ["electron", "#47848F"], mcp: ["modelcontextprotocol"],
  chromium: ["googlechrome", "#4285F4"], ollama: ["ollama"], mongodb: ["mongodb", "#47A248"], redis: ["redis", "#FF4438"],
  postgresql: ["postgresql", "#4169E1"], mysql: ["mysql", "#4479A1"], sqlite: ["sqlite", "#1C7EC2"], docker: ["docker", "#2496ED"],
  aws: ["amazonwebservices", "#FF9900"], "aws ec2": ["amazonwebservices", "#FF9900"], nginx: ["nginx", "#009639"], caddy: ["caddy", "#1F88C0"],
  cloudflare: ["cloudflare", "#F38020"], "cloudflare tunnel": ["cloudflare", "#F38020"], "github actions": ["githubactions", "#2088FF"],
  linux: ["linux"], git: ["git", "#F05032"], rust: ["rust"], "rust (tauri)": ["tauri", "#24A3B5"], gemini: null,
}

function logo(name) {
  const tech = TECH[name.trim().toLowerCase()]
  if (!tech || !LOGOS[tech[0]]) return null
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("class", "logo")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("fill", tech[1] || "currentColor")
  const path = document.createElementNS(SVG, "path")
  path.setAttribute("d", LOGOS[tech[0]])
  svg.append(path)
  return svg
}

for (const chip of document.querySelectorAll("[data-skill]")) {
  const mark = logo(chip.firstChild.textContent)
  if (mark) chip.prepend(mark)
}

for (const item of document.querySelectorAll(".marquee li")) {
  const mark = logo(item.textContent)
  if (mark) { item.prepend(mark); item.classList.add("has-logo") }
}

// "Go · Docker · Caddy" becomes a row of logo + name.
for (const line of document.querySelectorAll(".stack")) {
  const names = line.textContent.split("·").map((n) => n.trim())
  line.textContent = ""
  line.classList.add("tech")
  for (const name of names) {
    const item = document.createElement("span")
    const mark = logo(name)
    if (mark) item.append(mark)
    item.append(name)
    line.append(item)
  }
}

// Sphere: each skill that has a logo gets a point; drag to spin, hover a chip to bring it forward.
const sphere = document.querySelector(".sphere")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const items = []
for (const chip of document.querySelectorAll("[data-skill]")) {
  const svg = chip.querySelector(".logo")
  if (!svg) continue
  const node = document.createElement("span")
  node.append(svg.cloneNode(true))
  sphere.append(node)
  items.push({ node, skill: chip.dataset.skill })
  const lift = (on) => () => node.classList.toggle("up", on)
  chip.addEventListener("pointerenter", lift(true))
  chip.addEventListener("pointerleave", lift(false))
}
items.forEach((item, i) => {
  const y = 1 - (2 * (i + 0.5)) / items.length
  const r = Math.sqrt(1 - y * y)
  const a = i * Math.PI * (3 - Math.sqrt(5))
  item.p = [Math.cos(a) * r, y, Math.sin(a) * r]
})

let spin = 0.6, tilt = -0.25, drag = null, shown = false, last = 0

function place() {
  const R = sphere.clientWidth / 2 - 24
  for (const { node, p: [x, y, z] } of items) {
    const x1 = x * Math.cos(spin) - z * Math.sin(spin)
    const z1 = x * Math.sin(spin) + z * Math.cos(spin)
    const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt)
    const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt)
    const depth = (1 - z2) / 2 // 1 at the front, 0 at the back
    node.style.transform = `translate(-50%, -50%) translate(${x1 * R}px, ${y1 * R}px) scale(${0.6 + depth * 0.65})`
    node.style.opacity = 0.25 + depth * 0.75
    node.style.zIndex = Math.round(depth * 100)
  }
}

function turn(now) {
  if (!shown) return
  if (!drag) spin += Math.min(50, now - last) * 0.00035
  last = now
  place()
  requestAnimationFrame(turn)
}

sphere.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; sphere.setPointerCapture(e.pointerId) })
sphere.addEventListener("pointermove", (e) => {
  if (!drag) return
  spin -= (e.clientX - drag[0]) * 0.01
  tilt = Math.max(-1.2, Math.min(1.2, tilt - (e.clientY - drag[1]) * 0.01))
  drag = [e.clientX, e.clientY]
  place()
})
for (const type of ["pointerup", "pointercancel"]) sphere.addEventListener(type, () => { drag = null })

new ResizeObserver(place).observe(sphere)
new IntersectionObserver(([entry]) => {
  const was = shown
  shown = entry.isIntersecting && !still
  if (shown && !was) requestAnimationFrame(turn)
}).observe(sphere)
}
