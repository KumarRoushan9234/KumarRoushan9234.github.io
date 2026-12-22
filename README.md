# kumarroushan9234.github.io

My site and resume. Plain HTML, CSS and JS in `site/`, no build step.

- Edit: `site/index.html` holds the page content, `site/terminal.js` the terminal commands. Keep `site/llms.txt` in step.
- Preview: `python -m http.server 4173 -d site`, then open http://localhost:4173
- Check: `node scripts/check.mjs` (links, files, structured data, no phone number, no "founder")
- Resume PDF: open the site, press **Resume** (or Ctrl+P), save as PDF. The print layout is a one-page resume.
- Deploy: push to `main`. `.github/workflows/deploy.yml` runs the check and publishes `site/` to GitHub Pages.
