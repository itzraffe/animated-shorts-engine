# Maintenance guide

## Local checks

```sh
python -m unittest discover -s tests -v
for f in engine/tomorrow-door-v3/*.mjs; do node --check "$f"; done
python -m py_compile engine/tomorrow-door-v3/*.py tests/*.py
python -m json.tool engine/tomorrow-door-v3/framing_check.json >/dev/null
```

## Native renderer

From `engine/tomorrow-door-v3/`, run `node export.mjs`, then `python audio.py`, then `python render.py --test`. The native renderer needs EGL and OpenGL ES 3 shared libraries, numpy, Pillow and FFmpeg. Review test frames before a full render.

A full 10-second, 1080×1920, 30 fps render is published as an asset on the v0.1.0 release. Reproduce it locally when changing rendering, staging or timing code; compare output visually and document the environment used.

## Release gate

Before publishing a new release:

1. Confirm CI passes and run the relevant local checks.
2. Reproduce the native render and review the output; CI does not render video.
3. Record known visual defects, including whether the BEDROOM sign occlusion is fixed.
4. Confirm redistribution rights for any newly added skill, model, audio or other third-party asset.
5. Ensure release notes describe only changes supported by evidence.

Do not claim a visual issue is fixed without a patch and review evidence. Do not bundle assets whose redistribution rights are unclear.
