/* Shared behaviour: theme toggle, mobile menu, site search, YouTube facades, copy & print buttons */
(function () {
  var root = document.documentElement, KEY = "mem-theme";
  var L = function (th, en) { return root.lang === "en" ? en : th; }; // message in the language of the page

  // The site no longer shows ads (removed 2026-10-26). Delete anything the old AdSense setup may have left
  // on this domain for visitors who had accepted ad cookies: its first-party cookies and the old consent choice.
  (function () {
    try { localStorage.removeItem("mem-consent-v1"); } catch (e) {}
    if (!/(?:^|;\s*)(?:__gads|__gpi|__eoi|FCCDCF|FCNEC|_gcl_au)=/.test(document.cookie)) return;
    var host = location.hostname, domains = ["", host, "." + host], parts = host.split(".");
    if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    ["__gads", "__gpi", "__eoi", "FCCDCF", "FCNEC", "_gcl_au"].forEach(function (n) {
      domains.forEach(function (d) { document.cookie = n + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : ""); });
    });
  })();

  // theme
  var themeBtn = document.getElementById("themeToggle");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var cur = root.getAttribute("data-theme");
    if (!cur) cur = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  });

  // menu (reworked 2026-12-18). From 1100 px the items sit in one row and their panels open on hover (CSS), on click, or with
  // Enter/Space; Esc or a click outside closes them. Below 1100 px the <nav> is a drawer behind ☰ in which every group and each
  // of the four library tracks (.np-track, built by build.mjs) is an accordion; the group of the current page opens by itself.
  var header = document.getElementById("siteHeader"), menuBtn = document.getElementById("menuBtn"), nav = document.getElementById("siteNav");
  var wide = matchMedia("(min-width:1100px)");
  function setMenu(open) {
    if (!header || !menuBtn) return;
    if (open) header.setAttribute("data-open", ""); else header.removeAttribute("data-open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", menuBtn.getAttribute(open ? "data-l-close" : "data-l-open") || (open ? "ปิดเมนู" : "เปิดเมนู"));
  }
  if (menuBtn) {
    // keep the button's own label language (English pages translate "เปิดเมนู" at build time)
    menuBtn.setAttribute("data-l-open", menuBtn.getAttribute("aria-label"));
    menuBtn.setAttribute("data-l-close", /[ก-๙]/.test(menuBtn.getAttribute("aria-label")) ? "ปิดเมนู" : "Close menu");
    menuBtn.addEventListener("click", function (e) {
      var open = !header.hasAttribute("data-open"), first = nav.querySelector("a,button");
      setMenu(open);
      if (open && !e.detail && first) first.focus(); // opened with the keyboard: the drawer stands before ☰ in the page, so Tab alone would miss it
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.hasAttribute("data-open")) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (header.hasAttribute("data-open") && !header.contains(e.target)) setMenu(false);
    });
    wide.addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  if (nav) {
    var grps = nav.querySelectorAll(".nav-grp"), tracks = nav.querySelectorAll(".np-track");
    var trigger = function (g) { return g.querySelector(":scope > .nav-tg"); };
    var setGrp = function (g, open) {
      if (open) g.setAttribute("data-open", ""); else g.removeAttribute("data-open");
      trigger(g).setAttribute("aria-expanded", open ? "true" : "false");
    };
    var closeAll = function (keep) { Array.prototype.forEach.call(grps, function (g) { if (g !== keep) setGrp(g, false); }); };
    var openCurrent = function () { // drawer: open the group that holds the current page (the library has no button there)
      Array.prototype.forEach.call(grps, function (g) { setGrp(g, !wide.matches && g.classList.contains("nav-cur") && !g.classList.contains("nav-mega")); });
    };
    Array.prototype.forEach.call(grps, function (g) {
      Array.prototype.forEach.call(g.querySelectorAll(".nav-list a"), function (a) { if (a.getAttribute("href") === location.pathname) a.classList.add("nav-here"); });
      // one mark at a time: "History" on an English history page, not "More" as well, which lists the same pages
      if (g.querySelector(".nav-here, [aria-current], .np-here") && !Array.prototype.some.call(nav.children, function (x) { return x.tagName === "A" && x.hasAttribute("aria-current"); })) g.classList.add("nav-cur");
      trigger(g).addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !g.hasAttribute("data-open");
        if (wide.matches) closeAll(g);
        setGrp(g, open);
      });
      // keyboard on desktop: leaving a panel with Tab closes it
      g.addEventListener("focusout", function (e) { if (wide.matches && !g.contains(e.relatedTarget)) setGrp(g, false); });
    });
    Array.prototype.forEach.call(tracks, function (t) {
      var b = t.querySelector(".np-tg");
      if (b) b.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !t.hasAttribute("data-open");
        if (open) t.setAttribute("data-open", ""); else t.removeAttribute("data-open");
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    openCurrent();
    document.addEventListener("click", function (e) { if (wide.matches && !nav.contains(e.target)) closeAll(null); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !wide.matches) return;
      var open = nav.querySelector(".nav-grp[data-open]");
      closeAll(null);
      if (open && open.contains(document.activeElement)) trigger(open).focus();
    });
    wide.addEventListener("change", openCurrent);
  }

  // site search: header button, "/" or Ctrl/⌘+K opens a dialog over /search-index.json (written by build.mjs, loaded on first open).
  // Also: /search-synonyms.json (spelling variants, Thai⇄English terms), /search-body.json (Thai body text, loaded only when the
  // index finds few pages), ?search=<words> on any URL opens the dialog with that query.
  // English pages search /en/search-index.json, which holds the English pages only: no result ever leads to a page in Thai.
  // Nothing found: links to the main lists (T.browse) instead of an empty box.
  // Order of attempts: words as typed (+ synonyms) → Thai compounds split into known terms → Latin typos → Thai without tone marks.
  var dlg = document.getElementById("searchDlg"), sBtn = document.getElementById("searchBtn");
  if (dlg && sBtn && dlg.showModal) {
    var sIn = document.getElementById("searchInput"), sList = document.getElementById("searchResults"), sStat = document.getElementById("searchStatus");
    var EN = root.lang === "en", pages = null, loading = null, hits = [], act = -1, timer;
    var syn = [], synOf = {}, body = null, bodyLoading = null;
    var T = EN
      ? { hint: sStat.textContent, load: "Loading the index…", fail: "Could not load the search index. Please try again.", none: function (q) { return "No results for “" + q + "”"; }, n: function (n) { return n + (n === 1 ? " result" : " results"); }, th: "Thai", en: "English",
          near: "No exact match — showing close matches", deep: "Searching the full text of every page…", inText: "found in the text", google: "Search this site on Google",
          site: "(site:modsengineeringmath.com/en OR site:modsengineeringmath.com/learn/en) ",
          browse: [["/learn/en/", "All lessons", "Courses and single lessons with interactive labs"], ["/en/tools/", "Calculators", "Derivative, integral, matrix, Laplace, Fourier and more, with steps"], ["/en/blog/", "Articles", "One question at a time, with worked numbers"], ["/en/history/", "History", "The people behind the formulas"]] }
      : { hint: sStat.textContent, load: "กำลังโหลดดัชนี…", fail: "โหลดดัชนีค้นหาไม่สำเร็จ ลองใหม่อีกครั้ง", none: function (q) { return "ไม่พบผลลัพธ์สำหรับ “" + q + "”"; }, n: function (n) { return "พบ " + n + " หน้า"; }, th: "ไทย", en: "English",
          near: "ไม่พบคำนี้ตรงตัว แสดงผลที่ใกล้เคียง", deep: "กำลังค้นในเนื้อหาทุกหน้า…", inText: "พบในเนื้อหา", google: "ลองค้นเว็บนี้ด้วย Google",
          site: "site:modsengineeringmath.com ",
          browse: [["/learn/", "คลังความรู้", "บทเรียนทุกบท เรียงตามลำดับการเรียน"], ["/tools/", "เครื่องมือคำนวณ", "อนุพันธ์ ปริพันธ์ ลาปลาซ ฟูเรียร์ ค่าไฟ พร้อมวิธีทำ"], ["/blog/", "บทความ", "ตอบทีละคำถาม พร้อมตัวเลขจริง"], ["/solutions/", "เฉลยโจทย์", "วิธีทำทีละขั้น แยกตามเรื่อง"]] };
    var norm = function (x) { return (x || "").normalize("NFKC").toLowerCase().replace(/[​-‍﻿]/g, "").replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u2010-\u2015\u2212]/g, "-"); }; // phone keyboards type ’ and –
    var fold = function (x) { return x.replace(/[็-๎]/g, ""); }; // Thai without tone marks / ์ / ็ (typo-tolerant pass)
    var hasThai = function (x) { return /[ก-๛]/.test(x); };
    var escH = function (x) { return x.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var escR = function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    var getJSON = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); };
    var load = function () {
      if (!loading) {
        sStat.textContent = T.load;
        loading = Promise.all([getJSON(EN ? "/en/search-index.json" : "/search-index.json"), getJSON("/search-synonyms.json").catch(function () { return []; })]).then(function (res) {
          pages = res[0].map(function (p) {
            return { p: p, t: norm(p.t), d: norm(p.d), k: norm(p.k), c: norm(p.c), w: p.w || "", h: p.h.map(function (h) { return norm(h[1]); }) };
          });
          syn = res[1];
          syn.forEach(function (g, i) { g.forEach(function (v) { (synOf[v] = synOf[v] || []).push(i); }); });
          run();
        }, function () { loading = null; sStat.textContent = T.fail; });
      }
      return loading;
    };
    var loadBody = function () {
      if (!bodyLoading) {
        bodyLoading = getJSON("/search-body.json").then(function (list) {
          body = {};
          list.forEach(function (e) {
            body[e[0]] = e[1].split("\u0002").map(function (sct) { var i = sct.indexOf("\u0001"); return { id: sct.slice(0, i), x: sct.slice(i + 1) }; });
          });
          run();
        }, function () { body = {}; });
      }
      return bodyLoading;
    };
    // one query word → its spellings (synonym group) and a finder; Latin words match at the start of a word only ("op" ≠ "properties")
    var matcher = function (w, folded) {
      var alts = [w];
      (synOf[w] || []).forEach(function (i) { syn[i].forEach(function (v) { if (alts.indexOf(v) < 0) alts.push(v); }); });
      if (folded) alts = alts.map(fold);
      var res = alts.map(function (v) { return /^[a-z0-9][a-z0-9 .+\-]*$/.test(v) ? new RegExp("(^|[^a-z0-9])" + escR(v)) : null; });
      return {
        alts: alts,
        find: function (x) {
          var best = -1;
          for (var i = 0; i < alts.length; i++) {
            var at;
            if (res[i]) { var m = res[i].exec(x); at = m ? m.index + m[1].length : -1; } else at = x.indexOf(alts[i]);
            if (at >= 0 && (best < 0 || at < best)) best = at;
          }
          return best;
        }
      };
    };
    // a Thai word typed without spaces ("บักคอนเวอร์เตอร์") → known terms in it ("บัก" + "คอนเวอร์เตอร์"); leftovers of 3+ letters stay as words
    var splitWord = function (w) {
      if (!hasThai(w) || synOf[w]) return [w];
      var out = [], rest = "", i = 0;
      while (i < w.length) {
        var best = "";
        for (var v in synOf) if (v.length > best.length && v.length >= 2 && hasThai(v) && w.substr(i, v.length) === v) best = v;
        if (best) { if (rest.length >= 3) out.push(rest); rest = ""; out.push(best); i += best.length; } else rest += w.charAt(i++);
      }
      if (rest.length >= 3) out.push(rest);
      return out.length > 1 ? out : [w];
    };
    var F = function (x, key, folded) {
      if (!folded) return x[key];
      if (!x.f) x.f = { t: fold(x.t), d: fold(x.d), k: fold(x.k), c: fold(x.c), w: x.w, h: x.h.map(fold) };
      return x.f[key];
    };
    var score = function (x, ms, phrase, folded) {
      var s = 0, inBody = null;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i], v = 0, t = F(x, "t", folded), at = m.find(t);
        if (at >= 0) v += at === 0 ? 14 : 10;
        var nh = F(x, "h", folded).filter(function (h) { return m.find(h) >= 0; }).length;
        if (nh) v += 2 + Math.min(nh, 4);
        if (m.find(F(x, "k", folded)) >= 0) v += 3;
        if (m.find(F(x, "d", folded)) >= 0) v += 2;
        if (!v && m.find(x.w) >= 0) v = 1;
        if (!v && m.find(F(x, "c", folded)) >= 0) v = 1; // series name only counts when nothing on the page itself matches
        if (!v && body && body[x.p.u]) {
          var secs = body[x.p.u];
          for (var j = 0; j < secs.length; j++) {
            var bx = folded ? (secs[j].f || (secs[j].f = fold(secs[j].x))) : secs[j].x, b = m.find(bx);
            if (b >= 0) { v = 1; if (!inBody) inBody = { id: secs[j].id, x: secs[j].x, at: b }; break; }
          }
        }
        if (!v) return { s: 0 };
        s += v;
      }
      if (ms.length > 1 && t.indexOf(phrase) >= 0) s += 10;
      else if (ms.length > 1 && (F(x, "k", folded).indexOf(phrase) >= 0 || F(x, "d", folded).indexOf(phrase) >= 0 || F(x, "h", folded).some(function (h) { return h.indexOf(phrase) >= 0; }))) s += 8;
      // the reader's language first; the home pages, which mention every subject, after the pages about it
      return { s: Math.max(0.01, s + (x.p.l === (root.lang || "th") ? 6 : 0) - (/^\/(en\/)?$/.test(x.p.u) ? 6 : 0) - x.p.u.split("/").length * 0.1), body: inBody };
    };
    var search = function (words, folded) {
      var ms = words.map(function (w) { return matcher(w, folded); }), phrase = folded ? fold(words.join(" ")) : words.join(" ");
      var list = [];
      pages.forEach(function (x) { var r = score(x, ms, phrase, folded); if (r.s > 0) list.push({ x: x, s: r.s, b: r.body }); });
      list.sort(function (a, b) { return b.s - a.s; });
      return { list: list, ms: ms };
    };
    // a Latin word with a typo ("laplase", "matirx") → the nearest word in titles, headings and keywords: one letter wrong, two from 8 letters
    var vocab = null;
    var edits = function (a, b) { // changed, missing, extra or swapped letters
      var p2, p1 = [], row, i, j;
      for (j = 0; j <= b.length; j++) p1[j] = j;
      for (i = 1; i <= a.length; i++) {
        row = [i];
        for (j = 1; j <= b.length; j++) {
          row[j] = Math.min(p1[j] + 1, row[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], p2[j - 2] + 1);
        }
        p2 = p1; p1 = row;
      }
      return p1[b.length];
    };
    var nearest = function (w) {
      if (!/^[a-z]{4,}$/.test(w)) return w;
      if (!vocab) {
        vocab = {};
        pages.forEach(function (x) { (x.t + " " + x.k + " " + x.h.join(" ")).replace(/[a-z]{4,}/g, function (v) { vocab[v] = (vocab[v] || 0) + 1; }); });
      }
      var best = w, bd = w.length > 7 ? 2 : 1, bn = 0;
      for (var v in vocab) {
        if (v.indexOf(w) === 0) return w; // spelled right (or the start of a word)
        if (Math.abs(v.length - w.length) > bd) continue;
        var d = edits(w, v);
        if (d < bd || (d === bd && vocab[v] > bn)) { best = v; bd = d; bn = vocab[v]; }
      }
      return best;
    };
    var mark = function (text, re) {
      if (!re) return escH(text);
      var out = "", last = 0;
      text.replace(re, function (m, at) { out += escH(text.slice(last, at)) + "<mark>" + escH(m) + "</mark>"; last = at + m.length; return m; });
      return out + escH(text.slice(last));
    };
    var snip = function (text, ms) {
      if (text.length <= 170) return text;
      var n = norm(text), at = -1;
      ms.forEach(function (m) { var i = m.find(n); if (i >= 0 && (at < 0 || i < at)) at = i; });
      var from = at < 90 ? 0 : at - 60;
      return (from ? "…" : "") + text.slice(from, from + 170).trim() + "…";
    };
    var setAct = function (i) {
      var links = sList.querySelectorAll("a");
      if (!links.length) { act = -1; sIn.removeAttribute("aria-activedescendant"); return; }
      act = (i + links.length) % links.length;
      Array.prototype.forEach.call(links, function (a, k) { a.setAttribute("aria-selected", k === act ? "true" : "false"); });
      links[act].scrollIntoView({ block: "nearest" });
      sIn.setAttribute("aria-activedescendant", links[act].id);
    };
    var run = function () {
      var q = sIn.value.trim();
      if (!q) { sList.innerHTML = ""; sStat.textContent = T.hint; act = -1; return; }
      if (!pages) { load(); return; }
      var words = norm(q).split(/\s+/).filter(Boolean), folded = false, near = false;
      // a whole query that is one synonym ("op amp", "power factor") counts as one word
      if (words.length > 1 && synOf[words.join(" ")]) words = [words.join(" ")];
      var r = search(words, false);
      if (r.list.every(function (h) { return h.b; })) { // nothing, or only in running text: pages about the parts of the word come first
        var split = [].concat.apply([], words.map(splitWord)), r2 = split.length > words.length ? search(split, false) : null;
        if (r2 && r2.list.length) {
          near = !r.list.length;
          r = { list: r2.list.concat(r.list.filter(function (h) { return !r2.list.some(function (g) { return g.x === h.x; }); })), ms: r2.ms };
        }
      }
      if (!r.list.length) {
        var fixed = words.map(nearest);
        if (fixed.join(" ") !== words.join(" ")) { r = search(fixed, false); near = r.list.length > 0; }
      }
      if (!r.list.length && hasThai(q)) { r = search([].concat.apply([], words.map(splitWord)), true); folded = near = r.list.length > 0; }
      if (r.list.length < 8 && !body && !EN) loadBody();
      var alts = [];
      r.ms.forEach(function (m) { m.alts.forEach(function (v) { if (v && alts.indexOf(v) < 0) alts.push(v); }); });
      var re = folded ? null : new RegExp(alts.map(escR).sort(function (a, b) { return b.length - a.length; }).join("|"), "gi");
      var n = 0, total = r.list.length;
      hits = r.list.slice(0, 25);
      sList.innerHTML = hits.map(function (h) {
        var p = h.x.p, subs = h.x.h.map(function (hh, i) { return { i: i, m: r.ms.filter(function (m) { return m.find(folded ? fold(hh) : hh) >= 0; }).length }; })
          .filter(function (hh) { return hh.m; }).sort(function (a, b) { return b.m - a.m || a.i - b.i; }).slice(0, 3);
        var meta = [p.c ? escH(p.c) : "", p.l !== (root.lang || "th") ? (p.l === "en" ? T.en : T.th) : "", h.b && !subs.length ? T.inText : ""].filter(Boolean).join(" · ");
        var text = p.d;
        if (h.b && !subs.length) { var bx = h.b.x, from = Math.max(0, h.b.at - 60); text = (from ? "…" : "") + bx.slice(from, from + 170).trim() + (bx.length > from + 170 ? "…" : ""); }
        var href = h.b && !subs.length && h.b.id ? p.u + "#" + h.b.id : p.u;
        return '<li><a id="sr' + n++ + '" role="option" href="' + escH(href) + '"><b>' + mark(p.t, re) + "</b>" +
          (meta ? "<small>" + meta + "</small>" : "") + "<span>" + mark(snip(text, r.ms), re) + "</span></a>" +
          (subs.length ? '<ul class="search-subs">' + subs.map(function (s2) {
            var hh = p.h[s2.i];
            return '<li><a id="sr' + n++ + '" role="option" href="' + escH(p.u + "#" + hh[0]) + '">' + mark(hh[1], re) + "</a></li>";
          }).join("") + "</ul>" : "") + "</li>";
      }).join("");
      if (total) sStat.textContent = (near ? T.near + " · " : "") + T.n(total) + (bodyLoading && !body ? " · " + T.deep : "");
      else if (bodyLoading && !body) sStat.textContent = T.deep;
      else {
        sStat.innerHTML = escH(T.none(q)) + ' · <a href="https://www.google.com/search?q=' + encodeURIComponent(T.site + q) + '" target="_blank" rel="noopener">' + T.google + "</a>";
        sList.innerHTML = T.browse.map(function (b, i) { return '<li><a id="sr' + i + '" role="option" href="' + b[0] + '"><b>' + b[1] + "</b><span>" + b[2] + "</span></a></li>"; }).join("");
        act = -1; sIn.removeAttribute("aria-activedescendant"); // Enter must not open a list nobody asked for; the arrow keys reach it
        return;
      }
      setAct(0);
    };
    var openS = function () {
      if (dlg.open) return;
      if (header && header.hasAttribute("data-open")) setMenu(false);
      dlg.showModal();
      sIn.focus();
      sIn.select();
      load();
    };
    sBtn.addEventListener("click", openS);
    sIn.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 90); });
    sIn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAct(e.key === "ArrowDown" ? act + 1 : Math.max(act, 0) - 1); }
      else if (e.key === "Escape") { e.preventDefault(); dlg.close(); } // a search box only clears itself on the first Esc; the button promises to close
      else if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(timer);
        if (act < 0) run();
        var a = sList.querySelectorAll("a")[act];
        if (a) a.click();
      }
    });
    sList.addEventListener("click", function (e) { if (e.target.closest("a")) dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { sBtn.focus(); });
    document.addEventListener("keydown", function (e) {
      var el = e.target, typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        openS();
      }
    });
    // ?search=<words> (shared links, WebSite SearchAction in the home page JSON-LD) opens the dialog with the query
    try {
      var q0 = new URLSearchParams(location.search).get("search");
      if (q0) { sIn.value = q0; openS(); run(); }
    } catch (e) {}
  }

  // footer year
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // YouTube playlist facade: <div class="screen" data-yt-list="ID" data-yt-title="...">
  document.querySelectorAll("[data-yt-list]").forEach(function (box) {
    var btn = box.querySelector(".play");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(box.dataset.ytList) + "&autoplay=1&rel=0";
      f.title = (box.dataset.ytTitle || "YouTube") + L(" — เพลย์ลิสต์", " — playlist");
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(f);
    });
  });

  // Single video / Shorts facade: <div class="screen short" data-yt-id="ID" data-yt-title="...">
  document.querySelectorAll("[data-yt-id]").forEach(function (box) {
    var btn = box.querySelector(".play");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(box.dataset.ytId) + "?autoplay=1&rel=0&playsinline=1";
      f.title = box.dataset.ytTitle || "YouTube";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(f);
    });
  });

  // copy buttons: <button data-copy="#targetId">
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b || b.getAttribute("data-copy").charAt(0) !== "#") return; // the calculators keep the text itself in data-copy and copy it on their own
    var el = document.querySelector(b.getAttribute("data-copy"));
    if (!el) return;
    var text = el.innerText.trim();
    var done = function () {
      var old = b.textContent;
      b.textContent = L("คัดลอกแล้ว ✓", "Copied ✓");
      setTimeout(function () { b.textContent = old; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text) {
    var t = document.createElement("textarea");
    t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t);
  }

  // share buttons: native share sheet on phones, otherwise copy the link
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-share-url]");
    if (!b) return;
    var url = b.getAttribute("data-share-url"), title = b.getAttribute("data-share-title") || document.title;
    var done = function () {
      var old = b.textContent;
      b.textContent = L("คัดลอกลิงก์แล้ว ✓", "Link copied ✓");
      setTimeout(function () { b.textContent = old; }, 1800);
    };
    if (navigator.share && matchMedia("(pointer:coarse)").matches) {
      navigator.share({ title: title, url: url }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallback(url); done(); });
    } else { fallback(url); done(); }
  });

  // print buttons
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-print]")) window.print();
  });

  // Labs write "f(x) = [box]" without tying the two together. Give such a box the text beside it (in a table: row and column heading) as
  // its name, so that a screen reader or voice control can tell the boxes apart. Runs again after a click, because labs redraw their forms.
  var main = document.getElementById("main");
  function nameControls() {
    Array.prototype.forEach.call(main.querySelectorAll("input,select,textarea"), function (c) {
      if (c.type === "hidden" || (c.labels && c.labels.length) || c.title || c.getAttribute("aria-label") || c.getAttribute("aria-labelledby")) return;
      var t = "", e = c, td = c.closest("td"), n = 1, th;
      while (!t && (e = e.previousElementSibling)) { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) n++; else t = e.textContent.trim(); }
      if (!t && td) {
        th = td.closest("table").querySelector("tr").children[td.cellIndex];
        t = [td.cellIndex ? td.parentElement.children[0].textContent.trim() : "", th ? th.textContent.trim() : ""].filter(Boolean).join(" · ");
      }
      t = t.replace(/\s+/g, " ").replace(/\s*[=→:]$/, "").slice(0, 80);
      if (t) c.setAttribute("aria-label", n > 1 ? t + " (" + n + ")" : t);
    });
  }
  if (main) {
    var nameTimer, nameLater = function () { clearTimeout(nameTimer); nameTimer = setTimeout(nameControls, 300); };
    addEventListener("load", nameLater);
    main.addEventListener("click", nameLater);
    main.addEventListener("change", nameLater);
  }

  // phones: one long root or fraction inside a sentence cannot wrap. If it is wider than the screen it becomes a line of its own that
  // scrolls (.kx-wide in site.css), so the page itself never moves sideways. A displayed equation that has to be scrolled gets a shadow
  // at the edge (.kx-more).
  function wideMath() {
    var W = root.clientWidth, hit = [], eq = document.querySelectorAll("main .katex-display");
    if (W > 760) return;
    Array.prototype.map.call(eq, function (d) { return d.scrollWidth > d.clientWidth + 1; }).forEach(function (more, i) { eq[i].classList.toggle("kx-more", more); });
    Array.prototype.forEach.call(document.querySelectorAll("main .katex .base"), function (b) { if (b.getBoundingClientRect().right > W + 1) hit.push(b.closest(".katex")); });
    hit.forEach(function (k) {
      for (var a = k.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return;
      k.classList.add("kx-wide");
    });
  }
  if (main) {
    var mathTimer, later = function () { clearTimeout(mathTimer); mathTimer = setTimeout(wideMath, 200); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    addEventListener("load", later);
    addEventListener("resize", later);
    main.addEventListener("click", later);
    main.addEventListener("change", later);
  }
})();
