# animated-shorts-engine

An experimental animation pipeline: a Three.js scene and export path, plus a native EGL / OpenGL ES 3 renderer. The included proof of concept is **Tomorrow's Door V3**, a 10-second, 9:16 animated scene.

## Status (verified vs not verified)

- **Verified in the authoring environment:** `node export.mjs` wrote a 300-frame manifest and geometry binary (218,160 vertices, 55 dynamic meshes); `python audio.py` generated the audio bed; JavaScript syntax checks, Python compilation, the shell check, JSON checks and the offline integrity tests passed.
- **Not verified:** the native render. The authoring sandbox lacked `libGLESv2.so.2`, so `render.py` never ran there. There is no demo video, and no frames have been reviewed.
- **Not implemented yet:** a scene schema, a cache keyed by input hashes, and automated pose, camera or lip-sync tests.
- This is **not a unified production engine**. The Three.js path and the Blender path are separate, and only the Three.js path is in this repository.

## Quick start

```sh
cd engine/tomorrow-door-v3
node export.mjs
python audio.py            # writes sound.wav (not stored in the repo)
python render.py --test    # needs EGL + OpenGL ES 3 runtime libraries, numpy, Pillow, FFmpeg
```

Offline checks (no renderer needed):

```sh
python -m unittest discover -s tests -v
for f in engine/tomorrow-door-v3/*.mjs; do node --check "$f"; done
```

## Layout

- `engine/tomorrow-door-v3/` — scene (`world.mjs`), timing helpers (`staging.mjs`), exporter (`export.mjs`), native renderer (`render.py`), audio bed (`audio.py`), standalone viewer builder (`build_player.py`), framing report, and vendored three.js libraries under `vendor/`.
- `docs/ARCHITECTURE.md` — data flow and known gaps.
- `docs/` and `tests/` — offline integrity tests and CI checks.
- `AGENTS.md`, `MAINTENANCE.md`, `PROGRESS.md`, `PROBLEMS_AND_FIXES.md` — resume points and an honest status register.

## Not included

The Blender-oriented character skill, the supplied GLB and `.sculta` character files, and the generated `sound.wav` are **not** in this repository because their redistribution rights are not yet confirmed. See `NOTICE.md`. OpenMontage (AGPL-3.0) and the Sculta binary are not bundled.

## Licence

The original project files are MIT (see `LICENSE`). Third-party files keep their own licences: three.js (MIT) and the MgOpen font (see `engine/tomorrow-door-v3/vendor/`).
