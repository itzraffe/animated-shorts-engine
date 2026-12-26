# Changelog

## v0.1.0
- Full native render verified: `python render.py` wrote a 10.0 s, 1080×1920, 30 fps, 300-frame H.264 file (about 6.6 MB) in about 40 s in this environment (Mesa llvmpipe, OpenGL ES 3.2). Frames reviewed on a contact sheet; the sign partly covered by the hero in the first bedroom shot is still open.
- Source-only release: no demo video is committed; the rendered file is not in the repository.

## Unreleased
- Initial public import: Tomorrow's Door V3 Three.js export path, native renderer source, audio bed script, offline integrity tests and CI syntax checks.
- Not included: the Blender skill, the GLB/`.sculta` assets and the generated `sound.wav` (licences pending; see NOTICE.md).
- The native render has not yet been run to completion in the authoring environment; no demo video is included.
- CI: JavaScript and Python syntax, JSON validity and offline tests. CI does not render video.
