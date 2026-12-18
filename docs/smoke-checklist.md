# Manual smoke checklist (AngularJS build)

**Status: partly executed.** The checklist was written from the routes in `app/js/tribetron.js`, the partials in `app/partials/` and the controllers in `app/js/controllers/`. A headless subset was then executed with `npm run test:smoke` (`tools/smoke-spec.js`, 11 checks, all passing, on AngularJS 1.3.20, see below). Everything not named under "Executed headlessly" in a section is **manual only and has not been run**. The Pass/Fail boxes are left unchecked for a human to fill in: the headless run is not a substitute for them.

## What the headless run does

`tools/smoke-spec.js` loads the built app (`dist/index.html`) in an iframe in headless Chrome and drives it through real DOM clicks. Scenarios beyond the first are reached by installing the captured save `spec/fixtures/save-v1.json` (with `currentScenario` changed) and pressing the real Load Game button. A check also fails if AngularJS reports an exception through `$log.error`.

Limits:
- No CSS (`bootstrap.css`, `tribetron.css`) was loaded. `node-sass` does not build here, so layout, visuals and animations were not looked at. Elements are found by structure and text.
- The app calls `$http(...).success(...)`, which AngularJS 1.6 removed. With the 1.8.3 that `npm install` resolves to (`^1.3.13` in `package.json`), the `/game` screen throws `TypeError: ... .success is not a function` and renders raw `{{ }}` placeholders. The smoke run therefore used AngularJS 1.3.20 (`npm install --no-save angular@1.3.20 angular-animate@1.3.20 angular-route@1.3.20 angular-mocks@1.3.20`), the version the app was written for. This is also why the baseline must pin Angular 1.3.x.
- Battles, venture, conquest and chess were opened and rendered but not played. Pairs was opened and skipped. No sound, no video, no keyboard input.

## Setup

1. Install dependencies with Angular 1.3.x (see above), then `npx gulp serve` (or build the bundle and serve `app/`). The headless run is `npm run test:smoke`.
2. Open the app in a fresh browser profile, with the developer console open.
3. Clear `localStorage` for the origin before starting.

General rule for every item: **no errors in the browser console, no blank partials, and no stuck loading state.** Record the browser and build (git commit) used.

Tester: ________  Date: ________  Commit: ________  Browser: ________

## 1. Main menu (`/`, `MainController`)

Steps:
1. Load the app root.
2. Check the four buttons: New Campaign, New Rumble, Load Game, Help.
3. Click Help, read the dialog, close it.
4. Click the battle image once (tutorial video).

Expected:
- All four buttons show. Load Game is disabled when `localStorage` has no `tribetronSave.player`.
- Help opens a modal and `ok` closes it.
- Clicking the image embeds the YouTube iframe and hides the image. (Needs internet. Mark N/A if offline.)
- Unknown URLs such as `#/nonsense` redirect to `/`.

Executed headlessly (passed): four buttons present; Load Game disabled with empty `localStorage`; Help opens a modal; `/nonsense` redirects to `/`; New Campaign dialog defaults to `Thunder` / `Superions` and Continue goes to `/game` showing the first scenario with a Travel button.
Manual only: closing the Help modal with `ok`, the tutorial video (needs internet).

- [ ] Pass  - [ ] Fail  Notes:

## 2. Campaign battle (`/game`, `/shop`, `/battle`, `/custombattle`)

Steps:
1. Click New Campaign. The player dialog defaults to name `Thunder` and team `Superions`. Click the continue button.
2. The first scenario (`HereItBegins`) is a venture. Complete it per section 6, then click Continue Campaign. The next scenario is `level0`, a plain battle.
3. On `/game` check the player panel (name, team, money, level) and the "Next battle" panel (opponent team, roster, reward, Shop button).
4. Click Shop (see section 9), buy bots until the roster is full, click To Battle.
5. On `/battle`, place bots on the map, click Play, watch the battle to the end. Use the speed buttons.
6. Win: click Continue Campaign. Lose: click Continue to Main Menu.
7. Later in the campaign reach a scenario with `"type": "battle"` (for example `Watchout`, `BehindWall`, `Bombs`, `Combs`, `Hackers`, `Final`). These route to `/custombattle`. Play one, using an ability from the ability bar if available at your level.

