# Kronos Mobile Games

The home screen lives at the site root. Garden Mafia lives at ./garden-mafia/ and Mystery Manor lives at ./mystery-manor/. The Barterer's Fortune lives at ./barterers-fortune/. Each game can be installed separately. Publish main from the repository root using GitHub Pages.

Open the launcher online and let all four service workers finish installing before going offline. Saves are local to the browser or installed app. Use Export save and Import save to transfer a run between devices or separate storage contexts. Never commit save files.

Each game gets its own directory, manifest, service worker, cache prefix and local storage keys. Bump the version in the affected worker when changing cached assets. Close all tabs and installed windows for that scope to allow a waiting update to activate. When changing a launcher icon, refresh the launcher cache version too.

Mystery Manor v1.3 is a standalone eight-player missing-artifact deduction game with color-based suspects, a corridor movement board, a separate detective notebook, newest-first theories with round and turn numbers, manual single-opponent stepping and optional fast-forward, and its own saves. Older Royal Manor and Mystery Manor v1.0 case files are not compatible; existing local saves are retained under their original keys.

The Barterer's Fortune v0.5 includes 30-day campaigns, unlockable endless mode, six regions, 42 persistent merchant identities, 48 commodities, hidden negotiation and loyalty traits, six instant artisan commissions, permanent trophies, local autosaves, portable save files, notebook, ledger and handbook. Run `node barterers-fortune/test-engine.cjs` to exercise the game engine and simulate 100 campaigns.


Barterer's Fortune v0.4: separate resumable campaign and endless slots, compact completed-run archives and JSON exports, explicit signed negotiation direction and final acceptance, integrated caravan packing, rare Ironhaven gold and stronger luxury buyer liquidity. Older score-only records are preserved; encounter tracking begins when upgraded.

Barterer's Fortune v0.5: reproducible run seeds, 36 hidden rule modifiers, 96 dialogue questions, separate unranked seeded histories, and the billion-liquid-gold retirement ending. The previous save key is retained for compatibility; older runs have no recoverable seed. Run `node barterers-fortune/test-seeds.cjs` and `node barterers-fortune/test-ui.cjs` for seed and UI-state regressions.


Market Exploitation & Manipulation v1.0 lives at `./market-exploitation/`. It includes 10 industries, automated production, offline earnings, corporate upgrades, optional restructuring, satirical achievements, and independent local saves.


### Market Exploitation & Manipulation v1.1
- 50 industries across five sectors; base cycles from 2 seconds to 60 minutes.
- Rebalanced business prices, returns, milestone speed bonuses, market dominance, synergies, 15 upgrades, and market opportunities.
- 64 achievements, including tier milestones and five secret achievements.
- Diminishing-return executive shares; fixed $25M bailout every six hours after the fictional treasury milestone.
- New v1.1 save schema; v1.0 progress is not migrated, and older imports are rejected. Offline earnings remain uncapped.
- Run `node market-exploitation/test-economy.cjs` for economy and save-schema tests plus an optimistic reinvestment simulation.
