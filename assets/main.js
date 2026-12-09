/* Sayuri 日本語教室 — behaviour only.

   All words, prices and links are written into each page by build.py, so the
   site reads fully without this file. It adds three things:
     1. the lesson picker (goals work as tabs, one lesson shows at a time)
     2. the phone booking bar
     3. the language menu (closing it, and remembering the choice) */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ── 1. Lesson picker ─────────────────────────────────────── */

  var goals = Array.prototype.slice.call(document.querySelectorAll('.goal'));

  function pick(goal, focus) {
    goals.forEach(function (g) {
      var on = g === goal;
      g.setAttribute('aria-selected', String(on));
      g.tabIndex = on ? 0 : -1;
      document.getElementById(g.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) goal.focus();
  }

  goals.forEach(function (goal, i) {
    goal.addEventListener('click', function () { pick(goal); });
    goal.addEventListener('keydown', function (e) {
      var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      pick(goals[(i + step + goals.length) % goals.length], true);
    });
  });

  if (goals.length) pick(goals[0]);

  /* ── 2. Phone booking bar: shown only while no other booking button is ── */

  var bar = document.getElementById('bookbar');
  var watched = [document.getElementById('hero-actions'), document.getElementById('closing')];

  if (bar && 'IntersectionObserver' in window) {
    var inView = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      bar.hidden = inView.size > 0;
    });
    watched.forEach(function (el) { if (el) io.observe(el); });
  }

  /* ── 3. Language menu ─────────────────────────────────────── */

  var menu = document.querySelector('.langmenu');

  if (menu) {
    /* Remember a language chosen by hand. The home page reads this and stops
       redirecting by browser language (see root_script in build.py). */
    menu.addEventListener('click', function (e) {
      var link = e.target.closest('a[data-lang]');
      if (!link) return;
      try { localStorage.setItem('sayuri-lang', link.dataset.lang); } catch (err) { /* private mode */ }
    });

    document.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }
})();
