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
  function compose(shots, b, stickers) {
    /* four cells the same shape as the photos, so nothing is cropped */
    var f = shots[0], wide = f.width >= f.height, cw = wide ? 745 : Math.round(900 * f.width / f.height), ch = wide ? Math.round(745 * f.height / f.width) : 900;
    var W = Math.max(cw * 2 + 110, 1300), H = ch * 2 + 320, mid = W / 2;
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, b.a); g.addColorStop(1, b.b); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalAlpha = .16; for (var i = 0; i < 8 * (Math.ceil(H / 290) + 1); i++) P.sticker(x, b.motif, (i % 8) * 220 + (Math.floor(i / 8) % 2) * 110, Math.floor(i / 8) * 290 + 20, 70, (i % 3 - 1) * .3); x.globalAlpha = 1;
    shots.forEach(function (s, i) {
      var l = i % 2 ? mid + 10 : mid - 10 - cw, t = 165 + Math.floor(i / 2) * (ch + 20);
      P.cover(x, s, l, t, cw, ch, 22); x.strokeStyle = "#fff"; x.lineWidth = 8; P.round(x, l, t, cw, ch, 22); x.stroke();
    });
    x.strokeStyle = b.line; x.lineWidth = 12; P.round(x, 18, 18, W - 36, H - 36, 34); x.stroke();
    x.fillStyle = "#fff";
    if (b.img) { var k = Math.min(900 / b.img.width, 110 / b.img.height); x.drawImage(b.img, mid - b.img.width * k / 2, 90 - b.img.height * k / 2, b.img.width * k, b.img.height * k); }
    else P.fit(x, b.title, mid, 120, 84, W - 360);
    P.fit(x, "#StartHereGetThere  ·  The Amazing Race: Riverbat Edition 2027", mid, H - 60, 44, W - 160);
    P.sticker(x, b.motif, 95, 92, 105, -.2); P.sticker(x, b.motif, W - 95, 92, 105, .2);
    stickers.forEach(function (s) { P.sticker(x, s.k, s.x, s.y, 190, s.r); });
    return c;
  }
  function booth() {
    var alive = true, stream = null, shots = [], border = BORDERS[0], stickers = [], held = null, out = null;
    var wrap = document.createElement("div"); wrap.className = "camwrap"; stage.appendChild(wrap);
    var v = document.createElement("video"); v.className = "cam"; v.autoplay = v.playsInline = v.muted = true; wrap.appendChild(v);
    var count = document.createElement("b"); count.hidden = true; wrap.appendChild(count);
    var view = document.createElement("canvas"); view.className = "booth"; view.hidden = true; stage.appendChild(view);
    var shoot = row(), borders = row(), extras = row(), actions = row(); borders.hidden = extras.hidden = actions.hidden = true;
    function draw() { out = compose(shots, border, stickers); view.width = out.width; view.height = out.height; view.getContext("2d").drawImage(out, 0, 0); send.disabled = false; send.textContent = "📤 SEND TO FACILITATOR"; }
    var snap = button("📸 Start (4 photos)", function () {
      if (!v.videoWidth) return; snap.disabled = true; shots = [];
      (function next() {
        if (!alive) return; if (shots.length === 4) { wrap.hidden = shoot.hidden = true; view.hidden = borders.hidden = extras.hidden = actions.hidden = false; $("#how").textContent = "Pick a border and add stickers. Then tap SEND TO FACILITATOR."; return draw(); }
        $("#how").textContent = "Photo " + (shots.length + 1) + " of 4. Strike a pose!";
        P.countdown(count, 3).then(function () { if (!alive) return; shots.push(P.grab(v)); next(); });
      })();
    }); shoot.appendChild(snap);
    BORDERS.forEach(function (b, i) { var el = button(b.name, function () { border = b; Array.prototype.forEach.call(borders.children, function (n) { n.classList.remove("on"); }); el.classList.add("on"); draw(); }); if (!i) el.classList.add("on"); borders.appendChild(el); });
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
    actions.appendChild(button("↺ Retake", function () { stickers = []; view.hidden = borders.hidden = extras.hidden = actions.hidden = true; wrap.hidden = shoot.hidden = false; snap.disabled = false; }));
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
  function flight(api2) {
    var view = "map", t = 0, fact = 0;
    var c = document.createElement("canvas"); c.width = 640; c.height = 420; stage.appendChild(c); var x = c.getContext("2d");
    var tabs = row(); VIEWS.forEach(function (v, i) { var b = button(v[1], function () { view = v[0]; Array.prototype.forEach.call(tabs.children, function (n) { n.classList.remove("on"); }); b.classList.add("on"); }); if (!i) b.classList.add("on"); tabs.appendChild(b); });
    var say = document.createElement("p"); say.setAttribute("aria-live", "polite"); stage.appendChild(say);
    function tell() { say.textContent = "💡 " + FACTS[fact++ % FACTS.length]; } tell(); var timer = setInterval(tell, 8000);
    function grad(y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
    function cloud(cx, cy, s, a) { x.fillStyle = "rgba(255,255,255," + a + ")"; x.beginPath(); [[0, 0, 28], [30, -12, 34], [64, -2, 26], [34, 10, 34]].forEach(function (p) { x.moveTo(cx + (p[0] + p[2]) * s, cy + p[1] * s); x.arc(cx + p[0] * s, cy + p[1] * s, p[2] * s, 0, 7); }); x.fill(); }
    function sky(day) {
      x.fillStyle = grad(0, 420, day ? "#2f86dd" : "#0a0b2e", day ? "#d9efff" : "#4b2e83"); x.fillRect(0, 0, 640, 420);
      if (!day) { x.fillStyle = "#fff"; for (var i = 0; i < 60; i++) x.fillRect((i * 97) % 640, (i * 53) % 230, 2, 2); }
    }
    /* patchwork ground with a river, seen at a slant and sliding past */
    function ground(day, top, speed) {
      x.fillStyle = day ? "#7fae5a" : "#1c2a3a"; x.fillRect(0, top, 640, 420 - top);
      for (var r = 0; r < 9; r++) { var k = (r + (t * speed) % 1) / 9, y = top + k * k * (420 - top), h = (420 - top) * (2 * k + 1) / 81, w = 30 + k * 180;
        for (var i = -1; i < 640 / w + 1; i++) { x.fillStyle = (i + r - Math.floor(t * speed)) & 1 ? (day ? "#97c06a" : "#22344a") : (day ? "#c9b479" : "#2b2f4a"); x.fillRect(i * w + k * 40, y, w * .7, h * .8); if (!day) { x.fillStyle = "#ffd98a"; x.fillRect(i * w + k * 40 + w * .3, y + h * .3, 1 + k * 3, 1 + k * 3); } } }
    }
    function plane(px, py, size, ang, color) { x.save(); x.translate(px, py); x.rotate(ang); x.translate(-px, -py); P.sticker(x, "plane", px, py, size); x.restore(); }
    function map(day) {
      x.fillStyle = day ? "#dfe9d2" : "#14213a"; x.fillRect(0, 0, 640, 420);
      x.strokeStyle = day ? "#fff" : "#2a3b5e"; x.lineWidth = 3; for (var i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 90 - 40, 0); x.lineTo(i * 90 + 30, 420); x.stroke(); x.beginPath(); x.moveTo(0, i * 60); x.lineTo(640, i * 60 - 40); x.stroke(); }
      x.strokeStyle = day ? "#8cc4f0" : "#2f6fb0"; x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(-10, 160); x.bezierCurveTo(150, 130, 190, 300, 330, 262); x.bezierCurveTo(450, 232, 500, 350, 660, 330); x.stroke();
      var home = [320, 178];
      x.setLineDash([10, 9]); x.strokeStyle = day ? "#4d1979" : "#ffd98a"; x.lineWidth = 3; x.beginPath(); x.ellipse(home[0], home[1], 190, 120, -.15, 0, 7); x.stroke(); x.setLineDash([]);
      var a = t * .25, ex = Math.cos(a) * 190, ey = Math.sin(a) * 120, ca = Math.cos(-.15), sa = Math.sin(-.15);
      var px = home[0] + ex * ca - ey * sa, py = home[1] + ex * sa + ey * ca, dx = -Math.sin(a) * 190, dy = Math.cos(a) * 120;
      x.fillStyle = "#4d1979"; x.beginPath(); x.arc(home[0], home[1], 8, 0, 7); x.fill();
      x.font = "bold 15px sans-serif"; x.textAlign = "left"; x.fillStyle = day ? "#22134a" : "#fff"; x.fillText("Rio Grande Campus", home[0] + 14, home[1] + 5); x.fillText("Lady Bird Lake", 86, 268); x.fillText("AUSTIN, TEXAS", 24, 34); x.fillText("Destination: ???", 490, 400);
      plane(px, py, 62, Math.atan2(dx * sa + dy * ca, dx * ca - dy * sa) + Math.PI / 2);
    }
    function wing(day) {
      sky(day); ground(day, 250, .35); for (var i = 0; i < 5; i++) cloud(700 - ((t * (30 + i * 9) + i * 170) % 800), 190 + i * 22, .5 + i * .1, .85);
      var bob = Math.sin(t * 1.3) * 4;
      x.fillStyle = grad(230, 420, "#f4f7fb", "#8d99ab"); x.beginPath(); x.moveTo(-10, 330 + bob); x.lineTo(470, 236 + bob); x.lineTo(500, 244 + bob); x.lineTo(250, 440); x.lineTo(-10, 440); x.fill();
      x.strokeStyle = "#6d7789"; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 385 + bob); x.lineTo(430, 262 + bob); x.stroke();
      x.fillStyle = "#4d1979"; x.beginPath(); x.moveTo(470, 236 + bob); x.lineTo(516, 178 + bob); x.lineTo(536, 182 + bob); x.lineTo(500, 244 + bob); x.fill();
      x.fillStyle = "#c9d1de"; x.beginPath(); x.ellipse(150, 392 + bob, 74, 30, -.2, 0, 7); x.fill(); x.fillStyle = "#3a4152"; x.beginPath(); x.ellipse(214, 380 + bob, 13, 26, -.2, 0, 7); x.fill();
      /* window frame: everything outside the rounded opening */
      function opening() { var l = 70, t0 = 24, w = 500, h = 372, r = 150; x.moveTo(l + r, t0); x.arcTo(l + w, t0, l + w, t0 + h, r); x.arcTo(l + w, t0 + h, l, t0 + h, r); x.arcTo(l, t0 + h, l, t0, r); x.arcTo(l, t0, l + w, t0, r); x.closePath(); }
      x.fillStyle = day ? "#e7e3ee" : "#1b1830"; x.beginPath(); x.rect(0, 0, 640, 420); opening(); x.fill("evenodd");
      x.strokeStyle = day ? "#b9b2c9" : "#4a4468"; x.lineWidth = 10; x.beginPath(); opening(); x.stroke();
    }
    function nose(day) {
      sky(day); ground(day, 205, .55); for (var i = 0; i < 6; i++) { var k = ((t * .12 + i / 6) % 1); cloud(320 + (i % 2 ? 1 : -1) * (40 + k * 420) - 40 * k, 190 - k * 150, .25 + k * 1.6, .8 * (1 - k * .5)); }
      x.fillStyle = "#15161d"; x.beginPath(); x.moveTo(0, 420); x.lineTo(0, 300); x.quadraticCurveTo(320, 232, 640, 300); x.lineTo(640, 420); x.fill();
      x.strokeStyle = "#15161d"; x.lineWidth = 16; x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 268); x.moveTo(0, 40); x.lineTo(60, 300); x.moveTo(640, 40); x.lineTo(580, 300); x.stroke();
      [[150, "ALT"], [320, "HDG"], [490, "SPD"]].forEach(function (d, i) { x.fillStyle = "#06231c"; x.beginPath(); x.arc(d[0], 356, 46, 0, 7); x.fill(); x.strokeStyle = "#7ef0d0"; x.lineWidth = 3; x.stroke(); var a = Math.sin(t * .7 + i * 2) * .5 - Math.PI / 2; x.beginPath(); x.moveTo(d[0], 356); x.lineTo(d[0] + Math.cos(a) * 34, 356 + Math.sin(a) * 34); x.stroke(); x.fillStyle = "#7ef0d0"; x.textAlign = "center"; x.font = "bold 13px monospace"; x.fillText(d[1], d[0], 382); });
    }
    function chase(day) {
      sky(day); for (var i = 0; i < 7; i++) cloud(760 - ((t * (20 + i * 14) + i * 140) % 900), 40 + (i * 67) % 270, .4 + (i % 3) * .3, .75);
      ground(day, 340, .3);
      var y = 190 + Math.sin(t * 1.1) * 12;
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, y + 8); x.lineTo(200, y + 8); x.stroke();
      x.fillStyle = "#cfd6e4"; x.beginPath(); x.moveTo(330, y); x.lineTo(268, y - 62); x.lineTo(300, y - 62); x.lineTo(380, y); x.fill();
      x.fillStyle = grad(y - 30, y + 34, "#ffffff", "#c3ccdc"); x.beginPath(); x.moveTo(200, y - 6); x.quadraticCurveTo(230, y - 30, 420, y - 26); x.quadraticCurveTo(490, y - 18, 492, y + 4); x.quadraticCurveTo(478, y + 28, 400, y + 28); x.lineTo(250, y + 22); x.closePath(); x.fill();
      x.fillStyle = "#4d1979"; x.beginPath(); x.moveTo(206, y - 4); x.lineTo(178, y - 78); x.lineTo(214, y - 78); x.lineTo(268, y - 20); x.fill(); x.fillRect(232, y + 6, 250, 7);
      x.fillStyle = "#24406e"; for (var w = 0; w < 9; w++) { x.beginPath(); x.arc(288 + w * 18, y - 14, 4.5, 0, 7); x.fill(); } x.beginPath(); x.moveTo(440, y - 18); x.lineTo(470, y - 12); x.lineTo(468, y - 3); x.lineTo(440, y - 4); x.fill();
      x.fillStyle = "#4d1979"; x.textAlign = "center"; x.font = "bold 15px sans-serif"; x.fillText("SD&CS AIRLINES", 350, y + 3);
      x.fillStyle = "#e4e9f2"; x.beginPath(); x.moveTo(330, y + 10); x.lineTo(254, y + 92); x.lineTo(292, y + 92); x.lineTo(396, y + 14); x.fill();
      x.fillStyle = "#8d99ab"; P.round(x, 322, y + 38, 52, 24, 12); x.fill();
    }
    var raf, last = performance.now();
    (function frame(now) {
      now = now || last; t += Math.min(.05, (now - last) / 1000); last = now; var day = L.light();
      ({ map: map, wing: wing, nose: nose, chase: chase })[view](day);
      api2("ALT " + Math.round(30000 + Math.sin(t / 5) * 120).toLocaleString() + " ft · " + Math.round(455 + Math.sin(t / 3) * 6) + " mph");
      raf = requestAnimationFrame(frame);
    })();
    return function () { cancelAnimationFrame(raf); clearInterval(timer); };
  }

  /* ---------- app menu ---------- */
  var G = L.games, arcade = L.arcade;
  var APPS = [
    ["Flight View", "Where are we?", "✈️", ["#1d5fae", "#0c1f52"], "Switch views and catch a fun fact.", function () { return flight(L.score); }, true],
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
  $("#homeBtn").onclick = home;
  if (L.staff) { $("#homeBtn").hidden = true; $("#apps").children[1].click(); }
})();
