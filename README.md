# makefun-spot-diff-20261215-v3

![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Zikri167/makefun-spot-diff-20261215-v3/rank.svg)
![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Zikri167/makefun-spot-diff-20261215-v3/reward.svg)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## Doublelight Atelier — Spot the Difference

Two pictures. One of them is lying. Hunt **68 planted changes**
across **six hand-painted procedural scenes** — a dawn harbour, a
lantern night market, a leafy glasshouse, an observatory under the
aurora, a lamplit old library and a candy factory floor. Every scene
is dense with foreground, midground and background: reflections,
steam, fireflies, rain, falling snow, film grain and a cast of
little townsfolk, cats and birds. The changes are fair but sneaky —
counts, patterns, directions, shapes and character details, not
just loud colour swaps — and the hunt gets harder scene by scene,
from 10 changes to a final 14.

Found changes get a numbered pink ring on both pictures with a
particle burst, and the giant counter always shows how many remain.

## How to play

- Click a change in either picture to ring it on both.
- Or aim the reticle with the arrow keys and press Enter or Space.
  Tab switches the reticle between the two pictures.
- **H** asks for a tiered hint: first a glowing quarter, then a
  dashed ring, then the exact spot — each tier costs more, with a
  cooldown. Ask again to escalate the same hint.
- **Z** raises a small magnifying lens (×2.2) that follows your
  mouse without swallowing the picture.
- **D** cycles difficulty (Relaxed / Classic / Expert): time, miss
  penalty and point multiplier all change.
- **P** pauses, **M** mutes, **R** restarts the scene, **1–6** jump
  between unlocked scenes, **N** takes the next scene after a win.
- Clearing a scene unlocks the next. Streaks pay combo points,
  leftover time banks a bonus, a wrong click costs seconds and
  breaks your streak, and clearing all six makes you a Doublelight
  Master. All music and sound is synthesized live with WebAudio —
  each scene hums in its own key.

## Run it

Serve the game folder with any static server, or use the bundled one:

    node serve.ts

then open http://localhost:8080 in a desktop browser. The game is
fully offline: no network requests, no external assets — all art is
drawn in code and all sound is WebAudio synth.

To rebuild the hand-in output (game/, screenshots/, dossier.json):

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

## Layout

- `main.ts` — hand-in program (Node 22, standard library only)
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `game/` — the static game (index.html + src modules, one job each:
  a shared painter's kit, six scene painters, a scene registry, an
  audio synth, and the game state/HUD/input)
- `screenshots/` — real renders of the game, cover first
- `serve.ts`, `shots.json` — local play and screenshot recipes
