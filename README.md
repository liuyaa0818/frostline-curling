# Frostline Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/liuyaa0818/frostline-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/liuyaa0818/frostline-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A complete top-down curling game for desktop Chrome: four ends against a
rival skip, six stones per team per end, hammer and last-stone advantage,
draws, guards and take-outs, curl that grows as a stone slows, and sweeping
that visibly straightens and extends the line. Original art, names and
synthesised rink audio; no network requests, no build step, no libraries.

## Play

Serve the game folder with any static server and open it:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- Mouse aims, hold mouse (or SPACE) to charge the weight, release to deliver.
- Q / E sets the curl direction; arrow keys fine-tune the line.
- While your stone slides, hold mouse or SPACE to sweep.
- Closest stone to the button scores; the hammer passes to the team that
  did not score. Click or press R for a rematch.

## Layout

- `game/src/config.js` — sheet geometry, teams, physics constants
- `game/src/physics.js` — sliding, curl, sweeping, collisions, scoring
- `game/src/ai.js` — the rival skip plans shots by simulating candidates
- `game/src/render.js` — ice, house, stones, brush trails, scoreboard
- `game/src/audio.js` — WebAudio rumble, clack and broom swish
- `game/src/main.js` — match flow, input, deterministic screenshot scenes
- `main.ts` — hands `game/` and `screenshots/` to the grader with the
  vendored make.fun dossier library (`vendor/makefun-game.ts`, unchanged)

## Run the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for the make.fun bounty: https://make.fun/bounty/best-curling-game-20261228-2125

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
