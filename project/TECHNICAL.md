# Technical notes

## Components
| File | Responsibility |
| --- | --- |
| `docs/index.html` | Semantic structure, navigation, exhibition controls and gallery |
| `docs/style.css` | Responsive design, material colors, fallback layout and motion preference |
| `docs/geometry.js` | Center curves, local tangent frames, surface generation, normal and index buffers |
| `docs/app.js` | WebGL context, shader compilation, buffers, perspective, materials, render loop and controls |
| `docs/assets/*.png` | Original CPU-rendered static previews of the three meshes |
| `tests/geometry.test.js` | Geometry correctness tests |

## Graphics pipeline

A center curve is sampled along a periodic parameter. A tangent plus a model-specific reference axis defines the tube frame. The cross-section is swept around the curve, with different radii and twists for each form. Finite differences of the surface estimate normals. Indexed triangles are passed to WebGL. The vertex shader applies rotations and perspective; the fragment shader computes an approximate metal appearance based on view direction, normals, synthetic reflection strips and studio light lobes.

The renderer caps pixel density according to quality setting and device width. Eco uses 112 curve segments and 24 cross-section sides; High uses 192 and 44. Auto selects the lower mesh on narrow screens. The index arrays remain within the 16-bit WebGL limit. IntersectionObserver and document visibility prevent off-screen animation. Reduced motion disables automatic rotation by default, while manual manipulation remains available.

## Static preview artwork

No external asset is necessary. The optional `tools/render_previews.py` regenerates the transparent PNGs from the same mathematical surface definitions using a simple CPU depth-buffer rasterizer. This is not needed to run the web app.

Optional development dependencies: Python 3, NumPy, Pillow and Node.js.

```bash
python tools/render_previews.py
```

## Portability and privacy

The template runs as static files in a modern browser. Local loading needs no remote API. Browser capabilities determine real-time or static rendering. No user accounts, telemetry, personal-data collection or external media are part of the app. Hardware and browser results can vary. This is an approximate shader lighting model, not ray tracing.
