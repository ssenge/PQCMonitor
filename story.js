/* Scroll behaviour for the PQC story: reveal-on-scroll, progress bar, active chapter link, light parallax.
   Pure presentation: no data, no network, no Tile SDK, no storage. The page is fully readable without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // reveal
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }

  // progress bar + parallax + active link
  var bar = document.querySelector(".progress");
  var bgs = [].slice.call(document.querySelectorAll(".head .bg"));
  var links = [].slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var ticking = false;
  function frame() {
    ticking = false;
    var h = root.scrollHeight - window.innerHeight;
    if (bar && h > 0) bar.style.width = Math.min(100, (window.scrollY / h) * 100) + "%";
    if (!reduce) bgs.forEach(function (bg) {
      var r = bg.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) bg.style.transform = "translate3d(0," + (-r.top * 0.12).toFixed(1) + "px,0)";
    });
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();
})();

// industry tabs: without JS all panels stay visible
(function () {
  [].forEach.call(document.querySelectorAll("[data-tabs]"), function (box) {
    var tabs = [].slice.call(box.querySelectorAll("[role=tab]"));
    function show(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        show(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    if (tabs.length) show(tabs[0]);
  });
})();
