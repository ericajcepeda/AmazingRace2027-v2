/* Full screen for racers, so the address bar and tabs are out of sight. A browser only allows it after a
   click, and leaving a page drops it, so the first tap on each screen switches it on. Esc still exits
   (a browser rule); the corner button and the next tap bring it back. Facilitators are left alone while
   their hub is unlocked. */
(function () {
  var root = document.documentElement, enter = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!enter || /[?&]staff=1/.test(location.search)) return; /* iPhone Safari has no full screen for pages */
  function full() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function staff() { try { return sessionStorage.getItem("rb_hub") === "1" && Date.now() - (+sessionStorage.getItem("rb_hub_at") || 0) < 5 * 60000; } catch (e) { return false; } }
  function go() {
    if (full()) return;
    var p; try { p = enter.call(root); } catch (e) { return; }
    /* where the browser allows it, leaving then takes holding Esc instead of one press */
    if (p && p.then) p.then(function () { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(["Escape"]).catch(function () {}); }, function () {});
  }
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "fsBtn"; btn.textContent = "⛶ Full screen";
  btn.style.cssText = "position:fixed;right:10px;bottom:10px;z-index:45;width:auto;margin:0;padding:8px 12px;border:2px solid #fff;border-radius:20px;background:#22134a;color:#fff;font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px #0008";
  btn.addEventListener("click", go);
  document.body.appendChild(btn);
  document.addEventListener("click", function (e) {
    var hub = document.getElementById("hub"), t = e.target;
    if (t === btn || t.id === "hubBtn" || (hub && hub.contains(t)) || staff()) return;
    go();
  }, true);
  function sync() { btn.hidden = full(); }
  document.addEventListener("fullscreenchange", sync);
  document.addEventListener("webkitfullscreenchange", sync);
})();
