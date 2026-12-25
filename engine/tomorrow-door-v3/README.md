# Tomorrow's Door V3 — real 3D rendering test

A 10-second, 9:16 animated proof of concept featuring an original rounded-block character, detailed house exterior, furnished room, hinged door and deep modeled corridor. No Blender, generated video, 2D sprites, or Canvas2D projection.

## Architecture
- Three.js r169 constructs all meshes, 3D hierarchy, materials, cameras and animation in `world.mjs`. The uploaded animated-shorts kit's `pathAt` helper was adapted in `staging.mjs`; its directing and set-detail guidelines informed the rebuild. The character and house are original.
- `export.mjs` exports actual mesh vertices/normals/materials and 300 frame camera/joint transforms into binary geometry and a frame manifest.
- `render.py` renders directly through native EGL/OpenGL ES 3.2. It uses vertex and fragment shaders, a depth buffer, shadow textures with PCF, material-specific procedural detail and true perspective. The environment's renderer is Mesa llvmpipe (software OpenGL); there is no Canvas2D projection and no Blender. The installed Chromium launcher lacked its executable, so direct Three.js WebGL video rendering was not available.
- `build_player.py` creates a single self-contained HTML file containing the Three.js WebGLRenderer viewer with play, seek, and orbit inspection. Its browser runtime was not executed in this environment because Chromium is incomplete. Browser-rendered lighting is not identical to the native export.
- `audio.py` generates original foley and music-like tones. No narration was used in this 10-second visual test.

## Reproduce native MP4
Requires Node.js, Python with numpy/scipy/Pillow, FFmpeg, EGL + GLESv2 with OpenGL ES 3 support. From the source folder:
```
node export.mjs
python audio.py
python render.py --test
python render.py
python build_player.py
```
Full output is native 1080 x 1920, 30 FPS, 10 seconds, H.264 and AAC. The software renderer can take several minutes. The browser viewer requires an actual WebGL2-capable browser. Open the standalone HTML to play or orbit; no network asset requests.

## Scope / limitations
This is a short visual test, not a complete narrated YouTube Short, not a complete multi-room house interior, and not a production-level character animation system. Some motion uses approximate keyframe/gait animation, not full foot-lock inverse kinematics. Native lighting uses directional and hemisphere-style lighting, shadow maps and procedural materials, not full global illumination or physically accurate ray tracing. The source starts from the user's Three.js package and kit guidance; the original external kit face/head assets are not used.
