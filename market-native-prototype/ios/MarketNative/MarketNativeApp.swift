import SwiftUI
import WebKit
import UserNotifications
import UIKit

@main
struct MarketNativeApp: App {
    var body: some Scene {
        WindowGroup {
            GameView().ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }
}

struct GameView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameController { GameController() }
    func updateUIViewController(_ uiViewController: GameController, context: Context) {}
}

final class GameController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, UNUserNotificationCenterDelegate {
    private var webView: WKWebView!
    private let center = UNUserNotificationCenter.current()
    private let prefs = UserDefaults.standard
    private let store = GameStore()
    private let prefix = "kronos.market.business-"
    private let testID = "kronos.market.test"
    private var desired: [String: Reminder] = [:]
    private var installed: [String: Reminder] = [:]
    private var didReconcile = false
    private var reconciling = false
    private var dirty = false
    private var saveMessage = "Save ready"
    private var enabled: Bool { prefs.bool(forKey: "market.reminders.enabled") }
    private var haptics: Bool { prefs.bool(forKey: "market.haptics.enabled") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 16/255, green: 25/255, blue: 23/255, alpha: 1)
        center.delegate = self
        let controller = WKUserContentController()
        controller.add(self, name: "kronos")
        if let snapshot = store.read(),
           let literalData = try? JSONSerialization.data(withJSONObject: [snapshot]),
           let literal = String(data: literalData, encoding: .utf8) {
            controller.addUserScript(WKUserScript(source: "window.__kronosSavedGame = \(literal)[0];", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        let configuration = WKWebViewConfiguration()
        configuration.userContentController = controller
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.navigationDelegate = self
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        } else {
            webView.loadHTMLString("<html><body style='background:#101917;color:white'>Game assets missing.</body></html>", baseURL: nil)
        }
        NotificationCenter.default.addObserver(self, selector: #selector(flush), name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(flush), name: UIApplication.didEnterBackgroundNotification, object: nil)
    }

    @objc private func flush() { webView?.evaluateJavaScript("window.kronosFlush?.()", completionHandler: nil) }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url,
              url.isFileURL,
              let directory = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true),
              url.standardizedFileURL.path.hasPrefix(directory.standardizedFileURL.path + "/") else {
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let data = message.body as? [String: Any], let action = data["action"] as? String else { return }
        switch action {
        case "save":
            guard let snapshot = data["snapshot"] as? String, snapshot.utf8.count <= 128_000,
                  let parsed = try? JSONSerialization.jsonObject(with: Data(snapshot.utf8)) as? [String: Any],
                  parsed["schema"] as? Int == 11, (parsed["owned"] as? [Any])?.count == 50 else { return }
            do { try store.write(snapshot); saveMessage = "Native save stored" }
            catch { saveMessage = "Native save failed; keep a backup" }
            let values = (data["reminders"] as? [[String: Any]] ?? []).prefix(50)
            var next: [String: Reminder] = [:]
            for item in values {
                if let id = item["id"] as? String, id.range(of: "^business-[0-9]{1,2}$", options: .regularExpression) != nil,
                   let label = item["label"] as? String, let due = item["due"] as? Double,
                   due.isFinite, due > Date().timeIntervalSince1970 * 1000, due < (Date().timeIntervalSince1970+86400)*1000 {
                    next[prefix + String(id.dropFirst("business-".count))] = Reminder(label: String(label.prefix(100)), due: due/1000)
                }
            }
            desired = next
            reconcile()
        case "enable":
            center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
                DispatchQueue.main.async {
                    self.prefs.set(granted, forKey: "market.reminders.enabled")
                    self.reconcile(); self.status(granted ? "Reminders enabled." : "Notifications not permitted. Check iOS Settings.")
                }
            }
        case "disable":
            prefs.set(false, forKey: "market.reminders.enabled")
            center.removePendingNotificationRequests(withIdentifiers: [testID])
            reconcile(); status("Reminders disabled.")
        case "test":
            guard enabled else { status("Enable reminders first."); return }
            center.getNotificationSettings { settings in
                DispatchQueue.main.async {
                    guard self.enabled, self.authorized(settings) else { self.status("Notification permission is unavailable."); return }
                    let content = UNMutableNotificationContent()
                    content.title = "Market Exploitation"
                    content.body = "Native local notification test succeeded."
                    content.sound = .default
                    let request = UNNotificationRequest(identifier: self.testID, content: content, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 15, repeats: false))
                    self.center.add(request) { error in
                        DispatchQueue.main.async { self.status(error == nil ? "Test scheduled. Force-close the app now." : "Test scheduling failed.") }
                    }
                }
            }
        case "haptics":
            prefs.set(!haptics, forKey: "market.haptics.enabled")
            if haptics { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
            status()
        case "impact":
            if haptics { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
        case "status": status()
        default: break
        }
    }

    private func authorized(_ settings: UNNotificationSettings) -> Bool {
        settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional || settings.authorizationStatus == .ephemeral
    }

    private func reconcile() {
        dirty = true
        guard !reconciling else { return }
        reconciling = true; dirty = false
        center.getPendingNotificationRequests { pending in
            DispatchQueue.main.async {
                if !self.didReconcile {
                    self.center.removePendingNotificationRequests(withIdentifiers: pending.map(\.identifier).filter{$0.hasPrefix(self.prefix)})
                    self.installed.removeAll(); self.didReconcile = true
                }
                self.center.getNotificationSettings { settings in
                    DispatchQueue.main.async {
                        let targets = self.enabled && self.authorized(settings) ? self.desired : [:]
                        let removed = self.installed.keys.filter { targets[$0] == nil }
                        self.center.removePendingNotificationRequests(withIdentifiers: Array(removed))
                        removed.forEach { self.installed.removeValue(forKey: $0) }
                        for (id, reminder) in targets {
                            let seconds = reminder.due - Date().timeIntervalSince1970
                            guard seconds > 0.5 else { continue }
                            if let old = self.installed[id], old.label == reminder.label, abs(old.due-reminder.due) < 1 { continue }
                            let content = UNMutableNotificationContent()
                            content.title = "Market Exploitation"
                            content.body = "\(reminder.label) completed a production cycle."
                            content.sound = .default
                            let req = UNNotificationRequest(identifier: id, content: content, trigger: UNTimeIntervalNotificationTrigger(timeInterval: max(1, seconds), repeats: false))
                            self.installed[id] = reminder
                            self.center.add(req) { error in
                                if error != nil { DispatchQueue.main.async { if self.installed[id] == reminder { self.installed.removeValue(forKey: id) } } }
                            }
                        }
                        self.reconciling = false
                        if self.dirty { self.reconcile() }
                    }
                }
            }
        }
    }

    private func status(_ note: String = "") {
        center.getNotificationSettings { settings in
            self.center.getPendingNotificationRequests { pending in
                DispatchQueue.main.async {
                    let count = pending.filter { $0.identifier.hasPrefix(self.prefix) || $0.identifier == self.testID }.count
                    let state = self.enabled && self.authorized(settings) ? "On" : "Off"
                    let message = [note, self.saveMessage, "Reminders: \(state) · \(count) pending", "Haptics: \(self.haptics ? "On" : "Off")"].filter{ !$0.isEmpty }.joined(separator: "\n")
                    if let encoded = try? JSONSerialization.data(withJSONObject: [message]), let text = String(data: encoded, encoding: .utf8) {
                        self.webView.evaluateJavaScript("window.kronosNativeStatus?.(\(text)[0])", completionHandler: nil)
                    }
                }
            }
        }
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        // Do not interrupt active gameplay for ordinary business completions.
        completionHandler(notification.request.identifier == testID ? [.banner, .sound] : [])
    }
}

struct Reminder: Equatable {
    let label: String
    let due: Double
}

struct GameStore {
    private var url: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("KronosMarket", isDirectory: true).appendingPathComponent("save.json")
    }
    func read() -> String? { try? String(contentsOf: url, encoding: .utf8) }
    func write(_ snapshot: String) throws {
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try Data(snapshot.utf8).write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}
