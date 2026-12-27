/* Setup crew camera check: the browser remembers "Allow" for this whole site, so racers aren't asked. */
(function () {
  var btn = document.getElementById("hubCam"); if (!btn) return;
  var box = document.getElementById("hubCamBox"), msg = document.getElementById("hubCamMsg"), stream = null, busy = false;
  function say(cls, text) { msg.className = "msg " + cls; msg.textContent = text; }
  function stop() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; box.textContent = ""; btn.textContent = "📷 Allow & test camera"; }
  function fail() { busy = false; say("no", "Camera blocked or not found. Click the camera or lock icon beside the web address, set Camera to Allow, then reload."); }
  btn.onclick = function () {
    if (stream) { stop(); return say("", ""); }
    if (busy) return;
    if (!navigator.mediaDevices) return fail();
    busy = true; say("", "Choose “Allow while visiting” or “Allow on every visit” if the browser asks.");
    navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) {
      busy = false; stream = s; var v = document.createElement("video"); v.autoplay = v.muted = v.playsInline = true; v.srcObject = s; box.appendChild(v);
      btn.textContent = "✓ Done, turn camera off"; say("ok", "✓ Camera works. If you chose “Allow this time”, racers will be asked again: change Camera to Allow beside the web address.");
    }, fail);
  };
  document.getElementById("hubClose").addEventListener("click", function () { stop(); say("", ""); });
  document.getElementById("hub").addEventListener("click", function (e) { if (e.target.id === "hub") { stop(); say("", ""); } });
})();
/* One unlock for all three screens: no retyping while in use, locks itself after 5 idle minutes. Esc closes. */
(function () {
  var hub = document.getElementById("hub"), login = document.getElementById("hubLogin"), panel = document.getElementById("hubPanel");
  if (!hub || !login || !panel) return;
  var LIMIT = 5 * 60000;
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function touch() { try { sessionStorage.setItem("rb_hub", "1"); sessionStorage.setItem("rb_hub_at", String(Date.now())); } catch (e) {} }
  function lock() { try { sessionStorage.removeItem("rb_hub"); sessionStorage.removeItem("rb_hub_at"); } catch (e) {} login.hidden = false; panel.hidden = true; }
  function fresh() { return get("rb_hub") === "1" && Date.now() - (+get("rb_hub_at") || 0) < LIMIT; }
  var bar = document.createElement("div"); bar.className = "hub-actions";
  var lockBtn = document.createElement("button"); lockBtn.type = "button"; lockBtn.id = "hubLock"; lockBtn.textContent = "🔒 Lock";
  var close = document.getElementById("hubClose"); close.parentNode.appendChild(bar); bar.appendChild(lockBtn); bar.appendChild(close);
  lockBtn.addEventListener("click", function () { lock(); hub.hidden = true; });
  /* capture phase: decide locked or unlocked before the page's own gear handler runs */
  document.addEventListener("click", function (e) {
    if (e.target.id === "hubBtn") { if (fresh()) { touch(); login.hidden = true; panel.hidden = false; } else lock(); }
    else if (hub.contains(e.target) && fresh()) touch();
    if (e.target.id === "hubNext") lock();
  }, true);
  login.addEventListener("submit", function () { setTimeout(function () { if (!panel.hidden) touch(); lockBtn.hidden = panel.hidden; }, 0); });
  document.getElementById("hubBtn").addEventListener("click", function () {
    lockBtn.hidden = panel.hidden;
    var status = document.getElementById("hubStatus"), s = null;
    if (status && /fastforward/.test(location.pathname)) { try { s = JSON.parse(localStorage.getItem("rb26_ff_state_v1")); } catch (e) {} status.textContent = s && s.team ? "Team " + s.team + " · on step " + s.step : "No team checked in on this computer yet"; }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !hub.hidden) close.click(); });
})();
/* "Go to" shortcuts for testing: same tab, so the hub stays unlocked. Nothing is erased. */
(function () {
  var panel = document.getElementById("hubPanel"); if (!panel) return;
  var onBoard = /board/.test(location.pathname);
  var links = [["index.html?home=1", "🏠 Main page", "The opening screen"], ["board.html", "✈ Departures board", "Live arrivals screen"]];
  if (onBoard) links.pop();
  var box = document.createElement("details"); box.open = true; box.id = "hubGo";
  box.innerHTML = "<summary>Go to<span>For testing</span></summary><div class='hub-grid'></div>";
  links.forEach(function (l) {
    var a = document.createElement("a"); a.className = "hbtn" + (l[0] === "board.html" ? " boardlink" : ""); a.href = l[0]; a.textContent = l[1]; a.setAttribute("data-help", l[2]);
    box.lastChild.appendChild(a);
  });
  panel.insertBefore(box, panel.querySelector("details"));
})();
