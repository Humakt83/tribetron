# Phase 0 baseline: existing Jasmine specs

Recorded on the `phase0-safety-net-v2` branch, starting from commit `81987a2` ("Add ico"). Every result below was actually executed in the sandbox.

## Result

The 8 existing spec files (83 specs) run in headless Chromium through a new runner (`karma.chrome.conf.js`) and all pass. FEAT-002 added coverage for the game turn queue, `Campaign`, `SaveGame`/`LoadGame` and the chess AI. FEAT-003 added `spec/savefixturespec.js` (6 specs, see `docs/save-fixture.md`). **134 of 134 specs pass, 0 fail**, both with Angular 1.8.3 (what a fresh `npm install` resolves) and with Angular 1.3.20.

| Spec file | `it` blocks |
| --- | --- |
| spec/abilitiesspec.js | 10 |
| spec/aispec.js | 5 |
| spec/areaspec.js | 7 |
| spec/botspec.js | 38 |
| spec/gamehandlerspec.js | 18 (was 6) |
| spec/lootspec.js | 6 |
| spec/playerspec.js | 4 |
| spec/trapspec.js | 7 |
| spec/campaignspec.js | 11 (new) |
| spec/saveloadspec.js | 10 (new) |
| spec/chessaispec.js | 12 (new) |
| spec/savefixturespec.js | 6 (new) |
| **Total** | **134** (83 before FEAT-002, 128 before FEAT-003) |

Karma output: `Chrome Headless 151.0.7922.10 (Linux 0.0.0): Executed 83 of 83 SUCCESS`, `TOTAL: 83 SUCCESS`.

No existing spec files or app code were changed to get the 83-spec run. The new specs were checked by temporarily breaking `GameState.isOver`, `Campaign.advanceCampaign` and `SaveGame.save` (`localStorage.clear()`); each change made specs fail, and the app files were restored.

## How to reproduce

Run from the repository root with Node 24:

```sh
npm install --ignore-scripts
npm install --no-save --ignore-scripts karma@6.4.4 karma-chrome-launcher@3.2.0 karma-jasmine@1.1.2 jasmine-core@2.99.1
npm run test:chrome
```

`npm run test:chrome` runs two steps:

1. `node tools/build-bundle.js` writes `dist/bundle.js`. It uses the same browserify options as the `bundle` task in `gulpfile.js` (entry `app/js/tribetron.js`, babelify with the `es2015` preset, paths `./node_modules` and `./app/js`). It skips the gulp copy and sass tasks, which the specs do not need.
2. `karma start karma.chrome.conf.js` reuses `karma.conf.js`, so it loads the same files: `dist/bundle.js`, `node_modules/angular-mocks/angular-mocks.js`, and `spec**/*spec.js`. It overrides the browser (headless Chrome with `--no-sandbox --disable-gpu`), the reporter (`progress`), and `singleRun: true`. It also limits `plugins` to `karma-jasmine` and `karma-chrome-launcher`, because the installed `karma-phantomjs-launcher` throws at load time.

### Browser binary

`karma.chrome.conf.js` sets `CHROME_BIN` to the Playwright headless shell at `/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell` when `CHROME_BIN` is unset and that file exists. To use a different Chrome or Chromium, set `CHROME_BIN`.

The full Chromium at `/usr/local/bin/chrome` does not start in this sandbox. It aborts with `chrome_crashpad_handler: --database is required` and dumps core, with or without `--headless`.

## Versions actually used

The repo has no lockfile, so npm resolves the `^` ranges in `package.json` to the newest matching versions. The baseline therefore ran on:

| Package | Version |
| --- | --- |
| Node | 24.24.0 |
| angular, angular-mocks | 1.8.3 (package.json says `^1.3.13`) |
| browserify | 11.2.0 |
| babelify | 7.3.0 |
| jasmine-core | 2.99.1 |
| karma | 6.4.4 |
| karma-jasmine | 1.1.2 |
| karma-chrome-launcher | 3.2.0 |
| Browser | Chrome Headless 151.0.7922.10 |

The specs and the app run on AngularJS 1.8.3 here, not 1.3.x. Anyone comparing this baseline with an older install should keep that in mind.

## Why the legacy toolchain (`npm install && gulp bundle && npm test`) was not used

These were tried and failed:

- **`npm install` on Node 24** fails in the `phantomjs@1.9` install script (`TypeError [ERR_INVALID_ARG_TYPE]: The "path" argument must be of type string` in `phantomjs/install.js`). `npm install --ignore-scripts` succeeds, but then node-sass has no native binding.
- **`gulp bundle` on Node 24** fails with `ReferenceError: primordials is not defined`. gulp 3 pulls in `natives` and an old `graceful-fs`, which do not work on Node 12 or later.
- **`gulp bundle` on Node 10.24.1** gets past gulp, then fails in `gulp-sass` with `Node Sass does not yet support your current environment: Linux 64-bit with Unsupported runtime (64)`. node-sass 3.13.1 has no binary for Node 10.
- **`gulp bundle` on Node 6.17.1** fails before any task runs. With no lockfile, the transitive dependencies resolve to current versions, and those use syntax that Node 6 cannot parse (for example, object spread in `browser-sync/node_modules/chalk/source/index.js`). npm on Node 6 also cannot start in this sandbox, because the environment preloads a proxy bootstrap script that needs a newer Node.
- **`npm test` (`gulp test`)** cannot work here even if the bundle built. `karma.conf.js` launches Firefox, and Firefox is not installed. The PhantomJS alternative does not install either (see above).

`gulpfile.js`, `karma.conf.js`, and the `test` script are unchanged. The legacy path still works for anyone who has an environment that can install it.

## Angular version matters for the app, not for the specs

The app calls `$http(...).success(...)` (for example `Campaign.getScenario(...).success` in `app/js/controllers/gamecontroller.js`). AngularJS 1.6 removed `.success`, so with the 1.8.3 that a fresh install resolves to, the `/game` screen throws and renders unreplaced `{{ }}` placeholders. The unit specs do not reach that code, which is why they pass on both versions. The headless smoke run (`npm run test:smoke`, 11 checks, see `docs/smoke-checklist.md`) passes on Angular 1.3.20 and fails on 1.8.3 for every check that reaches `/game`. Treat Angular 1.3.x as the real baseline for behaviour. Run `npm install --no-save angular@1.3.20 angular-animate@1.3.20 angular-route@1.3.20 angular-mocks@1.3.20` before `npm run test:smoke`.

## Smoke run and fixture tooling

- `npm run test:smoke` builds the bundle, copies the static files into `dist/` (`tools/prepare-smoke-dist.js`) and runs `tools/smoke-spec.js` in headless Chrome. Result: 11 of 11 pass on Angular 1.3.20.
- `tools/capture-save-fixture.js` regenerates `spec/fixtures/save-v1.json` with the real `SaveGame` (see `docs/save-fixture.md`).
- `karma.conf.js` now also serves `spec/fixtures/*.json` (`included: false`), so `spec/savefixturespec.js` can read the captured file.
