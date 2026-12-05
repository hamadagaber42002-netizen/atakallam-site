# Deploy notes

## Netlify is paused (Dec 5, 2026)

The Netlify project `atakallam` (atakallam.netlify.app) is live but its production
deploys are paused: the team ran out of free operational credits, and the dashboard
says deploys stay paused until the next billing cycle or an upgrade. Nothing was
upgraded and nothing was paid for.

**GitHub Pages is the primary address:**
https://hamadagaber42002-netizen.github.io/atakallam-site/

Therefore:

- Every page's canonical points at the GitHub Pages address, not at netlify.app.
- `sitemap.xml` lists the GitHub Pages URLs.
- The Netlify site is kept only as a mirror. Do not point canonicals, sitemaps or
  links at atakallam.netlify.app unless the pause is lifted and the switch is
  deliberate.
- Google Search Console has both properties. The github.io property carries the
  sitemap.

## Deploying

GitHub Pages builds from `main` on every push. To avoid burning a host's deploy
quota again, batch work into one push per finished piece instead of one push per
file edit.
