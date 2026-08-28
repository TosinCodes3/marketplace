/* Synapse — landing page interactions (monochrome direction) */
(function () {
  'use strict';

  /* ---------- open-chair marquee ---------- */

  var LISTINGS = [
    { hood: 'Wynwood',         price: 75,   per: 'day'   },
    { hood: 'Little Havana',   price: 320,  per: 'week'  },
    { hood: 'Coral Gables',    price: 850,  per: 'month' },
    { hood: 'Design District', price: 90,   per: 'day'   },
    { hood: 'Brickell',        price: 425,  per: 'week'  },
    { hood: 'Doral',           price: 1200, per: 'month' },
    { hood: 'Little Haiti',    price: 80,   per: 'day'   },
    { hood: 'Miami Beach',     price: 375,  per: 'week'  },
    { hood: 'Coconut Grove',   price: 1050, per: 'month' },
    { hood: 'Overtown',        price: 70,   per: 'day'   }
  ];

  var track = document.getElementById('stripTrack');

  function item(l) {
    var el = document.createElement('span');
    el.className = 'strip__item';
    el.innerHTML = 'Open chair &mdash; ' + l.hood +
      ' <b>$' + l.price.toLocaleString('en-US') + ' / ' + l.per + '</b>' +
      '<span class="strip__sep" aria-hidden="true">///</span>';
    return el;
  }

  if (track) {
    // Two passes so the -50% keyframe loops seamlessly; the duplicate row is
    // visual only, so it stays out of the accessibility tree.
    LISTINGS.forEach(function (l) { track.appendChild(item(l)); });
    LISTINGS.forEach(function (l) {
      var dupe = item(l);
      dupe.setAttribute('aria-hidden', 'true');
      track.appendChild(dupe);
    });
  }

  /* ---------- empty-chair calculator ---------- */

  var WEEKS_PER_MONTH = 13 / 3; // 4.333… — 13 weeks per quarter

  var BOUNDS = {
    weekly:  { min: 100, max: 700,  step: 25, start: 300,  label: 'Weekly chair rate'  },
    monthly: { min: 400, max: 2800, step: 50, start: 1200, label: 'Monthly chair rate' }
  };

  var chairs    = document.getElementById('chairs');
  var rate      = document.getElementById('rate');
  var chairsOut = document.getElementById('chairsOut');
  var rateOut   = document.getElementById('rateOut');
  var rateLabel = document.getElementById('rateLabel');
  var perWeek   = document.getElementById('perWeek');
  var perMonth  = document.getElementById('perMonth');
  var perYear   = document.getElementById('perYear');
  var toggles   = document.querySelectorAll('.toggle__btn');

  var mode = 'weekly';

  function money(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function render() {
    var c = Number(chairs.value);
    var r = Number(rate.value);
    var week, month;

    if (mode === 'weekly') {
      week = c * r;
      month = week * WEEKS_PER_MONTH;
    } else {
      month = c * r;
      week = month / WEEKS_PER_MONTH;
    }

    chairsOut.textContent = c;
    rateOut.textContent = money(r);
    perWeek.textContent = money(week);
    perMonth.textContent = money(month);
    perYear.textContent = money(month * 12);
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;

    var b = BOUNDS[mode];
    rate.min = b.min;
    rate.max = b.max;
    rate.step = b.step;
    rate.value = b.start;
    rateLabel.textContent = b.label;

    toggles.forEach(function (btn) {
      var on = btn.dataset.mode === mode;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    render();
  }

  if (chairs && rate) {
    chairs.addEventListener('input', render);
    rate.addEventListener('input', render);
    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () { setMode(btn.dataset.mode); });
    });
    render();
  }

  /* ---------- sticky nav ---------- */

  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('is-stuck', window.scrollY > 12); }
  if (nav) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile menu ---------- */

  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobilemenu');

  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- reveal on scroll ---------- */

  var items = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 80 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- graceful image fallback ---------- */

  document.querySelectorAll('[data-media] img').forEach(function (img) {
    function fail() {
      var box = img.closest('[data-media]');
      if (box) box.classList.add('is-broken');
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });
})();
