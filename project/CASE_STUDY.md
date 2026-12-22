# AUREL: Form in Motion

## Objective

Explore what an immersive, responsive website can look like using actual 3D geometry, rather than embedded video or CSS-only depth effects. The goal was to combine the visual design of a digital exhibition with the engineering behind a real-time renderer, while keeping the deliverable small and easy to run.

## Design

A fictional design studio provides a neutral setting for three original forms. Large typography, warm metallic accents and a restrained black background leave the sculpture as the focal point. Instead of using one visual style for every interaction, the collection allows the viewer to experiment with different forms and metal-like surfaces.

The mobile layout places the live sculpture before the collection and keeps the material and camera controls within reach. Horizontal swipes rotate the object; vertical swipes allow the page to scroll.

## Technical approach

The renderer uses WebGL 1 directly, with GLSL vertex and fragment shaders. Each model is a continuous parametric tube or ribbon. Sampled curves create the geometry, and surface normals are estimated from neighboring points. A perspective projection and depth test establish the 3D appearance; the lighting shader approximates a studio environment using soft reflection lobes and specular highlights.

The underlying website is ordinary HTML, CSS and JavaScript with no build system or CDN. If WebGL cannot start, bundled static artwork rendered from the same geometry appears instead. Mesh complexity and canvas resolution scale with the selected quality setting, and the renderer pauses when the canvas is off-screen.

## Development and review

The initial design and code were produced through AI-assisted engineering with ATHENA, under my project direction. Desktop and narrow-width browser interactions were checked independently, and the project includes automated geometry validation. I am testing the physical mobile experience before claiming native-device compatibility.

## What it demonstrates

Real-time browser graphics, procedural mesh generation, shader-based lighting, responsive layout, accessibility alternatives, performance-aware rendering and a self-contained deployment workflow.

## Next steps

Validate actual Android and iOS graphics performance, add more meaningful interaction where it enhances the presentation, and explore imported geometry only if the additional dependencies are justified.

[Source and usage guide](../README.md) · [Verification](TESTING.md)
