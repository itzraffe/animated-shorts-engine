# Progress / resume point

## Verified in this workspace

- Extracted the supplied archive without modifying the original ZIP.
- Inspected the Three.js source, Blender-oriented skill, asset files, existing docs, CI workflow, and vendor license notices.
- `node export.mjs` completed: exported geometry for 300 frames, 218,160 vertices, 55 dynamic meshes.
- `python audio.py` completed and generated the source audio bed.
- JavaScript syntax checks, Python bytecode compilation, shell syntax check, and framing JSON parse passed.
- Added offline integrity tests, `AGENTS.md`, and `MAINTENANCE.md`.

## Update

- Native test render runs in this sandbox: 8 frames at 540x960 written and reviewed on a contact sheet. Frame 95 has the BEDROOM sign partly occluded by the hero (open issue, see PROBLEMS_AND_FIXES.md).
- Full 300-frame render completed (10.0 s, 1080×1920, 30 fps), frames reviewed on a contact sheet. Playback reviewed at contact-sheet level only, not frame by frame.

## Blockers / not verified

- Native render test did not start: `OSError: libGLESv2.so.2: cannot open shared object file`.
- Blender is not installed in this environment; the Blender skill's visual outputs were not reproduced.
- No playable MP4, demo video, contact sheet, or browser playback was produced or reviewed.
- The recovered Blender skill, supplied GLB/Sculta assets, and generated WAV have unresolved redistribution/license status. Do not include them in a public repository until permission is documented.
- Public repository itzraffe/animated-shorts-engine was created by the owner and filled with the public tree (MIT engine files only; skill and assets excluded). No release tag was created.

## Resume commands

```sh
cd engine/tomorrow-door-v3
node export.mjs
python audio.py
python render.py --test
```

Install/enable EGL + OpenGL ES 3 runtime libraries first. Review the test frames before attempting the full render. Separately obtain explicit license grants for the skill, assets, and WAV before public distribution.
