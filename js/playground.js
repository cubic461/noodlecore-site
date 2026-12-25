// NOO-3923 fase 1: vertaal-only venster (client-side weergave, EIS-9).
// Endpoint: same-origin proxy-pad; de vertaler-server (tools/vertaler)
// draait op eigen infra en is via CORS bereikbaar. Pas VERTALER_API aan
// als de proxy op een ander pad/IP staat. GEEN run/compile client-side.
var VERTALER_API = "/api/vertaler";
var VERTALER_MAX_BYTES = 4096, VERTALER_MAX_LINES = 100;

function vertalerInit() {
  var root = document.querySelector("[data-vertaler]");
  if (!root) return;
  var input = root.querySelector("#vertaler-in");
  var outputCode = root.querySelector("#vertaler-out code");
  var countEl = root.querySelector(".vertaler-count");
  var statusEl = root.querySelector(".vertaler-status");
  var demosEl = root.querySelector(".vertaler-demos");
  var lastNc = "";
  var en = document.documentElement.lang && document.documentElement.lang.indexOf("en") === 0;

  function setStatus(msg) { statusEl.textContent = msg || ""; }
  function updateCount() {
    var v = input.value;
    countEl.textContent = v.split(/\n/).length + " / " + VERTALER_MAX_LINES +
      (en ? " lines · " : " regels · ") + new Blob([v]).size + " / " + VERTALER_MAX_BYTES;
  }
  function setOutput(nc) {
    lastNc = nc || "";
    outputCode.textContent = nc || "";
    root.querySelector('[data-action="export"]').disabled = !nc;
    root.querySelector('[data-action="copy"]').disabled = !nc;
  }
  function encodeHash(s) {
    return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decodeHash(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return decodeURIComponent(escape(atob(s)));
  }
  function loadFromHash() {
    var m = location.hash.match(/#c=([A-Za-z0-9_-]+)/);
    if (!m) return;
    try { input.value = decodeHash(m[1]); updateCount(); } catch (e) { /* kapotte link: negeren */ }
  }

  demosEl.innerHTML = "";
  fetch(VERTALER_API + "/demos").then(function (r) { return r.json(); })
    .then(function (d) {
      (d.demos || []).forEach(function (demo) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "vertaler-btn demo-tab";
        b.setAttribute("role", "tab"); b.textContent = demo.title;
        b.addEventListener("click", function () {
          input.value = demo.python; updateCount(); setOutput("");
          setStatus(en ? "Example loaded — press Translate." : "Voorbeeld geladen — druk op Vertaal.");
        });
        demosEl.appendChild(b);
      });
    }).catch(function () { setStatus(en ? "Examples unavailable right now." : "Voorbeelden nu niet beschikbaar."); });

  input.addEventListener("input", function () { updateCount(); setOutput(""); });

  root.querySelector('[data-action="translate"]').addEventListener("click", function () {
    var v = input.value;
    if (!v.trim()) { setStatus(en ? "Paste Python code first." : "Plak eerst Python-code."); return; }
    if (new Blob([v]).size > VERTALER_MAX_BYTES || v.split(/\n/).length > VERTALER_MAX_LINES) {
      setStatus(en ? "Too big: max 100 lines / 4096 bytes." : "Te groot: max 100 regels / 4096 bytes."); return;
    }
    setStatus(en ? "Translating…" : "Vertalen…");
    fetch(VERTALER_API + "/translate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: v })
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200) { setOutput(res.body.nc); setStatus(en ? "Done." : "Klaar."); }
        else if (res.status === 429) { setStatus(en ? "Too fast or daily limit reached. Wait a bit." : "Te snel of daglimiet bereikt. Wacht even."); }
        else { setStatus(res.body.error || (en ? "Translation failed." : "Vertalen mislukt.")); }
      }).catch(function () { setStatus(en ? "Server unreachable." : "Server niet bereikbaar."); });
  });

  root.querySelector('[data-action="permalink"]').addEventListener("click", function () {
    history.replaceState(null, "", "#c=" + encodeHash(input.value));
    setStatus(en ? "Permalink updated in the address bar." : "Permalink staat in de adresbalk.");
  });
  root.querySelector('[data-action="export"]').addEventListener("click", function () {
    if (!lastNc) return;
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lastNc], { type: "text/plain" }));
    a.download = "vertaling.nc"; a.click(); URL.revokeObjectURL(a.href);
  });
  root.querySelector('[data-action="copy"]').addEventListener("click", function () {
    if (!lastNc) return;
    navigator.clipboard.writeText(lastNc).then(function () {
      setStatus(en ? "Copied." : "Gekopieerd.");
    });
  });

  loadFromHash(); updateCount();
}
document.addEventListener("DOMContentLoaded", vertalerInit);

// NoodleCore playground — tab-switching (progressive enhancement, geen framework)
(function () {
  var tabs = document.querySelectorAll(".demo-tab");
  if (!tabs.length) return;
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      var id = tab.getAttribute("data-demo");
      document.querySelectorAll(".demo-panel").forEach(function (p) {
        p.classList.toggle("active", p.id === "demo-" + id);
      });
    });
  });
})();
