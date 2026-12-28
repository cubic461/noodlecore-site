/* home-race.js - voorbeeldrace op de homepage (Michael 28dec).
 * Data = echt gemeten op iMac Pro, mediaan van 5 runs, 28 december 2026:
 *   fib(32) recursief : Python 787,3 ms  vs NoodleCore C-native 10,7 ms  (75,7x)
 *   priem < 100000    : Python 341,7 ms  vs NoodleCore C-native 11,7 ms  (29,2x)
 * De browser draait niets echt: Run geeft de gemeten race weer (eerlijk gelabeld). */
(function () {
  var DATA = {
    fib: {
      py: "def fibonacci(n: int) -> int:\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)\n\nprint(fibonacci(32))",
      nc: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      out: "2178309",
      pyMs: 787.3,
      ncMs: 10.7,
      naam: { nl: "fibonacci, recursief", en: "fibonacci, recursive" }
    },
    primes: {
      py: "def is_prime(n: int) -> int:\n    if n < 2:\n        return 0\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return 0\n        i += 1\n    return 1\n\ncount = 0\nn = 2\nwhile n < 100000:\n    count += is_prime(n)\n    n += 1\nprint(count)",
      nc: "fn is_prime(n: int): int {\n    if (n < 2) { return 0 }\n    let i: int = 2\n    while (i * i <= n) {\n        if (n % i == 0) { return 0 }\n        i = i + 1\n    }\n    return 1\n}\n\nfn main(): int {\n    let count: int = 0\n    let n: int = 2\n    while (n < 100000) {\n        count = count + is_prime(n)\n        n = n + 1\n    }\n    print(count)\n    return 0\n}",
      out: "9592",
      pyMs: 341.7,
      ncMs: 11.7,
      naam: { nl: "priemgetallen tot 100.000", en: "primes below 100,000" }
    }
  };

  var lang = (document.documentElement.getAttribute("lang") || "nl")
    .toLowerCase().indexOf("en") === 0 ? "en" : "nl";
  var L = {
    nl: {
      klaar: "Beide printen",
      klik: "Klik op Run om de race te zien.",
      run: "▶ Run",
      opnieuw: "▶ Opnieuw",
      sneller: "sneller",
      bron: "mediaan van 5 runs, iMac Pro, 28 december 2026"
    },
    en: {
      klaar: "Both print",
      klik: "Click Run to see the race.",
      run: "▶ Run",
      opnieuw: "▶ Run again",
      sneller: "faster",
      bron: "median of 5 runs, iMac Pro, 28 December 2026"
    }
  }[lang];

  var cur = "fib";
  var box = document.getElementById("nc-race-result");
  var runBtn = null;
  var panes = document.querySelectorAll(".nc-race-pane pre");

  function fmt(ms) {
    var v = Math.round(ms * 10) / 10;
    return (lang === "nl" ? String(v).replace(".", ",") : String(v)) + " ms";
  }

  function rustTekst() {
    var d = DATA[cur];
    if (!box) return;
    box.classList.remove("nc-race-running");
    box.innerHTML = L.klaar + " <code>" + d.out + "</code>. " + L.klik;
  }

  function setCode(el, txt) {
    if (!el) return;
    var c = el.querySelector("code") || el;
    c.textContent = txt;
  }

  function laadDemo() {
    var d = DATA[cur];
    if (panes.length >= 2) {
      setCode(panes[0], d.py);
      setCode(panes[1], d.nc);
    }
    rustTekst();
  }

  function ncDemoSelect(btn, id) {
    cur = id;
    document.querySelectorAll(".nc-demo-btn").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
    laadDemo();
  }

  function ncRaceRun(btn) {
    runBtn = btn;
    var d = DATA[cur];
    if (!box) return;
    var pyT = d.pyMs, ncT = d.ncMs;
    var scale = 1000 / pyT; /* python-bar = 1 s, nc-bar evenredig korter */
    box.classList.add("nc-race-running");
    box.innerHTML =
      '<div class="nc-race-bar"><span class="nc-race-lab">Python</span>' +
      '<div class="nc-race-track"><div class="nc-race-fill nc-race-py"></div></div>' +
      '<span class="nc-race-t" id="nc-t-py"></span></div>' +
      '<div class="nc-race-bar"><span class="nc-race-lab">NoodleCore</span>' +
      '<div class="nc-race-track"><div class="nc-race-fill nc-race-nc"></div></div>' +
      '<span class="nc-race-t" id="nc-t-nc"></span></div>';
    var pyFill = box.querySelector(".nc-race-py");
    var ncFill = box.querySelector(".nc-race-nc");
    var tPy = document.getElementById("nc-t-py");
    var tNc = document.getElementById("nc-t-nc");
    pyFill.style.transition = "width 1s linear";
    ncFill.style.transition = "width " + (ncT * scale).toFixed(3) + "s linear";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        pyFill.style.width = "100%";
        ncFill.style.width = "100%";
      });
    });
    var t0 = performance.now();
    var iv = setInterval(function () {
      var el = performance.now() - t0;
      if (el >= ncT * scale && tNc) {
        tNc.textContent = fmt(ncT);
        ncFill.classList.add("nc-done");
      }
      if (el >= 1000) {
        clearInterval(iv);
        if (tPy) tPy.textContent = fmt(pyT);
        pyFill.classList.add("nc-done");
        var x = Math.round((pyT / ncT) * 10) / 10;
        var xs = lang === "nl" ? String(x).replace(".", ",") : String(x);
        var p = document.createElement("p");
        p.className = "nc-race-eind";
        p.innerHTML = "<strong>" + xs + "\u00d7</strong> " + L.sneller +
          " <span class='nc-race-bron'>(" + L.bron + ")</span>";
        box.appendChild(p);
        box.classList.remove("nc-race-running");
        if (runBtn) runBtn.textContent = L.opnieuw;
      }
    }, 60);
  }

  window.ncDemoSelect = ncDemoSelect;
  window.ncRaceRun = ncRaceRun;

  if (panes.length >= 2) {
    laadDemo();
    document.querySelectorAll(".nc-demo-btn").forEach(function (b, i) {
      if (i === 0) b.classList.add("active");
    });
  }
})();
