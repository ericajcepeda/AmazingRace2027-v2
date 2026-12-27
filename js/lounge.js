/* Seatback screen: something for the Fast Forward partner to do while waiting. All games are original. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var S = null; try { S = JSON.parse(localStorage.getItem("rb26_ff_state_v1")); } catch (e) {}
  var cleared = !!(S && S.step >= 7);
  $("#done").classList.toggle("wait", !cleared);
  $("#doneTitle").textContent = cleared ? "PUZZLE COMPLETE" : "NOT CLEARED YET";
  $("#doneWho").textContent = S && S.team ? "Team " + S.team + " · " + (S.name || "racer") + (cleared ? " · waiting for their partner" : "") : "No team checked in on this computer";
  if (!cleared) $("#done .tick").textContent = "✋";
  $("#back").textContent = cleared ? "My clearance" : "Back to the puzzle";

  var STAFF = /[?&]staff=1/.test(location.search);
  if (STAFF) {
    $("#done").classList.remove("wait"); $("#done .tick").textContent = "📸";
    $("#doneTitle").textContent = "STAFF PHOTO BOOTH"; $("#doneWho").textContent = "For facilitators · photos go to the departures photo wall";
    $("#back").textContent = "Departures board"; $("#back").href = "board.html";
  }
  $("#helloName").textContent = (S && S.name) || "racer";
  function theme() { $("#themeBtn").textContent = document.documentElement.classList.contains("light") ? "🌙 Dark mode" : "☀️ Light mode"; }
  $("#themeBtn").onclick = function () { var on = document.documentElement.classList.toggle("light"); try { localStorage.setItem("rb26_theme", on ? "light" : "dark"); } catch (e) {} theme(); };
  theme();
  (function clock() { $("#clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); setTimeout(clock, 15000); })();
  $("#thanksBtn").onclick = function () { $("#thanks").hidden = false; };
  $("#thanksBack").onclick = function () { $("#thanks").hidden = true; };

  var stage = $("#stage"), stop = null;
  function score(t) { $("#score").textContent = t; }
  function button(text, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "b"; b.textContent = text; tap(b, fn); return b; }
  /* Phones can swallow the first tap after a quick swipe (no "click" arrives), so act on the finger lifting. */
  function tap(el, fn) {
    var at = null;
    el.addEventListener("touchstart", function (e) { var t = e.changedTouches[0]; at = [t.clientX, t.clientY]; }, { passive: true });
    el.addEventListener("touchend", function (e) { var t = e.changedTouches[0]; if (!at || Math.hypot(t.clientX - at[0], t.clientY - at[1]) > 12 || el.disabled) return; e.preventDefault(); fn(); });
    el.onclick = fn;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  /* emoji sit differently in every font, so measure the drawn pixels once and center on those */
  var glyphs = {};
  function glyph(ch, size) {
    var key = ch + size; if (glyphs[key]) return glyphs[key];
    var d = Math.ceil(size * 2.4), c = document.createElement("canvas"); c.width = c.height = d;
    var x = c.getContext("2d"); x.font = size + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(ch, d / 2, d / 2);
    var p = x.getImageData(0, 0, d, d).data, l = d, r = 0, t = d, b = 0;
    for (var i = 3; i < p.length; i += 4) if (p[i] > 40) { var px = (i >> 2) % d, py = Math.floor((i >> 2) / d); l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py); }
    return (glyphs[key] = r < l ? { c: c, x: d / 2, y: d / 2 } : { c: c, x: (l + r + 1) / 2, y: (t + b + 1) / 2 });
  }
  function centered(x, ch, px, py, size) { var g = glyph(ch, Math.round(size)); x.drawImage(g.c, px - g.x, py - g.y); }
  function emoji(x, ch, px, py, size, rot) { x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.font = size + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(ch, 0, 0); x.restore(); }

  /* end-of-game box: long messages wrap so every word stays on the dark background */
  function banner(x, W, H, msg) {
    x.font = "bold 24px sans-serif"; var max = Math.min(W - 60, 460), lines = [""];
    msg.split(" ").forEach(function (word) { var i = lines.length - 1, next = lines[i] ? lines[i] + " " + word : word; if (lines[i] && x.measureText(next).width > max) lines.push(word); else lines[i] = next; });
    var bw = Math.max(240, Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })) + 40), bh = lines.length * 30 + 52, top = H / 2 - bh / 2;
    x.fillStyle = "#000d"; x.fillRect(W / 2 - bw / 2, top, bw, bh); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
    lines.forEach(function (l, i) { x.fillText(l, W / 2, top + 34 + i * 30); });
    x.font = "16px sans-serif"; x.fillText("Tap to play again", W / 2, top + bh - 14);
  }

  /* shared canvas loop: a game gives reset(), step(dt, x), and down/move/up/key */
  function arcade(make, W, H) {
    W = W || 640; H = H || 420;
    var c = document.createElement("canvas"); c.width = W; c.height = H; if (H > W) c.className = "tall"; c.tabIndex = 0; stage.appendChild(c);
    var x = c.getContext("2d"), over = false, last = 0, raf = 0, g;
    var api = { end: function (msg) { over = msg || "Game over"; }, score: score };
    g = make(api); g.reset();
    function at(e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    c.onpointerdown = function (e) { e.preventDefault(); if (over) { over = false; g.reset(); return; } if (g.down) g.down(at(e)); };
    c.onpointermove = function (e) { if (over || !g.move) return; var all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (all.length ? all : [e]).forEach(function (q) { g.move(at(q)); }); };   /* every point of a fast swipe */
    c.onpointerup = c.onpointerleave = function (e) { if (!over && g.up) g.up(at(e)); };
    function key(e) { if (!/^(Arrow| )/.test(e.key)) return; e.preventDefault(); if (over) { over = false; g.reset(); return; } if (g.key) g.key(e.key); }
    addEventListener("keydown", key);
    function frame(t) {
      var dt = Math.min(.033, (t - last) / 1000 || .016); last = t;
      if (!over) g.step(dt, x);
      if (over) banner(x, W, H, over);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); removeEventListener("keydown", key); };
  }
  function light() { return document.documentElement.classList.contains("light"); }
  function sky(x, a, b, c, d) { var g = x.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, light() && c ? c : a); g.addColorStop(1, light() && d ? d : b); x.fillStyle = g; x.fillRect(0, 0, 640, 420); }

  function flap() {
    var F = window.RBFlap, c = document.createElement("canvas"); c.width = F.W; c.height = F.H; c.className = "tall"; stage.appendChild(c);
    var sim = F.createSim(Math.random, 1e9), draw = F.scene(c, sim, true), raf, acc = 0, last = performance.now(), overAt = 0;
    var team = (S && S.team) || 0, KEY = "rb26_ff_flap_best_" + team, best = 0; try { best = +localStorage.getItem(KEY) || 0; } catch (e) {}
    function show() { score("Score " + sim.score + " · Best " + best); }
    function keep() { if (sim.score <= best) return; best = sim.score; try { localStorage.setItem(KEY, best); } catch (e) {} if (window.RBSync && team) RBSync.score(team, best).catch(function () {}); }
    function act() { if (sim.state === "ready") { sim.state = "running"; sim.flap(); } else if (sim.state === "running") sim.flap(); else if (performance.now() - overAt > 500) sim.reset(); show(); }
    function key(e) { if (e.code !== "Space" && e.code !== "ArrowUp") return; e.preventDefault(); act(); }
    c.onpointerdown = function (e) { e.preventDefault(); act(); }; addEventListener("keydown", key);
    function frame(now) {
      acc += Math.min(100, now - last); last = now;
      while (acc >= 1000 / 60) { acc -= 1000 / 60; var was = sim.state; sim.step(); if (was === "running") { show(); if (sim.state === "over") { overAt = performance.now(); keep(); show(); } } }
      draw(); raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame); show();
    return function () { keep(); cancelAnimationFrame(raf); removeEventListener("keydown", key); };
  }

  function basket(api) {
    var bx, things, n, lives, t, hold;
    var BUGS = ["🐛", "🐞", "🕷️", "🪲"], KEEP = ["✅", "💜"];
    function hud() { api.score(n + " bugs · " + "♥♥♥".slice(0, Math.max(0, lives))); }
    function hurt(msg) { lives--; hud(); if (lives <= 0) api.end(msg + " " + n + " bugs"); }
    return {
      reset: function () { bx = 320; things = []; n = 0; lives = 3; t = 0; hold = 0; hud(); },
      move: function (p) { bx = Math.max(60, Math.min(580, p.x)); },
      down: function (p) { bx = Math.max(60, Math.min(580, p.x)); },
      key: function (k) { if (k === "ArrowLeft") bx = Math.max(60, bx - 60); if (k === "ArrowRight") bx = Math.min(580, bx + 60); },
      step: function (dt, x) {
        sky(x, "#141032", "#3b2470", "#cfe4ff", "#f2ecff"); t -= dt;
        x.fillStyle = light() ? "#4d197933" : "#7ef0d033"; x.font = "14px monospace"; x.textAlign = "left"; for (var i = 0; i < 12; i++) x.fillText("if (bug) { catch(bug); }", (i % 3) * 230 + 10, 40 + Math.floor(i / 3) * 100);
        if (t <= 0) { t = Math.max(.4, 1 - n / 80); var good = Math.random() < .2; things.push({ x: rnd(50, 590), y: -20, good: good, ch: good ? KEEP[Math.floor(rnd(0, 2))] : BUGS[Math.floor(rnd(0, BUGS.length))], v: rnd(130, 190) + Math.min(n * 3, 140) }); }
        things.forEach(function (o) {
          o.y += o.v * dt;
          if (!o.gone && o.y > 340 && o.y < 380 && Math.abs(o.x - bx) < 62) { o.gone = 1; if (o.good) hurt("You caught good code!"); else { n++; hud(); } }
          if (!o.gone && o.y > 430) { o.gone = 1; if (!o.good) hurt("Too many bugs got through!"); }
          if (!o.gone) emoji(x, o.ch, o.x, o.y, 40);
        });
        things = things.filter(function (o) { return !o.gone; });
        x.fillStyle = "#b9792f"; x.beginPath(); x.moveTo(bx - 60, 355); x.lineTo(bx + 60, 355); x.lineTo(bx + 42, 405); x.lineTo(bx - 42, 405); x.closePath(); x.fill();
        x.strokeStyle = "#7a4d17"; x.lineWidth = 3; for (var k = -30; k <= 30; k += 20) { x.beginPath(); x.moveTo(bx + k * 1.4, 357); x.lineTo(bx + k, 403); x.stroke(); }
        x.strokeStyle = "#e0a95a"; x.lineWidth = 8; x.beginPath(); x.moveTo(bx - 64, 355); x.lineTo(bx + 64, 355); x.stroke();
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
        if (drag) {
          x.lineWidth = 3; x.beginPath(); x.moveTo(HOME.x, HOME.y + 10); x.lineTo(bat.x, bat.y); x.stroke();
          var vx = (HOME.x - bat.x) * 9, vy = (HOME.y - bat.y) * 9, gx = bat.x, gy = bat.y; x.fillStyle = "#ffd98a";
          for (var g = 1; g <= 90 && gx < 650 && gy < 372; g++) { vy += 600 / 60; gx += vx / 60; gy += vy / 60; if (g % 5 === 0) { x.beginPath(); x.arc(gx, gy, Math.max(2, 6 - g / 22), 0, 7); x.fill(); } }
        }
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
    function canMove() {
      for (var i = 0; i < N * N; i++) {
        var pairs = []; if (i % N < N - 1) pairs.push(i + 1); if (i + N < N * N) pairs.push(i + N);
        for (var k = 0; k < pairs.length; k++) { swap(i, pairs[k]); var ok = runs().length; swap(i, pairs[k]); if (ok) return true; }
      }
      return false;
    }
    function reshuffle() {
      do { for (var i = board.length - 1; i > 0; i--) swap(i, Math.floor(rnd(0, i + 1))); if (!canMove()) board = board.map(pick); } while (runs().length || !canMove());
    }
    function settle() {
      if (canMove()) { busy = false; return; }
      $("#how").textContent = "No moves left. Reshuffling…";
      setTimeout(function () { if (!alive) return; reshuffle(); draw(); busy = false; $("#how").textContent = "Tap two neighbors to swap them. Line up three."; }, 900);
    }
    function cascade() { if (!alive) return; var m = runs(); if (!m.length) return settle(); n += m.length * 10; drop(m); draw(); setTimeout(cascade, 260); }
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
    if (!canMove()) reshuffle();
    draw();
    return function () { alive = false; };
  }

  /* Campus Stack: an original falling-block puzzle with its own small pieces and an ACC look */
  function stacker(api) {
    var W = 9, H = 15, CELL = 36, OX = 18, OY = 40;
    var PIECES = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 1]], [[0, 0], [1, 1], [2, 0]]];
    var LOOK = [["#4d1979", "💜"], ["#c0392b", "★"], ["#d6468c", "♥"], ["#e89b00", "☀"], ["#15925a", "✓"], ["#1f5fae", "ACC"]];
    var grid, cur, next, t, rows, pts, down;
    function make() { return { c: PIECES[Math.floor(rnd(0, PIECES.length))].map(function (p) { return p.slice(); }), k: Math.floor(rnd(0, LOOK.length)), x: 3, y: 0 }; }
    function fits(p, x, y, cells) { return (cells || p.c).every(function (q) { var cx = x + q[0], cy = y + q[1]; return cx >= 0 && cx < W && cy < H && !(cy >= 0 && grid[cy][cx] !== null); }); }
    function hud() { api.score(pts + " pts · " + rows + " rows"); }
    function spawn() { cur = next; next = make(); if (!fits(cur, cur.x, cur.y)) api.end("Stacked to the top! " + pts + " pts"); }
    function lock() {
      cur.c.forEach(function (q) { grid[cur.y + q[1]][cur.x + q[0]] = cur.k; }); pts += cur.c.length;
      var kept = grid.filter(function (r) { return r.indexOf(null) >= 0; }), n = H - kept.length;
      while (kept.length < H) kept.unshift(new Array(W).fill(null));
      grid = kept; rows += n; pts += n * n * 50; hud(); spawn();
    }
    function fall() { if (fits(cur, cur.x, cur.y + 1)) cur.y++; else lock(); }
    function side(d) { if (fits(cur, cur.x + d, cur.y)) cur.x += d; }
    function turn() {
      var m = Math.max.apply(null, cur.c.map(function (q) { return q[1]; })), r = cur.c.map(function (q) { return [m - q[1], q[0]]; });
      [0, -1, 1, -2].some(function (d) { if (!fits(cur, cur.x + d, cur.y, r)) return false; cur.c = r; cur.x += d; return true; });
    }
    function drop() { while (fits(cur, cur.x, cur.y + 1)) cur.y++; lock(); }
    function key(k) { if (k === "ArrowLeft") side(-1); else if (k === "ArrowRight") side(1); else if (k === "ArrowUp") turn(); else if (k === "ArrowDown") fall(); else if (k === " ") drop(); }
    function block(x, px, py, k, size) {
      x.fillStyle = LOOK[k][0]; RBPhoto.round(x, px + 1, py + 1, size - 2, size - 2, 8); x.fill(); x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(px + 5, py + 4, size - 10, 5);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold " + (LOOK[k][1] === "ACC" ? 12 : 19) + "px sans-serif"; x.fillText(LOOK[k][1], px + size / 2, py + size / 2 + 6);
    }
    var BTN = [["◀", "ArrowLeft"], ["⟳", "ArrowUp"], ["▶", "ArrowRight"], ["⤓", " "]];
    return {
      reset: function () { grid = []; for (var i = 0; i < H; i++) grid.push(new Array(W).fill(null)); next = make(); t = 0; rows = 0; pts = 0; spawn(); hud(); },
      key: key,
      down: function (p) { if (p.y > 590) key(BTN[Math.max(0, Math.min(3, Math.floor(p.x / 90)))][1]); else if (p.x < 120) side(-1); else if (p.x > 240) side(1); else turn(); },
      step: function (dt, x) {
        t += dt; var wait = Math.max(.14, .75 - rows * .03); if (t > wait) { t = 0; fall(); }
        var l = light(); x.fillStyle = l ? "#efe8ff" : "#120b2c"; x.fillRect(0, 0, 360, 640);
        x.fillStyle = l ? "#4d1979" : "#ffd98a"; x.textAlign = "left"; x.font = "bold 18px sans-serif"; x.fillText("CAMPUS STACK", OX, 26); x.font = "12px sans-serif"; x.fillText("next", 252, 26);
        next.c.forEach(function (q) { x.fillStyle = LOOK[next.k][0]; x.fillRect(284 + q[0] * 14, 8 + q[1] * 14, 12, 12); });
        x.fillStyle = l ? "#fff" : "#1f1547"; x.fillRect(OX, OY, W * CELL, H * CELL);
        grid.forEach(function (r, y) { r.forEach(function (k, gx) { x.strokeStyle = l ? "#e3d8ff" : "#2d2064"; x.strokeRect(OX + gx * CELL, OY + y * CELL, CELL, CELL); if (k !== null) block(x, OX + gx * CELL, OY + y * CELL, k, CELL); }); });
        cur.c.forEach(function (q) { block(x, OX + (cur.x + q[0]) * CELL, OY + (cur.y + q[1]) * CELL, cur.k, CELL); });
        BTN.forEach(function (b, i) { x.fillStyle = "#ffd98a"; RBPhoto.round(x, i * 90 + 8, 592, 74, 42, 20); x.fill(); x.fillStyle = "#22134a"; x.textAlign = "center"; x.font = "bold 22px sans-serif"; x.fillText(b[0], i * 90 + 45, 621); });
      }
    };
  }

  /* Patch Panel: run a cable between each matching pair without crossing */
  function patch(api) {
    var bar = document.createElement("div"); bar.className = "row"; var note = document.createElement("p"); note.className = "pnote"; note.setAttribute("aria-live", "polite");
    var next = button("Skip panel ▶", function () { level++; build(); }), wipe = button("↺ Clear cables", function () { build.clear(); });
    bar.appendChild(wipe); bar.appendChild(next); stage.appendChild(note); stage.appendChild(bar);
    var KINDS = [["🖥️", "#ff5d73"], ["🗄️", "#3ecf8e"], ["🔌", "#ffb020"], ["💾", "#4aa3ff"], ["🖨️", "#c77dff"], ["📡", "#ff8a3d"], ["⌨️", "#2ad4d4"]];
    var level = 1, N, ends, paths, active, done;
    /* a shuffled snake through every square, cut into pieces, so every board can be solved */
    function build() {
      N = Math.min(7, 5 + Math.floor((level - 1) / 2)); var path = [];
      for (var y = 0; y < N; y++) for (var i = 0; i < N; i++) path.push(y * N + (y % 2 ? N - 1 - i : i));
      function near(a) { var o = []; if (a % N) o.push(a - 1); if (a % N < N - 1) o.push(a + 1); if (a >= N) o.push(a - N); if (a + N < N * N) o.push(a + N); return o; }
      for (var k = 0; k < 600; k++) {
        if (Math.random() < .5) path.reverse();
        var opts = near(path[0]).filter(function (v) { return v !== path[1]; }), v = opts[Math.floor(rnd(0, opts.length))], at = path.indexOf(v);
        path = path.slice(0, at).reverse().concat(path.slice(at));
      }
      var count = Math.min(KINDS.length, N), len = Math.floor(path.length / count), p = 0; ends = [];
      for (var c = 0; c < count; c++) { var seg = path.slice(p, c === count - 1 ? path.length : p + len); ends.push([seg[0], seg[seg.length - 1]]); p += len; }
      paths = ends.map(function () { return []; }); active = -1; done = false; hud(); note.textContent = ""; next.textContent = "Skip panel ▶"; next.classList.remove("go"); $("#how").textContent = "Drag a cable between each matching pair. Cables can't cross, and every square must be used.";
    }
    build.clear = function () { paths = ends.map(function () { return []; }); active = -1; done = false; note.textContent = ""; next.textContent = "Skip panel ▶"; next.classList.remove("go"); hud(); };
    function joined(i) { var p = paths[i]; return p.length > 1 && ends[i].indexOf(p[0]) >= 0 && ends[i].indexOf(p[p.length - 1]) >= 0 && p[0] !== p[p.length - 1]; }
    function hud() { api.score("Panel " + level + " · " + (ends ? ends.filter(function (e, i) { return joined(i); }).length : 0) + "/" + (ends ? ends.length : 0) + " cables · " + filled() + "/" + N * N + " squares"); }
    function filled() { return paths ? paths.reduce(function (n, p) { return n + p.length; }, 0) : 0; }
    function cell(pt) { var s = 400 / N, cx = Math.floor((pt.x - 120) / s), cy = Math.floor((pt.y - 10) / s); return cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx; }
    function endOf(c) { for (var i = 0; i < ends.length; i++) if (ends[i].indexOf(c) >= 0) return i; return -1; }
    function extend(c) {
      var p = paths[active], last = p[p.length - 1], back = p.indexOf(c);
      if (back >= 0) { p.length = back + 1; return hud(); }
      if (joined(active)) return;
      var d = Math.abs(c - last); if (!(d === N || (d === 1 && Math.floor(c / N) === Math.floor(last / N)))) return;
      var e = endOf(c); if (e >= 0 && e !== active) return;
      paths.forEach(function (o, i) { if (i !== active && o.indexOf(c) >= 0) o.length = 0; });
      p.push(c); hud();
    }
    return {
      reset: function () { level = 1; build(); },
      down: function (pt) {
        if (done) { level++; return build(); }
        var c = cell(pt); if (c < 0) return; var e = endOf(c);
        if (e >= 0) { active = e; paths[e] = [c]; } else paths.forEach(function (p, i) { if (p.indexOf(c) >= 0) { active = i; p.length = p.indexOf(c) + 1; } });
        hud();
      },
      move: function (pt) {
        if (active < 0 || done) return; var c = cell(pt); if (c < 0) return;
        for (var guard = 0; guard < 8; guard++) {
          var last = paths[active][paths[active].length - 1]; if (c === last) break;
          if (paths[active].indexOf(c) >= 0) { extend(c); break; }
          var dx = c % N - last % N, dy = Math.floor(c / N) - Math.floor(last / N), before = paths[active].length;
          extend(Math.abs(dx) >= Math.abs(dy) ? last + Math.sign(dx) : last + Math.sign(dy) * N); if (paths[active].length === before) break;
        }
      },
      up: function () {
        active = -1; if (done || !ends.every(function (e, i) { return joined(i); })) return;
        if (filled() === N * N) { done = true; note.textContent = "✓ Network online!"; next.textContent = "Next panel ▶"; next.classList.add("go"); }
        else note.textContent = "All connected, but " + (N * N - filled()) + " squares are empty. Reroute a cable so every square is used.";
      },
      step: function (dt, x) {
        var l = light(), s = 400 / N; x.fillStyle = l ? "#e8e2f7" : "#10101c"; x.fillRect(0, 0, 640, 420);
        x.fillStyle = l ? "#fff" : "#1b1d2e"; x.fillRect(120, 10, 400, 400);
        for (var c = 0; c < N * N; c++) { x.strokeStyle = l ? "#d8cfee" : "#2c2f49"; x.strokeRect(120 + (c % N) * s, 10 + Math.floor(c / N) * s, s, s); }
        function at(c) { return [120 + (c % N + .5) * s, 10 + (Math.floor(c / N) + .5) * s]; }
        x.lineCap = x.lineJoin = "round";
        paths.forEach(function (p, i) { if (p.length < 2) return; [[s * .34, KINDS[i][1]], [s * .08, "rgba(255,255,255,.55)"]].forEach(function (st) { x.lineWidth = st[0]; x.strokeStyle = st[1]; x.beginPath(); p.forEach(function (c, k) { var a = at(c); k ? x.lineTo(a[0], a[1]) : x.moveTo(a[0], a[1]); }); x.stroke(); }); });
        ends.forEach(function (e, i) { e.forEach(function (c) { var a = at(c); x.fillStyle = KINDS[i][1]; x.beginPath(); x.arc(a[0], a[1], s * .38, 0, 7); x.fill(); centered(x, KINDS[i][0], a[0], a[1], s * .4); }); });
        if (done) { x.fillStyle = "#000b"; x.fillRect(150, 165, 340, 90); x.fillStyle = "#7ef0d0"; x.textAlign = "center"; x.font = "bold 26px sans-serif"; x.fillText("✓ Network online!", 320, 205); x.fillStyle = "#fff"; x.font = "16px sans-serif"; x.fillText("Tap Next panel below", 320, 235); }
      }
    };
  }

  window.Lounge = { tap: tap, S: S, staff: STAFF, stage: stage, score: score, button: button, emoji: emoji, rnd: rnd, light: light, arcade: arcade,
    games: { flap: flap, basket: basket, launch: launch, lanes: lanes, match: match, stacker: stacker, patch: patch } };
})();
