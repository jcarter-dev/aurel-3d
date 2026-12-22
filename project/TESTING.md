# Verification and limitations

## Automated checks (December 22, 2026)

`node --test tests/geometry.test.js`

Seven tests passed in the development environment:
- Finite vertex coordinates, normalized surface normals and valid triangle indices for Entangle, Threshold and Resonance.
- Both periodic seams close for each model.
- Mesh resolution guards and 16-bit index bounds.

JavaScript syntax checks passed.

## Browser checks

Real Chromium testing verified desktop rendering (1363px viewport) and narrow rendering (499px viewport), material and form selection, keyboard rotation, mouse drag, zoom, camera reset, quality changes, motion toggle, page navigation, and image loading. The narrow layout reported no horizontal overflow. Forcing `?static=1` hid the canvas, disabled unsupported controls, and allowed selection of static artwork. The browser reported its own extension metadata errors; no app-origin errors were observed in inspected logs.

## Physical device checklist

- [ ] Samsung Galaxy S24+: Chrome or Brave, portrait and landscape.
- [ ] iPhone / Safari: WebGL and static fallback.
- [ ] Touch rotation and page scrolling.
- [ ] Standalone offline file loading.
- [ ] Sustained rendering smoothness, power and temperature.

These are open until tested on actual devices. Browser-width emulation is not equivalent to physical device validation. No formal accessibility audit or benchmark has been conducted. Device support is conditional on browser/WebGL capabilities. For lower-powered devices, use Eco or the static view.

## Developer smoke test

1. Load the default page and confirm Entangle renders.
2. Turn automatic motion off, drag the sculpture and use zoom, then reset.
3. Switch between all four materials and three forms.
4. Switch rendering quality. Scroll through Collection and Studio.
5. Open `?static=1`; the gallery should remain useful without WebGL.
6. Resize to a phone width and check navigation, text readability and overflow.

### JXSH signature update

Seven geometry tests passed. Chromium verified the shared JXSH header and branded desktop exhibition, live model/material selection and motion pause. The 412-pixel phone-width preview showed live 3D and material selection; the 320-pixel static fallback and compact navigation were visually checked. These are browser-width checks, not physical-device tests.

The custom vector wordmark was visually verified in Chromium at desktop, 412-pixel and 320-pixel widths; the home link retains its accessible name.
