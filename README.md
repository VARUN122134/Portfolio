# varun122134.github.io/Portfolio

Personal portfolio for **Varun C** — ECE student at Anna University (UCE Ariyalur),
embedded & AI developer, founder of MooN and co-founder of Pyrose.

Hand-built with HTML, CSS, vanilla JavaScript and a lightweight Three.js backdrop.
No framework, no build step. Deployed straight from `master` with GitHub Pages.

**Live:** https://varun122134.github.io/Portfolio/

## Structure

```
index.html            all page markup
css/styles.css        design tokens, layout, components, responsive rules
js/data.js            projects + certificates content (edit this)
js/main.js            rendering, filtering, reveals, lightbox, WebGL scene
js/vendor/three.min.js  vendored Three.js r128 (no CDN dependency)
assets/profile.jpg    hero portrait
certificates/*.jpg    certificate images
resume.pdf            downloadable résumé
```

## Editing content

Everything user-facing lives in `js/data.js`.

**Add or change a project**

```js
{
  repo: "Hostel-Management-System",     // GitHub repository name
  title: "Hostel Management System",
  cats: ["fullstack", "mobile"],        // used by the filter chips
  catLabel: "Full-stack",               // small label on the card
  desc: "One or two sentences.",
  tags: ["Supabase", "Vite"],
  lang: "JavaScript",                   // optional; colours the language dot
  featured: true,                       // optional; adds the Featured badge
  fork: true,                           // optional; adds the Fork badge
  docs: true                            // optional; shows "Docs" instead of a language
}
```

Available `cats`: `ai`, `fullstack`, `web`, `vision`, `mobile`, `hardware`,
`vlsi`, `quant`, `three-d`.

**Add a certificate** — drop `Name.jpg` into `certificates/` and add the name
(without `.jpg`) to the `certs` array in `js/data.js`.

The "All" chip counter and the project count in the hero are driven by the
arrays, so they stay correct automatically.

## Local preview

```powershell
python -m http.server 8087
# open http://localhost:8087
```

Opening `index.html` directly also works, but a local server is closer to
GitHub Pages.

## Deploying

GitHub Pages serves the `master` branch root. Commit to `master` and the site
updates within a minute — nothing to build.

## Notes

- The WebGL scene is optional: if Three.js fails or WebGL is unavailable, the
  CSS gradients carry the page.
- `prefers-reduced-motion` disables the 3D scene, reveal animations and
  parallax; the certificate lightbox is fully keyboard operable.