Expected:
- Battle runs turn by turn, health bars drop, destroyed bots show the broken marker, the battle log updates.
- Winning adds the reward to money and moves to the next scenario. A level-up dialog appears on scenarios with `levelup` set, and player level and avatar stats increase.
- Losing returns to the main menu and the campaign is reset.
- Opening `/battle` or `/game` directly with no player redirects to `/`.

Executed headlessly (passed): `/battle` and `/game` without a player redirect to `/`; from a loaded `level0` save, Shop opens, To Battle is disabled while the roster is short, enabled after buying a bot, and To Battle opens `/battle` with a map.
Manual only: placing bots, playing a battle to the end, win and loss outcomes, reward and level-up dialog, speed buttons, ability bar.

- [ ] Pass  - [ ] Fail  Notes:

## 3. Rumble (`/rumble`, `RumbleController`)

Steps:
1. From the main menu click New Rumble.
2. Click Show Map Options. Change width, height, bots per team, traps and random walls with the number pickers. Try values outside the limits (width 5 to 15, bots per team 1 to 20).
3. Click New Game, then Play. Pause with the same button, use next turn and full turn if shown, and change speed.
4. Let the rumble finish.

Expected:
- Map renders with the chosen size, two teams, traps and random walls.
- Invalid settings show a red message and do not start a game.
- Rumble ends with a win message naming the winner or a tie, and New Game starts a fresh one.

Executed headlessly (passed): `/rumble` opens, New Game draws a map with two teams, Full turn advances the round counter, Show Map Options reveals the five number pickers.
Manual only: changing map settings, out-of-range values and the red message, Play/pause, game over message, starting a second game.

- [ ] Pass  - [ ] Fail  Notes:

## 4. Custom battle (`/custombattle`, `CustomBattleController`)

Steps:
1. In a campaign, advance to a scenario with `"type": "battle"` (see section 2, step 7). `/game` shows the opponent roster for it.
2. Go to the shop, fill the roster, click To Battle. The route must be `/custombattle`, not `/battle`.
3. Check that the scenario layout (walls, preplaced objects) matches the scenario file in `app/res/`.
4. Play to the end, then Continue Campaign.

Expected:
- Preset map with predefined walls, traps and enemy bots. Player bots are placed by clicking free areas.
- Win and loss behave as in section 2.

Executed headlessly (passed): from a loaded `Watchout` save, Shop, buy bots up to 6, To Battle opens `/custombattle` with a map.
Manual only: walls and preplaced objects matching `app/res/`, placing bots, playing to the end, Continue Campaign.

- [ ] Pass  - [ ] Fail  Notes:

## 5. Pairs (`/pairs`, `PairsController`)

Steps:
1. Reach a scenario with `"type": "pairs"` (first one is `pairs`, third in the campaign). `/game` shows reward and a Memory Challenge button.
2. Click Memory Challenge. Flip cards, matching pairs.
3. Test Skip once (in another run) and win once.

Expected:
- Cards flip and stay face up when matched, flip back when not.
- Winning adds the reward to money and returns to `/game` with the next scenario. Skip returns to `/game` without a reward.

Executed headlessly (passed): from a loaded `pairs` save, Memory Challenge opens `/pairs` with cards, one card click, Skip returns to `/game`.
Manual only: matching and mismatching flips, winning and the reward.

- [ ] Pass  - [ ] Fail  Notes:

## 6. Venture (`/venture`, `VentureController`)

Steps:
1. Reach a scenario with `"type": "venture"` (the first campaign scenario `HereItBegins` is one). `/game` shows the story text and a Travel button.
2. Click Travel.
3. Move with the arrow keys and with mouse clicks on adjacent areas. Walk into a mine, an enemy, a wall, and money.
4. Reach the exit, then click Continue Campaign. In another run, die and click back to the main menu.

Expected:
- Player moves one area at a time, walls block, enemies move after the player, messages appear for events.
- Reaching the goal completes the scenario and continues the campaign. Death returns to the main menu.

Executed headlessly (passed): from a loaded `HereItBegins` save, Travel opens `/venture` with a map.
Manual only: moving (keys and clicks), mines, enemies, walls, money, reaching the exit, dying.

- [ ] Pass  - [ ] Fail  Notes:

## 7. Conquest (`/conquest`, `ConquestController`)

