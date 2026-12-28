/* home-race-v3.js - voorbeeldrace op de homepage (Michael 28dec).
 * Data = echt gemeten op iMac Pro, mediaan van 5 runs, CPython 3.15.3,
 * één coherente batch voor alle talen (zelfde run-venster, 28 december 2026):
 *   fib(32) recursief : Python 284,5 ms · JavaScript 89,1 · Ruby 300,3 · FORTRAN 9,6 · hand-C 9,3
 *   NC recursief 9,3 ms  ·  NC iteratief 4,5 ms  ·  COBOL iteratief 8,4 ms
 *   priem <100000     : Python 169,3 ms vs NC 12,3 ms
 * De browser draait niets echt: Run her-speelt de gemeten race (eerlijk gelabeld). */
(function () {
  var DATA = {
    python: {
      titel: { nl: "fibonacci", en: "fibonacci" },
      links: {
        taal: "Python",
        code: "def fibonacci(n: int) -> int:\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)\n\nprint(fibonacci(32))",
        cmd: "python3 fibonacci.py",
        ms: 284.5
      },
      ncCode: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      ncMs: 9.3,
      ncBestand: "fibonacci.nc",
      out: "2178309"
    },
    javascript: {
      titel: { nl: "fibonacci", en: "fibonacci" },
      links: {
        taal: "JavaScript",
        code: "function fibonacci(n) {\n    if (n <= 1) return n;\n    return fibonacci(n - 1) + fibonacci(n - 2);\n}\nconsole.log(fibonacci(32));",
        cmd: "node fibonacci.js",
        ms: 89.1
      },
      ncCode: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      ncMs: 9.3,
      ncBestand: "fibonacci.nc",
      out: "2178309"
    },
    ruby: {
      titel: { nl: "fibonacci", en: "fibonacci" },
      links: {
        taal: "Ruby",
        code: "def fibonacci(n)\n  return n if n <= 1\n  fibonacci(n - 1) + fibonacci(n - 2)\nend\nputs fibonacci(32)",
        cmd: "ruby fibonacci.rb",
        ms: 300.3
      },
      ncCode: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      ncMs: 9.3,
      ncBestand: "fibonacci.nc",
      out: "2178309"
    },
    fortran: {
      titel: { nl: "fibonacci", en: "fibonacci" },
      links: {
        taal: "FORTRAN",
        code: "recursive function fibonacci(n) result(r)\n  implicit none\n  integer :: n\n  integer(8) :: r\n  integer(8) :: f1, f2\n  if (n <= 1) then\n    r = n\n  else\n    f1 = fibonacci(n - 1)\n    f2 = fibonacci(n - 2)\n    r = f1 + f2\n  end if\nend function fibonacci\n\nprogram fibmain\n  implicit none\n  integer(8), external :: fibonacci\n  integer(8) :: res\n  res = fibonacci(32)\n  print '(I0)', res\nend program fibmain",
        cmd: "gfortran -O2 fib.f95 \u2192 ./fib",
        ms: 9.6
      },
      ncCode: "fn fibonacci(n: int): int {\n    if (n <= 1) { return n }\n    return fibonacci(n - 1) + fibonacci(n - 2)\n}\n\nfn main(): int {\n    print(fibonacci(32))\n    return 0\n}",
      ncMs: 9.3,
      ncBestand: "fibonacci.nc",
      out: "2178309"
    },
    cobol: {
      titel: { nl: "fibonacci", en: "fibonacci" },
      links: {
        taal: "COBOL",
        code: "IDENTIFICATION DIVISION.\nPROGRAM-ID. FIB.\nDATA DIVISION.\nWORKING-STORAGE SECTION.\n01 N    PIC 9(4) COMP-5 VALUE 32.\n01 A    PIC 9(9) COMP-5 VALUE 0.\n01 B    PIC 9(9) COMP-5 VALUE 1.\n01 I    PIC 9(4) COMP-5 VALUE 2.\n01 TEMP PIC 9(9) COMP-5 VALUE 0.\nPROCEDURE DIVISION.\nMAIN-PARA.\n    PERFORM VARYING I FROM 2 BY 1 UNTIL I > N\n        COMPUTE TEMP = A + B\n        MOVE B TO A\n        MOVE TEMP TO B\n    END-PERFORM.\n    DISPLAY B.\n    STOP RUN.\nEND PROGRAM FIB.",
        cmd: "cobc -x -O2 fib.cob \u2192 ./fib",
        ms: 8.4
      },
      ncCode: "fn main(): int {\n    let a: int = 0\n    let b: int = 1\n    let t: int = 0\n    let i: int = 2\n    while (i <= 32) {\n        t = a + b\n        a = b\n        b = t\n        i = i + 1\n    }\n    print(b)\n    return 0\n}",
      ncMs: 4.5,
      ncBestand: "fib_iter.nc",
      out: "2178309"
    },
    primes: {
      titel: { nl: "priemgetallen", en: "primes" },
      links: {
        taal: "Python",
        code: "def is_prime(n: int) -> int:\n    if n < 2:\n        return 0\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return 0\n        i += 1\n    return 1\n\ncount = 0\nn = 2\nwhile n < 100000:\n    count += is_prime(n)\n    n += 1\nprint(count)",
        cmd: "python3 primes.py",
        ms: 169.3
      },
      ncCode: "fn is_prime(n: int): int {\n    if (n < 2) { return 0 }\n    let i: int = 2\n    while (i * i <= n) {\n        if (n % i == 0) { return 0 }\n        i = i + 1\n    }\n    return 1\n}\n\nfn main(): int {\n    let count: int = 0\n    let n: int = 2\n    while (n < 100000) {\n        count = count + is_prime(n)\n        n = n + 1\n    }\n    print(count)\n    return 0\n}",
      ncMs: 12.3,
      ncBestand: "primes.nc",
      out: "9592"
    }
  };

  var lang = (document.documentElement.getAttribute("lang") || "nl")
    .toLowerCase().indexOf("en") === 0 ? "en" : "nl";
  var L = {
    nl: {
      wacht: "Klik op Run om de race te zien.",
      klaar: "Beide printen",
      opnieuw: "\u25B6 Nog een keer",
      sneller: "sneller",
      bron: "mediaan van 5 runs, iMac Pro, CPython 3.15.3, 28 december 2026",
      draait: "\u2014 draait\u2026",
      compile: "compilatie\u2026",
      klaarIn: "\u2713 klaar in"
    },
    en: {
      wacht: "Click Run to see the race.",
      klaar: "Both print",
      opnieuw: "\u25B6 Run again",
      sneller: "faster",
      bron: "median of 5 runs, iMac Pro, CPython 3.15.3, 28 December 2026",
      draait: "\u2014 running\u2026",
      compile: "compiling\u2026",
      klaarIn: "\u2713 done in"
    }
  }[lang];

  var cur = "python";
  var box = document.getElementById("nc-race-result");
  var win = document.getElementById("nc-race-win");
  var title = document.getElementById("nc-race-title");
  var langL = document.getElementById("nc-lang-l");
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
    if (title) title.textContent = d.titel[lang];
    if (langL) langL.textContent = d.links.taal;
    if (codePy) codePy.textContent = d.links.code;
    if (codeNc) codeNc.textContent = d.ncCode;
    if (statPy) statPy.innerHTML = d.links.cmd + ' <span class="nc-cursor"></span>';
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
    var pyL = d.links.code.split("\n");
    var ncL = d.ncCode.split("\n");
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
    if (statPy) statPy.innerHTML = d.links.cmd + " " + L.draait;
    setTimeout(function () { raceBalken(d); }, 550);
  }

  function raceBalken(d) {
    /* 3. race-balken in de verhouding van de echte meting */
    var scale = 1400 / d.links.ms; /* linkerbalk = 1,4 s, nc-balk evenredig korter */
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
        if (statPy) statPy.innerHTML = L.klaarIn + " " + fmt(d.links.ms) +
          ' <span class="nc-uitdata">' + d.out + "</span>";
        uitslag(d);
      }
    }, 40);
  }

  function uitslag(d) {
    var x = Math.round((d.links.ms / d.ncMs) * 10) / 10;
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
