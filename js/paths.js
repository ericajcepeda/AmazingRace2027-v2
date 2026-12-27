/* Choose-your-path: Partner A picks Roadblock or Fast Forward, Partner B gets the other one. */
(function () {
  var NAMES = { rb: "🚫 Roadblock", ff: "⏩ Fast Forward" };
  var box, timer;
  function other(r) { return r === "rb" ? "ff" : "rb"; }
  function show(html) { box.innerHTML = '<div class="curio-card" role="dialog" aria-modal="true">' + html + "</div>"; }
  function on(id, fn) { var el = document.getElementById(id); if (el) el.onclick = function () { Race.ctx(); fn(); }; }
  function close() { clearInterval(timer); if (box) box.remove(); box = null; }
  window.RBPath = {
    choose: function (team, startRoadblock) {
      close();
      box = document.createElement("div"); box.id = "curioModal"; document.body.appendChild(box);
      function go(role) { close(); if (role === "rb") startRoadblock(); else location.href = "fastforward.html?team=" + team; }
      function confirmRole(role, note) {
        var photo = role === "ff" ? "📸 First, grab your partner for one team photo on your screen." : "📸 First, join your partner at their screen for one team photo.";
        show("<h3>Team " + team + ": you've got the " + NAMES[role] + "</h3><p>" + (note || "") + "</p><p>" + photo + "</p><p><b>🤫 After the team photo, no talking.</b> You may silently hand over the Takeoff Clearance card, but never share answers.</p><button id='pGo'>Let's go ✦</button>");
        on("pGo", function () { go(role); });
      }
      function who() {
        show("<h3>Team " + team + ": which partner are you?</h3><p>Decide together, then tap. Partner A picks the path.</p><div class='row' style='justify-content:center'><button id='pA'>Partner A</button><button id='pB'>Partner B</button></div><p><button class='ghost small' id='pX'>Wrong team number? Go back</button></p>");
        on("pA", partnerA); on("pB", partnerB); on("pX", close);
      }
      function pick(title, text, fn) {
        show("<h3>" + title + "</h3><p>" + text + "</p><div class='row' style='justify-content:center'><button id='pRb'>🚫 Roadblock</button><button id='pFf'>⏩ Fast Forward</button></div><p><button class='ghost small' id='pBack'>Back</button></p>");
        on("pRb", function () { fn("rb"); }); on("pFf", function () { fn("ff"); }); on("pBack", who);
      }
      function byHand(role) { confirmRole(role, "⚠️ The live board isn't reachable, so <b>tell your partner what you picked</b>."); }
      function partnerA() {
        pick("Choose your path, Partner A", "🚫 <b>Roadblock:</b> five levels in the Bat Lab.<br>⏩ <b>Fast Forward:</b> a quick, tough airport mission.", function (role) {
          if (!RBSync.on) return confirmRole(role, "Tell your partner what you picked.");
          RBSync.claim(team, role).then(function () { confirmRole(role); }, function () {
            RBSync.team(team).then(function (t) {
              if (t && t.aRole) confirmRole(t.aRole, "Team " + team + " already locked in this choice. If that wasn't you, call a facilitator.");
              else byHand(role);
            }, function () { byHand(role); });
          });
        });
      }
      function manualB() { pick("Partner B", "Which path did <b>Partner A</b> choose? You get the other one.", function (a) { confirmRole(other(a)); }); }
      function partnerB() {
        if (!RBSync.on) return manualB();
        show("<h3>Waiting for Partner A…</h3><p>Your path appears as soon as they choose.</p><button class='ghost small' id='pBack'>Back</button>");
        on("pBack", function () { clearInterval(timer); who(); });
        var fails = 0;
        function poll() {
          RBSync.team(team).then(function (t) { if (box && t && t.aRole) { clearInterval(timer); confirmRole(other(t.aRole)); } },
            function () { if (box && ++fails === 3) { clearInterval(timer); manualB(); } });
        }
        clearInterval(timer); timer = setInterval(poll, 2000); poll();
      }
      who();
    }
  };
})();
