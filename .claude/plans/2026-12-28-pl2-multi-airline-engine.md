# Pilot Life 2: multi-airline engine, step 1 (Air Frousse only, no visible change)

Branch `pl2-multi-airline-engine`. Proof of invisibility: tests, lint, `sim.js --check` on default and seeds pub1..pub3, and a byte-diff of `dump-text.js` before and after.

## Types and signatures
- `content/cast.js`: a cast entry gains optional `bases: string[]` (base ids; absent = every base), like `levels`.
- `content/setup.js`: `bases: Base[]` where `Base = { id, name, sister, blurb, ...slots }`; extra string fields are the per-base text slots (step 7). `base` stays the default id.
- `rules.js`
  - `castFor(content, role, level, base) -> CastEntry[]` filters on `bases` too.
  - `COND.base = { fixed: true, test: (s, ids) => ids.includes(s.base), text, check: known("base") }`; `ref.base` in lint.
  - `SLOTS` gains one slot per per-base text field (reads `baseOf(s, c)[field]`).
- `engine.js`: `newGame(seed, { absurdity, mode, base })`, `base` defaults to `setup.base`, unknown base throws `illegal:`. `bindCast` passes `s.base`. `act(next)` carries `base`. The rng key is unchanged, so Air Frousse seeds play the same.
- `view.js`: setup screen carries `base: { bases: [{id,name}], current }` only when more than one base exists.
- `ui.js`: `parseBase(x)` (unknown or missing -> default), `G.base`, `load(seed, abs, mode, base, ...)`, a BASE picker on the first setup screen (hidden with one base), `&base=` in replay and `?seed=` links, `base` in the save. Old links and saves lack it and default.
- `lint.js`: per base, every role filled at every level it is needed (`checkCast`, `checkCoverage` loop bases); `when.base` ids checked by `COND.base.check`; cast `bases` ids must exist; every base defines every slot field any base defines.
- `sim.js`: `--base <id>`; `check(content, { base })`; bands `{...balance, ...byMode[mode], ...byBase[base]}`, and `byBase` is absent today so Air Frousse keeps its bands. Runs play `newGame(..., { base })`.
- Endorsements untouched (global).
- Step 7 lever: `find-french.js` lists French-specific references in the decks, lines, endings and ladder; each becomes a slot filled from `setup.bases[i]`. `dump-text.js` diff proves Air Frousse text is unchanged.

## Scope addition: regions
- `setup.bases[i].region` (string; Air Frousse "EU"). `newGame` copies it to `state.region`.
- `COND.region` (fixed, like `base`): `when: { region: [...] }` holds when `state.region` is listed. Ungated cards stay universal.
- Lint: every base has a non-empty region; every `when.region` names a region some base has (`ref.region` is derived from `setup.bases`); deck coverage runs per base with that base's region.
- sim `check` skips endings and cards gated away from the base being simulated, by base or region.
