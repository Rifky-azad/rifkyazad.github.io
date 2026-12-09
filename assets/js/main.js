(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Nav: background on scroll, mobile menu, active link
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var links = document.getElementById('links');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 10); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    links.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var navLinks = {};
  links.querySelectorAll('a[href^="#"]:not(.btn)').forEach(function (a) { navLinks[a.getAttribute('href').slice(1)] = a; });

  // Count up numbers when they come into view
  function countUp(el) {
    var end = +el.getAttribute('data-count');
    if (reduce) { el.textContent = end; return; }
    var start = performance.now(), dur = 1400;
    (function tick(t) {
      var k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  }

  // Scroll reveal and active section
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = navLinks[en.target.id];
        if (a && en.isIntersecting) {
          Object.keys(navLinks).forEach(function (k) { navLinks[k].classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Typing line in the hero
  (function () {
    var el = document.getElementById('typed');
    if (!el || reduce) return;
    var words = ['Generative AI products', 'AI agents and RAG systems', 'cloud native microservices', 'full stack web and mobile apps'];
    var w = 0, i = words[0].length, deleting = true;
    function step() {
      var word = words[w];
      i += deleting ? -1 : 1;
      el.textContent = word.slice(0, i);
      var wait = deleting ? 35 : 70;
      if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; wait = 300; }
      else if (!deleting && i === words[w].length) { deleting = true; wait = 1800; }
      setTimeout(step, wait);
    }
    setTimeout(step, 2200);
  })();

  // Contact form opens the visitor's email app
  (function () {
    var form = document.getElementById('form');
    var note = document.getElementById('note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        var ok = el.checkValidity() && el.value.trim() !== '';
        el.classList.toggle('invalid', !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) {
        note.textContent = 'Please fill in every field with a valid email address.';
        note.classList.add('err');
        bad.focus();
        return;
      }
      var f = form.elements;
      var body = f.message.value.trim() + '\n\n' + f.name.value.trim() + '\n' + f.email.value.trim();
      window.location.href = 'mailto:rifkyazad97@gmail.com?subject=' + encodeURIComponent(f.subject.value.trim()) + '&body=' + encodeURIComponent(body);
      note.textContent = 'Your email app should open now. If it does not, email rifkyazad97@gmail.com directly.';
      note.classList.remove('err');
    });
  })();
})();
