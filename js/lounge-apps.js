/* Seatback screen: photo booth, ACC TV, flight view and the app menu. */
(function () {
  var L = window.Lounge, S = L.S, stage = L.stage, button = L.button, emoji = L.emoji, P = window.RBPhoto;
  var $ = function (s) { return document.querySelector(s); };
  function row() { var r = document.createElement("div"); r.className = "row"; stage.appendChild(r); return r; }

  /* ---------- photo booth ---------- */
  var BORDERS = [
    { id: "sdcs", name: "SD&CS", title: "Software Development & Computer Science", a: "#1b0a3c", b: "#4d1979", line: "#7ef0d0", motif: "heart", logo: "img/logo-sdcs.png" },
    { id: "courage", name: "Courage", title: "COURAGE", a: "#5c0c1c", b: "#c0392b", line: "#ffd98a", motif: "star" },
    { id: "compassion", name: "Compassion", title: "COMPASSION", a: "#6d1245", b: "#d6468c", line: "#ffe0f0", motif: "heart" },
    { id: "joy", name: "Joy", title: "JOY", a: "#9a4d00", b: "#f2a200", line: "#fff6c2", motif: "star" },
    { id: "yes", name: "Yes", title: "YES!", a: "#07503a", b: "#19a85b", line: "#d9ffe9", motif: "plane" },
    { id: "acc", name: "Austin Community College", title: "Austin Community College", a: "#2d0a52", b: "#6b2fa8", line: "#ffffff", motif: "bat", logo: "img/logo-acc.png" }
  ];
  /* drop an official logo file in img/ and its border uses it; until then the name is written out */
  BORDERS.forEach(function (b) { if (!b.logo) return; var i = new Image(); i.onload = function () { b.img = i; }; i.src = b.logo; });
  var TEXT = [["White", "#ffffff"], ["Black", "#111111"], ["Yellow", "#ffd23f"], ["Mint", "#7ef0d0"], ["Pink", "#ff9fd0"], ["Purple", "#4d1979"]];
  var FRAME = [["Purple", "#4d1979"], ["Blue", "#1c5fb8"], ["Green", "#12804a"], ["Red", "#b8262e"], ["Pink", "#d6468c"], ["Orange", "#d97706"], ["Black", "#111111"], ["White", "#ffffff"]];
  /* ink and frame are the colors picked in the booth; empty means the border's own */
  function compose(shots, b, stickers, ink, frame) {
    var pale = frame === "#ffffff", edge = pale ? "#4d1979" : "#fff";
    /* four cells the same shape as the photos, so nothing is cropped */
    var f = shots[0], wide = f.width >= f.height, cw = wide ? 745 : Math.round(900 * f.width / f.height), ch = wide ? Math.round(745 * f.height / f.width) : 900;
    var W = Math.max(cw * 2 + 110, 1300), H = ch * 2 + 320, mid = W / 2;
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, frame || b.a); g.addColorStop(1, frame || b.b); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalAlpha = .16; for (var i = 0; i < 8 * (Math.ceil(H / 290) + 1); i++) P.sticker(x, b.motif, (i % 8) * 220 + (Math.floor(i / 8) % 2) * 110, Math.floor(i / 8) * 290 + 20, 70, (i % 3 - 1) * .3); x.globalAlpha = 1;
    shots.forEach(function (s, i) {
      var l = i % 2 ? mid + 10 : mid - 10 - cw, t = 165 + Math.floor(i / 2) * (ch + 20);
      P.cover(x, s, l, t, cw, ch, 22); x.strokeStyle = edge; x.lineWidth = 8; P.round(x, l, t, cw, ch, 22); x.stroke();
    });
    x.strokeStyle = frame ? edge : b.line; x.lineWidth = 12; P.round(x, 18, 18, W - 36, H - 36, 34); x.stroke();
    x.fillStyle = ink || (pale ? "#22134a" : "#fff");
    if (b.img) { var k = Math.min(900 / b.img.width, 110 / b.img.height); x.drawImage(b.img, mid - b.img.width * k / 2, 90 - b.img.height * k / 2, b.img.width * k, b.img.height * k); }
    else P.fit(x, b.title, mid, 120, 84, W - 360);
    P.fit(x, "#StartHereGetThere  ·  The Amazing Race: Riverbat Edition 2027", mid, H - 60, 44, W - 160);
    P.sticker(x, b.motif, 95, 92, 105, -.2); P.sticker(x, b.motif, W - 95, 92, 105, .2);
    stickers.forEach(function (s) { P.sticker(x, s.k, s.x, s.y, 190, s.r); });
    return c;
  }
  function booth() {
    var alive = true, stream = null, shots = [], border = BORDERS[0], stickers = [], held = null, out = null, ink = "", frame = "";
    var wrap = document.createElement("div"); wrap.className = "camwrap"; stage.appendChild(wrap);
    var v = document.createElement("video"); v.className = "cam"; v.autoplay = v.playsInline = v.muted = true; wrap.appendChild(v);
    var count = document.createElement("b"); count.hidden = true; wrap.appendChild(count);
    var view = document.createElement("canvas"); view.className = "booth"; view.hidden = true; stage.appendChild(view);
    var shoot = row(), borders = row(), inks = row(), frames = row(), extras = row(), actions = row(); borders.hidden = inks.hidden = frames.hidden = extras.hidden = actions.hidden = true;
    inks.className = frames.className = "row swatches";
    function draw() { out = compose(shots, border, stickers, ink, frame); view.width = out.width; view.height = out.height; view.getContext("2d").drawImage(out, 0, 0); send.disabled = false; send.textContent = "📤 SEND TO FACILITATOR"; }
    var snap = button("📸 Start (4 photos)", function () {
      if (!v.videoWidth) return; snap.disabled = true; shots = [];
      (function next() {
        if (!alive) return; if (shots.length === 4) { wrap.hidden = shoot.hidden = true; view.hidden = borders.hidden = inks.hidden = frames.hidden = extras.hidden = actions.hidden = false; $("#how").textContent = "Pick a border and colors, then add stickers. Then tap SEND TO FACILITATOR."; return draw(); }
        $("#how").textContent = "Photo " + (shots.length + 1) + " of 4. Strike a pose!";
        P.countdown(count, 3).then(function () { if (!alive) return; shots.push(P.grab(v)); next(); });
      })();
    }); shoot.appendChild(snap);
    BORDERS.forEach(function (b, i) { var el = button(b.name, function () { border = b; frame = ""; mark(frames, null); Array.prototype.forEach.call(borders.children, function (n) { n.classList.remove("on"); }); el.classList.add("on"); draw(); }); if (!i) el.classList.add("on"); borders.appendChild(el); });
    function mark(box, on) { Array.prototype.forEach.call(box.querySelectorAll("button"), function (n) { n.classList.toggle("on", n === on); n.setAttribute("aria-pressed", n === on); }); }
    function swatches(box, label, list, pick) {
      var t = document.createElement("span"); t.textContent = label; box.appendChild(t);
      list.forEach(function (c) { var el = button("", function () { pick(c[1]); mark(box, el); draw(); }); el.className = "swatch"; el.style.background = c[1]; el.title = c[0]; el.setAttribute("aria-label", label + ": " + c[0]); box.appendChild(el); });
    }
    swatches(inks, "Text color", TEXT, function (c) { ink = c; });
    swatches(frames, "Border color", FRAME, function (c) { frame = c; });
    [["heart", "💜 Heart"], ["bat", "🦇 Bat"], ["plane", "✈ Plane"]].forEach(function (s) { extras.appendChild(button("+ " + s[1], function () { if (stickers.length >= 12) return; var n = stickers.length; stickers.push({ k: s[0], x: view.width * (.3 + (n % 4) * .13), y: view.height * (.45 + (n % 3) * .08), r: (n % 3 - 1) * .2 }); draw(); })); });
    extras.appendChild(button("Undo sticker", function () { stickers.pop(); draw(); }));
    function at(e) { var r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * view.width / r.width, y: (e.clientY - r.top) * view.height / r.height }; }
    view.onpointerdown = function (e) { var p = at(e); for (var i = stickers.length - 1; i >= 0; i--) if (Math.hypot(stickers[i].x - p.x, stickers[i].y - p.y) < 110) { held = stickers[i]; view.setPointerCapture(e.pointerId); break; } };
    view.onpointermove = function (e) { if (!held) return; var p = at(e); held.x = p.x; held.y = p.y; draw(); };
    view.onpointerup = function () { held = null; };
    var canSend = !!(window.RBSync && RBSync.on && (L.staff || (S && S.team)));
    var send = button("📤 SEND TO FACILITATOR", function () {
      send.disabled = true; send.textContent = "Sending…";
      (L.staff ? RBSync.staffPhoto(P.forBoard(out)) : RBSync.photo(S.team, P.forBoard(out), "booth")).then(function () { send.textContent = "✓ SENT! A facilitator will put it up."; $("#how").textContent = "Sent! Your photo is waiting for a facilitator."; }, function () { send.disabled = false; send.textContent = "Couldn't send. Try again"; });
    });
    actions.className = "row sendbar"; stage.insertBefore(actions, view); send.className = "b send"; send.hidden = !canSend; actions.appendChild(send);
    actions.appendChild(button("↺ Retake", function () { stickers = []; view.hidden = borders.hidden = inks.hidden = frames.hidden = extras.hidden = actions.hidden = true; wrap.hidden = shoot.hidden = false; snap.disabled = false; }));
    function no() { $("#how").textContent = "The camera isn't available on this computer. Try another app."; snap.hidden = true; wrap.hidden = true; }
    P.camera(v).then(function (s) { if (!alive) return P.stop(s); stream = s; }, no);
    return function () { alive = false; P.stop(stream); };
  }

  /* ---------- ACC TV: only these videos, nothing in the player can be clicked, gone when it ends ---------- */
  var VIDEOS = [["Ready Set Ascender", "T_jwpAiDXOo"], ["ACC Dance", "pz-0fMDWapc"], ["The Bold Way", "cOdtG9u8faU"], ["Voices Uniting Everyone", "UQtINVYAwTQ"]];
  function api() {
    return new Promise(function (done, fail) {
      if (window.YT && YT.Player) return done();
      window.onYouTubeIframeAPIReady = done;
      if (!$("#ytapi")) { var s = document.createElement("script"); s.id = "ytapi"; s.src = "https://www.youtube.com/iframe_api"; s.onerror = function () { s.remove(); fail(); }; document.head.appendChild(s); }
    });
  }
  function tv() {
    var alive = true, player = null, current = null;
    var screen = document.createElement("div"); screen.className = "tv"; stage.appendChild(screen);
    var picks = row(), controls = row(); controls.hidden = true;
    function card(title, sub, fn) { screen.textContent = ""; var c = document.createElement("div"); c.className = "cover"; c.innerHTML = "<span></span><small></small>"; c.firstChild.textContent = title; c.lastChild.textContent = sub; c.onclick = fn || null; screen.appendChild(c); return c; }
    function clear() { if (player) { try { player.destroy(); } catch (e) {} player = null; } controls.hidden = true; }
    function play(v) {
      clear(); current = v; card("Loading…", v[0]);
      api().then(function () {
        if (!alive || current !== v) return; clear(); screen.textContent = "";
        var holder = document.createElement("div"), shield = document.createElement("div"), cover = null; screen.appendChild(holder);
        shield.className = "shield"; screen.appendChild(shield);
        player = new YT.Player(holder, {
          host: "https://www.youtube-nocookie.com", videoId: v[1],
          playerVars: { autoplay: 1, controls: 0, disablekb: 1, rel: 0, fs: 0, iv_load_policy: 3, playsinline: 1 },
          events: {
            onReady: function (e) { e.target.getIframe().tabIndex = -1; e.target.playVideo(); controls.hidden = false; },
            onStateChange: function (e) {
              if (e.data === 0) { clear(); card("The end ✈", "Pick another video below"); return; }
              /* cover YouTube's own "more videos" panel while paused */
              if (e.data === 2 && !cover) { cover = document.createElement("div"); cover.className = "cover"; cover.textContent = "▶ Paused. Tap to keep watching"; cover.onclick = function () { player.playVideo(); }; screen.appendChild(cover); }
              if (e.data === 1 && cover) { cover.remove(); cover = null; }
            },
            onError: function () { clear(); card("This video won't play here", "Try another one"); }
          }
        });
        shield.onclick = function () { if (player && player.getPlayerState) player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo(); };
      }, function () { card("Videos aren't available right now", "Try another app"); });
    }
    VIDEOS.forEach(function (v) { picks.appendChild(button("▶ " + v[0], function () { play(v); })); });
    controls.appendChild(button("⏯ Play / Pause", function () { if (player && player.getPlayerState) player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo(); }));
    controls.appendChild(button("↺ Start over", function () { if (player && player.seekTo) player.seekTo(0, true); }));
    card("ACC TV", "Pick a video below");
    return function () { alive = false; clear(); };
  }

  /* ---------- flight view. The destination stays secret: the race reveals it. ---------- */
  var FACTS = [
    "Austin voters approved creating Austin Community College in December 1972.",
    "ACC opened on September 17, 1973, with 1,726 students.",
    "ACC's first campus was Ridgeview, in East Austin.",
    "The Rio Grande Campus building opened in 1916 as a junior high school.",
    "Austin High School moved into the Rio Grande building in 1925.",
    "The building became ACC's Rio Grande Campus in 1975.",
    "The restored Rio Grande Campus main building had its grand reopening in October 2022.",
    "ACC's motto: Start Here. Get There.",
    "Austin's Congress Avenue Bridge hosts about 1.5 million Mexican free-tailed bats.",
    "That bridge colony is the largest urban bat colony in the world.",
    "Austin is the capital of Texas."
  ];
  var VIEWS = [["map", "🗺 Overhead"], ["wing", "🪟 Wing view"], ["nose", "👨‍✈️ Cockpit"], ["chase", "✈ Outside"]];
  /* the flight follows the Roadblock partner: 1 on the ground, 2-4 climbing, 5 cruising, flight plan = landing */
  function stageFor(rb) {
    if (!rb) return { h: 0, key: "gate", say: "At the gate · waiting for your partner's flight data" };
    if (rb.done) return { h: 0, key: "landed", say: "🛬 Landed! Your partner's destination is verified" };
    if (rb.wait) return { h: .04, key: "final", say: "Final approach · waiting for the judge" };
    var n = Math.max(1, Math.min(6, rb.level || 1));
    if (n === 6) return { h: .2, key: "land", say: "Descending to land · your partner is rebuilding the flight plan" };
    return { h: [0, .25, .5, .75, 1][n - 1], key: n === 1 ? "taxi" : n === 5 ? "cruise" : "climb", say: "Your partner is on Level " + n + " of 5 · " + (n === 1 ? "on the ground" : n === 5 ? "cruising" : "climbing") };
  }
  function flight(api2) {
    var view = "wing", t = 0, fact = 0, h = null, d = 0, now = stageFor(null), alive = true, team = (L.S && L.S.team) || 0;
    var where = document.createElement("p"); where.className = "where"; where.setAttribute("aria-live", "polite"); stage.appendChild(where);
    var c = document.createElement("canvas"); c.width = 640; c.height = 420; stage.appendChild(c); var x = c.getContext("2d");
    var tabs = row(); VIEWS.forEach(function (v) { var b = button(v[1], function () { view = v[0]; Array.prototype.forEach.call(tabs.children, function (n) { n.classList.remove("on"); }); b.classList.add("on"); }); if (v[0] === view) b.classList.add("on"); tabs.appendChild(b); });
    var say = document.createElement("p"); say.setAttribute("aria-live", "polite"); stage.appendChild(say);
    function tell() { say.textContent = "💡 " + FACTS[fact++ % FACTS.length]; } tell(); var timer = setInterval(tell, 8000);
    function poll() { if (!window.RBSync || !RBSync.on || !team) return; RBSync.team(team).then(function (tm) { if (alive) now = stageFor(tm && tm.rb); }, function () {}); }
    poll(); var poller = setInterval(poll, 4000);

    function mix(a, b, k) { return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(",") + ")"; }
    function fade(a, b) { return Math.max(0, Math.min(1, (h - a) / (b - a))); }
    function grad(y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
    function box(px, py, w, ht, col) { x.fillStyle = col; x.fillRect(px, py, w, ht); }
    function poly(pts, col) { x.fillStyle = col; x.beginPath(); pts.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); }
    function cloud(cx, cy, s, a) { x.fillStyle = "rgba(255,255,255," + a + ")"; x.beginPath(); [[0, 0, 28], [30, -12, 34], [64, -2, 26], [34, 10, 34]].forEach(function (p) { x.moveTo(cx + (p[0] + p[2]) * s, cy + p[1] * s); x.arc(cx + p[0] * s, cy + p[1] * s, p[2] * s, 0, 7); }); x.fill(); }
    function sky(day) {
      box(0, 0, 640, 420, grad(0, 420, day ? mix([74, 160, 232], [10, 40, 105], h) : "#0a0b2e", day ? mix([217, 239, 255], [130, 190, 245], h) : "#4b2e83"));
      if (!day || h > .8) { x.fillStyle = day ? "rgba(255,255,255,.5)" : "#fff"; for (var i = 0; i < 60; i++) x.fillRect((i * 97) % 640, (i * 53) % (day ? 90 : 230), 2, 2); }
    }
    /* the airport: terminal, control tower and apron, only seen on or near the ground */
    function airport(day, top) {
      box(0, top, 640, 420 - top, day ? "#8b9099" : "#262a36");
      box(0, top, 640, 8, day ? "#6f9c4e" : "#16251c");
      var shift = -((d * 40) % 900);
      [shift, shift + 900].forEach(function (s) {
        box(s + 60, top - 46, 210, 46, day ? "#d9dde6" : "#343a52");
        for (var i = 0; i < 9; i++) box(s + 72 + i * 22, top - 34, 14, 14, day ? "#4a78b0" : "#ffd98a");
        box(s + 420, top - 92, 16, 92, day ? "#c3c9d4" : "#2e3347"); box(s + 404, top - 112, 48, 22, "#4d1979"); box(s + 410, top - 107, 36, 9, "#9fd8ff");
        box(s + 560, top - 26, 120, 26, day ? "#b7bfcc" : "#2a3046");
      });
    }
    function lines(top) { x.strokeStyle = "#f2c200"; x.lineWidth = 5; x.beginPath(); x.moveTo(0, top + 46); x.lineTo(640, top + 46); x.stroke(); x.fillStyle = "#fff"; for (var i = -1; i < 9; i++) x.fillRect(i * 90 - ((d * 260) % 90), top + 96, 46, 7); }
    /* fields and a river far below: the higher the flight, the smaller everything gets */
    function land(day, top, speed) {
      box(0, top, 640, 420 - top, day ? "#7fae5a" : "#1c2a3a");
      var rows = Math.round(7 + h * 16), size = 1 - h * .72, move = t * speed * (1 - h * .6);
      for (var r = 0; r < rows; r++) {
        var k = (r + move % 1) / rows, y = top + k * k * (420 - top), ht = (420 - top) * (2 * k + 1) / (rows * rows), w = (24 + k * 190) * size;
        for (var i = -1; i < 640 / w + 1; i++) { box(i * w + k * 40, y, w * .72, ht * .82, (i + r - Math.floor(move)) & 1 ? (day ? "#97c06a" : "#22344a") : (day ? "#c9b479" : "#2b2f4a")); if (!day) box(i * w + k * 40 + w * .3, y + ht * .3, 1 + k * 3 * size, 1 + k * 3 * size, "#ffd98a"); }
      }
      x.strokeStyle = day ? "#6fb2ea" : "#2f6fb0"; x.lineWidth = 2 + 9 * size; x.beginPath(); x.moveTo(-10, top + 60); x.bezierCurveTo(180, top + 20, 380, 400, 660, top + 90); x.stroke();
      box(0, top, 640, 420 - top, "rgba(200,225,255," + h * (day ? .4 : .08) + ")");
    }
    /* a sea of clouds underneath once the flight is high */
    function deck(top, day) {
      var a = fade(.55, .95); if (!a) return;
      for (var r = 0; r < 5; r++) for (var i = 0; i < 9; i++) { var s = .55 + r * .28, px = ((i * 120 + r * 57 - t * (12 + r * 14)) % 1080 + 1080) % 1080 - 180; cloud(px, top + 14 + r * r * 9 + ((i * 7) % 11), s, a * (day ? .92 : .35)); }
    }
    function plane(px, py, size, ang) { x.save(); x.translate(px, py); x.rotate(ang); x.translate(-px, -py); P.sticker(x, "plane", px, py, size); x.restore(); }
    function map(day) {
      box(0, 0, 640, 420, day ? "#dfe9d2" : "#14213a");
      x.save(); var z = 1.5 - h * .62; x.translate(320, 210); x.scale(z, z); x.translate(-320, -210);
      x.strokeStyle = day ? "#fff" : "#2a3b5e"; x.lineWidth = 3; for (var i = -4; i < 13; i++) { x.beginPath(); x.moveTo(i * 90 - 40, -200); x.lineTo(i * 90 + 90, 620); x.stroke(); x.beginPath(); x.moveTo(-300, i * 60); x.lineTo(940, i * 60 - 80); x.stroke(); }
      x.strokeStyle = day ? "#8cc4f0" : "#2f6fb0"; x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(-200, 190); x.bezierCurveTo(150, 130, 190, 320, 330, 290); x.bezierCurveTo(450, 260, 500, 350, 840, 300); x.stroke();
      var A = [205, 250], B = [330, 60], C = [470, 170];
      function at(k) { return [(1 - k) * (1 - k) * A[0] + 2 * (1 - k) * k * B[0] + k * k * C[0], (1 - k) * (1 - k) * A[1] + 2 * (1 - k) * k * B[1] + k * k * C[1]]; }
      x.setLineDash([10, 9]); x.strokeStyle = day ? "#4d1979" : "#ffd98a"; x.lineWidth = 3; x.beginPath(); x.moveTo(A[0], A[1]); x.quadraticCurveTo(B[0], B[1], C[0], C[1]); x.stroke(); x.setLineDash([]);
      [A, C].forEach(function (p) { x.fillStyle = "#4d1979"; x.beginPath(); x.arc(p[0], p[1], 8, 0, 7); x.fill(); });
      x.font = "bold 15px sans-serif"; x.textAlign = "center"; x.fillStyle = day ? "#22134a" : "#fff"; x.fillText("Rio Grande Campus", A[0], A[1] + 28); x.fillText("???", C[0], C[1] + 28); x.fillText("Lady Bird Lake", 250, 335);
      var goal = { gate: 0, taxi: 0, climb: h * .9, cruise: .7, land: .86, final: .94, landed: 1 }[now.key];
      map.k = map.k == null ? goal : map.k + (goal - map.k) * .03;
      var p = at(map.k), q = at(Math.min(1, map.k + .02)), o = at(Math.max(0, map.k - .02));
      x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(p[0] + h * 34, p[1] + h * 44, 16, 9, 0, 0, 7); x.fill();
      plane(p[0], p[1], 40 + h * 30, Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2);
      x.restore();
    }
    function wing(day, speed) {
      var top = 262 - h * 40;
      sky(day);
      if (h < .08) { airport(day, top); lines(top); } else { land(day, top, .4); deck(top, day); }
      for (var i = 0; i < 5; i++) { var mid = fade(.15, .4) * (1 - fade(.65, .9)); cloud(700 - ((t * (30 + i * 9 + speed * 60) + i * 170) % 800), h < .15 ? 50 + i * 20 : 90 + i * 40 + h * 40, .5 + i * .1 + mid, .35 + mid * .5); }
      var bob = Math.sin(t * 1.3) * (h > .05 ? 4 : speed * 2);
      x.fillStyle = grad(230, 420, "#f4f7fb", "#8d99ab"); x.beginPath(); x.moveTo(-10, 330 + bob); x.lineTo(470, 236 + bob); x.lineTo(500, 244 + bob); x.lineTo(250, 440); x.lineTo(-10, 440); x.fill();
      x.strokeStyle = "#6d7789"; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 385 + bob); x.lineTo(430, 262 + bob); x.stroke();
      poly([[470, 236 + bob], [516, 178 + bob], [536, 182 + bob], [500, 244 + bob]], "#4d1979");
      x.fillStyle = "#c9d1de"; x.beginPath(); x.ellipse(150, 392 + bob, 74, 30, -.2, 0, 7); x.fill(); x.fillStyle = "#3a4152"; x.beginPath(); x.ellipse(214, 380 + bob, 13, 26, -.2, 0, 7); x.fill();
      function opening() { var l = 70, t0 = 24, w = 500, ht = 372, r = 150; x.moveTo(l + r, t0); x.arcTo(l + w, t0, l + w, t0 + ht, r); x.arcTo(l + w, t0 + ht, l, t0 + ht, r); x.arcTo(l, t0 + ht, l, t0, r); x.arcTo(l, t0, l + w, t0, r); x.closePath(); }
      x.fillStyle = day ? "#e7e3ee" : "#1b1830"; x.beginPath(); x.rect(0, 0, 640, 420); opening(); x.fill("evenodd");
      x.strokeStyle = day ? "#b9b2c9" : "#4a4468"; x.lineWidth = 10; x.beginPath(); opening(); x.stroke();
    }
    /* the runway seen from the cockpit; far away it is small and near the horizon */
    function runway(near) {
      var y0 = 208, y1 = 208 + 190 * near, w0 = 6 + 14 * near, w1 = 20 + 300 * near;
      poly([[320 - w0, y0], [320 + w0, y0], [320 + w1, y1], [320 - w1, y1]], "#4a4d57");
      for (var i = 0; i < 7; i++) { var k = ((i + d * 3) % 7) / 7, y = y0 + k * k * (y1 - y0); box(320 - (1 + 5 * k * near), y, 2 + 10 * k * near, 3 + 22 * k * near, "#fff"); }
      x.fillStyle = "#ffd98a"; for (var j = 0; j <= 6; j++) { var q = j / 6, yy = y0 + q * q * (y1 - y0), ww = w0 + (w1 - w0) * q * q; [-1, 1].forEach(function (s) { x.beginPath(); x.arc(320 + s * ww, yy, 2 + 3 * q * near, 0, 7); x.fill(); }); }
    }
    function nose(day) {
      sky(day);
      var landing = now.key === "land" || now.key === "final" || now.key === "landed";
      if (h < .08) { airport(day, 208); box(0, 208, 640, 212, day ? "#6f9c4e" : "#16251c"); runway(1); }
      else { land(day, 208, .6); deck(208, day); if (landing) runway(Math.max(.15, 1 - h * 3.5)); }
      for (var i = 0; i < 6; i++) { if (h < .2) break; var k = ((t * .12 + i / 6) % 1); cloud(320 + (i % 2 ? 1 : -1) * (40 + k * 420) - 40 * k, 190 - k * 150, .25 + k * 1.6, .8 * (1 - k * .5)); }
      x.fillStyle = "#15161d"; x.beginPath(); x.moveTo(0, 420); x.lineTo(0, 300); x.quadraticCurveTo(320, 232, 640, 300); x.lineTo(640, 420); x.fill();
      x.strokeStyle = "#15161d"; x.lineWidth = 16; x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 268); x.moveTo(0, 40); x.lineTo(60, 300); x.moveTo(640, 40); x.lineTo(580, 300); x.stroke();
      [[150, "ALT", h], [320, "HDG", .5], [490, "SPD", h > .02 ? .4 + h * .5 : 0]].forEach(function (g) { x.fillStyle = "#06231c"; x.beginPath(); x.arc(g[0], 356, 46, 0, 7); x.fill(); x.strokeStyle = "#7ef0d0"; x.lineWidth = 3; x.stroke(); var a = -Math.PI * 1.25 + g[2] * Math.PI * 1.5 + Math.sin(t * 2) * .03; x.beginPath(); x.moveTo(g[0], 356); x.lineTo(g[0] + Math.cos(a) * 34, 356 + Math.sin(a) * 34); x.stroke(); x.fillStyle = "#7ef0d0"; x.textAlign = "center"; x.font = "bold 13px monospace"; x.fillText(g[1], g[0], 384); });
    }
    function chase(day, speed, climb) {
      sky(day);
      var top = 300 + h * 45;
      if (h < .08) { airport(day, 300); lines(300); } else { land(day, top, .35); deck(top - 6, day); }
      for (var i = 0; i < 7; i++) cloud(760 - ((t * (8 + i * 6 + speed * 80) + i * 140) % 900), h < .15 ? 30 + (i * 23) % 90 : 40 + (i * 67) % 270, .4 + (i % 3) * .3, .65);
      var y = 318 - Math.min(1, h * 1.6) * 150 + (h > .05 ? Math.sin(t * 1.1) * 8 : 0);
      if (h > .02 && h < .5) { x.fillStyle = "rgba(0,0,0," + .25 * (1 - h * 2) + ")"; x.beginPath(); x.ellipse(350, 372, 130 * (1 - h), 10, 0, 0, 7); x.fill(); }
      x.save(); x.translate(340, y); x.rotate(climb > .01 ? -.14 : climb < -.01 ? .08 : 0); x.translate(-340, -y);
      if (h < .3) [[262, y + 24], [420, y + 26]].forEach(function (w) { box(w[0] - 3, w[1], 6, 26, "#4a4d57"); x.fillStyle = "#14151b"; x.beginPath(); x.arc(w[0], w[1] + 30, 13, 0, 7); x.fill(); x.fillStyle = "#b9c0cc"; x.beginPath(); x.arc(w[0], w[1] + 30, 4, 0, 7); x.fill(); });
      if (h > .1) { x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, y + 8); x.lineTo(200, y + 8); x.stroke(); }
      poly([[330, y], [268, y - 62], [300, y - 62], [380, y]], "#cfd6e4");
      x.fillStyle = grad(y - 30, y + 34, "#ffffff", "#c3ccdc"); x.beginPath(); x.moveTo(200, y - 6); x.quadraticCurveTo(230, y - 30, 420, y - 26); x.quadraticCurveTo(490, y - 18, 492, y + 4); x.quadraticCurveTo(478, y + 28, 400, y + 28); x.lineTo(250, y + 22); x.closePath(); x.fill();
      poly([[206, y - 4], [178, y - 78], [214, y - 78], [268, y - 20]], "#4d1979"); box(232, y + 6, 250, 7, "#4d1979");
      x.fillStyle = "#24406e"; for (var w = 0; w < 9; w++) { x.beginPath(); x.arc(288 + w * 18, y - 14, 4.5, 0, 7); x.fill(); } poly([[440, y - 18], [470, y - 12], [468, y - 3], [440, y - 4]], "#24406e");
      x.fillStyle = "#4d1979"; x.textAlign = "center"; x.font = "bold 15px sans-serif"; x.fillText("SD&CS AIRLINES", 350, y + 3);
      poly([[330, y + 10], [254, y + 92 - (h < .3 ? 40 : 0)], [292, y + 92 - (h < .3 ? 40 : 0)], [396, y + 14]], "#e4e9f2");
      x.fillStyle = "#8d99ab"; P.round(x, 322, y + (h < .3 ? 26 : 38), 52, 24, 12); x.fill();
      x.restore();
    }
    var raf, last = performance.now();
    (function frame(ts) {
      ts = ts || last; var dt = Math.min(.05, (ts - last) / 1000); t += dt; last = ts; var day = L.light();
      if (h === null || !team) h = now.h;
      var climb = now.h - h; h += Math.max(-.16 * dt, Math.min(.16 * dt, climb)); if (Math.abs(now.h - h) < .002) h = now.h;
      var speed = now.key === "gate" || (now.key === "landed" && h === 0) ? 0 : now.key === "taxi" ? .12 : .4 + h * .6; d += dt * speed;
      ({ map: map, wing: wing, nose: nose, chase: chase })[view](day, speed, climb);
      if (where.textContent !== now.say) where.textContent = now.say;
      var mph = speed === 0 ? 0 : now.key === "taxi" ? 14 : Math.round(160 + h * 300);
      api2("ALT " + (Math.round(h * 320) * 100).toLocaleString() + " ft · " + mph + " mph");
      raf = requestAnimationFrame(frame);
    })();
    return function () { alive = false; cancelAnimationFrame(raf); clearInterval(timer); clearInterval(poller); };
  }

  /* ---------- app menu ---------- */
  var G = L.games, arcade = L.arcade;
  var APPS = [
    ["Flight View", "Follow your partner", "✈️", ["#1d5fae", "#0c1f52"], "The plane climbs as your partner clears each level, then lands.", function () { return flight(L.score); }, true],
    ["Photo Booth", "4 shots + stickers", "📸", ["#e0559a", "#6d1245"], "Get ready for four photos, then decorate.", booth, true],
    ["Bat Flap", "Beat your best", "🦇", ["#7a4fd6", "#1b0a3c"], "Tap or press space to fly through the gaps.", G.flap],
    ["Bug Catch", "Debug with a basket", "🧺", ["#c9702a", "#5a2408"], "Move the basket to catch bugs. Leave the good code.", function () { return arcade(G.basket); }],
    ["Bug Blaster", "Aim and launch", "🎯", ["#2f9a5a", "#0b3a22"], "Pull the bat back, line up the dots and let go.", function () { return arcade(G.launch); }],
    ["Riverbat Match", "Line up three", "💜", ["#b0459b", "#3d0f4f"], "Tap two neighbors to swap them. Line up three.", G.match],
    ["Campus Stack", "Fill the rows", "🧱", ["#d0453b", "#4d0f1e"], "Arrows move and turn, space drops. ★ courage ♥ compassion ☀ joy ✓ yes", function () { return arcade(G.stacker, 360, 640); }],
    ["Patch Panel", "Wire the network", "🔌", ["#14929a", "#06323f"], "Drag a cable between each matching pair. Cables can't cross, and every square must be used.", function () { return arcade(G.patch); }],
    ["Shuttle Rush", "Dodge traffic", "🚍", ["#3a7bd5", "#12275c"], "Left and right arrows to dodge traffic. Or tap a side.", function () { return arcade(G.lanes({ hero: "🚍", stuff: ["🚘", "🚖", "🚔"], ground: "#2f5a46", road: "#33333d" })); }],
    ["ACC TV", "Watch in your seat", "📺", ["#6b2fa8", "#1d0838"], "Pick a video.", tv]
  ];
  var stop = null;
  function home() { if (stop) stop(); stop = null; stage.textContent = ""; L.score(""); $("#app").hidden = true; $("#home").hidden = false; }
  APPS.forEach(function (a) {
    var b = document.createElement("button"); b.type = "button"; if (a[6]) b.className = "wide";
    b.style.background = "linear-gradient(150deg," + a[3][0] + "," + a[3][1] + ")";
    [["i", a[2]], ["b", a[0]], ["small", a[1]]].forEach(function (p) { var e = document.createElement(p[0]); e.textContent = p[1]; b.appendChild(e); });
    b.onclick = function () { $("#home").hidden = true; $("#app").hidden = false; $("#appName").textContent = a[0]; $("#how").textContent = a[4]; stop = a[5](); scrollTo(0, 0); };
    $("#apps").appendChild(b);
  });
  L.tap($("#homeBtn"), home);
  if (L.staff) { $("#homeBtn").hidden = true; $("#apps").children[1].click(); }
})();
