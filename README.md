# anyaasachdev.com

My portfolio, drawn as a blueprint on a night sky.

The top of the page is a 3D model of the pocket chord synth I'm designing, built from the same case dimensions as its CAD files. Each key opens a section of the site, the colored buttons play chords, and George, the monkey who lives on its screen, can give you a tour. There's also a chat in the corner that answers the basics, a photo album, and an accessible view.

## Views

- **3D**: the synth in three.js
- **Flat**: a top-down drawing of the synth, no WebGL
- **Accessible**: one column, larger plain type, high contrast, no motion or sound

The site remembers which view you picked.

## Running it

It's plain HTML, CSS and JavaScript with no build step. three.js is vendored in `assets/vendor`, so serve the folder with any static server:

```
python3 -m http.server
```

then open http://localhost:8000. Opening `index.html` straight from disk won't load the 3D view, because browsers block ES modules on `file://`.

## Files

- `index.html`: all of the content
- `styles.css`: the blueprint look and the three views
- `script.js`: the synth, George's tour, the chat and the photo viewer
- `assets/img`: photos, compressed to WebP
