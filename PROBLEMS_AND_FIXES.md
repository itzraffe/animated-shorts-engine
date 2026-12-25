# Problems and fixes register

| Area | Observed status | Evidence / next action |
|---|---|---|
| Recovered engine integration | Not integrated | Only the Three.js path is in this repository; the Blender path is excluded pending licence. |
| Export pipeline | Verified | `node export.mjs` emitted 300-frame manifest and geometry binary. |
| Native renderer startup | Blocked by environment | `python render.py --test` fails loading `libGLESv2.so.2`; install the GLES runtime, rerun, inspect all frames. |
| Blender skill | Not included | Licence pending (see NOTICE.md). Not rendered in this environment. |
| Scene schema / deterministic cache | Not implemented | Architecture doc lists these as gaps; do not imply schema or hash cache exists. |
| Lip sync / IK / motion QA | Not verified | No automated tests or reviewed clips currently prove these capabilities. |
| Public redistribution | Blocked pending rights | Skill, GLB/Sculta files and WAV have no confirmed redistribution grant; see NOTICE.md. |
| GitHub publication | Done | Public repository itzraffe/animated-shorts-engine populated with the public tree. |

No fixes are marked complete unless a patch and test evidence exist.
