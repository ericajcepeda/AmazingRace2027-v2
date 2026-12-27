/* Airline extras for the Roadblock: passport stamps, boarding pass scanner and the after-landing screen. */
(function () {
  var AIR = "Software Development & Computer Science Airlines";
  var STAMPS = [["🤖", "AI LAB"], ["📊", "DATA"], ["🌐", "FRONT END"], ["🐍", "BACK END"], ["🎮", "NIGHT FLIGHT"]];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sfx(k) { try { Race.sfx(k); } catch (e) {} }

  function passport(n, S) {
    var old = document.getElementById("passport"); if (old) old.remove();
    var wrap = el("div"); wrap.id = "passport";
    var book = el("div", "pp"); book.setAttribute("role", "dialog"); book.setAttribute("aria-modal", "true");
    book.appendChild(el("small", "", "PASSPORT · " + AIR));
    book.appendChild(el("h3", "", (S.name || "Racer") + " · Team " + S.team));
    var grid = el("div", "pp-grid");
    STAMPS.forEach(function (s, i) {
      var slot = el("div", "pp-slot");
      if (S.solved[i] || i === n - 1) {
        var st = el("div", "pp-stamp c" + i + (i === n - 1 ? " slam" : ""));
        st.appendChild(el("span", "", s[0])); st.appendChild(el("b", "", s[1])); st.appendChild(el("i", "", "CLEARED")); slot.appendChild(st);
      } else slot.appendChild(el("em", "", "Level " + (i + 1)));
      grid.appendChild(slot);
    });
    book.appendChild(grid);
    book.appendChild(el("p", "", "Stamped! Write Fragment " + n + " in your Mission Log."));
    var ok = el("button", "", "Continue the race ✈"); ok.type = "button"; ok.onclick = function () { wrap.remove(); }; book.appendChild(ok);
    wrap.appendChild(book); document.body.appendChild(wrap); ok.focus({ preventScroll: true });
    setTimeout(function () { sfx("hit"); }, 500);
  }

  /* drag (or tap) the phone onto the scanner */
  function boarding(S, done) {
    var puzzle = document.getElementById("finalePuzzle"); puzzle.hidden = true;
    var old = document.getElementById("boarding"); if (old) old.remove();
    var box = el("div"); box.id = "boarding";
    box.appendChild(el("h3", "", "Now check your boarding pass"));
    box.appendChild(el("p", "", "Slide your phone down under the scanner (or tap it)."));
    var phone = el("button", "phone"); phone.type = "button"; phone.setAttribute("aria-label", "Scan your boarding pass");
    var pass = el("span", "bp");
    pass.appendChild(el("small", "", "SD&CS Airlines · RB " + S.team));
    pass.appendChild(el("b", "", "LAB ✈ ???"));
    pass.appendChild(el("span", "", (S.name || "Racer") + " · Team " + S.team));
    pass.appendChild(el("span", "", "Gate 12 · Seat " + S.team + "A"));
    var code = el("span", "qr"); for (var i = 0; i < 121; i++) code.appendChild(el("i", (Math.imul(i + S.team * 131, 2654435761) >>> 29) & 1 ? "on" : ""));
    pass.appendChild(code); phone.appendChild(pass); box.appendChild(phone);
    var scan = el("div", "scanner"); var light = el("span", "lamp"), screen = el("span", "screen", "SCAN YOUR BOARDING PASS");
    scan.appendChild(light); scan.appendChild(screen); box.appendChild(scan);
    puzzle.parentNode.insertBefore(box, puzzle);
    var start = null, dy = 0, scanned = false, dragged = false;
    function go() {
      if (scanned) return; scanned = true; Race.ctx();
      var gap = scan.getBoundingClientRect().top - (phone.getBoundingClientRect().bottom - dy);
      phone.style.transition = "transform .35s"; phone.style.transform = "translateY(" + (gap + 30) + "px)";
      screen.textContent = "SCANNING…"; sfx("point");
      setTimeout(function () { scan.classList.add("go"); screen.textContent = "✓ BOARDING PASS ACCEPTED"; sfx("win"); }, 900);
      setTimeout(function () { box.remove(); done(); }, 2400);
    }
    phone.addEventListener("pointerdown", function (e) { if (scanned) return; start = e.clientY; dy = 0; dragged = false; phone.setPointerCapture(e.pointerId); });
    phone.addEventListener("pointermove", function (e) {
      if (start === null || scanned) return; dy = Math.max(0, e.clientY - start); if (dy > 6) dragged = true;
      phone.style.transform = "translateY(" + dy + "px)";
      if (phone.getBoundingClientRect().bottom > scan.getBoundingClientRect().top + 20) { start = null; go(); }
    });
    phone.addEventListener("pointerup", function () { if (start !== null && dragged && !scanned) { phone.style.transform = ""; dy = 0; } start = null; });
    phone.addEventListener("click", function () { if (!dragged) go(); });
    setTimeout(function () { box.scrollIntoView({ behavior: "smooth", block: "start" }); }, 200);
  }

  /* after the judge verifies: nothing on screen gives away codes or the destination */
  function landed(S) {
    if (document.getElementById("landed")) return;
    var box = el("div"); box.id = "landed";
    var tv = el("div", "seatback");
    tv.appendChild(el("small", "", AIR));
    tv.appendChild(el("h2", "", "Thanks for flying with us"));
    tv.appendChild(el("p", "", "Flight RB " + S.team + " is complete, " + (S.name || "racer") + "."));
    tv.appendChild(el("div", "bigplane", "🛬"));
    tv.appendChild(el("p", "", "Please gather your belongings and leave quietly. Other flights are still in the air."));
    box.appendChild(tv); document.body.appendChild(box); document.body.classList.add("landed"); scrollTo(0, 0);
  }
  /* the final approach: each thing the team did ticks off, ECHO says goodbye, then the plane lands */
  function approach(S, done) {
    var box = el("div"); box.id = "seq"; var inner = el("div"), list = el("ol"), say = el("p");
    inner.appendChild(el("h2", "", "Final approach · RB " + S.team));
    ["Five flight fragments verified", "Your partner's clearance authenticated", "Boarding pass scanned", "Judge verified the destination"].forEach(function (t) { list.appendChild(el("li", "", "✓ " + t)); });
    inner.appendChild(list); inner.appendChild(say); box.appendChild(inner); document.body.appendChild(box);
    Array.prototype.forEach.call(list.children, function (li, i) { setTimeout(function () { li.classList.add("on"); sfx("point"); }, 500 + i * 800); });
    setTimeout(function () { say.textContent = "ECHO: " + (S.name || "Racer") + ", my memory is whole again. You repaired me, your partner cleared the runway, and neither of you could have done it alone. Welcome home, Team " + S.team + "."; sfx("recv"); }, 3900);
    setTimeout(function () { sfx("celebrate"); }, 7200);
    setTimeout(function () { box.remove(); done(); }, 8600);
  }
  window.RBFly = { passport: passport, boarding: boarding, landed: landed, approach: approach };
})();
