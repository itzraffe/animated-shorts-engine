# Problems and fixes register

| Area | Observed status | Evidence / next action |
|---|---|---|
| Recovered engine integration | Not integrated | Only the Three.js path is in this repository; the Blender path is excluded pending licence. |
| Export pipeline | Verified | `node export.mjs` emitted 300-frame manifest and geometry binary. |
| Native renderer startup | Fixed in this sandbox | `python render.py --test` now starts (Mesa 25.2.8 llvmpipe, OpenGL ES 3.2) and writes 8 test frames at 540x960. Full 300-frame render not yet run. |
| Blender skill | Not included | Licence pending (see NOTICE.md). Not rendered in this environment. |
| Scene schema / deterministic cache | Not implemented | Architecture doc lists these as gaps; do not imply schema or hash cache exists. |
| Test frame 95: sign partly hidden | Open | The "B" of the BEDROOM sign is hidden behind the hero's head, which is occlusion, not a frame-edge crop. A camera-only shift (lookAt x .34 to .14) did not fix it and was reverted. Fix needs a staging change (hero path or sign position). |
| Lip sync / IK / motion QA | Not verified | No automated tests or reviewed clips currently prove these capabilities. |
| Public redistribution | Blocked pending rights | Skill, GLB/Sculta files and WAV have no confirmed redistribution grant; see NOTICE.md. |
| GitHub publication | Done | Public repository itzraffe/animated-shorts-engine populated with the public tree. |

No fixes are marked complete unless a patch and test evidence exist.
