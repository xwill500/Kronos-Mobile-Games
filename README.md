# Kronos Mobile Games

The home screen lives at the site root. Garden Mafia lives at ./garden-mafia/ and Mystery Manor lives at ./mystery-manor/. Both can be installed separately. Publish main from the repository root using GitHub Pages.

Open the launcher online and let all three service workers finish installing before going offline. Saves are local to the browser or installed app. Use Export save and Import save to transfer a run between devices or separate storage contexts. Never commit save files.

Each game gets its own directory, manifest, service worker, cache prefix and local storage keys. Bump the version in the affected worker when changing cached assets. Close all tabs and installed windows for that scope to allow a waiting update to activate. When changing a launcher icon, refresh the launcher cache version too.

Mystery Manor v1.3 is a standalone eight-player missing-artifact deduction game with color-based suspects, a corridor movement board, a separate detective notebook, newest-first theories with round and turn numbers, manual single-opponent stepping and optional fast-forward, and its own saves. Older Royal Manor and Mystery Manor v1.0 case files are not compatible; existing local saves are retained under their original keys.
