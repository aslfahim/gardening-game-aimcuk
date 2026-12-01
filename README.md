[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Terrace Tides — a rooftop vertical garden game

Built for the make.fun bounty **[Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200)**.

A complete gardening game that plays offline in a desktop browser from static
files (`game/index.html`). No network requests, no libraries — all art is
drawn on canvas and all sound is synthesized with WebAudio.

## The game

You run a rooftop terrace garden across 28 days and 4 seasons. Three
terraces of planter beds grow lettuce, basil, cherry tomatoes, chillies and
strawberries — each on its own schedule, each season crowning one crop with
faster growth and a better sale price.

- **Plant** seeds from your seed inventory (keys 1–5, click a seed to select,
  click again to buy more).
- **Water** with the watering can in hand (W), or let the drip lines sip the
  water tank automatically each day.
- **Mind the tank**: rain refills it for free, tap water costs coins, and an
  empty tank means thirsty beds.
- **Harvest** mature crops, sell them from the harvest basket, and buy more
  seeds and water.
- **The season calendar** in the HUD shows all 7 days of the current season;
  ending a day grows watered crops, ending a season reports its totals, and
  day 28 ends with the Harvest Festival and your final score.

## Controls

- Mouse: click beds to plant / water / harvest, click panels and buttons
- `1–5` pick a seed · `W` watering can · `C` refill can from tank · `B` buy seed
- `Space` / `Enter` end the day · `P` pause · `R` restart

## Files

- `game/index.html` — the page
- `game/src/main.js` — entry point and game loop
- `game/src/state.js` — game state (coins, calendar, tank, beds, inventories)
- `game/src/crops.js` — crops, seasons and the economy
- `game/src/actions.js` — planting, watering, harvesting, day/season flow
- `game/src/render.js` — the renderer (HUD, panels, terraces, overlays)
- `game/src/sprites.js` — original canvas-drawn sprites
- `game/src/input.js` — mouse and keyboard input
- `game/src/layout.js` — playfield geometry
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — `?shot=` staging for screenshots
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Run it

```sh
# serve game/ and open http://localhost:8080
node -e "require('node:http')" # placeholder — use any static server, e.g.:
python3 -m http.server 8080 --directory game
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
