# Strong Gait — Home Physiotherapy Website

[![CI](https://github.com/adrianasofiaespinoza/Strong/actions/workflows/ci.yml/badge.svg)](https://github.com/adrianasofiaespinoza/Strong/actions/workflows/ci.yml)

Website for **Strong Gait**, a home physiotherapy service in Quito, Ecuador. Built for a real client and live in production.

**Live site:** https://stronggait.com

<p>
  <img src="docs/screenshot.png" alt="Strong Gait website on desktop" width="72%">
  <img src="docs/screenshot-mobile.png" alt="Strong Gait website on mobile" width="24%">
</p>

## My role

This is a client project. I designed, built and deployed the site on my own.

## Features

- Single page with hero, how it works, about the team, benefits, services, pricing and contact sections.
- Booking and contact buttons, plus a floating WhatsApp button.
- Responsive layout with an accessible mobile menu.
- Smooth in-page navigation that keeps the URL clean (no `#hash`).
- Fade-in animations on scroll using `IntersectionObserver`.
- SEO: meta description, canonical URL, Open Graph tags and `sitemap.xml`.

## Performance

- Tailwind CSS is compiled, minified and **inlined** into the page, so there is no render-blocking stylesheet request.
- The hero image is served as WebP and preloaded with high priority.
- Web fonts load asynchronously and don't block the first render.
- Static assets are cached for a year (`_headers`); `js/main.js` gets a content-hash query string so a new version is picked up immediately.

## Tech stack

- HTML, Tailwind CSS 3 and vanilla JavaScript
- A small Node.js build script (`build.js`)
- Cloudflare Workers (static assets) for hosting
- ESLint, html-validate, `node:test` and GitHub Actions

## How the build works

The page is split into HTML components. `build.js`:

1. Compiles `css/tailwind-input.css` into `css/styles.css` with the Tailwind CLI.
2. Replaces every `<!--#include components/....html-->` in `index.template.html` with that component.
3. Inlines the compiled CSS and adds a content hash to the `js/main.js` URL.
4. Writes the result to `index.html`, which is the file that gets published.

## Run it locally

Requirements: Node.js 22 and npm.

```bash
git clone https://github.com/adrianasofiaespinoza/Strong.git
cd Strong
npm ci --ignore-scripts   # wrangler's native dependencies are only needed to deploy
npm run build             # regenerates index.html and css/styles.css
```

Then open `index.html` in your browser.

Quality checks:

```bash
npm run lint   # ESLint (js/) + html-validate (index.html)
npm test       # checks on the built page and on which files get published
```

The CI workflow runs the build, checks that the committed `index.html` and `css/styles.css` are up to date, and runs the linters and tests on every push and pull request.

## Project structure

```
index.template.html     <head> (SEO, fonts) and section order
components/             one HTML file per section
css/tailwind-input.css  Tailwind source (compiled to css/styles.css)
js/main.js              mobile menu, in-page navigation, scroll animations
images/                 optimized images served by the site
build.js                build script
tests/                  node:test checks
_headers, sitemap.xml   caching rules and sitemap
```

## Deployment

Every push to `main` is deployed automatically to Cloudflare. Wrangler publishes the repository folder, so `.assetsignore` lists everything that is **not** part of the site (source files, tooling, docs, tests and `.git`). A test makes sure every tracked file is either part of the site or listed there.