Steps:
1. Reach a scenario with `"type": "conquest"` (`conquest0`, `conquest1`, `conquest2`). `/game` shows a Conquest button.
2. Click Conquest, select pieces and play against the computer.
3. Test Skip once. Complete it once and click Continue.

Expected:
- Board renders and pieces can be selected and moved by the rules of the mode.
- Win adds the reward and returns to `/game`. Skip returns without reward.

Executed headlessly (passed): from a loaded `conquest0` save, Conquest opens `/conquest` with a board, Skip returns to `/game`.
Manual only: selecting and moving pieces, computer replies, winning and the reward.

- [ ] Pass  - [ ] Fail  Notes:

## 8. Chess (`/chess`, `ChessController`)

Steps:
1. Reach a scenario with `"type": "chess"` (`chess0`, `chess1`). `/game` shows a Chess button.
2. Click Chess. If the computer plays white (`aiOnBlack` false) it moves first.
3. Select a piece, check that legal moves are highlighted, move it, and wait for the computer reply (expect a pause while it searches at depth 3).
4. Play until game over, or use Skip in another run.

Expected:
- Board shows 8x8 pieces using the bot images. Only legal moves can be made. The computer always replies with a legal move.
- Game over shows one of Checkmate, Stalemate, Insufficient material, Threefold repetition or Move limit reached. On a win, Continue adds the reward.

Executed headlessly (passed): from a loaded `chess0` save, Chess opens `/chess` with an 8x8 board, Skip returns to `/game`.
Manual only: moving pieces, legal move highlighting, computer reply, game over messages, reward. The chess AI itself is covered by `spec/chessaispec.js`.

- [ ] Pass  - [ ] Fail  Notes:

## 9. Shop (`/shop`, `ShopController`)

Steps:
1. From `/game` on a battle scenario click Shop.
2. Tick "Show unavailable" and check that bots above the player level are listed but not buyable.
3. Buy an affordable bot. Check money decreases and the bot appears in the roster.
4. Try to buy past the roster limit and an unaffordable bot.
5. Click a roster bot to open the sell or repair dialog. Sell one, repair a damaged one (damage one first in a battle).
6. Check To Battle is disabled until the roster size equals the required size.

Expected:
- Money and roster update immediately and consistently. Over-limit and too-expensive purchases do nothing in the UI (the controller throws, so a console error is expected for these two cases only).
- Sell refunds money, repair costs money and restores health.

Executed headlessly (passed): shop opens from `/game`, lists bots, buying a bot enables To Battle once the roster size is reached (see sections 2 and 4).
Manual only: Show unavailable, unaffordable and over-limit purchases, sell and repair dialog, money values.

- [ ] Pass  - [ ] Fail  Notes:

## 10. Save and load (`GameController.saveGame`, `LoadGame`, `localStorage`)

Steps:
1. In a campaign with a non-default state (spent money, at least two bots, a damaged bot, level above 1, a few scenarios in) click Save Game on `/game`.
2. In dev tools check `localStorage` has `tribetronSave.player` and `tribetronSave.campaign`.
3. Return to the main menu (reload the page). Load Game is now enabled. Click it.
4. Compare name, team, money, level and roster with step 1. Compare the current scenario.
5. Continue the campaign and play the next scenario.
6. Repeat after advancing past a battle to confirm save overwrites the old one.
7. Reload with the fixture `spec/fixtures/save-v1.json` (see `docs/save-fixture.md`) installed in `localStorage` and load it.

Expected:
- All values match, damaged bots keep their current health, and the same scenario is shown (it is not skipped or repeated).
- The level-up dialog does not show again on the loaded scenario.
- Load Game opens `/game?loaded=1`.

Executed headlessly (passed): Save Game writes `tribetronSave.player` and `tribetronSave.campaign` (name, money, bot health and current scenario checked); after a fresh page load Load Game is enabled; clicking it opens `/game?loaded=1` showing the saved money and level. `spec/savefixturespec.js` and `spec/saveloadspec.js` cover the same code at unit level.
Manual only: a save from a real play session, overwriting an older save, the level-up dialog not reappearing, playing on after loading.

- [ ] Pass  - [ ] Fail  Notes:

## Final result

- [ ] All sections pass. Console free of unexpected errors.
- Failures and notes:
