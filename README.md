# Lulu's Little Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fll-123/lulus-garden-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fll-123/lulus-garden-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original arcade gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

Capybara Lulu tends her garden through a 7-day spring season: plant seeds,
water them with the can in her paw, pull the weeds that stall your crops, and
harvest before the season ends.

## How to play

- **Move:** arrow keys or WASD (or the mouse).
- **Act on a plot:** Space, or click a plot. The smart action does the right
  thing: clear a weed, harvest a ready crop, water a thirsty one, or plant a
  seed in an empty bed.
- **Pick a seed:** `1` carrot (+10, fast), `2` tomato (+25), `3` sunflower
  (+35), `4` pumpkin (+50, slow, and a harvested pumpkin gives a seed back).
- **P** pauses, **R** restarts.

Crops only grow while their soil is wet, so keep watering — except on the
season's one rainy day, when the rain waters every bed for free. Harvesting crops
in quick succession builds a combo bonus. Weeds creep in overnight — clear
them for +2. A new day brings fresh seeds and a new spot on the season
calendar. After day 7 the season ends and your final score is shown.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network
requests, all art drawn in canvas code and all sounds synthesised with
WebAudio.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
