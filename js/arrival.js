/* Tells the Fast Forward partner when the flight has officially landed (judge verified). No destination is shown. */
(function () {
  var S = null; try { S = JSON.parse(localStorage.getItem("rb26_ff_state_v1")); } catch (e) {}
  if (!window.RBSync || !RBSync.on || /[?&]staff=1/.test(location.search)) return;
  var timer = setInterval(function () {
    var now = null; try { now = JSON.parse(localStorage.getItem("rb26_ff_state_v1")); } catch (e) {}
    S = now || S; if (!S || !S.team || S.step < 7) return;
    RBSync.team(S.team).then(function (t) {
      if (!t || !t.rb || !t.rb.done || !timer) return; clearInterval(timer); timer = 0;
      var box = document.createElement("div"); box.id = "arrived"; box.setAttribute("role", "status");
      box.textContent = "🛬 Flight RB " + S.team + " has landed! You and your partner did it.";
      var b = document.createElement("button"); b.type = "button"; b.textContent = "OK"; b.onclick = function () { box.remove(); }; box.appendChild(b);
      document.body.appendChild(box);
      try { var a = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(), at = a.currentTime + i * .12; o.frequency.value = f; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.0001, at + .5); o.connect(g); g.connect(a.destination); o.start(at); o.stop(at + .55); }); } catch (e) {}
    }, function () {});
  }, 8000);
  var css = document.createElement("style");
  css.textContent = "#arrived{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:500;background:#3ee08f;color:#06281a;font:800 18px system-ui,sans-serif;padding:14px 18px;border-radius:16px;box-shadow:0 10px 30px #0008;display:flex;gap:12px;align-items:center;width:max-content;max-width:92vw}#arrived button{border:0;border-radius:10px;padding:8px 14px;font-weight:800;background:#06281a;color:#fff;cursor:pointer;width:auto;margin:0}";
  document.head.appendChild(css);
})();
