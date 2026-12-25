# Architecture

## One included path, one excluded path

1. Three.js path (`engine/tomorrow-door-v3`). `world.mjs` builds meshes, materials, cameras and joint hierarchy. `staging.mjs` holds path and timing helpers. `export.mjs` writes mesh vertices, normals and materials plus per-frame camera and joint transforms to binary files and a frame manifest. `render.py` draws those files through native EGL/OpenGL ES with shadow mapping. `build_player.py` writes a standalone HTML viewer. `audio.py` produces the sound.wav bed.
2. Blender path: not included in this repository (licence pending; see NOTICE.md).

## Data flow
scene source -> export manifest and binaries -> render frames -> postprocess -> mux with audio.

## Known gaps
- No scene schema yet, and no cache keyed by input hashes.
- No automated pose, camera or lip-sync tests.
- The two renderers are not unified.
