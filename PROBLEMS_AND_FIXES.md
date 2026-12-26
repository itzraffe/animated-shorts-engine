# Problems and fixes register

| Area | Current status | Evidence / next action |
|---|---|---|
| Three.js export pipeline | Verified for the current sample | Export produced a 300-frame manifest and geometry binary (218,160 vertices; 55 dynamic meshes). Re-run checks after changes. |
| Native renderer | Full sample render published | v0.1.0 release contains a 10-second, 1080×1920, 30 fps, 300-frame H.264 render. Reproduce and review after renderer changes. |
| BEDROOM sign visibility | Open visual issue | The sign is partly occluded by the hero in one shot. A camera-only adjustment did not resolve it and was reverted; investigate staging or sign placement. |
| Scene schema | Not implemented | Define and validate a documented scene schema before claiming schema-driven support. |
| Deterministic render cache | Not implemented | No cache keyed by input hashes is currently provided. |
| Pose / camera / lip-sync QA | Not verified by automated tests | Add focused regression tests and document what they measure. |
| Blender skill and character assets | Not included | Redistribution rights for the skill, GLB / Sculta files are unconfirmed. Do not publish them without permission. |
| Generated audio | Not included | The generated WAV is not committed; confirm rights and document provenance before redistribution. |
| CI visual coverage | Not provided | CI checks syntax, compilation, JSON validity and offline integrity. It does not render or assess visual quality. |

A status changes to “fixed” only when a patch exists and the relevant check or visual review provides evidence.
