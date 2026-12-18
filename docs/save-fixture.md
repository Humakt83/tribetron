# Save-file compatibility fixture

`spec/fixtures/save-v1.json` is a save written by the real `SaveGame.save` (`app/js/services/saveload.js`) from the built `dist/bundle.js`. It was not written by hand.

## Format

A save is two strings in `localStorage`:

| Key | Content |
| --- | --- |
| `tribetronSave.player` | `JSON.stringify(player)` with a replacer that drops any object already seen (this removes the circular `robot.team` link) |
| `tribetronSave.campaign` | `JSON.stringify(campaign)`: `scenarios` array and `currentScenario` |

`LoadGame.load` only reads `name`, `money`, `level`, `team.name`, and for each of `team.robots` the `typeName` and `currentHealth`, plus `scenarios` and `currentScenario` from the campaign. The fixture keeps the full captured shape so it also catches format changes.

The fixture JSON file holds `_comment` and the two keys above. The values are the exact strings that `SaveGame.save` put into `localStorage`.

## What it contains

Player `Fixture`, team `Fixtures`, 57 money, level 4, roster hunter (health 10), medic (health 3), totter (health 5). Campaign built from the real `app/res/campaign.json` (42 scenarios), advanced 6 times to `conquest0` (index 6).

## How it was captured

`tools/capture-save-fixture.js` is a karma config that runs `tools/capture-save-spec.js` in headless Chrome against `dist/bundle.js`. The spec creates the player with `Player.createPlayer`, `levelUp` and `Robot.createRobotUsingTypeName`, sets the health values, creates the campaign with `Campaign.createCampaign` from the real `campaign.json`, advances it, calls the real `SaveGame.save`, and POSTs the two `localStorage` strings to a small karma middleware that writes the JSON file.

To regenerate it:

```sh
node tools/build-bundle.js
npx karma start tools/capture-save-fixture.js
```

The player is built through the services rather than played through the UI, because a UI session cannot be driven headlessly here (see `docs/smoke-checklist.md`). The strings are still produced by the unmodified `SaveGame.save`. Regenerate the fixture only on purpose: it pins the format for the migration.

## How it is used

`spec/savefixturespec.js` reads the file (served by karma through the `spec/fixtures/*.json` pattern in `karma.conf.js`), puts the two strings into `localStorage`, calls `LoadGame.load` and checks the restored player, roster health, campaign and the `/game?loaded=1` route. `tools/smoke-spec.js` also loads this save through the Load Game button to reach each campaign scenario.

Captured with Angular 1.8.3 in the bundle. The output does not depend on the Angular version (it is `JSON.stringify` output), and the specs also pass with Angular 1.3.20.

## Schema version (new build)

The Svelte/TypeScript build (`src/lib/saveload.ts`) keeps the two `localStorage` keys unchanged and embeds a top-level `saveVersion` field (currently `2`, `CURRENT_SAVE_VERSION`) in both JSON payloads. A save without the field is version 1, the format of this fixture. `load()` validates both payloads with zod (`savedPlayerSchema`, `savedCampaignSchema` in `src/lib/schemas.ts`, extra legacy fields are ignored), accepts versions 1 and 2, and throws an `Error` for newer versions, corrupt JSON, missing keys or wrong shapes.

`src/lib/saveload.test.ts` loads `spec/fixtures/save-v1.json` through `load()` and checks the player, roster health and campaign position, and also covers the save/load round trip, the saved keys and version, and the error cases.
