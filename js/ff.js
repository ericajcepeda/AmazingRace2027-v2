/* Fast Forward: the airport path. */
(function () {
  var C = window.RACE, $ = function (s) { return document.querySelector(s); };
  var KEY = "rb26_ff_state_v1", S = null;
  var q = new URLSearchParams(location.search), urlTeam = +q.get("team") || 0;
  try { if (q.get("reset") === "1") localStorage.removeItem(KEY); S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || (urlTeam && S.team !== urlTeam)) S = { team: urlTeam, step: 0, inbox: [], unread: 0 };
  if (!S.team) { location.replace("index.html"); return; }
  /* steps: 0 intro, 1 baggage, 2 card, 3 board, 4 card, 5 tower, 6 card, 7 done */
  var SCREEN = ["s0", "s1", "gate", "s2", "gate", "s3", "gate", "s4"];
  var CARDS = { 2: ["Baggage Claim", 0], 4: ["Security Checkpoint", 1], 6: ["Departure Gate", 2] };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    RBSync.report(S.team, "ff", { step: S.step, done: S.step >= 7 });
  }

  /* ---------- sound, PA messages ---------- */
  var actx, muted = false; try { muted = localStorage.getItem("rb26_muted") === "1"; } catch (e) {}
  function ctx() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) {} return actx; }
  function tone(f, t, d, v, type) {
    var a = ctx(); if (!a || muted) return; var o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t;
    o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + d);
    o.connect(g); g.connect(a.destination); o.start(n); o.stop(n + d + .05);
  }
  function sfx(k) {
    if (k === "scan") { tone(2093, 0, .09, .07, "square"); tone(2093, .14, .16, .07, "square"); }
    else if (k === "radar") { [0, .5, 1].forEach(function (t) { tone(1480, t, .35, .1); }); }
    else if (k === "chime") { [523, 659, 784].forEach(function (f, i) { tone(f, i * .3, .8, .12); }); }
    else if (k === "board") { tone(659, 0, .9, .12); tone(523, .45, .9, .12); }
    else if (k === "pa") { tone(784, 0, .6, .12); tone(622, .35, .9, .12); }
    else if (k === "no") { tone(220, 0, .18, .08, "square"); tone(180, .1, .22, .08, "square"); }
    else if (k === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .09, .5, .14, "triangle"); }); }
    else if (k === "flap") { for (var i = 0; i < 9; i++) tone(140 + Math.random() * 90, i * .045, .03, .08, "square"); }
    else if (k === "takeoff") { for (var j = 0; j < 30; j++) tone(70 + j * 11, j * .07, .16, .05, "sawtooth"); }
    else { tone(988, 0, .09, .06, "square"); tone(1319, .07, .12, .06, "square"); }
  }
  function who() { return S.name || "racer"; }
  window.Race = { sfx: sfx, name: who, ctx: ctx };   // used by the decoy buttons
  function msgEl(m) {
    var el = document.createElement("div"); el.className = "notif sms";
    el.innerHTML = '<div class="avatar emoji"><span>📢</span></div><div class="nbody"><div class="ntop"><b></b><span>airport PA</span></div><div class="ntext"></div></div>';
    el.querySelector("b").textContent = m.from; el.querySelector(".ntext").textContent = m.body; return el;
  }
  function badge() { $("#inboxBadge").textContent = S.unread; $("#inboxBadge").hidden = !S.unread; }
  function pa(body) {
    var m = { from: "Tower Radio", body: body }; S.inbox = S.inbox.concat([m]).slice(-20); S.unread++; save(); badge(); sfx("pa");
    var el = msgEl(m); el.classList.add("pop"); el.title = "Tap to close"; el.onclick = function () { el.remove(); }; $("#toasts").appendChild(el);
    while ($("#toasts").children.length > 2) $("#toasts").firstChild.remove();
    setTimeout(function () { el.remove(); }, 9000);
  }
  $("#inboxBtn").onclick = function () {
    var p = $("#inbox"); p.hidden = !p.hidden; if (p.hidden) return;
    p.innerHTML = '<div class="inbox-head">📬 Announcements</div>'; S.inbox.slice().reverse().forEach(function (m) { p.appendChild(msgEl(m)); });
    S.unread = 0; badge(); save();
  };
  function label() { $("#themeBtn").textContent = document.documentElement.classList.contains("light") ? "🌙 Dark mode" : "☀️ Light mode"; $("#muteBtn").textContent = muted ? "🔕 Sound off" : "🔔 Sound on"; }
  $("#themeBtn").onclick = function () { var on = document.documentElement.classList.toggle("light"); try { localStorage.setItem("rb26_theme", on ? "light" : "dark"); } catch (e) {} label(); };
  $("#muteBtn").onclick = function () { muted = !muted; try { localStorage.setItem("rb26_muted", muted ? "1" : "0"); } catch (e) {} label(); if (!muted) sfx("pa"); };

  /* the boarding code stays stowed until the player asks, so neighbours can't peek */
  function stow(hide) {
    $("#boardingCode").textContent = hide ? "✈ ✈ ✈ ✈ ✈" : atob(C.boardingCode);
    $("#boardingCode").dataset.stowed = hide ? "1" : "";
    $("#stowBtn").textContent = hide ? "🎫 Retrieve clearance" : "🧳 Stow in overhead bin";
  }
  $("#stowBtn").onclick = function () { ctx(); stow(!$("#boardingCode").dataset.stowed); sfx(); };

  /* ---------- navigation ---------- */
  function render() {
    ["s0", "s1", "s2", "s3", "s4", "gate"].forEach(function (id) { $("#" + id).hidden = id !== SCREEN[S.step]; });
    $("#fill").style.width = Math.max(3, S.step / 7 * 100) + "%";
    $("#barTeam").textContent = who() + " · Team " + S.team;
    document.querySelectorAll(".pname").forEach(function (n) { n.textContent = who(); });
    var c = CARDS[S.step];
    if (c) { $("#gateTag").textContent = c[0]; $("#gateText").innerHTML = "Find the <b>" + c[0] + "</b> card in the room and type its code. Walk, don't talk!"; $("#gateText").insertBefore(document.createTextNode(who() + ": "), $("#gateText").firstChild); $("#cardIn").value = ""; $("#cardMsg").textContent = ""; }
    if (S.step === 7) { stow(true); }
    if (S.step > 0) RBPhoto.stop(cam);
    scrollTo(0, 0);
  }
  var SAY = {
    1: "E-echo here, {N}… my memory is scrambled, and so is the baggage scanner. Team {T}, clear those bags before RB {T} can leave.",
    3: "ECHO: {N}, the departure board caught my glitch too. Your partner is working on my memory in the lab. Fix that board!",
    5: "ECHO: last system, {N}! Rebuild the tower page so I can guide R.B. out.",
    7: "RB {T} has a runway. Now your partner needs your clearance and the flight plan. Outstanding work, {N}."
  };
  function go(n) {
    S.step = n; save(); render(); sfx(n === 7 ? "chime" : n === 6 ? "radar" : n > 1 ? "scan" : "board");
    if (SAY[n]) setTimeout(function () { pa(SAY[n].replace(/\{T\}/g, S.team).replace(/\{N\}/g, who())); }, 900);
    if (n === 7) { $("#plane").classList.add("go"); sfx("takeoff"); }
  }
  $("#startBtn").onclick = function () { ctx(); S.name = $("#ffName").value.replace(/[<>]/g, "").trim().slice(0, 24); RBPhoto.stop(cam); go(1); };
  $("#cardForm").onsubmit = function (e) {
    e.preventDefault(); ctx();
    if (window.RBU.hn($("#cardIn").value) === C.ffCardHashes[CARDS[S.step][1]]) go(S.step + 1);
    else { sfx("no"); $("#cardMsg").className = "msg no"; $("#cardMsg").textContent = "That card doesn't scan. Check which card you're reading."; }
  };

  /* ---------- team photo (required before check-in; the facilitator hub can skip it) ---------- */
  var cam = null, board = "", video = $("#tpCam"), shotBtn = $("#tpSnap"), tpMsg = $("#tpMsg");
  function tp(cls, text) { tpMsg.className = "msg " + cls; tpMsg.textContent = text; }
  function startCam() { RBPhoto.camera(video).then(function (s) { cam = s; if (S.step !== 0) RBPhoto.stop(s); }, function () { shotBtn.disabled = true; tp("no", "The camera isn't working. Click Allow if your browser asked, or call a facilitator."); }); }
  if (S.step === 0) { if (S.photo) { $("#startBtn").disabled = false; tp("ok", "✓ Team photo already sent."); } startCam(); }
  shotBtn.onclick = function () {
    ctx(); if (!video.videoWidth) return tp("no", "The camera is still starting. Try again in a moment.");
    shotBtn.disabled = true; tp("", "");
    RBPhoto.countdown($("#tpCount"), 3).then(function () {
      var framed = RBPhoto.teamFrame(RBPhoto.grab(video)); board = RBPhoto.forBoard(framed); sfx();
      $("#tpImg").src = board; $("#tpImg").hidden = false; video.hidden = true; shotBtn.hidden = true; shotBtn.disabled = false; $("#tpRetake").hidden = false; $("#tpSend").hidden = false; $("#tpSend").disabled = false;
    });
  };
  $("#tpRetake").onclick = function () { $("#tpImg").hidden = true; video.hidden = false; shotBtn.hidden = false; $("#tpRetake").hidden = $("#tpSend").hidden = true; tp("", ""); };
  $("#tpSend").onclick = function () {
    function sent() { S.photo = 1; save(); $("#tpSend").hidden = $("#tpRetake").hidden = true; $("#startBtn").disabled = false; sfx("win"); tp("ok", "✓ Sent! Now check in. No more talking!"); }
    if (!RBSync.on) return sent();
    $("#tpSend").disabled = true; tp("", "Sending…");
    RBSync.photo(S.team, board).then(sent, function () { $("#tpSend").disabled = false; tp("no", "Couldn't send. Try again, or call a facilitator."); });
  };
  $("#thanksBtn").onclick = function () { $("#thanks").hidden = false; };
  $("#thanksBack").onclick = function () { $("#thanks").hidden = true; };

  /* ---------- 1: baggage scan ---------- */
  var BAGS = [
    { lines: ["<h1>Gate 12</h1>", '<img scr="plane.png">', "<p>Now boarding</p>"], bad: 1, why: "It's src, not scr." },
    { lines: ["<ul>", "  <li>Austin</li>", "  <li>Kyle<li>", "</ul>"], bad: 2, why: "A closing tag needs a slash: </li>." },
    { lines: ["h1 {", "  color: gold;", "  font-size 32px;", "}"], bad: 2, why: "CSS needs a colon: font-size: 32px;" }
  ];
  var bag = 0, held = false;
  function drawBag() {
    var B = BAGS[bag]; $("#bagNum").textContent = bag + 1; $("#bag").innerHTML = "";
    B.lines.forEach(function (t, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = t; $("#bag").appendChild(b);
      b.onclick = function () {
        if (held) return; ctx(); held = true;
        if (i === B.bad) {
          b.classList.add("good"); sfx(); $("#bagMsg").className = "msg ok"; $("#bagMsg").textContent = "✓ Nice, " + who() + ". " + B.why;
          setTimeout(function () { held = false; $("#bagMsg").textContent = ""; if (S.step !== 1) return; if (++bag < BAGS.length) drawBag(); else go(2); }, 1800);
        } else {
          var s = 10; b.classList.add("bad"); sfx("no");
          (function tick() { $("#hold").textContent = s ? "🛑 Security hold: " + s + "s. Reread the manual, " + who() + "." : ""; if (!s--) { held = false; b.classList.remove("bad"); return; } setTimeout(tick, 1000); })();
        }
      };
    });
  }
  drawBag();

  /* ---------- 2: departure board ---------- */
  function flip(id, text) { var el = $(id); el.textContent = text; el.classList.remove("flap"); void el.offsetWidth; el.classList.add("flap"); sfx("flap"); }
  var FIX = [".status { color: navy; }", ".status { colour: gold; }", ".status { color gold; }", ".status { color: gold; }"];
  DnD.shuffle(FIX).forEach(function (t) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = t; $("#cssFix").appendChild(b);
    b.onclick = function () {
      ctx();
      if (t === FIX[3]) { b.classList.add("good"); flip("#mbStat", "DELAYED"); $("#cssMsg").className = "msg ok"; $("#cssMsg").textContent = "✓ The status is visible."; $("#cssFix").querySelectorAll("button").forEach(function (x) { x.disabled = true; }); $("#r2").classList.remove("locked"); }
      else { b.classList.add("bad"); b.disabled = true; sfx("no"); $("#cssMsg").className = "msg no"; $("#cssMsg").textContent = "Still unreadable. Check the spelling, punctuation and color."; }
    };
  });
  $("#gateBtn").onclick = function () {
    ctx();
    if ($("#gateIn").value === "3") { $("#gateBtn").disabled = true; $("#gateMsg").className = "msg ok"; $("#gateMsg").textContent = "✓ 3 → 6 → 9 → 12"; [6, 9, 12].forEach(function (g, i) { setTimeout(function () { flip("#mbGate", g); }, i * 500); }); $("#r3").classList.remove("locked"); }
    else { sfx("no"); $("#gateMsg").className = "msg no"; $("#gateMsg").textContent = "Start at 3 and add 3 on every click."; }
  };
  var sorter = DnD.sorting({
    pool: $("#ffPool"), bucketsEl: $("#ffBuckets"), msg: $("#ffSortMsg"),
    items: [
      { id: "a", text: "<table> of flights", bucket: "h" }, { id: "b", text: "<h1>Departures</h1>", bucket: "h" },
      { id: "c", text: "background: navy;", bucket: "c" }, { id: "d", text: "font-weight: bold;", bucket: "c" },
      { id: "e", text: "gate = gate + 3;", bucket: "j" }, { id: "f", text: "chime.play();", bucket: "j" }
    ],
    buckets: [{ id: "h", label: "HTML · skeleton" }, { id: "c", label: "CSS · skin" }, { id: "j", label: "JavaScript · brain" }]
  });
  $("#ffSortCheck").onclick = function () {
    ctx(); if (!sorter.check()) return; $("#ffSortCheck").disabled = true; flip("#mbDest", "? ? ?"); flip("#mbStat", "BOARDING");
    setTimeout(function () { if (S.step === 3) go(4); }, 1800);
  };

  /* ---------- 3: control tower ---------- */
  var GOOD = ["<!DOCTYPE html>", "<html>", "<head>", "<title>Control Tower</title>", "<style> h1 { color: gold; } </style>", "</head>", "<body>", "<h1>Control Tower</h1>", "<button>Clear for takeoff</button>", "</body>", "</html>"];
  var items = GOOD.map(function (t, i) { return { id: "L" + i, text: t }; });
  var TIPS = ["Tells the browser this is an HTML page.", "Opens the whole page. Everything else lives inside it.", "Opens the behind-the-scenes section: tab title and styles.", "Names the browser tab.", "A style rule that paints the main heading gold.", "Closes the behind-the-scenes section.", "Opens the part visitors can see.", "The big main heading on the page.", "A button people can click.", "Closes the part visitors can see.", "Closes the whole page."];
  var expected = GOOD.map(function (t, i) { return (i === 3 || i === 4) ? ["L3", "L4"] : ["L" + i]; });
  var ord = DnD.ordering({ pool: $("#ffOrdPool"), slots: $("#ffSlots"), items: items, expected: expected, msg: $("#ffOrdMsg") });
  $("#ffOrdPool").querySelectorAll(".chip").forEach(function (c) { c.dataset.tip = TIPS[GOOD.indexOf(c.textContent)]; });
  /* live preview: draws only what a well-built page would show, so mistakes are visible */
  function preview() {
    var lines = Array.prototype.map.call($("#ffSlots").querySelectorAll(".slot"), function (s) { var c = s.querySelector(".chip"); return c ? c.textContent : ""; });
    function at(t) { return lines.indexOf(t); }
    function inside(i, open, close) { var a = at(open), b = at(close); return a >= 0 && i > a && (b < 0 || i < b); }
    var title = at(GOOD[3]), style = at(GOOD[4]), notes = [];
    var titled = title >= 0 && inside(title, "<head>", "</head>"), gold = style >= 0 && inside(style, "<head>", "</head>");
    $("#pvTab").textContent = "🗂 " + (titled ? "Control Tower" : "untitled tab");
    var page = $("#pvPage"); page.innerHTML = "";
    lines.forEach(function (t, i) {
      if (t !== GOOD[7] && t !== GOOD[8]) return;
      if (!inside(i, "<body>", "</body>")) { notes.push("Something visible isn't inside the body."); return; }
      var el = document.createElement(t === GOOD[7] ? "h4" : "span"); el.textContent = t === GOOD[7] ? "Control Tower" : "Clear for takeoff";
      el.className = t === GOOD[7] ? (gold ? "gold" : "") : "pvbtn"; page.appendChild(el);
    });
    if (lines[0] && lines[0] !== GOOD[0]) notes.push("The first line should tell the browser this is HTML.");
    if (title >= 0 && !titled) notes.push("The tab title belongs in the head.");
    if (style >= 0 && !gold) notes.push("The style belongs in the head.");
    if (at("</head>") >= 0 && at("<body>") >= 0 && at("</head>") > at("<body>")) notes.push("Close the head before the body starts.");
    if (at("</html>") >= 0 && lines.slice(at("</html>") + 1).join("")) notes.push("Nothing goes after </html>.");
    $("#pvNotes").innerHTML = "";
    notes.filter(function (n, i) { return notes.indexOf(n) === i; }).forEach(function (n) { var li = document.createElement("li"); li.textContent = "⚠️ " + n; $("#pvNotes").appendChild(li); });
  }
  new MutationObserver(preview).observe($("#ffSlots"), { childList: true, subtree: true });
  preview();
  $("#ffOrdCheck").onclick = function () { ctx(); if (!ord.check()) return; $("#ffOrdCheck").disabled = true; setTimeout(function () { if (S.step === 5) go(6); }, 1500); };

  /* ---------- facilitator hub ---------- */
  $("#hubBtn").onclick = function () { $("#hub").hidden = false; };
  $("#hubClose").onclick = function () { $("#hub").hidden = true; };
  $("#hubLogin").onsubmit = function (e) {
    e.preventDefault();
    if (window.RBU.hn($("#hubCode").value) === C.hubHash) { $("#hubLogin").hidden = true; $("#hubPanel").hidden = false; } else sfx("no");
    $("#hubCode").value = "";
  };
  $("#hubSkip").onclick = function () { if (S.step < 7) go(S.step + 1); $("#hub").hidden = true; };
  $("#hubNext").onclick = function () {
    try { localStorage.removeItem(KEY); localStorage.removeItem("rb26_ai_bat_state_v1"); } catch (e) {}
    location.href = "index.html";
  };
  $("#hubReset").onclick = function () {
    if (!confirm("Erase this team's progress?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    var back = function () { location.href = "index.html"; }; RBSync.reset(S.team).then(back, back);
  };

  document.querySelectorAll(".tn").forEach(function (n) { n.textContent = S.team; });
  label(); badge(); save(); render();
})();
