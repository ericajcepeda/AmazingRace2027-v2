/* Shared team progress through Firebase's REST API. Only team numbers and progress are stored, never names.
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
    reset: function (n) { last = {}; return base ? req("DELETE", "/" + n) : Promise.resolve(); }
  };
})();
