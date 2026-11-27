# Gobble Run — The Great Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Hoshine-yosa/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Hoshine-yosa/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

You are the turkey. Thanksgiving dinner is in one hour. Outrun the farmer,
dodge the oven and the carving knife, hide in the haystacks, grab the corn —
and reach the woods, 1500 m away. A complete original 2D canvas game for
[make.fun's turkey escape game competition](https://make.fun/c/turkey-run-game-01):
title screen, a run with HUD (score, distance, lives, farmer proximity),
three stages (Farmyard → Barn → Kitchen), and escaped / caught end screens
with restart. No libraries, no network requests, no assets — all art is
drawn in code and all sound is synthesized with WebAudio.

## Play

Serve `game/` with any static server and open `game/index.html`, or run
`node serve.ts` if present. Keyboard and mouse:

| Key | Action |
| --- | --- |
| Space / ↑ / Click | Jump |
| ↓ (near hay) | Hide in the haystack — the farmer loses your trail |
| Shift | Dash (2.2 s cooldown) |
| P | Pause · M mute · R restart after the run ends |

Corn distracts the farmer (he stops to peck); stumbling lets him close in.
If he reaches you, you lose a life — three lives, then dinner is served.

## Structure

- `game/index.html` — page shell and canvas
- `game/src/config.js` — tuning numbers, stages, seeded RNG
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects (WebAudio)
- `game/src/world.js` — the run: turkey physics, farmer chase AI, hazards, corn
- `game/src/render.js` — all canvas art, HUD, title and end screens
- `game/src/main.js` — state machine, loop, and the `?shot=` scenes
- `main.ts` — hand-in program: copies `game/` + `screenshots/` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`

Screenshots are real renders of the game's own code: `?shot=start`,
`?shot=play`, `?shot=end` (see `shots.json`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
