/* home-race.js - voorbeeldrace op de homepage (Michael 28dec).
 * Data = echt gemeten op iMac Pro, mediaan van 5 runs, 28 december 2026:
 *   fib(32) recursief : Python 787,3 ms  vs NoodleCore C-native 10,4 ms  (75,7x)
 *   priem < 100000    : Python 341,7 ms  vs NoodleCore C-native 11,7 ms  (29,2x)
 * De browser draait niets echt: Run her-speelt de gemeten race (eerlijk gelabeld). */
(function () {
  var DATA = {
    fib: {
      py: "def fibonacci(n: int) -> int:\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)\n\nprint(fibonacci(32))",
      nc: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      out: "2178309",
      pyMs: 787.3,
      ncMs: 10.4,
      pyCmd: "python fibonacci.py",
      ncBestand: "fibonacci.nc",
      naam: { nl: "fibonacci", en: "fibonacci" }
    },
    primes: {
      py: "def is_prime(n: int) -> int:\n    if n < 2:\n        return 0\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return 0\n        i += 1\n    return 1\n\ncount = 0\nn = 2\nwhile n < 100000:\n    count += is_prime(n)\n    n += 1\nprint(count)",
      nc: "fn is_prime(n: int): int {\n    if (n < 2) { return 0 }\n    let i: int = 2\n    while (i * i <= n) {\n        if (n % i == 0) { return 0 }\n        i = i + 1\n    }\n    return 1\n}\n\nfn main(): int {\n    let count: int = 0\n    let n: int = 2\n    while (n < 100000) {\n        count = count + is_prime(n)\n        n = n + 1\n    }\n    print(count)\n    return 0\n}",
      out: "9592",
      pyMs: 341.7,
      ncMs: 11.7,
      pyCmd: "python primes.py",
      ncBestand: "primes.nc",
      naam: { nl: "priemgetallen", en: "primes" }
    }
  };

  var lang = (document.documentElement.getAttribute("lang") || "nl")
    .toLowerCase().indexOf("en") === 0 ? "en" : "nl";
  var L = {
    nl: {
      wacht: "Klik op Run om de race te zien.",
      klaar: "Beide printen",
      opnieuw: "▶ Nog een keer",
      sneller: "sneller",
      bron: "mediaan van 5 runs, iMac Pro, 28 december 2026",
      draait: "— draait…",
      compile: "compilatie…",
      klaarIn: "✓ klaar in"
    },
    en: {
      wacht: "Click Run to see the race.",
      klaar: "Both print",
      opnieuw: "▶ Run again",
      sneller: "faster",
      bron: "median of 5 runs, iMac Pro, 28 December 2026",
      draait: "— running…",
      compile: "compiling…",
      klaarIn: "✓ done in"
    }
  }[lang];

  var cur = "fib";
  var box = document.getElementById("nc-race-result");
  var win = document.getElementById("nc-race-win");
  var title = document.getElementById("nc-race-title");
  var codePy = document.getElementById("nc-code-py");
  var codeNc = document.getElementById("nc-code-nc");
  var statPy = document.getElementById("nc-stat-py");
  var statNc = document.getElementById("nc-stat-nc");
  var fillPy = document.getElementById("nc-fill-py");
  var fillNc = document.getElementById("nc-fill-nc");
  var runBtn = document.getElementById("nc-race-runbtn");
  var bezig = false;

  function fmt(ms) {
    var v = Math.round(ms * 10) / 10;
    return (lang === "nl" ? String(v).replace(".", ",") : String(v)) + " ms";
  }

  function ncCmd(d) {
    return "noodlec " + d.ncBestand + " \u2192 cc \u2192 ./native";
  }

  function rust() {
    var d = DATA[cur];
    if (title) title.textContent = d.naam[lang];
    if (codePy) codePy.textContent = d.py;
    if (codeNc) codeNc.textContent = d.nc;
    if (statPy) statPy.innerHTML = d.pyCmd + ' <span class="nc-cursor"></span>';
    if (statNc) statNc.innerHTML = ncCmd(d) + ' <span class="nc-cursor"></span>';
    if (fillPy) { fillPy.style.transition = "none"; fillPy.style.width = "0%"; fillPy.classList.remove("nc-klaar"); }
    if (fillNc) { fillNc.style.transition = "none"; fillNc.style.width = "0%"; fillNc.classList.remove("nc-klaar"); }
    if (box) box.innerHTML = '<span class="nc-wacht">' + L.wacht + '</span>';
  }

  function ncDemoSelect(btn, id) {
    if (bezig) return;
    cur = id;
    document.querySelectorAll(".nc-demo-btn").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
    rust();
  }

  function ncRaceRun() {
    if (bezig || !codePy || !codeNc) return;
    bezig = true;
    var d = DATA[cur];
    if (runBtn) { runBtn.disabled = true; runBtn.textContent = "\u2026"; }

    /* 1. code typt regel voor regel (beide kolommen tegelijk) */
    var pyL = d.py.split("\n");
    var ncL = d.nc.split("\n");
    var li = 0;
    codePy.textContent = "";
    codeNc.textContent = "";
    var ty = setInterval(function () {
      if (li >= pyL.length) {
        clearInterval(ty);
        compileStap(d);
        return;
      }
      codePy.textContent = pyL.slice(0, li + 1).join("\n");
      codeNc.textContent = ncL.slice(0, Math.min(li + 1, ncL.length)).join("\n");
      li += 1;
    }, 65);
  }

  function compileStap(d) {
    /* 2. NC compileert (korte tekenreeks in de stat-balk) */
    if (statNc) statNc.innerHTML = "cc -O2 " + d.ncBestand.replace(".nc", ".c") + " \u2026 <span class=\"nc-cursor\"></span>";
    if (statPy) statPy.innerHTML = d.pyCmd + " " + L.draait;
    setTimeout(function () { raceBalken(d); }, 550);
  }

  function raceBalken(d) {
    /* 3. race-balken in de verhouding van de echte meting */
    var scale = 1400 / d.pyMs; /* python-bar = 1,4 s, nc-bar evenredig korter */
    if (statNc) statNc.innerHTML = "./native " + L.draait;
    fillPy.style.transition = "none";
    fillNc.style.transition = "none";
    fillPy.style.width = "0%";
    fillNc.style.width = "0%";
    var pyDur = 1400;
    var ncDur = d.ncMs * scale;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        fillPy.style.transition = "width " + pyDur + "ms linear";
        fillNc.style.transition = "width " + ncDur + "ms linear";
        fillPy.style.width = "100%";
        fillNc.style.width = "100%";
      });
    });
    var t0 = performance.now();
    var ncToe = false;
    var iv = setInterval(function () {
      var el = performance.now() - t0;
      if (!ncToe && el >= ncDur) {
        ncToe = true;
        fillNc.classList.add("nc-klaar");
        if (statNc) statNc.innerHTML = L.klaarIn + " " + fmt(d.ncMs) +
          ' <span class="nc-uitdata">' + d.out + "</span>";
      }
      if (el >= pyDur) {
        clearInterval(iv);
        fillPy.classList.add("nc-klaar");
        if (statPy) statPy.innerHTML = L.klaarIn + " " + fmt(d.pyMs) +
          ' <span class="nc-uitdata">' + d.out + "</span>";
        uitslag(d);
      }
    }, 40);
  }

  function uitslag(d) {
    var x = Math.round((d.pyMs / d.ncMs) * 10) / 10;
    var xs = lang === "nl" ? String(x).replace(".", ",") : String(x);
    if (box) {
      box.innerHTML = '<span class="nc-flash"><strong>' + xs +
        "\u00d7</strong> " + L.sneller + '</span> \u2014 ' + L.klaar +
        ' <span class="nc-uitdata">' + d.out + "</span>" +
        ' <span class="nc-race-bron">(' + L.bron + ")</span>";
    }
    bezig = false;
    if (runBtn) { runBtn.disabled = false; runBtn.textContent = L.opnieuw; }
  }

  window.ncDemoSelect = ncDemoSelect;
  window.ncRaceRun = ncRaceRun;

  if (win) {
    rust();
    document.querySelectorAll(".nc-demo-btn").forEach(function (b, i) {
      if (i === 0) b.classList.add("active");
    });
  }
})();
