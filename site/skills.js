// Real logos on the skill chips, tech lines, tool strip and footer.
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

// Footer links: real brand marks, and a page icon for the resume.
for (const slot of document.querySelectorAll("[data-logo]")) {
  const name = slot.dataset.logo
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("class", "logo")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("fill", "currentColor")
  const path = document.createElementNS(SVG, "path")
  path.setAttribute("d", LOGOS[name] || "M6 2h9l5 5v15H6zm8 1.5V8h4.5zM8.5 12v1.8h9V12zm0 4v1.8h9V16z")
  svg.append(path)
  slot.append(svg)
}
}
