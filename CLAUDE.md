# Notes for Claude

- Browser game, no build step and no dependencies. `npm run dev` serves it; `npm run build` inlines everything into `dist/`.
- `js/*.js` are classic scripts sharing one global scope. Load order in `index.html` matters.
- Simulation (`match.js`) is 2D: pitch 110x68 m at 18.9 units/m (`PW`x`PH`), team 0 (the user) always attacks +x. Fixed step `DT`. 3D maps x -> X-HX, y -> Z-HY, z -> up.
- `G` is the match state. `G.state`: kickoff, play, dead (whistle), set (ball placed, waiting for the kick), goal, replay, half, end. `newMatch({..., auto:true})` runs AI vs AI. `G.on[t]` = players still on the pitch (red cards leave it); use `act(t)`, not `G.pl[t]`, when looping.
- Ball flight is one function, `fly(s,h)`, shared by the ball, `meet()` and the keeper's `predict()`. Change physics only there.
- `pass`/`shoot`/`kickDir` first call `strike()` (short backswing, `p.kw`), then rerun with `now` to release the ball. A pass sets `ball.to`; that receiver goes to the ball by itself.
- Formation indices: 0 GK, 1 RB, 2-3 CB, 4 LB, 5 DM, 6-7 CM, 8 RW, 9 LW, 10 ST.
- `G.leg` = the single controlled player in legend mode (`legend.js`). It reuses the league code through `LGM`/`saveLG()`; saves are separate.
- Input: `inp.<action>Hit/Held/Rel` for pass, thru, lob, shoot, sw. Keyboard, touch and gamepad all go through `act_()`. Stick direction is relative to the camera (`CF`).
- Stadium (`amman.js`) is built at 12.4 units/m, then everything it adds to the scene is moved into `world`, scaled by `WS`. Grass and lines (`grass.js`) are computed in the shader at real scale. `sectors()` splits crowds/seats/buildings so off-screen parts are culled; `rigView()` culls players and picks their LOD.
- `look.js`: HDR target + bloom + colour grade (`draw()` replaces `gl.render`), `daylight(night)` sets all lights/fog, `crowdShots()` renders the crowd and staff sprites from the player mesh. At night the shadow map is off; each player has 4 flattened copies (`r.sh`, stencil) as floodlight shadows. By day it is one shadow map.
- `dribble()` moves an owned ball (`b.L` lead, `b.da` angle); `steer()` limits acceleration and sets `p.trn` while turning back.
- Player mesh is `body-data.js` (MakeHuman, CC0). Motion is `moves-data.js` (CMU mocap): upper body plays the clip, legs follow the recorded foot path through IK stretched to the real speed, so feet don't slide. `strideL(v)` must match the clips' stride.
- `?q=high` locks graphics quality; otherwise `quality()` steps it down on slow devices and back up when they recover (`KQ`, `setQ_`). A steady 30 fps cap is detected and keeps full quality. `size()` supersamples on 1x screens.
- UI text is Jordanian Arabic, RTL. No club crests and no real player likenesses.
- `vendor/three.bundle.js` is built from `vendor/three-entry.js`: `npx esbuild vendor/three-entry.js --bundle --minify --format=iife --outfile=vendor/three.bundle.js` (needs `three` installed).
