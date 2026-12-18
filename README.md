# Tribetron

![alt tag](https://raw.githubusercontent.com/Humakt83/Portal/master/img/Tribetron.png)

Pick a rumble and watch as tribes of bots battle against each other or enlist your own team in campaign mode 
and survive all the challenges.

## Tech stack

Vite, Svelte 5 and TypeScript (strict), as a plain SPA. Tests run on Vitest, linting uses ESLint with typescript-eslint, and styles are compiled from `src/tribetron.sass` with `sass`.

## Commands

- `npm run dev`: start the dev server
- `npm run build`: production build into `dist/`
- `npm run preview`: serve the built `dist/`
- `npm run typecheck`: svelte-check and tsc
- `npm run lint`: ESLint
- `npm test`: Vitest

Static assets (images, level JSON, music) live in `public/`.

## Legacy code

The original AngularJS 1.x game is kept in `app/` (`js`, `partials`, `index.html`) and `spec/` as reference for the port to Svelte. It is no longer built, type checked, linted or tested. The notes in `docs/` from Phase 0 refer to the removed gulp/karma tooling.

## Architecture decisions

- [ADR 0001: State and reactivity](docs/adr/0001-state-and-reactivity.md)
