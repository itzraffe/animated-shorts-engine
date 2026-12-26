# animated-shorts-engine

An experimental animation pipeline combining a Three.js scene/export path with a native EGL / OpenGL ES 3 renderer. The current proof of concept is **Tomorrow's Door V3**, a 10-second vertical animated scene.

## Project status

- **Published render:** the [v0.1.0 release](https://github.com/itzraffe/animated-shorts-engine/releases/tag/v0.1.0) includes a 10-second, 1080×1920, 30 fps H.264 render (300 frames).
- **Known visual issue:** the BEDROOM sign is partly occluded by the hero in one shot; see [PROBLEMS_AND_FIXES.md](PROBLEMS_AND_FIXES.md).
- **Automated checks:** CI checks JavaScript syntax, Python compilation, JSON validity and offline integrity tests. CI does **not** render video or certify visual quality.
- **Early-stage limitations:** this is not yet a unified production engine. There is no formal scene schema, input-hash cache, or automated pose, camera or lip-sync test suite.

## Quick start

```sh
cd engine/tomorrow-door-v3
node export.mjs
python audio.py            # writes sound.wav (not stored in the repo)
python render.py --test    # needs EGL + OpenGL ES 3 runtime libraries, numpy, Pillow, FFmpeg
```

Run offline checks without the renderer:

```sh
python -m unittest discover -s tests -v
for f in engine/tomorrow-door-v3/*.mjs; do node --check "$f"; done
```

## Repository layout

- `engine/tomorrow-door-v3/` — scene (`world.mjs`), timing helpers (`staging.mjs`), exporter (`export.mjs`), native renderer (`render.py`), audio bed (`audio.py`), standalone viewer builder (`build_player.py`), framing report, and vendored Three.js libraries.
- `docs/ARCHITECTURE.md` — data flow and known gaps.
- `docs/` and `tests/` — documentation, offline integrity tests and CI checks.
- `AGENTS.md`, `MAINTENANCE.md`, `PROGRESS.md`, `PROBLEMS_AND_FIXES.md` — contributor guidance and project status.

## Release artifact

The v0.1.0 release provides the rendered MP4 as a release asset; it is not committed to the source tree. See the [release page](https://github.com/itzraffe/animated-shorts-engine/releases/tag/v0.1.0).

## Not included

The Blender-oriented character skill, supplied GLB and `.sculta` character files, and generated `sound.wav` are not included because redistribution rights have not been confirmed. OpenMontage (AGPL-3.0) and the Sculta binary are not bundled. See `NOTICE.md`.

## Licence

Original project files are MIT (see `LICENSE`). Third-party files retain their own licences; see notices in `engine/tomorrow-door-v3/vendor/`.
