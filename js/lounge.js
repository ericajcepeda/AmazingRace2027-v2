/* Seatback screen: something for the Fast Forward partner to do while waiting.
   All games are original. A photo leaves this computer only if the student sends or saves it. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var S = null; try { S = JSON.parse(localStorage.getItem("rb26_ff_state_v1")); } catch (e) {}
  var cleared = !!(S && S.step >= 7);
  $("#done").classList.toggle("wait", !cleared);
  $("#doneTitle").textContent = cleared ? "PUZZLE COMPLETE" : "NOT CLEARED YET";
  $("#doneWho").textContent = S && S.team ? "Team " + S.team + " · " + (S.name || "racer") + (cleared ? " · waiting for their partner" : "") : "No team checked in on this computer";
  if (!cleared) $("#done .tick").textContent = "✋";
  $("#back").textContent = cleared ? "My clearance" : "Back to the puzzle";

  var stage = $("#stage"), stop = null;
  function score(t) { $("#score").textContent = t; }
  function button(text, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "b"; b.textContent = text; b.onclick = fn; return b; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function emoji(x, ch, px, py, size, rot) { x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.font = size + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(ch, 0, 0); x.restore(); }

  /* shared canvas loop: a game gives reset(), step(dt, x), and down/move/up/key */
  function arcade(make) {
    var c = document.createElement("canvas"); c.width = 640; c.height = 420; c.tabIndex = 0; stage.appendChild(c);
    var x = c.getContext("2d"), over = false, last = 0, raf = 0, g;
    var api = { end: function (msg) { over = msg || "Game over"; }, score: score };
    g = make(api); g.reset();
    function at(e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * 640 / r.width, y: (e.clientY - r.top) * 420 / r.height }; }
    c.onpointerdown = function (e) { e.preventDefault(); if (over) { over = false; g.reset(); return; } if (g.down) g.down(at(e)); };
    c.onpointermove = function (e) { if (!over && g.move) g.move(at(e)); };
    c.onpointerup = c.onpointerleave = function (e) { if (!over && g.up) g.up(at(e)); };
    function key(e) { if (!/^(Arrow| )/.test(e.key)) return; e.preventDefault(); if (over) { over = false; g.reset(); return; } if (g.key) g.key(e.key); }
    addEventListener("keydown", key);
    function frame(t) {
      var dt = Math.min(.033, (t - last) / 1000 || .016); last = t;
      if (!over) g.step(dt, x);
      if (over) { x.fillStyle = "#000a"; x.fillRect(150, 165, 340, 90); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 26px sans-serif"; x.fillText(over, 320, 205); x.font = "16px sans-serif"; x.fillText("Tap to play again", 320, 235); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); removeEventListener("keydown", key); };
  }
  function sky(x, a, b) { var g = x.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 640, 420); }

  function flap(api) {
    var y, v, walls, n, t, going;
    function hop() { going = true; v = -330; }
    return {
      reset: function () { y = 200; v = 0; walls = []; n = 0; t = 0; going = false; api.score("0"); },
      down: hop, key: hop,
      step: function (dt, x) {
        sky(x, "#1b1245", "#6a2a8a");
        if (going) {
          v += 900 * dt; y += v * dt; t -= dt;
          if (t <= 0) { t = 1.7; walls.push({ x: 660, gap: rnd(110, 300) }); }
          walls.forEach(function (w) {
            w.x -= 170 * dt;
            if (!w.done && w.x + 60 < 140) { w.done = 1; api.score(String(++n)); }
            if (w.x < 160 && w.x + 60 > 120 && (y - 14 < w.gap - 75 || y + 14 > w.gap + 75)) api.end("Bonk! Score " + n);
          });
          walls = walls.filter(function (w) { return w.x > -70; });
          if (y > 410 || y < -20) api.end("Bonk! Score " + n);
        }
        x.fillStyle = "#7ef0d0"; walls.forEach(function (w) { x.fillRect(w.x, 0, 60, w.gap - 75); x.fillRect(w.x, w.gap + 75, 60, 420); });
        emoji(x, "🦇", 140, y, 40);
        if (!going) emoji(x, "Tap or press space to flap", 320, 320, 20);
      }
    };
  }

  function slice(api) {
    var things, trail, n, lives, t, held;
    var GOOD = ["🌮", "☕", "📚", "🍎", "🍕", "💾"];
    return {
      reset: function () { things = []; trail = []; n = 0; lives = 3; t = 0; held = false; api.score("0 · ♥♥♥"); },
      down: function (p) { held = true; trail = [p]; },
      up: function () { held = false; trail = []; },
      move: function (p) {
        if (!held) return; trail.push(p); if (trail.length > 8) trail.shift();
        things.forEach(function (o) {
          if (o.cut || Math.hypot(o.x - p.x, o.y - p.y) > 34) return; o.cut = 1;
          if (o.ch === "🐞") { lives--; } else n++;
          api.score(n + " · " + "♥♥♥".slice(0, Math.max(0, lives))); if (lives <= 0) api.end("Too many bugs! Score " + n);
        });
      },
      step: function (dt, x) {
        sky(x, "#2a0f3a", "#4b2e83"); t -= dt;
        if (t <= 0) { t = rnd(.5, 1); things.push({ x: rnd(80, 560), y: 450, vx: rnd(-90, 90), vy: rnd(-640, -500), ch: Math.random() < .18 ? "🐞" : GOOD[Math.floor(rnd(0, GOOD.length))] }); }
        things.forEach(function (o) { o.vy += 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.cut) { emoji(x, "✨", o.x, o.y, 40); } else emoji(x, o.ch, o.x, o.y, 46); });
        things = things.filter(function (o) { return o.y < 470; });
        x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath(); trail.forEach(function (p, i) { i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); }); x.stroke();
      }
    };
  }

  function launch(api) {
    var blocks, bat, drag, shots, level = 1;
    var HOME = { x: 100, y: 310 };
    function load() { bat = { x: HOME.x, y: HOME.y, vx: 0, vy: 0, fly: false }; }
    function build() {
      blocks = []; for (var col = 0; col < 3; col++) { var h = 2 + Math.floor(rnd(0, 2 + Math.min(level, 2))); for (var r = 0; r < h; r++) blocks.push({ x: 390 + col * 75, y: 350 - r * 48, bug: r === h - 1, vy: 0 }); }
      shots = 5; load(); info();
    }
    function info() { api.score("Tower " + level + " · " + shots + " bats"); }
    return {
      reset: function () { level = 1; drag = false; build(); },
      down: function (p) { if (!bat.fly && Math.hypot(p.x - bat.x, p.y - bat.y) < 60) drag = true; },
      move: function (p) { if (!drag) return; bat.x = Math.max(20, Math.min(HOME.x + 30, p.x)); bat.y = Math.max(230, Math.min(390, p.y)); },
      up: function () { if (!drag) return; drag = false; bat.vx = (HOME.x - bat.x) * 9; bat.vy = (HOME.y - bat.y) * 9; if (Math.hypot(bat.vx, bat.vy) < 60) return load(); bat.fly = true; shots--; info(); },
      step: function (dt, x) {
        sky(x, "#123a5a", "#7a4a8a"); x.fillStyle = "#2f7a4a"; x.fillRect(0, 374, 640, 46);
        if (bat.fly) {
          bat.vy += 600 * dt; bat.x += bat.vx * dt; bat.y += bat.vy * dt;
          blocks = blocks.filter(function (b) { if (Math.abs(b.x - bat.x) < 40 && Math.abs(b.y - bat.y) < 40) { bat.vx *= .72; bat.vy *= .72; return false; } return true; });
          if (bat.x > 660 || bat.y > 372 || Math.hypot(bat.vx, bat.vy) < 90) { load(); if (!blocks.some(function (b) { return b.bug; })) { level++; build(); } else if (!shots) api.end("Out of bats! Tower " + level); }
        }
        blocks.sort(function (a, b) { return b.y - a.y; }).forEach(function (b, i) {
          var floor = 350; blocks.slice(0, i).forEach(function (o) { if (o.x === b.x) floor = Math.min(floor, o.y - 48); });
          if (b.y < floor) { b.vy += 900 * dt; b.y = Math.min(floor, b.y + b.vy * dt); } else b.vy = 0;
          x.fillStyle = "#c98a4b"; x.fillRect(b.x - 24, b.y - 24, 48, 47); if (b.bug) emoji(x, "🐞", b.x, b.y, 30);
        });
        x.strokeStyle = "#5a3a1a"; x.lineWidth = 8; x.beginPath(); x.moveTo(HOME.x, 374); x.lineTo(HOME.x, HOME.y + 10); x.stroke();
        if (drag) { x.lineWidth = 3; x.beginPath(); x.moveTo(HOME.x, HOME.y + 10); x.lineTo(bat.x, bat.y); x.stroke(); }
        emoji(x, "🦇", bat.x, bat.y, 38);
      }
    };
  }

  /* three-lane runner and driver share one engine */
  function lanes(o) {
    return function (api) {
      var lane, pos, things, d, t, jump, start;
      function move(k) { if (k === "ArrowLeft") lane = Math.max(0, lane - 1); else if (k === "ArrowRight") lane = Math.min(2, lane + 1); else if (o.jump && jump <= 0) jump = .7; }
      return {
        reset: function () { lane = 1; pos = 1; things = []; d = 0; t = 0; jump = 0; api.score("0 m"); },
        key: move,
        down: function (p) { start = p; },
        up: function (p) { if (!start) return; var dx = p.x - start.x, dy = p.y - start.y; if (o.jump && dy < -40) move("ArrowUp"); else if (Math.abs(dx) > 40) move(dx < 0 ? "ArrowLeft" : "ArrowRight"); else if (p.x < 214) move("ArrowLeft"); else if (p.x > 426) move("ArrowRight"); else move("ArrowUp"); start = null; },
        step: function (dt, x) {
          var speed = 210 + d / 6; d += dt * speed / 14; t -= dt; jump -= dt; pos += (lane - pos) * Math.min(1, dt * 14);
          x.fillStyle = o.ground; x.fillRect(0, 0, 640, 420); x.fillStyle = o.road; x.fillRect(140, 0, 360, 420);
          x.strokeStyle = "#fff8"; x.lineWidth = 4; x.setLineDash([26, 26]); x.lineDashOffset = -(d * 14) % 52; [260, 380].forEach(function (l) { x.beginPath(); x.moveTo(l, 0); x.lineTo(l, 420); x.stroke(); }); x.setLineDash([]);
          if (t <= 0) { t = Math.max(.55, 1.15 - d / 2500); things.push({ l: Math.floor(rnd(0, 3)), y: -30, ch: o.stuff[Math.floor(rnd(0, o.stuff.length))] }); }
          things.forEach(function (s) { s.y += speed * dt; emoji(x, s.ch, 200 + s.l * 120, s.y, 46); if (s.l === Math.round(pos) && Math.abs(s.y - 350) < 34 && jump <= 0) api.end("Crash! " + Math.floor(d) + " m"); });
          things = things.filter(function (s) { return s.y < 460; });
          var up = jump > 0 ? Math.sin((1 - jump / .7) * Math.PI) : 0;
          emoji(x, o.hero, 200 + pos * 120, 350 - up * 40, 52 + up * 16, o.turn);
          api.score(Math.floor(d) + " m");
        }
      };
    };
  }

  function match() {
    var ICONS = ["🦇", "💜", "📚", "☕", "💻", "🌮"], N = 7, board = [], sel = -1, n = 0, busy = false, alive = true;
    var el = document.createElement("div"); el.className = "match"; stage.appendChild(el);
    function pick() { return ICONS[Math.floor(rnd(0, ICONS.length))]; }
    function runs() {
      var hit = {};
      for (var i = 0; i < N * N; i++) {
        if (i % N <= N - 3 && board[i] === board[i + 1] && board[i] === board[i + 2]) hit[i] = hit[i + 1] = hit[i + 2] = 1;
        if (i < N * (N - 2) && board[i] === board[i + N] && board[i] === board[i + 2 * N]) hit[i] = hit[i + N] = hit[i + 2 * N] = 1;
      }
      return Object.keys(hit).map(Number);
    }
    function drop(cells) {
      cells.forEach(function (i) { board[i] = null; });
      for (var col = 0; col < N; col++) {
        var keep = []; for (var r = N - 1; r >= 0; r--) if (board[r * N + col]) keep.push(board[r * N + col]);
        for (var r2 = N - 1; r2 >= 0; r2--) board[r2 * N + col] = keep.shift() || pick();
      }
    }
    function draw() { el.textContent = ""; board.forEach(function (ch, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = ch; if (i === sel) b.className = "sel"; b.onclick = function () { tap(i); }; el.appendChild(b); }); score(n + " pts"); }
    function cascade() { if (!alive) return; var m = runs(); if (!m.length) { busy = false; return; } n += m.length * 10; drop(m); draw(); setTimeout(cascade, 260); }
    function swap(a, b) { var t = board[a]; board[a] = board[b]; board[b] = t; }
    function tap(i) {
      if (busy) return;
      var near = sel >= 0 && (Math.abs(sel - i) === N || (Math.abs(sel - i) === 1 && Math.floor(sel / N) === Math.floor(i / N)));
      if (!near) { sel = i; return draw(); }
      var a = sel; sel = -1; swap(a, i);
      if (!runs().length) { swap(a, i); return draw(); }
      busy = true; draw(); setTimeout(cascade, 220);
    }
    for (var i = 0; i < N * N; i++) board.push(pick());
    while (runs().length) drop(runs());
    draw();
    return function () { alive = false; };
  }

  function booth() {
    var alive = true, stream = null;
    var v = document.createElement("video"); v.className = "cam"; v.autoplay = v.playsInline = v.muted = true; v.style.transform = "scaleX(-1)";
    var img = new Image(); img.hidden = true; img.alt = "Your photo";
    var row = document.createElement("div"); row.className = "row";
    var snap = button("📸 Take photo", function () {
      if (!v.videoWidth) return;
      var c = document.createElement("canvas"), w = v.videoWidth, h = v.videoHeight, x; c.width = w; c.height = h; x = c.getContext("2d");
      x.translate(w, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
      var u = w / 640; x.fillStyle = "#4D1979"; x.fillRect(0, h - 70 * u, w, 70 * u); x.strokeStyle = "#4D1979"; x.lineWidth = 16 * u; x.strokeRect(0, 0, w, h);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold " + 28 * u + "px sans-serif"; x.fillText("#StartHereGetThere ✈", w / 2, h - 36 * u); x.font = 15 * u + "px sans-serif"; x.fillText("The Amazing Race: Riverbat Edition 2027", w / 2, h - 14 * u);
      img.src = c.toDataURL("image/jpeg", .9);
      /* a smaller copy is what goes to the board */
      var s = document.createElement("canvas"); s.width = 560; s.height = Math.round(560 * h / w); s.getContext("2d").drawImage(c, 0, 0, s.width, s.height); small = s.toDataURL("image/jpeg", .65);
      send.hidden = !canSend; send.disabled = false; send.textContent = "✈ Send to departures"; img.hidden = false; v.hidden = true; snap.hidden = true; again.hidden = save.hidden = false;
    });
    var small = "", canSend = !!(window.RBSync && RBSync.on && S && S.team);
    var send = button("✈ Send to departures", function () {
      send.disabled = true; send.textContent = "Sending…";
      RBSync.photo(S.team, small).then(function () { send.textContent = "✓ Sent! A facilitator will put it up."; }, function () { send.disabled = false; send.textContent = "Couldn't send. Try again"; });
    });
    var again = button("↺ Retake", function () { img.hidden = true; v.hidden = false; snap.hidden = false; again.hidden = save.hidden = send.hidden = true; });
    var save = button("⬇ Save photo", function () { var a = document.createElement("a"); a.href = img.src; a.download = "riverbat-passenger-team-" + ((S && S.team) || "") + ".jpg"; a.click(); });
    again.hidden = save.hidden = send.hidden = true;
    row.appendChild(snap); row.appendChild(send); row.appendChild(again); row.appendChild(save); stage.appendChild(v); stage.appendChild(img); stage.appendChild(row);
    function no() { $("#how").textContent = "The camera isn't available on this computer. Try another app."; snap.hidden = true; v.hidden = true; }
    if (!navigator.mediaDevices) no(); else navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) { if (!alive) return s.getTracks().forEach(function (t) { t.stop(); }); stream = s; v.srcObject = s; }, no);
    return function () { alive = false; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
  }

  function tv() {
    var V = [["Ready Set Ascender", "T_jwpAiDXOo"], ["ACC Dance", "pz-0fMDWapc"], ["The Bold Way", "cOdtG9u8faU"], ["Voices Uniting Everyone", "UQtINVYAwTQ"]];
    var screen = document.createElement("div"), row = document.createElement("div"); row.className = "row";
    function play(id, title, auto) {
      screen.textContent = ""; var f = document.createElement("iframe"); f.title = title; f.allow = "autoplay; encrypted-media; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin";
      f.src = "https://www.youtube.com/embed/" + id + "?rel=0" + (auto ? "&autoplay=1" : ""); screen.appendChild(f);
    }
    V.forEach(function (v) { row.appendChild(button("▶ " + v[0], function () { play(v[1], v[0], true); })); });
    stage.appendChild(screen); stage.appendChild(row); play(V[0][1], V[0][0]);
    return function () { screen.textContent = ""; };
  }

  var APPS = [
    ["Bat Flap", "🦇", "#5b3bb0", "Tap or press space to fly through the gaps.", function () { return arcade(flap); }],
    ["Snack Slice", "🌮", "#b0453b", "Hold and swipe to slice the snacks. Don't slice the bugs.", function () { return arcade(slice); }],
    ["Bug Blaster", "🎯", "#2f7a4a", "Pull the bat back and let go. Knock out every bug.", function () { return arcade(launch); }],
    ["Riverbat Match", "💜", "#a03b8a", "Tap two neighbors to swap them. Line up three.", match],
    ["Campus Dash", "🏃", "#b07a1e", "Left and right arrows to change lanes, up to jump. Or swipe.", function () { return arcade(lanes({ hero: "🏃", stuff: ["🚧", "🪑", "📦"], ground: "#3d6b3a", road: "#8a6a55", jump: true })); }],
    ["Shuttle Rush", "🚍", "#1e6fb0", "Left and right arrows to dodge traffic. Or tap a side.", function () { return arcade(lanes({ hero: "🚍", stuff: ["🚘", "🚖", "🚔"], ground: "#2f5a46", road: "#33333d" })); }],
    ["Photo Booth", "📸", "#c2477a", "Smile! Tap Send to departures to share your photo with the room.", booth],
    ["ACC TV", "📺", "#6b2fa8", "Pick a video.", tv]
  ];
  function home() { if (stop) stop(); stop = null; stage.textContent = ""; score(""); $("#app").hidden = true; $("#home").hidden = false; }
  APPS.forEach(function (a) {
    var b = document.createElement("button"); b.type = "button"; b.innerHTML = '<i style="background:' + a[2] + '">' + a[1] + "</i>" + a[0];
    b.onclick = function () { $("#home").hidden = true; $("#app").hidden = false; $("#appName").textContent = a[0]; $("#how").textContent = a[3]; stop = a[4](); };
    $("#home").appendChild(b);
  });
  $("#homeBtn").onclick = home;
})();
