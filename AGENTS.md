# Agent guidance

- Read `PROGRESS.md`, `NOTICE.md`, and `docs/ARCHITECTURE.md` before changing code.
- Do not publish `assets/` or `skills/roblox-episode/` until their owners' redistribution rights and licenses are confirmed. Their current status is documented in `NOTICE.md`.
- Preserve third-party notices in `engine/tomorrow-door-v3/vendor/`.
- Do not describe the Blender and Three.js paths as integrated; they are separate implementations.
- Run `python -m unittest discover -s tests -v`, JavaScript syntax checks, Python compilation, and JSON checks after edits.
- A successful export is not a successful render. Report renderer prerequisites and observed failures precisely.
- Never fabricate visual review, releases, contributors, adoption, or test results.
