/* Visual extras: the Level 1 sound wave and the hover-to-highlight mock page in Level 3. */
(function () {
  /* wireframe box <-> mock page: point at, focus or tap either one */
  var boxes = document.querySelectorAll(".wire .wb"), zones = document.querySelectorAll(".mock .mz");
  function light(z) {
    Array.prototype.forEach.call(boxes, function (b) { b.classList.toggle("hl", b.classList.contains(z)); });
    Array.prototype.forEach.call(zones, function (m) { m.classList.toggle("hl", m.dataset.z === z); });
  }
  function bind(el, z) {
    el.tabIndex = 0;
    ["mouseenter", "focus", "click"].forEach(function (e) { el.addEventListener(e, function () { light(z); }); });
    ["mouseleave", "blur"].forEach(function (e) { el.addEventListener(e, function () { light(""); }); });
  }
  Array.prototype.forEach.call(boxes, function (b) { bind(b, b.className.split(" ")[1]); });
  Array.prototype.forEach.call(zones, function (m) { bind(m, m.dataset.z); });

  /* faint moving wave behind Level 1 */
  var level = document.getElementById("level1"); if (!level) return;
  var cv = document.createElement("canvas"); cv.id = "wave"; cv.setAttribute("aria-hidden", "true"); level.insertBefore(cv, level.firstChild);
  var cx = cv.getContext("2d"), w = 0, h = 0, raf = 0;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw(ms) {
    if (cv.clientWidth !== w || cv.clientHeight !== h) { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; }
    var t = ms / 2600, g = cx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#22e6e6"); g.addColorStop(0.5, "#cfe8ff"); g.addColorStop(1, "#ff4fe0");
    cx.clearRect(0, 0, w, h); cx.strokeStyle = g; cx.lineWidth = 1;
    for (var i = 0; i < 34; i++) {
      var k = i / 34; cx.beginPath();
      for (var x = 0; x <= w + 8; x += 8) {
        var u = x / w, y = h * 0.5 + Math.sin(u * 7 + t + k * 2.4) * h * 0.09 * (0.4 + k) + Math.sin(u * 13 - t * 1.4 + k * 5) * h * 0.04;
        if (x) cx.lineTo(x, y); else cx.moveTo(x, y);
      }
      cx.stroke();
    }
  }
  function loop(ms) { draw(ms); raf = requestAnimationFrame(loop); }
  /* only animate while Level 1 is on screen */
  new IntersectionObserver(function (e) {
    cancelAnimationFrame(raf);
    if (e[e.length - 1].isIntersecting) { if (still) draw(0); else raf = requestAnimationFrame(loop); }
  }).observe(level);
})();
