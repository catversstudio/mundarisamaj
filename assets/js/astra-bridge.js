/* Mundari Samaj — bridge for the redesigned archive pages.
   The new home and explore pages are static exports without the site's
   shared scripts. This bridge reconnects them: Google Analytics with
   the consent banner, the reader account script (the same sign-in as
   every other page), the "My Account" entry in the masthead, and the
   Bani greeting band that sits under it. On the homepage it also
   replaces the exported "collections" grid — whose cards hid the
   sections away behind a "View all" link — with every category laid
   out in the open as square tiles, one below another, Music & Videos
   pinned first (the owner's order, 28 Nov 2026). The exported pages
   hydrate after load and can rebuild their DOM once, so the bridge
   also keeps a short watch and puts its pieces back if that rebuild
   drops them. */
(function () {
  "use strict";
  function loadScript(src) {
    var s = document.createElement("script");
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }
  function addBand() {
    var header = document.querySelector("header.mast");
    if (!header || document.querySelector(".astra-bani")) return;
    var band = document.createElement("div");
    band.className = "astra-bani";
    band.innerHTML = '<span class="bani">𞓖𞓐𞓕𞓣 · 𞓖𞓕𞓓 𞓧𞓟𞓨𞓡𞓕𞓣𞓚</span>' +
      '<span class="r">JOHAR! JAY MUNDARI!</span>';
    header.parentNode.insertBefore(band, header.nextSibling);
  }
  function addAccountLink() {
    var tools = document.querySelector("header.mast .tools");
    if (!tools) return;
    if (!tools.querySelector(".msa-account-link")) {
      // A round profile symbol in the top bar, not words (the owner's
      // order); account.js draws the same symbol on every other page.
      var a = document.createElement("a");
      a.href = "/account/";
      a.className = "msa-account-link msa-ico";
      a.setAttribute("aria-label", "My Account");
      a.title = "My Account";
      a.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/></svg>';
      var pill = tools.querySelector(".join");
      if (pill) tools.insertBefore(a, pill); else tools.appendChild(a);
    }
    var mnav = document.querySelector(".mobilemenu nav");
    if (mnav && !mnav.querySelector(".msa-account-link")) {
      var b = document.createElement("a");
      b.href = "/account/";
      b.className = "msa-account-link";
      b.textContent = "My Account";
      mnav.appendChild(b);
    }
  }
  /* Homepage categories, in the owner's pinned order: Music & Videos
     first, then Library, Script & Our Language, Culture and Gallery;
     the rest follow by importance. Every tile is one whole link. */
  var CATS = [
    ["Music & Videos", "/media/videos/", "mandar-drum", "Songs and films to watch and learn"],
    ["Library", "/library/", "mundari-samaj/books/mundari-primer-ciil-cover", "Books, articles and stories"],
    ["Script & Our Language", "/language/", "mundari-bani-script-chart", "Bani script, words and learning"],
    ["Culture", "/culture/", "karam-festival", "Festivals, art and traditions"],
    ["Gallery", "/media/gallery/", "sarhul-dance-ranchi", "Photographs from the community"],
    ["Heritage", "/heritage/", "netarhat", "People, places and history"],
    ["News & Updates", "/news/", "nag-birthday-celebration-01", "Community news and the language movement"],
    ["Media", "/media/", "adiwasi-dance-khunti", "Videos, photos and our Instagram"],
    ["About Us", "/about/", "sarhul-sarna-grove", "Who we are and what we do"]
  ];
  function addCats() {
    if (location.pathname !== "/" && location.pathname !== "/index.html") return;
    if (document.querySelector(".astra-cats")) return;
    var orig = document.querySelector("section#collections");
    if (!orig || !orig.querySelector(".collectiongrid")) return;
    var sec = document.createElement("section");
    sec.className = "astra-cats";
    sec.id = "collections";
    var html = '<p class="ac-kick">THE COLLECTIONS</p><h2 class="ac-head">Everything, out in the open.</h2><div class="ac-stack">';
    CATS.forEach(function (c) {
      html += '<a class="ac-tile" href="' + c[1] + '">' +
        '<img loading="lazy" src="https://res.cloudinary.com/lkgpy2ls/image/upload/f_auto,q_auto/' + c[2] + '.jpg" alt="">' +
        '<span class="ac-txt"><b>' + c[0] + '</b><small>' + c[3] + "</small></span></a>";
    });
    sec.innerHTML = html + "</div>";
    orig.parentNode.insertBefore(sec, orig);
    orig.removeAttribute("id");
    orig.style.display = "none";
  }
  /* Hero slideshow: every photo from the gallery, changing on
     its own every 10 seconds (the owner's order, 29 Nov 2026).
     The built-in Previous/Next buttons keep working — a click
     resets the timer and the cycle continues from the photo
     shown. Captions and the counter follow the photo. */
  var HEROPHOTOS = [
    ["sohrai-painting-women", "Sohrai painting"],
    ["sarhul-dance-ranchi", "Sarhul dancers, Ranchi"],
    ["mundari-bani-script-chart", "The Mundari Bani script chart"],
    ["sarhul-sarna-grove", "Sarhul at the sarna grove"],
    ["sohrai-wall-art-isko", "Sohrai wall art at Isko village"],
    ["karam-festival", "Karam festival"],
    ["birsa-munda-portrait", "Birsa Munda (1875–1900)"],
    ["birsa-munda-statue-patna", "Birsa Munda statue, Patna"],
    ["netarhat", "Netarhat landscape"],
    ["nag-birthday-celebration-01", "Ol Guru's birthday celebration"],
    ["karam-puja", "Karam puja"],
    ["mandar-drum", "The mandar drum"],
    ["adiwasi-dance-khunti", "Folk dance in Khunti"]
  ];
  var heroTimer = null;
  function heroIdxFromSrc(src) {
    for (var i = 0; i < HEROPHOTOS.length; i++) if (src.indexOf(HEROPHOTOS[i][0]) !== -1) return i;
    return 0;
  }
  function heroPaint(img, idx) {
    var bar = document.querySelector(".platebar");
    if (bar) {
      var fig = bar.querySelector("span, div");
      if (fig && /FIG\./.test(fig.textContent)) fig.textContent = "FIG. " + String(idx + 1).padStart(2, "0") + "  " + HEROPHOTOS[idx][1];
      var ctr = document.querySelector(".platecontrols");
      if (ctr) ctr.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && /\d+\s*\/\s*\d+/.test(n.textContent)) n.textContent = " " + String(idx + 1).padStart(2, "0") + " / " + HEROPHOTOS.length + " ";
        else if (n.nodeType === 1 && /^\s*\d+\s*\/\s*\d+\s*$/.test(n.textContent)) n.textContent = String(idx + 1).padStart(2, "0") + " / " + HEROPHOTOS.length;
      });
    }
    img.alt = HEROPHOTOS[idx][1];
  }
  function heroStep() {
    var img = document.querySelector("section.front img.plate");
    if (!img) return;
    var idx = (heroIdxFromSrc(img.getAttribute("src") || "") + 1) % HEROPHOTOS.length;
    var url = "https://res.cloudinary.com/lkgpy2ls/image/upload/f_auto,q_auto/" + HEROPHOTOS[idx][0] + ".jpg";
    var pre = new Image();
    pre.onload = function () {
      img.style.opacity = "0";
      setTimeout(function () {
        img.src = url;
        heroPaint(img, idx);
        img.style.opacity = "1";
      }, 480);
    };
    pre.src = url;
  }
  function heroStart() {
    var img = document.querySelector("section.front img.plate");
    if (!img || img.dataset.herocycle) return;
    img.dataset.herocycle = "1";
    img.style.transition = "opacity .45s ease";
    heroPaint(img, heroIdxFromSrc(img.getAttribute("src") || ""));
    if (heroTimer) clearInterval(heroTimer);
    heroTimer = setInterval(function () { if (!document.hidden) heroStep(); }, 10000);
    document.querySelectorAll(".platecontrols button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (heroTimer) { clearInterval(heroTimer); heroTimer = setInterval(function () { if (!document.hidden) heroStep(); }, 10000); }
      });
    });
  }

  /* Silk page: the hero photo hangs like a cloth. It is pinned
     along the top, stirs gently in a breeze, and a visitor can
     grab and pull it with a finger or the mouse — the fabric
     stretches, swings and settles back (the owner's pick from
     the FAROS-style effects reel, 3 Dec 2026). The slideshow
     keeps running underneath: when the photo changes, the cloth
     takes the new photo as its fabric. If anything fails — no
     canvas, the photo cannot be drawn, reduced motion — the
     plain photo simply stays, exactly as before. */
  var silkOn = false, silkTries = 0;
  function silkStart() {
    if (silkOn) return;
    var img = document.querySelector("section.front img.plate");
    if (!img || !img.parentNode) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var parent = img.parentNode;
    var W = img.offsetWidth, H = img.offsetHeight;
    if (W < 200 || H < 120) { // hero not laid out yet — retry a few times
      if (silkTries++ < 12) setTimeout(silkStart, 400);
      return;
    }
    silkOn = true;

    var canvas = document.createElement("canvas");
    canvas.className = "silk-cloth";
    canvas.setAttribute("aria-hidden", "true");
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.cssText = "position:absolute;left:" + img.offsetLeft + "px;top:" + img.offsetTop +
      "px;width:" + W + "px;height:" + H + "px;z-index:3;touch-action:pan-y;cursor:grab;border-radius:inherit";
    if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
    parent.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    var COLS = 22, ROWS = 14;
    var sx = W / COLS, sy = H / ROWS;
    var pts = [], cons = [];
    function P(x, y, pinned) { return { x: x, y: y, px: x, py: y, ox: x, oy: y, pin: pinned }; }
    for (var r = 0; r <= ROWS; r++) for (var c = 0; c <= COLS; c++)
      pts.push(P(c * sx, r * sy, r === 0));
    function idx(c, r) { return r * (COLS + 1) + c; }
    for (var r2 = 0; r2 <= ROWS; r2++) for (var c2 = 0; c2 <= COLS; c2++) {
      if (c2 < COLS) cons.push([idx(c2, r2), idx(c2 + 1, r2), sx]);
      if (r2 < ROWS) cons.push([idx(c2, r2), idx(c2, r2 + 1), sy]);
    }

    var tex = null, texReady = false;
    function loadTex(src) {
      var t = new Image();
      t.crossOrigin = "anonymous";
      t.onload = function () {
        tex = t; texReady = true;
        img.style.visibility = "hidden";
      };
      t.onerror = function () { if (!texReady) { canvas.remove(); img.style.visibility = ""; silkOn = false; } };
      t.src = src;
    }
    loadTex(img.getAttribute("src") || img.src);
    new MutationObserver(function () { loadTex(img.getAttribute("src") || img.src); })
      .observe(img, { attributes: true, attributeFilter: ["src"] });

    var drag = null;
    function toLocal(e) {
      var b = canvas.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    }
    canvas.addEventListener("pointerdown", function (e) {
      var m = toLocal(e), best = null, bd = 1e9;
      for (var i = 0; i < pts.length; i++) {
        var d = (pts[i].x - m.x) * (pts[i].x - m.x) + (pts[i].y - m.y) * (pts[i].y - m.y);
        if (d < bd) { bd = d; best = i; }
      }
      drag = { i: best, x: m.x, y: m.y };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var m = toLocal(e);
      drag.x = m.x; drag.y = m.y;
    });
    function endDrag() { drag = null; canvas.style.cursor = "grab"; }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    var visible = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
    }, { threshold: 0.02 }).observe(canvas);

    function tri(x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
      var mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, g = 0.35;
      x0 += (x0 > mx ? g : -g) * 0.5;
      y0 += (y0 > my ? g : -g) * 0.5;
      x1 += (x1 > mx ? g : -g) * 0.5;
      y1 += (y1 > my ? g : -g) * 0.5;
      x2 += (x2 > mx ? g : -g) * 0.5;
      y2 += (y2 > my ? g : -g) * 0.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.closePath(); ctx.clip();
      var den = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
      if (!den) return;
      var a = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / den;
      var b = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / den;
      var cc = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / den;
      var dd = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / den;
      var ee = (x0 * (u1 * v2 - u2 * v1) + x1 * (u2 * v0 - u0 * v2) + x2 * (u0 * v1 - u1 * v0)) / den;
      var ff = (y0 * (u1 * v2 - u2 * v1) + y1 * (u2 * v0 - u0 * v2) + y2 * (u0 * v1 - u1 * v0)) / den;
      ctx.setTransform(a * dpr, b * dpr, cc * dpr, dd * dpr, ee * dpr, ff * dpr);
      ctx.drawImage(tex, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var t0 = Date.now();
    function frame() {
      requestAnimationFrame(frame);
      if (!texReady || !visible || document.hidden) return;
      var t = (Date.now() - t0) / 1000;
      var wind = Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.02;
      var i, p;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        if (p.pin) { p.x = p.ox; p.y = p.oy; p.px = p.ox; p.py = p.oy; continue; }
        var depth = p.oy / H;
        var fx = wind * depth * (0.6 + 0.4 * Math.sin(t * 1.7 + p.ox * 0.02));
        var vx = (p.x - p.px) * 0.965, vy = (p.y - p.py) * 0.965;
        p.px = p.x; p.py = p.y;
        p.x += vx + fx;
        p.y += vy + 0.42;
      }
      if (drag) {
        var dp = pts[drag.i];
        dp.x += (drag.x - dp.x) * 0.6;
        dp.y += (drag.y - dp.y) * 0.6;
        dp.px = dp.x; dp.py = dp.y;
        for (i = 0; i < pts.length; i++) {
          if (i === drag.i) continue;
          var ddx = pts[i].ox - dp.ox, ddy = pts[i].oy - dp.oy;
          var dist = Math.sqrt(ddx * ddx + ddy * ddy);
          var R = sx * 3.2;
          if (dist < R && !pts[i].pin) {
            var k = (1 - dist / R) * 0.28;
            pts[i].x += (drag.x - dp.ox) * k * 0.4;
            pts[i].y += (drag.y - dp.oy) * k * 0.4;
          }
        }
      }
      for (var it = 0; it < 2; it++) for (i = 0; i < cons.length; i++) {
        var c1 = pts[cons[i][0]], c2p = pts[cons[i][1]], rest = cons[i][2];
        var dx = c2p.x - c1.x, dy = c2p.y - c1.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        var diff = (d - rest) / d * 0.5;
        if (!c1.pin) { c1.x += dx * diff; c1.y += dy * diff; }
        if (!c2p.pin) { c2p.x -= dx * diff; c2p.y -= dy * diff; }
      }
      var iw = tex.naturalWidth || tex.width, ih = tex.naturalHeight || tex.height;
      ctx.clearRect(0, 0, W, H);
      for (var r3 = 0; r3 < ROWS; r3++) for (var c3 = 0; c3 < COLS; c3++) {
        var p0 = pts[idx(c3, r3)], p1 = pts[idx(c3 + 1, r3)], p2 = pts[idx(c3, r3 + 1)], p3 = pts[idx(c3 + 1, r3 + 1)];
        var u0 = c3 / COLS * iw, u1 = (c3 + 1) / COLS * iw;
        var v0 = r3 / ROWS * ih, v1 = (r3 + 1) / ROWS * ih;
        ctx.save();
        tri(p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, u0, v0, u1, v0, u0, v1);
        ctx.restore();
        ctx.save();
        tri(p1.x, p1.y, p3.x, p3.y, p2.x, p2.y, u1, v0, u1, v1, u0, v1);
        ctx.restore();
      }
    }
    requestAnimationFrame(frame);

    var rzT = null;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () {
        canvas.remove();
        img.style.visibility = "";
        silkOn = false;
        silkStart();
      }, 250);
    });
    window.__SILK__ = { points: pts, canvas: canvas };
  }

  function ensure() { addBand(); addAccountLink(); addCats(); heroStart(); silkStart(); }
  function init() {
    var font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Nag+Mundari&display=swap";
    document.head.appendChild(font);
    var style = document.createElement("style");
    style.textContent =
      ".astra-bani{display:flex;justify-content:center;align-items:baseline;gap:14px;flex-wrap:wrap;" +
      "background:#f8f7f3;border-bottom:1px solid #d7d5cc;padding:9px 14px;text-align:center}" +
      ".astra-bani .bani{font-family:'Noto Sans Nag Mundari',sans-serif;font-size:1.05rem;color:#20211e}" +
      ".astra-bani .r{font-family:'Courier New',monospace;font-size:.74rem;letter-spacing:.14em;color:#616159}" +
      ".msa-ico{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;border:1.5px solid currentColor;flex:none}" +
      // No slogan under the site name in the header (the owner's
      // order, 28 Nov 2026) — the Next pages carry it in their
      // markup, so it is hidden here; other pages had it removed.
      "header.mast .brandmark small{display:none}" +
      // No Contribute pill in the header (29 Nov 2026) — Contribute
      // lives inside the menu now. An open menu also lifts the
      // whole masthead above page content, and its card carries
      // the same ✕ close button as the inner pages.
      "header.mast .tools .join{display:none}" +
      "body:has(.mobilemenu[open]) header.mast{position:relative;z-index:160}" +
      ".mobilemenu nav .menux{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:50%;border:1px solid #e3ddcf;background:#fffdf8;color:#20211e;font-size:15px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}" +
      // The mobile menu opens as a popup card; the page behind it
      // blurs and freezes (the owner's order, 28 Nov 2026).
      "header.mast .mobilemenu[open] summary{position:relative;z-index:62}" +
      "header.mast .mobilemenu[open]::before{content:'';position:fixed;inset:0;z-index:60;background:rgba(18,19,16,.45);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}" +
      "header.mast .mobilemenu[open] nav{position:fixed;top:86px;right:12px;left:auto;z-index:61;width:min(208px,58vw);background:#fffdf8;border:1px solid #e3e0d4;border-radius:16px;box-shadow:0 24px 60px rgba(20,20,18,.28);padding:8px;display:grid;gap:0;animation:menupop .18s ease}@keyframes menupop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}.mobilemenu[open] nav.dummy{}" +
      "header.mast .mobilemenu[open] nav a{padding:9px 12px;border-radius:10px;font-size:14.5px;line-height:1.25;color:#20211e;text-decoration:none}" +
      "header.mast .mobilemenu[open] nav a:hover{background:#f1efe6}" +
      "body:has(.mobilemenu[open]){overflow:hidden}" +
      ".astra-cats{padding:56px clamp(20px,4.45vw,85px) 8px;background:#f8f7f3}" +
      ".ac-kick{font-family:'Courier New',monospace;font-size:.74rem;letter-spacing:.14em;color:#616159;margin:0 0 8px}" +
      ".ac-head{font-family:Arial,Helvetica,sans-serif;font-size:clamp(1.7rem,4.5vw,2.6rem);letter-spacing:-.03em;margin:0 0 26px;color:#20211e}" +
      ".ac-stack{display:grid;grid-template-columns:1fr;gap:18px}" +
      "@media(min-width:760px){.ac-stack{grid-template-columns:repeat(2,1fr)}}" +
      "@media(min-width:1100px){.ac-stack{grid-template-columns:repeat(3,1fr)}}" +
      ".ac-tile{position:relative;display:block;aspect-ratio:1/1;border-radius:16px;overflow:hidden;text-decoration:none;background:#20211e}" +
      ".ac-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}" +
      ".ac-tile::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 52%,rgba(0,0,0,.74))}" +
      ".ac-txt{position:absolute;left:18px;right:18px;bottom:16px;z-index:1;color:#fff;display:block}" +
      ".ac-txt b{display:block;font-family:Arial,Helvetica,sans-serif;font-size:1.35rem;letter-spacing:-.02em;line-height:1.15}" +
      ".ac-txt small{display:block;margin-top:4px;font-size:.86rem;color:rgba(255,255,255,.85)}";
    document.head.appendChild(style);
    loadScript("/assets/js/analytics.js");
    loadScript("/assets/js/account.js");
    ensure();
    // One rebuild can follow hydration; keep the pieces in place.
    var watch = new MutationObserver(ensure);
    watch.observe(document.body, { childList: true });
    setTimeout(function () { watch.disconnect(); }, 60000);
    setTimeout(ensure, 2000);
    setTimeout(ensure, 4500);
  }
  if (document.readyState === "complete") setTimeout(init, 700);
  else window.addEventListener("load", function () { setTimeout(init, 700); });
})();
