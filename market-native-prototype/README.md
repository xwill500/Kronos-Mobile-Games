# Market Exploitation & Manipulation — native prototype 0.1.0

A dependency-free SwiftUI/WKWebView proof of concept using the Arcade's existing v1.1 game. The game is bundled locally, with a native Swift bridge rather than introducing a full Capacitor dependency for this initial test. This is a separate project and must not be merged into the deployed arcade automatically.

## Run
Open `ios/MarketNative.xcodeproj` on macOS in Xcode. Choose an iOS simulator or connect an iPhone, set the signing team and a unique bundle identifier under Signing & Capabilities. A device build requires Apple signing/provisioning. The simulator workflow builds an unsigned simulator .app; it is **not** an installable iPhone IPA.

On GitHub, the `prototype/market-native-ios` branch has a macOS runner workflow. For a standalone checkout, edit the workflow paths to match the location of this directory. No signing certificates, credentials or App Store Connect secrets are included. The next step is choosing an Apple developer account and setting up signing, then TestFlight or device development installation.

## Manual device acceptance test
1. Launch the application without network access; the full game should load.
2. Buy/start a business, close and reopen; progress should restore and offline revenue should accrue.
3. Open **Native tools** and enable reminders. Approve the iOS prompt.
4. Choose **Test in 15 seconds**. Lock the phone and force-close the app; confirm the notification arrives even in airplane mode.
5. Start a manual business cycle with a sufficiently long remaining time. Close the app; confirm the business completion notification. Auto-managed businesses do not generate individual notifications.
6. Complete a manual cycle in the foreground, restructure or import a new save; verify obsolete business notifications are canceled. Disable reminders to cancel pending game reminders and the test.
7. Enable haptics and start a manual cycle.

## Architecture
- Existing game engine and version 1.1 economy retained; standalone shell labeled iOS 0.1.
- Native app support file written atomically, with web local storage as fallback. Fresh save by default; transfer from the Arcade via HQ export/import only, explicitly initiated.
- Native notification center schedules precise one-shot triggers; no server, credential or periodic timer. Permission defaults off. Manual cycles only. OS focus/notification settings may affect display.
- No background execution is required after scheduling; the original economy catches up from saved timestamps on reopen.
- Strict bundled-file navigation; no remote WebView content. No private data or game saves in the source.
- Local checks: `node tests/test-economy.cjs` and `node --test tests/native-bridge.test.cjs`.
- Real device notification delivery and native compilation must be verified on Apple tooling.
