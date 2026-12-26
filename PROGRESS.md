# Progress / resume point

## Verified project work

- The public repository contains the MIT-licensed source tree; the Blender-oriented skill and assets with unconfirmed redistribution rights are excluded.
- `node export.mjs` exported geometry for 300 frames (218,160 vertices and 55 dynamic meshes).
- `python audio.py` generated the source audio bed locally; the generated WAV is not committed.
- JavaScript syntax checks, Python compilation, shell syntax checks, framing JSON validation and offline integrity tests have been run.
- The v0.1.0 release includes a full native render: 10 seconds, 1080×1920, 30 fps, 300-frame H.264 MP4. The release notes report approximately 40 seconds to render with Mesa llvmpipe / OpenGL ES 3.2.
- Render frames were reviewed using a contact sheet; review was not a frame-by-frame visual QA pass.

## Known issue

- The BEDROOM sign is partly occluded by the hero in one shot. This is a staging/occlusion issue, not a frame-edge crop. A camera-only adjustment did not resolve it and was reverted. See `PROBLEMS_AND_FIXES.md`.

## Remaining gaps

- The project is an early prototype, not a unified production engine.
- No formal scene schema or deterministic input-hash cache is implemented.
- Automated pose, camera and lip-sync regression tests are not implemented.
- The Blender skill, supplied GLB / Sculta assets and generated WAV remain excluded pending documented redistribution rights.
- CI validates source integrity and syntax; it does not render video or measure visual quality.

## Resume commands

```sh
cd engine/tomorrow-door-v3
node export.mjs
python audio.py
python render.py --test
```

The native renderer requires EGL and OpenGL ES 3 runtime libraries, numpy, Pillow and FFmpeg. Review test frames before a full render. Confirm licences before adding third-party assets.
