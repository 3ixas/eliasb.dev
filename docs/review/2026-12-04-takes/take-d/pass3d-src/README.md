# Take D's 3D Staff pass: source

PROTOTYPE, climb rounds 10 to 12. The live site's 3D Staff pass, copied from the repository at commit `39a8039` (the lanyard files last changed in `b57b6dd`). The site's own files are untouched; everything here is a copy.

## Files copied

| Here | From | State |
|---|---|---|
| `models.ts` | `src/components/parts/lanyard/models.ts` | edited in rounds 11 and 12, marked `PROTOTYPE` |
| `physics.ts` | `src/components/parts/lanyard/physics.ts` | edited in rounds 11 and 12, marked `PROTOTYPE` |
| `strap.ts` | `src/components/parts/lanyard/strap.ts` | unchanged |
| `hanging.ts` | `src/components/parts/lanyard/hanging.ts` | edited in rounds 11 and 12, marked `PROTOTYPE` |
| `scene.ts` | `src/components/parts/lanyard/scene.ts` | edited, marked `PROTOTYPE` (see below) |
| `face.ts` | `src/components/parts/lanyard/face.ts` | edited, marked `PROTOTYPE` (see below) |
| `lanyard.ts` | `src/components/parts/lanyard/lanyard.ts` | reference only: ported by hand to `../pass3d/mount.js` |
| `pass-light.tsx` | `src/components/parts/pass-light.tsx` | reference only (React mount) |
| `staff-pass.tsx` | `src/components/parts/staff-pass.tsx` | reference only (React mount) |
| `fixture/page.tsx`, `fixture/status.tsx` | `src/app/fixtures/lanyard/` | reference only (the site's test fixture) |

three.js is served minified since round 11 (`three.module.min.js`, `three.core.min.js`, made from the copies by `../../r11vendor.mjs` with the terser Next already ships; the unminified copies stay beside them). The textures are not copied; the page loads them from the repo's `public/lanyard/webbing.webp` and `foil.webp` by relative path (`../../../../public/lanyard/`), which also resolves in Elias's `_phone/` mirror. three.js 0.187 is copied from `node_modules/three` into `../vendor/three/` (`three.module.js`, `three.core.js`, `LICENSE`, and the two addons the scene uses), found through the page's import map.

## Edits

`edits.diff` is the whole difference from the site's files (`strap.ts` is still unchanged).

Round 10:

- `scene.ts`: `mountLanyard` takes three more options: `arrive` (false holds back the site's arrival swing, so the prototype's load assembly can cue it), `onRelease` (how far a held card was dragged, in screen px, for the pull cord), and `onControl` (hands over `drop`, `swing` and `reprint`, for the load assembly and the pins).
- `face.ts`: the print's off-screen clone goes inside the pass's own parent (so it takes the prototype's page styles), and after painting the card the pins (Take D's all-seven discovery) are painted onto the band, so they are part of the 3D card.

Round 11 (the object; see `../../shots/climb/r11/NOTES.md`):

- `physics.ts`: the card can be turned over and settles on either face (`turn`, `facing`), glance at its back once (`peek`), take a nudge (`nudge`), give as the cord clicks (`click`) and as it lands (`catchAt`); after a while still it is damped harder, so the loop can sleep (`asleep`). The strap stretches less (resistance before the give).
- `models.ts`: the back's lid is mapped so its print reads the right way round; `FACE_Z`; a brass clutch for the pins.
- `hanging.ts`: the face is a laminate (clearcoat over a low-specular print); the back is printed (`Print.back`); the pins are raised enamel pins with brass rims on the face and clutches on the back.
- `face.ts`: the print is laid out with the site's own pass layout (band lines, holo, em sizes), and the back is painted from real content: the BNP Paribas strip, a tick per month from the pass's start date to now, and the seven discoveries' sockets.
- `scene.ts`: one `Look` for the light and finish; a studio environment of soft-edged lights instead of the RoomEnvironment; the shadow cast from its own unlit light onto a wall behind any turn, softening as the card swings out; a pool of light behind the card in the dark; the focus ring traced round the card; the strap as a handle; touch that tells a pull or a sideways flick from a swipe; the pull cord's click; the reader's scroll and a passing mouse; the held card lifted over the next section; `Control` gains `turn`, `facing`, `ring`, `pose` and `awake`.

Round 12 (a tap turns the pass; see `../../shots/climb/r12/NOTES.md`):

- `physics.ts`: a tap's turn is timed (`TURN_TIME` 0.56 s): the hand's path eases out from the press and the card follows it on a spring, so it swings about 12° past and settles; a second turn mid-way reverses from where the card is. A card can start on its back (`facing`). Let go after a pull, the strap takes its length back quickly (`RECOIL`), throwing the card up a little before it catches.
- `models.ts`: the pins' clutches are smaller, thinner butterfly clutches with their wings showing.
- `hanging.ts`: the face is plain laminate; the hologram is a disc of its own (foil, film and roughness maps only over the disc); the strap's spread is 6°; a card can be laid out on its back.
- `face.ts`: the hologram's maps (`Holo`) replace the face's surface and foil maps; the back is painted from the page's own back (`.pass-3d__back .pk`, drawn by take.js), element by element; a soft shadow under the slot.
- `scene.ts`: a press that does not move and lets go within 650 ms is a tap (`onTap`); a mouse takes hold once it moves past 8 px, a touch past 10 px only sideways or as a deliberate pull down, so a vertical swipe scrolls (the 250 ms touch hold is gone); a press inside the card's resting box counts as on the card even when it is edge-on; no nudge when a touch lands on the strap; the canvas reaches above the stage by its `--rise`; the shadow is cast and caught only round the card (256 px map, 16 samples) and follows it; the dark pool is capped by the canvas; `Control.angle` for the captures. No link: the pass is a button (mount.js).

## Build

```sh
export PATH=/usr/local/bin:$PATH
node docs/review/2026-12-04-takes/take-d/pass3d-src/build.mjs
```

It runs the repo's own TypeScript (`node_modules/.bin/tsc`, with `tsconfig.json` here) into `../pass3d/` as plain ES modules, then adds `.js` to their relative imports. Nothing is installed and no bundler runs. `../pass3d/mount.js` is written by hand and is not touched by the build.
