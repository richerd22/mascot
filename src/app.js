(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Day game" : "Night game"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("mascot-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["ma", "#mascots"], ["pe", "#people"], ["nu", "#numbers"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the title: six invented animals, one per letter, drawn hair by hair. Their eyes follow you. */
  (function () {
    var c = $("fur"), h = c && c.closest(".title"); if (!c) return;
    var W = 1320, H = 372, base = null, g = c.getContext("2d"), px = 0, py = 0, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    c.width = W; c.height = H;
    var FUR = [[[255, 211, 26], [214, 150, 0]], [[255, 106, 61], [190, 48, 16]], [[126, 214, 255], [38, 130, 200]], [[255, 158, 196], [214, 78, 134]], [[246, 240, 220], [196, 178, 140]], [[178, 132, 255], [104, 58, 200]]];
    /* eyes: letter, x and y inside its box, size */
    var EYES = [[0, .3, .2, 25], [0, .72, .17, 31], [1, .5, .16, 34], [2, .38, .16, 22], [2, .66, .15, 28], [3, .42, .15, 30], [4, .3, .16, 26], [4, .7, .16, 26], [5, .3, .13, 29], [5, .68, .12, 21]];
    var box = [], seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function make() {
      base = document.createElement("canvas"); base.width = W; base.height = H; var b = base.getContext("2d"), x = 26, y = 318, size = 356;
      b.font = '400 ' + size + 'px "Bagel Fat One","Arial Black",sans-serif'; var w = 0, L = "MASCOT".split(""); L.forEach(function (l) { w += b.measureText(l).width + 4; }); size *= (W - 56) / w;
      L.forEach(function (l, i) {
        var m = document.createElement("canvas"); m.width = W; m.height = H; var q = m.getContext("2d", { willReadFrequently: true }); q.font = '400 ' + size + 'px "Bagel Fat One","Arial Black",sans-serif';
        var lw = q.measureText(l).width, lift = [0, 10, -4, 8, -2, 12][i]; q.fillText(l, x, y - lift); var d = q.getImageData(0, 0, W, H).data, x0 = W, x1 = 0, y0 = H, y1 = 0, xx, yy;
        for (yy = 0; yy < H; yy += 4) for (xx = Math.max(0, x - 10 | 0); xx < Math.min(W, x + lw + 10); xx += 4) if (d[(yy * W + xx) * 4 + 3] > 128) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); }
        box[i] = [x0, y0, x1 - x0, y1 - y0]; var A = FUR[i][0], B = FUR[i][1];
        /* extras behind the fur */
        b.lineWidth = 7; b.strokeStyle = "#10240f"; b.lineJoin = "round";
        function horn(cx, cy, dx, dy, r) { b.beginPath(); b.moveTo(cx - r, cy); b.quadraticCurveTo(cx - r + dx * .2, cy + dy * .7, cx + dx, cy + dy); b.quadraticCurveTo(cx + r + dx * .3, cy + dy * .4, cx + r, cy); b.closePath(); b.fillStyle = "#fff6d8"; b.fill(); b.stroke(); }
        if (i === 0) { horn(x0 + 38, y0 + 16, -20, -50, 17); horn(x1 - 38, y0 + 16, 20, -50, 17); }
        if (i === 3) { [-.6, 0, .6].forEach(function (a) { horn(x0 + (x1 - x0) * (.5 + a * .45), y0 + 14, a * 34, -44, 12); }); }
        if (i === 4) { [.3, .7].forEach(function (a) { var ax = x0 + (x1 - x0) * a; b.beginPath(); b.moveTo(ax, y0 + 10); b.quadraticCurveTo(ax + (a - .5) * 60, y0 - 20, ax + (a - .5) * 90, y0 - 34); b.stroke(); b.beginPath(); b.arc(ax + (a - .5) * 90, y0 - 38, 13, 0, 7); b.fillStyle = "#ff6a3d"; b.fill(); b.stroke(); }); }
        /* hair, longest and darkest first */
        var n = 9500; b.lineCap = "round";
        for (var k = 0; k < n; k++) {
          var hx = x0 - 2 + rnd() * (x1 - x0 + 4), hy = y0 - 2 + rnd() * (y1 - y0 + 4); if (d[((hy | 0) * W + (hx | 0)) * 4 + 3] < 128) continue;
          var t = k / n, len = 34 - t * 14, an = 1.57 + Math.sin(hx * .021 + i) * .55 + (hx - (x0 + x1) / 2) / (x1 - x0) * -1.1 + (rnd() - .5) * .7, v = Math.min(1, Math.max(0, (hy - y0) / (y1 - y0) * .75 + (rnd() - .5) * .7 + (.5 - t) * .8));
          b.strokeStyle = "rgb(" + A.map(function (a, z) { return a + (B[z] - a) * v | 0; }).join() + ")"; b.lineWidth = 4.6 - t * 2.4;
          b.beginPath(); b.moveTo(hx, hy); b.quadraticCurveTo(hx + Math.cos(an) * len * .5 + 3, hy + Math.sin(an) * len * .5, hx + Math.cos(an + .3) * len, hy + Math.sin(an + .3) * len); b.stroke();
        }
        x += lw + 4;
      });
      /* mouths */
      function mouth(i, fx, fy, w, hgt, teeth) { var B = box[i], mx = B[0] + B[2] * fx, my = B[1] + B[3] * fy; b.fillStyle = "#3a0d16"; b.strokeStyle = "#10240f"; b.lineWidth = 6; b.beginPath(); b.moveTo(mx - w / 2, my); b.quadraticCurveTo(mx, my + 8, mx + w / 2, my); b.quadraticCurveTo(mx + w * .4, my + hgt, mx, my + hgt); b.quadraticCurveTo(mx - w * .4, my + hgt, mx - w / 2, my); b.closePath(); b.fill(); b.stroke(); b.fillStyle = "#fff"; teeth.forEach(function (a) { b.beginPath(); b.moveTo(mx + w * a - 10, my + 5); b.lineTo(mx + w * a + 10, my + 5); b.lineTo(mx + w * a, my + 26); b.fill(); }); }
      mouth(1, .5, .3, 62, 30, [0]); mouth(5, .5, .3, 60, 46, [-.2, .2]); mouth(2, .52, .3, 44, 22, []);
    }
    function draw(blink) {
      g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0);
      EYES.forEach(function (e, n) {
        var B = box[e[0]], x = B[0] + B[2] * e[1], y = B[1] + B[3] * e[2], r = e[3], dx = px - x, dy = py - y, k = Math.min(1, 120 / (Math.hypot(dx, dy) + 1)), m = Math.hypot(dx, dy) || 1, o = r * .42 * (1 - k * .3);
        g.fillStyle = "#fff"; g.strokeStyle = "#10240f"; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        if (blink === e[0]) { g.fillStyle = "rgb(" + FUR[e[0]][1] + ")"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); return; }
        g.fillStyle = "#10240f"; g.beginPath(); g.arc(x + dx / m * o, y + dy / m * o, r * .48, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + dx / m * o - r * .16, y + dy / m * o - r * .18, r * .14, 0, 7); g.fill();
      });
    }
    function go() { make(); px = W * .55; py = H * 2; h.classList.add("furry"); draw(-1); if (calm) return;
      addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); if (r.bottom < -50) return; px = (e.clientX - r.left) / r.width * W; py = (e.clientY - r.top) / r.width * W; draw(-1); }, { passive: true });
      setInterval(function () { if (document.hidden || c.getBoundingClientRect().bottom < 0) return; draw(Math.floor(Math.random() * 6)); setTimeout(function () { draw(-1); }, 130); }, 2600); }
    if (document.fonts && document.fonts.load) document.fonts.load('400 40px "Bagel Fat One"').then(go, go); else go();
  })();

  /* one shift in the suit, seen through the mouth. The right answers are the rules in /rules/. */
  (function () {
    var c = $("su-c"), out = $("su-o"), bs = $("su-b"); if (!c) return;
    var g = c.getContext("2d"), W = 720, H = 450, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, heat = 0, joy = 0, at = -1, raf = 0, t0 = 0, frame = null, scene = "idle";
    /* scene, what you see, [choice, what happens, smiles, heat] */
    var DAY = [
      ["kid", "A very small girl, mostly behind a leg.", ["Go in for a hug", "She screams. An entire section looks at you.", -1, 9], ["Wave from here", "Ten seconds pass. She waves back.", 2, 6], ["Pick her up", "That's rule six. Her father takes her back.", -2, 11]],
      ["fist", "A big man is winding up to hit you in the stomach. He thinks you're a cushion.", ["Step back and cover it", "He laughs. Your ribs are your own.", 1, 8], ["Let him", "You are not a cushion.", -1, 13], ["Hit him first", "The video has four million views by morning.", -2, 15]],
      ["bag", "There's an open handbag on the seat next to you.", ["Rummage in it", "If anything goes missing now, it was you.", -2, 8], ["Fold your paws and look innocent", "The whole row laughs. Nobody calls the police.", 2, 6], ["Wear it", "She doesn't laugh. It was her mother's.", -1, 8]],
      ["stairs", "Stairs. At least, there's something dark and stripy.", ["Run up them", "There were nine. You found six.", -1, 17], ["Moonwalk", "For one step, it's magnificent.", -1, 14], ["Find your handler's elbow", "Slow. Dignified. Alive.", 1, 8]],
      ["boy", "A boy asks what your name is. He really wants to know.", ["Tell him", "\"It's a MAN,\" he says, to everyone.", -2, 6], ["Point at your jersey", "He reads it out, very slowly, and is thrilled.", 2, 6], ["Shake his hand", "He shakes back for almost a minute.", 1, 7]],
      ["rival", "The other team's mascot is doing your dance.", ["Fight", "You're suspended for a game. So was a duck, once.", -2, 18], ["Out-dance him", "Both benches stop to watch.", 2, 17], ["Applaud, sadly", "It gets a bigger laugh than the dance.", 2, 6]],
      ["corn", "Popcorn. Nobody seems to be holding it.", ["Steal it, then give it back", "That's the whole trick. The giving back.", 2, 7], ["Eat it", "Through the mouth. Into your own face. In front of its owner.", -1, 8], ["Throw it", "It rains on a man in a suit. He's not that sort of man.", -1, 8]],
      ["boss", "You're on the roof of the visitors' dugout. The manager is shouting.", ["Lie down for a nap", "The umpire points at you, and then at the exit.", -1, 7], ["Blow him a kiss and go", "He'll be telling people about this for years.", 2, 8], ["Stamp", "They threw a mascot out for this in 1989.", -1, 14]],
      ["gun", "Somebody hands you a T-shirt cannon.", ["Aim high", "A lovely arc. Forty people stand up at once.", 2, 9], ["Fire it flat", "You will be hearing from a lawyer.", -2, 9], ["No look, behind the back", "This has been tried with a hot dog. It took six years to sort out.", -2, 9]],
      ["spark", "Two minutes to go. The edges have gone sparkly.", ["Keep dancing", "You wake up in the tunnel. Someone has taken the head off.", -3, 40], ["Take the head off here", "It's safer than fainting. Eleven children will never forget it.", -1, -20], ["Walk off, sit down, drink", "Nobody noticed you'd gone. That's the job done right.", 2, -35]]
    ];
    var S = "#10240f";
    function body(x, y, s, shirt, skin, arms) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = S; g.lineJoin = "round"; g.fillStyle = shirt; g.beginPath(); g.moveTo(-44, 130); g.quadraticCurveTo(-46, 34, 0, 34); g.quadraticCurveTo(46, 34, 44, 130); g.closePath(); g.fill(); g.stroke(); (arms || []).forEach(function (a) { g.lineCap = "round"; g.strokeStyle = S; g.lineWidth = 24; g.beginPath(); g.moveTo(a[0] < 0 ? -30 : 30, 62); g.lineTo(a[0], a[1]); g.stroke(); g.strokeStyle = shirt; g.lineWidth = 15; g.stroke(); g.lineWidth = 5; g.strokeStyle = S; g.fillStyle = skin; g.beginPath(); g.arc(a[0], a[1], a[2] || 13, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = skin; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.stroke(); g.restore(); }
    function face(x, y, s, m) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = S; g.beginPath(); g.arc(-11, -3, 4, 0, 7); g.arc(12, -3, 4, 0, 7); g.fill(); g.strokeStyle = S; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); if (m === "o") g.arc(0, 14, 7, 0, 7); else if (m === "sad") g.arc(0, 23, 10, 3.5, 5.9); else if (m === "mad") { g.moveTo(-18, -16); g.lineTo(-5, -10); g.moveTo(18, -16); g.lineTo(6, -10); g.moveTo(-9, 16); g.lineTo(9, 16); } else g.arc(0, 8, 11, .3, 2.8); g.stroke(); g.restore(); }
    function crowd() { var i, x, y, C = ["#ffd31a", "#fff", "#d8401a", "#9fdcff", "#ffb3c9"], K = ["#f4c9a0", "#a86b43", "#6d4327", "#e8b48a"]; g.fillStyle = "#24557a"; g.fillRect(0, 0, W, H); for (y = 0; y < 5; y++) { g.fillStyle = y % 2 ? "#2c648d" : "#285c82"; g.fillRect(0, 40 + y * 46, W, 46); for (i = 0; i < 17; i++) { x = i * 45 + (y % 2) * 22; g.fillStyle = C[(i * 3 + y) % 5]; g.fillRect(x - 13, 66 + y * 46, 27, 22); g.fillStyle = K[(i + y * 2) % 4]; g.beginPath(); g.arc(x, 60 + y * 46, 10, 0, 7); g.fill(); } } g.fillStyle = "#0b6b38"; g.fillRect(0, 270, W, 200); g.fillStyle = "#fff"; g.fillRect(0, 270, W, 7); }
    var SC = {
      idle: function () { crowd(); g.fillStyle = "#fff"; g.save(); g.translate(360, 236); g.rotate(-.05); g.font = '400 46px "Shrikhand",serif'; g.textAlign = "center"; g.lineWidth = 12; g.strokeStyle = S; g.strokeText("Someone's in here", 0, 0); g.fillText("Someone's in here", 0, 0); g.restore(); },
      kid: function (t) { crowd(); g.fillStyle = "#39506e"; g.strokeStyle = S; g.lineWidth = 6; g.fillRect(392, -10, 92, 420); g.strokeRect(392, -10, 92, 420); g.fillRect(500, -10, 92, 420); g.strokeRect(500, -10, 92, 420); var p = calm ? 0 : Math.sin(t * 1.6) * 9; body(356 + p, 236, 1.05, "#ffb3c9", "#e8b48a"); face(356 + p, 236, 1.05, "o"); g.fillStyle = "#39506e"; g.fillRect(395, 150, 86, 220); },
      fist: function (t) { crowd(); var p = calm ? 0 : Math.sin(t * 5) * 14; body(350, 190, 1.7, "#d8401a", "#f4c9a0", [[-66, 74], [92 + p, 30, 24]]); face(350, 190, 1.7, "smile"); },
      bag: function () { crowd(); g.fillStyle = "#6b7a88"; g.fillRect(150, 230, 420, 190); g.strokeStyle = S; g.lineWidth = 6; g.strokeRect(150, 230, 420, 190); g.beginPath(); g.ellipse(360, 212, 62, 62, 0, 3.1, 6.3); g.lineWidth = 13; g.stroke(); g.lineWidth = 6; g.fillStyle = "#c23510"; g.beginPath(); g.moveTo(268, 214); g.lineTo(452, 214); g.lineTo(476, 340); g.lineTo(244, 340); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a0d16"; g.beginPath(); g.ellipse(360, 214, 92, 18, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ffd31a"; g.beginPath(); g.arc(360, 262, 13, 0, 7); g.fill(); g.stroke(); },
      stairs: function (t) { g.fillStyle = "#3b4652"; g.fillRect(0, 0, W, H); for (var i = 0; i < 9; i++) { var y = 396 - i * 34, w = 520 - i * 34, s = calm ? 0 : Math.sin(t * 1.3 + i * .3) * 5; g.fillStyle = "#7d8894"; g.fillRect(360 - w / 2 + s, y, w, 15); g.fillStyle = "#ffd31a"; g.fillRect(360 - w / 2 + s, y, w, 5); g.fillStyle = "#1c242c"; g.fillRect(360 - w / 2 + s, y + 15, w, 19); } },
      boy: function (t) { crowd(); var p = calm ? 0 : Math.abs(Math.sin(t * 4)) * 10; body(360, 214 - p, 1.35, "#9fdcff", "#a86b43", [[-74, 40], [74, 40]]); face(360, 214 - p, 1.35, "o"); g.fillStyle = "#fff"; g.strokeStyle = S; g.lineWidth = 5; g.beginPath(); g.ellipse(560, 206, 46, 36, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = S; g.font = '400 50px "Shrikhand",serif'; g.textAlign = "center"; g.fillText("?", 560, 222); },
      rival: function (t) { crowd(); var a = calm ? .2 : Math.sin(t * 5) * .28; g.save(); g.translate(360, 330); g.rotate(a * .4); g.translate(-360, -330); body(360, 190, 1.75, "#7a3fd0", "#b284ff", [[-88, 20 + a * 90, 18], [88, 20 - a * 90, 18]]); g.fillStyle = "#b284ff"; g.strokeStyle = S; g.lineWidth = 6; [[-1], [1]].forEach(function (s) { g.beginPath(); g.ellipse(360 + s[0] * 34, 112, 14, 40, s[0] * .3, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = "#fff"; [335, 385].forEach(function (x) { g.beginPath(); g.arc(x, 180, 18, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = S; g.beginPath(); g.arc(340, 184, 8, 0, 7); g.arc(380, 184, 8, 0, 7); g.fill(); g.beginPath(); g.arc(360, 208, 17, 0, 3.1); g.fill(); g.restore(); },
      corn: function () { crowd(); g.strokeStyle = S; g.lineWidth = 6; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(264, 216); g.lineTo(456, 216); g.lineTo(430, 400); g.lineTo(290, 400); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#d8401a"; for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(284 + i * 46, 219); g.lineTo(306 + i * 46, 219); g.lineTo(312 + i * 34, 397); g.lineTo(296 + i * 34, 397); g.fill(); } g.fillStyle = "#fff3b8"; for (i = 0; i < 17; i++) { g.beginPath(); g.arc(272 + (i % 9) * 22, 204 - (i > 8 ? 26 : 0) - (i % 3) * 8, 17, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); } },
      boss: function (t) { crowd(); g.fillStyle = "#0a4f94"; g.strokeStyle = S; g.lineWidth = 6; g.fillRect(-10, 300, 740, 170); g.strokeRect(-10, 300, 740, 170); var p = calm ? 0 : Math.sin(t * 9) * 4; body(360 + p, 236, 1.6, "#e8edf2", "#f0a58a", [[-96, 24], [96, 14]]); face(360 + p, 236, 1.6, "mad"); g.fillStyle = "#0a4f94"; g.beginPath(); g.arc(360 + p, 220, 56, 3.14, 0); g.lineTo(436 + p, 222); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a0d16"; g.beginPath(); g.ellipse(360 + p, 262, 16, 13, 0, 0, 7); g.fill(); },
      gun: function () { crowd(); g.strokeStyle = S; g.lineWidth = 7; g.save(); g.translate(350, 330); g.rotate(-.5); g.fillStyle = "#4b5560"; g.fillRect(-150, -36, 300, 72); g.strokeRect(-150, -36, 300, 72); g.fillStyle = "#d8401a"; g.fillRect(-150, -46, 92, 92); g.strokeRect(-150, -46, 92, 92); g.fillStyle = "#1c242c"; g.beginPath(); g.ellipse(150, 0, 18, 36, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(166, 0, 25, 0, 7); g.fill(); g.stroke(); g.restore(); },
      spark: function (t) { crowd(); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 0, W, H); for (var i = 0; i < 46; i++) { var a = i * 2.4, r = 110 + (i * 37) % 170, x = 360 + Math.cos(a) * r * 1.4, y = 225 + Math.sin(a) * r * .8, s = 6 + (calm ? 5 : 7 * Math.abs(Math.sin(t * 3 + i))); g.fillStyle = i % 3 ? "#fff" : "#ffd31a"; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .3, y - s * .3); g.lineTo(x + s, y); g.lineTo(x + s * .3, y + s * .3); g.lineTo(x, y + s); g.lineTo(x - s * .3, y + s * .3); g.lineTo(x - s, y); g.lineTo(x - s * .3, y - s * .3); g.fill(); } }
    };
    function hole(q, s) { q.beginPath(); q.moveTo(70, 150 - s); q.quadraticCurveTo(360, 88 - s, 650, 150 - s); q.quadraticCurveTo(676, 330 + s, 360, 386 + s); q.quadraticCurveTo(44, 330 + s, 70, 150 - s); q.closePath(); }
    function mask() {
      frame = document.createElement("canvas"); frame.width = W; frame.height = H; var f = frame.getContext("2d"), i; f.fillStyle = "#0d8f86"; f.fillRect(0, 0, W, H); f.lineCap = "round";
      for (i = 0; i < 7000; i++) { var x = Math.random() * W, y = Math.random() * H, a = Math.atan2(y - 235, (x - 360) * .62) + (Math.random() - .5) * .8, v = Math.random(); f.strokeStyle = v < .33 ? "#0a6f69" : v < .7 ? "#19b8aa" : "#63e6d6"; f.lineWidth = 1.4 + Math.random() * 2.4; f.beginPath(); f.moveTo(x, y); f.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); f.stroke(); }
      f.globalCompositeOperation = "destination-out"; hole(f, 0); f.fill(); f.globalCompositeOperation = "source-over"; f.lineWidth = 20; f.strokeStyle = "#3a0d16"; hole(f, 4); f.stroke();
      f.fillStyle = "#fffbe8"; f.strokeStyle = S; f.lineWidth = 5; [[206, 128], [300, 116], [420, 116], [514, 128]].forEach(function (t, n) { var w = n % 3 ? 30 : 24; f.beginPath(); f.moveTo(t[0] - w, t[1]); f.lineTo(t[0] + w, t[1]); f.quadraticCurveTo(t[0] + 6, t[1] + 52, t[0], t[1] + 56); f.quadraticCurveTo(t[0] - 6, t[1] + 52, t[0] - w, t[1]); f.fill(); f.stroke(); });
    }
    function paint(now) {
      var t = (now - t0) / 1000; g.save(); g.clearRect(0, 0, W, H); if (!calm && scene !== "idle") g.translate(Math.sin(t * 1.7) * 5, Math.sin(t * 3.4) * 4); SC[scene](t); g.restore();
      if (heat > 0) { g.fillStyle = "rgba(255,70,20," + Math.min(.42, heat / 230) + ")"; g.fillRect(0, 0, W, H); }
      /* the mesh you look through */
      g.fillStyle = "rgba(10,20,10,.3)"; for (var y = 90; y < 400; y += 9) g.fillRect(40, y, 640, 2); for (var x = 40; x < 690; x += 9) g.fillRect(x, 80, 2, 330);
      g.drawImage(frame, 0, 0);
      g.fillStyle = "#021209"; g.beginPath(); g.roundRect(24, 404, 672, 34, 17); g.fill(); var w = Math.max(26, Math.min(1, heat / 100) * 500); g.fillStyle = heat > 74 ? "#ff5a2c" : heat > 44 ? "#ffb020" : "#8ff0a0"; g.beginPath(); g.roundRect(30, 410, w, 22, 11); g.fill();
      g.fillStyle = heat > 20 ? "#10240f" : "#fff"; g.font = '600 17px "Source Serif 4",serif'; g.textAlign = "left"; g.fillText(["Fine", "Warm", "Cooking", "Too hot"][heat < 30 ? 0 : heat < 55 ? 1 : heat < 80 ? 2 : 3], heat > 20 ? 44 : 64 + w - 26, 427); g.fillStyle = "#ffd31a"; g.textAlign = "right"; g.fillText(joy + (joy === 1 ? " smile" : " smiles"), 680, 427);
      raf = !calm && scene !== "idle" && !document.hidden ? requestAnimationFrame(paint) : 0;
    }
    function show(s) { scene = s; cancelAnimationFrame(raf); t0 = performance.now(); paint(t0); }
    function btn(text, fn, cls) { var b = document.createElement("button"); b.type = "button"; b.textContent = text; if (cls) b.className = cls; b.addEventListener("click", fn); bs.appendChild(b); return b; }
    function next() {
      at++; if (at >= DAY.length) return end(false); var d = DAY[at]; bs.textContent = ""; out.textContent = (at + 1) + " of 10. " + d[1]; show(d[0]);
      d.slice(2).forEach(function (o) { btn(o[0], function () { pick(o); }); }); var first = bs.firstChild;
      btn("Water break (skip this one)", function () { pick(["", "You sit on an upturned bucket for five minutes. It's the best bucket in the world.", 0, -34]); }, "w"); if (at) first.focus({ preventScroll: true });
    }
    function pick(o) { joy = Math.max(0, joy + o[2]); heat = Math.max(0, heat + o[3]); out.textContent = o[1]; bs.textContent = ""; var over = heat >= 100; if (over) { out.textContent = o[1] + " Then the floor comes up to meet you."; } show(scene); btn(over || at === DAY.length - 1 ? "Take the head off" : "Next", over ? function () { end(true); } : next, "n").focus({ preventScroll: true }); }
    function end(out2) {
      bs.textContent = ""; scene = "idle"; var s = out2 ? "You overheated at encounter " + (at + 1) + ". Take the break next time. Nobody ever does." : joy >= 15 ? joy + " smiles. Somewhere a child is drawing you, with too many legs. You're hired." : joy >= 8 ? joy + " smiles. Not bad for a person who can't see. Same time tomorrow." : joy + " smiles. There's an opening in the ticket office.";
      out.textContent = s; heat = 0; show("idle"); btn("Put it back on", start, "n").focus({ preventScroll: true });
    }
    function start() { heat = 12; joy = 0; at = -1; next(); }
    $("su-go").addEventListener("click", start); document.addEventListener("visibilitychange", function () { if (!document.hidden && scene !== "idle" && !raf) show(scene); });
    window.mascotShift = { state: function () { return { encounter: at + 1, heat: heat, smiles: joy, scene: scene }; } };
    mask(); show("idle"); if (document.fonts && document.fonts.load) document.fonts.load('400 40px "Shrikhand"').then(function () { if (scene === "idle") show("idle"); });
  })();

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }

  /* search: built for people who can't name the thing. Loads its text on first use. */
  (function () {
    var q = $("fq"), out = $("fo"), wall = $("fn"), say = $("fs"), rnd = $("fr"), data = null, wait = null;
    if (!q) return;
    var STOP = {}; "a an the of in on at to is it its was were are be do does did and or that this there thing things what why how when who where which my i you they he she so with for from mascot mascots some something one have has had like about because can".split(" ").forEach(function (w) { STOP[w] = 1; });
    function stem(w) { return w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, function (m) { return w.length - m.length > 2 ? "" : m; }); }
    function words(s) { return norm(s).replace(/[^a-z0-9']+/g, " ").trim().split(" ").filter(Boolean); }
    function load() {
      if (!wait) wait = fetch("/finds.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.h = words(x.heading).map(stem); x.a = words(x.also).map(stem); x.t = words(x.text).map(stem); }); data = d; return d;
      }).catch(function (e) { wait = null; throw e; });
      return wait;
    }
    function hit(list, w) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i] === w || (w.length > 3 && list[i].indexOf(w) === 0)) n++; return n; }
    function find(text) {
      var raw = words(text), ws = raw.filter(function (w) { return !STOP[w]; }); if (!ws.length) ws = raw; ws = ws.map(stem);
      if (!ws.length) return [];
      var df = ws.map(function (w) { return data.filter(function (x) { return hit(x.h, w) || hit(x.a, w) || hit(x.t, w); }).length; });
      return data.map(function (x) {
        var s = 0, got = 0;
        ws.forEach(function (w, i) { var v = 9 * Math.min(1, hit(x.h, w)) + 8 * Math.min(1, hit(x.a, w)) + Math.min(3, hit(x.t, w)); if (v) { got++; s += v * Math.log(1 + data.length / df[i]); } });
        return { x: x, s: s * Math.pow(got / ws.length, 1.5), ws: ws };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).filter(function (r, i, l) { return i < 2 || r.s > l[0].s * 0.3; }).slice(0, 6);
    }
    window.mascotFind = function (t) { return load().then(function () { return find(t).map(function (r) { return { heading: r.x.heading, url: r.x.url }; }); }); };
    function snip(r) {
      var ss = r.x.text.match(/[^.?!]+[.?!]*/g) || [r.x.text], best = 0, top = -1;
      ss.forEach(function (t, i) { var ts = words(t).map(stem), n = r.ws.filter(function (w) { return hit(ts, w); }).length; if (n > top) { top = n; best = i; } });
      var t = ss.slice(best, best + 2).join("").trim(); return t.length > 190 ? t.slice(0, 187).replace(/\s\S*$/, "") + "..." : t;
    }
    function put(el, text, ws) { text.split(/(\s+)/).forEach(function (p) { var w = words(p).map(stem)[0]; if (w && ws.some(function (k) { return hit([w], k); })) { var m = document.createElement("mark"); m.textContent = p; el.appendChild(m); } else el.appendChild(document.createTextNode(p)); }); }
    function show() {
      var t = q.value.trim();
      if (!t) { out.hidden = true; wall.hidden = false; say.textContent = ""; return; }
      load().then(function () {
        if (q.value.trim() !== t) return;
        var rs = find(t); out.textContent = "";
        rs.forEach(function (r) { var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = r.x.url; b.textContent = r.x.heading; put(s, snip(r), r.ws); a.appendChild(b); a.appendChild(s); li.appendChild(a); out.appendChild(li); });
        if (!rs.length) { var li = document.createElement("li"); li.textContent = "Nothing matches that. Try one plain word for what you saw or heard."; li.style.padding = "1rem 0"; out.appendChild(li); }
        var l2 = document.createElement("li"), a2 = document.createElement("a"); a2.href = "https://deepdive.cold.fyi/#q-" + encodeURIComponent(t); a2.textContent = "Search every guide"; l2.appendChild(a2); out.appendChild(l2);
        out.hidden = false; wall.hidden = rs.length > 0; say.textContent = rs.length + " results";
      }).catch(function () { out.textContent = ""; var li = document.createElement("li"); li.textContent = "Search didn't load. Check your connection and type again."; li.style.padding = "1rem 0"; out.appendChild(li); out.hidden = false; });
    }
    q.addEventListener("input", show); q.addEventListener("focus", function () { load().catch(function () {}); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = out.querySelector("a"); if (a && !out.hidden) location.href = a.href; } });
    rnd.addEventListener("click", function () { load().then(function (d) { location.href = d[Math.floor(Math.random() * d.length)].url; }).catch(function () { location.href = "/odd/"; }); });
    function jump() { if (location.hash === "#find") setTimeout(function () { q.focus(); }, 60); } jump(); window.addEventListener("hashchange", jump);
    if (q.value) show();
  })();
})();
