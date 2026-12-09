(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Age and year stay current
  var now = new Date();
  var age = now.getFullYear() - 1997;
  if (now.getMonth() < 3 || (now.getMonth() === 3 && now.getDate() < 16)) age--;
  document.getElementById('age').textContent = age;
  document.getElementById('year').textContent = now.getFullYear();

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

  // Scroll reveal and active section
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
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

  // Rotating words in the hero
  (function () {
    var words = document.querySelectorAll('#rot > span');
    if (reduce || words.length < 2) return;
    var i = 0;
    setInterval(function () {
      var cur = words[i];
      i = (i + 1) % words.length;
      cur.classList.remove('is-on');
      cur.classList.add('is-out');
      words[i].classList.remove('is-out');
      words[i].classList.add('is-on');
      setTimeout(function () { cur.classList.remove('is-out'); }, 650);
    }, 2400);
  })();

  // Portrait tilts toward the pointer
  (function () {
    var card = document.getElementById('tilt');
    if (reduce || !card || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var frame = 0;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        card.style.transform = 'perspective(900px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg)';
      });
    });
    card.addEventListener('pointerleave', function () {
      cancelAnimationFrame(frame);
      card.style.transform = '';
    });
  })();

  // Image preview
  (function () {
    var box = document.getElementById('lightbox');
    if (!box || typeof box.showModal !== 'function') return;
    var img = box.querySelector('img');
    var cap = box.querySelector('.lb-cap');
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-full]');
      if (!t) return;
      img.src = t.getAttribute('data-full');
      img.alt = t.getAttribute('data-cap') || '';
      cap.textContent = t.getAttribute('data-cap') || '';
      box.showModal();
    });
    box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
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
