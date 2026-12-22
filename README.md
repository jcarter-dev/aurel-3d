# AUREL | Form in Motion

A JXSH frontend project exploring how real-time 3D geometry, lighting and motion can shape a digital experience. The three sculptures are generated from mathematical curves and rendered in the browser using WebGL. The site is built with HTML, CSS and JavaScript and has no third-party runtime dependencies.

**[Live demo](https://jcarter-dev.github.io/aurel-3d/)** · [Source](docs/index.html)

![AUREL desktop exhibition](project/images/aurel-desktop.webp)

[Mobile view](project/images/aurel-mobile.webp) · [Case study](project/CASE_STUDY.md) · [Technical notes](project/TECHNICAL.md) · [Testing](project/TESTING.md)

## Features

- Three procedural 3D sculptures with four selectable materials.
- Mouse, touch and keyboard rotation, zoom and reset.
- Automatic rotation with a pause control and reduced-motion support.
- Adjustable rendering quality, adaptive pixel density and off-screen rendering suspension.
- Responsive exhibition, collection and studio sections.
- Original rendered artwork as a fallback when WebGL isn't available.

## Run locally

Download or clone the repository and open [docs/index.html](docs/index.html) in a modern browser. There is nothing to install for the website itself.

For a local web server, from the repository root run:

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open `http://127.0.0.1:8000/`. Use `?static=1` for the static artwork version.

| Control | Action |
| --- | --- |
| Drag / horizontal swipe | Rotate the sculpture |
| Arrow keys (canvas focused) | Rotate with the keyboard |
| + / − | Zoom |
| Home / reset button | Reset the camera |
| Motion switch | Pause or resume automatic rotation |
| Eco, Auto, High | Adjust rendering resolution and geometry |

## Development

```text
docs/             Website and original artwork
project/          Technical notes, case study, screenshots and QA
tests/            Automated geometry checks
tools/            Optional offline preview renderer
.github/workflows Automated test workflow
```

Run the tests using Node.js 18 or newer:

```bash
node --test tests/geometry.test.js
```

See [testing and limitations](project/TESTING.md) for what has actually been verified. The initial implementation was developed with ATHENA as an AI-assisted frontend and computer graphics experiment, under my direction. The project is independent of ODYSSEUS.

## Customization

Change text and sections in `docs/index.html`, colors and layout in `docs/style.css`, the parametric forms in `docs/geometry.js`, and materials and rendering in `docs/app.js`. The included artwork can be regenerated with the optional Python tool, described in the [technical notes](project/TECHNICAL.md).

AUREL is a fictional studio created for this demonstration. All artwork is procedural; no third-party media, external fonts or commercial APIs are required.
