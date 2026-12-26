/* Shared team progress through Firebase's REST API. Team numbers, progress and any photo a student chooses to send are stored, never names.
   With no firebaseUrl in config.js everything still runs; there is just no live board. */
(function () {
  var base = String((window.RACE || {}).firebaseUrl || "").replace(/\/+$/, "");
  var last = {};
  function req(method, path, body) {
    var o = { method: method };
    if (body !== undefined) o.body = JSON.stringify(body);
    return fetch(base + "/race2027/teams" + path + ".json", o).then(function (r) {
      if (!r.ok) throw new Error("sync " + r.status);
      return r.json();
    });
  }
  window.RBSync = {
    on: !!base,
    team: function (n) { return req("GET", "/" + n); },
    /* Firebase may answer with an object or an array when keys are small numbers */
    all: function () { return req("GET", "").then(function (d) { var o = {}; for (var k in d || {}) if (d[k]) o[k] = d[k]; return o; }); },
    claim: function (n, role) {
      return req("PUT", "/" + n + "/aRole", role).then(function (v) {
        req("PUT", "/" + n + "/start", Date.now()).catch(function () {}); /* departure time on the board */
        return v;
      });
    },
    report: function (n, who, data) {
      if (!base) return;
      var key = n + who, j = JSON.stringify(data);
      if (last[key] === j) return; last[key] = j;
      req("PUT", "/" + n + "/" + who, data).catch(function () { delete last[key]; setTimeout(function () { window.RBSync.report(n, who, data); }, 5000); });
    },
    /* facilitator override: marks a team finished on the board, whatever its computers report */
    mark: function (n, on) { return req(on ? "PUT" : "DELETE", "/" + n + "/done", on ? true : undefined); },
    /* kind: "photo" (team photo) or "booth" (photo booth) */
    photo: function (n, data, kind) { var p = "/" + n + "/" + (kind || "photo"); return data ? req("PUT", p, data) : req("DELETE", p); },
    score: function (n, v) { return base ? req("PUT", "/" + n + "/flap", v) : Promise.resolve(); },
    /* live stream: Firebase sends everything once, then only what changes, so photos aren't downloaded over and over */
    watch: function (draw, status) {
      var all = {}, es = new EventSource(base + "/race2027/teams.json");
      function set(path, val) {
        var keys = path.split("/").filter(Boolean), o = all;
        if (!keys.length) { all = {}; for (var k in val || {}) if (val[k]) all[k] = val[k]; return; }
        for (var i = 0; i < keys.length - 1; i++) o = o[keys[i]] || (o[keys[i]] = {});
        var last = keys[keys.length - 1];
        if (val === null) delete o[last]; else o[last] = val;
        if (keys.length > 1 && all[keys[0]] && !Object.keys(all[keys[0]]).length) delete all[keys[0]];
      }
      function on(e) {
        var m = JSON.parse(e.data); if (!m) return;
        if (e.type === "put") set(m.path, m.data); else for (var k in m.data) set(m.path + "/" + k, m.data[k]);
        status(true); draw(all);
      }
      es.addEventListener("put", on); es.addEventListener("patch", on);
      es.onerror = function () { status(false); };
    },
    /* clears a team's race, but leaves any staff photo stored in that slot */
    reset: function (n) { last = {}; return base ? req("PATCH", "/" + n, { aRole: null, start: null, rb: null, ff: null, done: null, photo: null, booth: null, flap: null }) : Promise.resolve(); },
    /* staff photos sit beside the team data, one per slot, so the database rules don't need changing */
    staffPhoto: function (data) {
      return window.RBSync.all().then(function (d) {
        for (var n = 24; n > 0; n--) if (!(d[n] && d[n].staff)) return window.RBSync.photo(n, data, "staff");
        throw new Error("staff photos full");
      });
    }
  };
})();
