# Maintenance guide

## Local checks

```sh
python -m unittest discover -s tests -v
for f in engine/tomorrow-door-v3/*.mjs; do node --check "$f"; done
python -m py_compile engine/tomorrow-door-v3/*.py tests/*.py
python -m json.tool engine/tomorrow-door-v3/framing_check.json >/dev/null
```

## Native renderer

From `engine/tomorrow-door-v3/`, run `node export.mjs`, then `python audio.py`, then `python render.py --test`. The native renderer needs EGL and OpenGL ES 3 shared libraries, numpy, Pillow and FFmpeg. Only proceed to `python render.py` after the test frames render and are visually reviewed. This environment currently lacks `libGLESv2.so.2`, so the renderer cannot start here.

## Release gate

Do not create a public release until (1) any asset or skill added later has an explicit redistribution licence, (2) CI passes, (3) the native render is reproduced and playback reviewed, and (4) release notes list only verified changes. Never create placeholder tags or claim a video exists when it does not.
