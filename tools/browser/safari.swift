// Silnik Safari w oknie poza ekranem. Polecenia JSON na wejściu, po jednym w wierszu, i tak samo odpowiedzi.
// Mysz dostaje tylko to okno, więc kursor na ekranie ani drgnie. Uruchamia go safari.mjs.
import Cocoa
import WebKit

let spy = """
const tell = (text) => webkit.messageHandlers.log.postMessage(text);
// testy grają po cichu: wszystko, co idzie do głośnika, przechodzi przez zero, a gra o tym nie wie
const { connect } = AudioNode.prototype;
AudioNode.prototype.connect = function (to, ...more) {
  if (!(to instanceof AudioDestinationNode)) return connect.call(this, to, ...more);
  const mute = to.context.createGain();
  mute.gain.value = 0;
  globalThis.hushed = (globalThis.hushed || 0) + 1;
  connect.call(mute, to);
  connect.call(this, mute);
  return to;
};
for (const kind of ['log', 'warn', 'error']) { const old = console[kind]; console[kind] = (...all) => { tell(kind + ' ' + all.map(String).join(' ')); old.apply(console, all); }; }
addEventListener('error', (event) => tell('wyjątek ' + event.message + ' ' + event.filename + ':' + event.lineno));
addEventListener('unhandledrejection', (event) => tell('wyjątek ' + (event.reason?.stack || event.reason)));
"""

final class Driver: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler {
  var window: NSWindow!, web: WKWebView!, lines: [String] = [], loaded: (() -> Void)?

  func applicationDidFinishLaunching(_ note: Notification) {
    let config = WKWebViewConfiguration(), frame = NSRect(x: 0, y: 0, width: 1440, height: 810)
    config.websiteDataStore = .nonPersistent()
    config.userContentController.addUserScript(WKUserScript(source: spy, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    config.userContentController.add(self, name: "log")
    window = NSWindow(contentRect: frame.offsetBy(dx: -9000, dy: -9000), styleMask: [.borderless], backing: .buffered, defer: false)
    web = WKWebView(frame: frame, configuration: config)
    web.navigationDelegate = self
    // bez tego strona w niewidocznym oknie zasypia
    let awake = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")
    if web.responds(to: awake) { unsafeBitCast(web.method(for: awake), to: (@convention(c) (AnyObject, Selector, Bool) -> Void).self)(web, awake, false) }
    window.contentView = web
    window.orderBack(nil)
    Thread.detachNewThread {
      while let line = readLine() { DispatchQueue.main.async { self.handle(line) } }
      DispatchQueue.main.async { NSApp.terminate(nil) }
    }
  }

  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) { lines.append("\(message.body)") }
  func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) { finish() }
  func webView(_ view: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { lines.append("\(error)"); finish() }
  func webView(_ view: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { lines.append("\(error)"); finish() }
  func finish() { loaded?(); loaded = nil }

  func reply(_ id: Any, _ value: Any?) {
    guard let data = try? JSONSerialization.data(withJSONObject: ["id": id, "value": value ?? NSNull()]) else { return }
    FileHandle.standardOutput.write(data + Data("\n".utf8))
  }

  func mouse(_ type: NSEvent.EventType, _ x: Double, _ y: Double) -> NSEvent {
    NSEvent.mouseEvent(with: type, location: NSPoint(x: x, y: web.frame.height - y), modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime,
                       windowNumber: window.windowNumber, context: nil, eventNumber: 0, clickCount: 1, pressure: type == .leftMouseUp ? 0 : 1)!
  }

  func handle(_ line: String) {
    guard let message = try? JSONSerialization.jsonObject(with: Data(line.utf8)) as? [String: Any], let id = message["id"], let command = message["command"] as? String else { return }
    let text = { (key: String) in message[key] as? String ?? "" }, number = { (key: String) in (message[key] as? NSNumber)?.doubleValue ?? 0 }
    switch command {
    case "load": loaded = { self.reply(id, true) }; web.load(URLRequest(url: URL(string: text("url"))!, cachePolicy: .reloadIgnoringLocalCacheData))
    case "reload": loaded = { self.reply(id, true) }; web.reload()
    case "size": window.setContentSize(NSSize(width: number("w"), height: number("h"))); reply(id, true)
    case "move": web.mouseMoved(with: mouse(.mouseMoved, number("x"), number("y"))); reply(id, true)
    case "down": web.mouseDown(with: mouse(.leftMouseDown, number("x"), number("y"))); reply(id, true)
    case "drag": web.mouseDragged(with: mouse(.leftMouseDragged, number("x"), number("y"))); reply(id, true)
    case "up": web.mouseUp(with: mouse(.leftMouseUp, number("x"), number("y"))); reply(id, true)
    case "back": web.goBack(); reply(id, true)
    case "logs": reply(id, lines)
    case "eval":
      web.callAsyncJavaScript("return { value: await (async () => (\(text("js"))))() };", arguments: [:], in: nil, in: .page) { result in
        switch result {
        case .success(let value): self.reply(id, value)
        case .failure(let error): self.reply(id, ["error": "\(error)"])
        }
      }
    case "shot":
      web.takeSnapshot(with: nil) { image, _ in
        guard let tiff = image?.tiffRepresentation, let png = NSBitmapImageRep(data: tiff)?.representation(using: .png, properties: [:]) else { self.reply(id, false); return }
        try? png.write(to: URL(fileURLWithPath: text("path")))
        self.reply(id, true)
      }
    default: reply(id, nil)
    }
  }
}

let app = NSApplication.shared, driver = Driver()
app.setActivationPolicy(.accessory)
app.delegate = driver
app.run()
