# anyaasachdev.com

My portfolio, laid out like a newspaper: paper, cobalt ink, riso-style photos and one star.

The front page leads with the NASA HUNCH airlock. Each project has its own page, the résumé and contact are real pages, and there's a small "Ask me something" chat with answers I wrote ahead of time. The airlock and the synth each have a 3D model that loads only when you click for it.

## Accessible view

The "Accessible view" button in the footer turns on larger text, plain photos, underlined links and no motion. The site remembers the choice.

## Running it

Plain HTML, CSS and JavaScript with no build step. three.js is vendored in `assets/vendor`, so serve the folder with any static server:

```
python3 -m http.server
```

then open http://localhost:8000. Opening `index.html` straight from disk won't load the 3D models, because browsers block ES modules on `file://`.

## Files

- `index.html`, `work.html`, `about.html`, `resume.html`, `contact.html`, `work/*.html`: the pages
- `styles.css`: the look, the accessible view and the printed résumé
- `site.js`: the chat, the accessible view, the photo viewer and the two 3D models
- `assets/models/synth`: the synth's case parts, placed as assembled
- `assets/img`: photos, compressed to WebP
- `assets/anyaa-sachdev-resume.pdf`: the résumé, printed from `resume.html`
