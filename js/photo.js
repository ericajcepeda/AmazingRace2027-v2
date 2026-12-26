/* Camera helpers, the team photo frame and the hand-drawn (vector) stickers. */
(function () {
  function camera(video) {
    if (!navigator.mediaDevices) return Promise.reject(new Error("no camera"));
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1440 } } }).then(function (s) { video.srcObject = s; return s; });
  }
  function stopCamera(s) { if (s) s.getTracks().forEach(function (t) { t.stop(); }); }
  function countdown(el, n) {
    return new Promise(function (done) {
      (function tick() { el.textContent = n || "📸"; el.hidden = false; if (!n--) return setTimeout(function () { el.hidden = true; done(); }, 250); setTimeout(tick, 900); })();
    });
  }
  /* one mirrored frame at the camera's own size */
  function grab(v) {
    var c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    var x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); return c;
  }
  function round(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
  function cover(x, img, l, t, w, h, r) {
    var iw = img.width, ih = img.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k;
    x.save(); round(x, l, t, w, h, r); x.clip(); x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, l, t, w, h); x.restore();
  }
  function fit(x, text, cx, y, size, max, weight) {
    do { x.font = (weight || "bold") + " " + size + "px 'Trebuchet MS', system-ui, sans-serif"; size -= 2; } while (x.measureText(text).width > max && size > 14);
    x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(text, cx, y);
  }
  /* stickers and border motifs, drawn as shapes so they stay sharp at any size */
  var SHAPES = {
    heart: function (x) { x.beginPath(); x.moveTo(0, 42); x.bezierCurveTo(-70, -2, -48, -58, 0, -24); x.bezierCurveTo(48, -58, 70, -2, 0, 42); x.closePath(); return ["#a25be8", "#4d1979"]; },
    bat: function (x) {
      x.beginPath(); x.moveTo(0, -20); x.lineTo(9, -34); x.lineTo(13, -16); x.bezierCurveTo(30, -34, 52, -30, 66, -12); x.quadraticCurveTo(50, -12, 46, 6); x.quadraticCurveTo(34, -4, 26, 12); x.quadraticCurveTo(16, 4, 10, 18); x.lineTo(0, 28); x.lineTo(-10, 18); x.quadraticCurveTo(-16, 4, -26, 12); x.quadraticCurveTo(-34, -4, -46, 6); x.quadraticCurveTo(-50, -12, -66, -12); x.bezierCurveTo(-52, -30, -30, -34, -13, -16); x.lineTo(-9, -34); x.closePath(); return ["#5b3f8f", "#171026"];
    },
    plane: function (x) {
      x.beginPath(); x.moveTo(0, -58); x.quadraticCurveTo(10, -50, 9, -28); x.lineTo(9, -14); x.lineTo(60, 14); x.lineTo(60, 26); x.lineTo(9, 12); x.lineTo(7, 34); x.lineTo(24, 46); x.lineTo(24, 55); x.lineTo(0, 49); x.lineTo(-24, 55); x.lineTo(-24, 46); x.lineTo(-7, 34); x.lineTo(-9, 12); x.lineTo(-60, 26); x.lineTo(-60, 14); x.lineTo(-9, -14); x.lineTo(-9, -28); x.quadraticCurveTo(-10, -50, 0, -58); x.closePath(); return ["#8fd3ff", "#1f5fae"];
    },
    star: function (x) { x.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 56; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); return ["#ffe58a", "#e39a00"]; }
  };
  function sticker(x, kind, cx, cy, size, rot) {
    x.save(); x.translate(cx, cy); x.rotate(rot || 0); x.scale(size / 130, size / 130);
    var col = SHAPES[kind](x), g = x.createLinearGradient(0, -55, 0, 55); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    x.lineJoin = "round"; x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 14; x.shadowOffsetY = 6; x.strokeStyle = "#fff"; x.lineWidth = 14; x.stroke();
    x.shadowColor = "transparent"; x.fillStyle = g; x.fill(); x.restore();
  }
  /* the frame is sized around the photo, so nothing is cropped or zoomed */
  function teamFrame(shot) {
    var wide = shot.width >= shot.height, pw = wide ? 1480 : Math.round(1400 * shot.width / shot.height), ph = wide ? Math.round(1480 * shot.height / shot.width) : 1400;
    var W = Math.max(pw + 120, 1200), H = ph + 340, mid = W / 2, base = 60 + ph;
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#2a0a52"); g.addColorStop(.55, "#4d1979"); g.addColorStop(1, "#7a3fb8"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    cover(x, shot, mid - pw / 2, 60, pw, ph, 28);
    x.strokeStyle = "#ffd98a"; x.lineWidth = 10; round(x, mid - pw / 2, 60, pw, ph, 28); x.stroke(); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 3; round(x, 22, 22, W - 44, H - 44, 40); x.stroke();
    x.fillStyle = "#fff"; fit(x, "#StartHereGetThere", mid, base + 110, 100, W - 520);
    x.fillStyle = "#ffd98a"; fit(x, "The Amazing Race: Riverbat Edition 2027", mid, base + 175, 48, W - 420);
    x.fillStyle = "#e9dcff"; fit(x, "Software Development and Computer Science", mid, base + 232, 40, W - 420, "600");
    sticker(x, "bat", 140, base + 130, 160, -.15); sticker(x, "plane", W - 140, base + 125, 140, .75); sticker(x, "heart", W - 120, 120, 100, .2); sticker(x, "heart", 120, 120, 76, -.25);
    return c;
  }
  /* the copy that goes to the departures board (longest side 1280) */
  function forBoard(c) { var k = Math.min(1, 1280 / Math.max(c.width, c.height)), s = document.createElement("canvas"); s.width = Math.round(c.width * k); s.height = Math.round(c.height * k); var x = s.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, s.width, s.height); return s.toDataURL("image/jpeg", .84); }
  window.RBPhoto = { camera: camera, stop: stopCamera, countdown: countdown, grab: grab, cover: cover, round: round, fit: fit, sticker: sticker, teamFrame: teamFrame, forBoard: forBoard };
})();
