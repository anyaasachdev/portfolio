# anyaasachdev.com

My portfolio: cream paper, cobalt ink, grainy photos and a few stars.

The home page is a record you can spin, and its tracklist takes you to each project. Every project has its own page, and the synth's page has its real CAD model in 3D. There's also a chat in the corner that answers the basics, a photo album, and an accessible view.

## Views

- **3D**: the record and the CAD models in three.js
- **Flat**: no WebGL, a drawn record and still renders
- **Accessible**: one column, larger plain type, high contrast, no motion or sound

The site remembers which view you picked.

## Running it

It's plain HTML, CSS and JavaScript with no build step. three.js is vendored in `assets/vendor`, so serve the folder with any static server:

```
python3 -m http.server
```

then open http://localhost:8000. Opening `index.html` straight from disk won't load the 3D view, because browsers block ES modules on `file://`.

## Files

- `index.html`, `work.html`, `about.html`, `work/*.html`: the pages
- `styles.css`: the look and the three views
- `site.js`: the record, the CAD viewer, the chat and the photo viewer
- `assets/models/synth`: the synth's case parts, placed as assembled
- `assets/img`: photos, compressed to WebP
