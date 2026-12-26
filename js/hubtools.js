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
