/* Synapse — landing page interactions */
(function () {
  'use strict';

  /* ---------- open-chair ticker ---------- */

  var LISTINGS = [
    { shop: "Jose's Barbershop",    hood: 'Wynwood',        chairs: 2, price: 75,   per: 'day'   },
    { shop: "Reggie's Cuts",        hood: 'Little Havana',  chairs: 3, price: 320,  per: 'week'  },
    { shop: 'Calle Ocho Barbers',   hood: 'Coral Gables',   chairs: 1, price: 850,  per: 'month' },
    { shop: "Andre's Shop",         hood: 'Design District',chairs: 2, price: 90,   per: 'day'   },
    { shop: 'Bayside Fades',        hood: 'Brickell',       chairs: 1, price: 425,  per: 'week'  },
    { shop: "Marco's Barbershop",   hood: 'Doral',          chairs: 4, price: 1200, per: 'month' },
    { shop: 'Biscayne Blends',      hood: 'Little Haiti',   chairs: 2, price: 80,   per: 'day'   },
    { shop: "Miles's Grooming",     hood: 'Miami Beach',    chairs: 3, price: 375,  per: 'week'  },
    { shop: 'The Grove Chair Co.',  hood: 'Coconut Grove',  chairs: 2, price: 1050, per: 'month' },
    { shop: 'Overtown Barber Bar',  hood: 'Overtown',       chairs: 2, price: 70,   per: 'day'   }
  ];

  var track = document.getElementById('tickerTrack');

  function chip(l) {
    var el = document.createElement('div');
    el.className = 'chip';
    el.innerHTML =
      '<span class="chip__dot" aria-hidden="true"></span>' +
      '<span><span class="chip__shop">' + l.shop + '</span><br>' +
      '<span class="chip__meta">' + l.hood + ' &middot; ' + l.chairs +
      (l.chairs === 1 ? ' chair' : ' chairs') + '</span></span>' +
      '<span class="chip__price">$' + l.price.toLocaleString('en-US') +
      ' <span>/ ' + l.per + '</span></span>';
    return el;
  }

  if (track) {
    // Two passes so the -50% keyframe loops seamlessly. The second pass is a
    // visual duplicate only, so it stays out of the accessibility tree.
    LISTINGS.forEach(function (l) { track.appendChild(chip(l)); });
    LISTINGS.forEach(function (l) {
      var dupe = chip(l);
      dupe.setAttribute('aria-hidden', 'true');
      track.appendChild(dupe);
    });
  }

  /* ---------- empty-chair calculator ---------- */

  var WEEKS_PER_MONTH = 13 / 3; // 4.333… — a month is 13 weeks per quarter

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
  function onScroll() {
    nav.classList.toggle('is-stuck', window.scrollY > 12);
  }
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
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- graceful image fallback ---------- */
  /* Unsplash placeholders are stand-ins for real shop photos. If one fails to
     load, keep the warm block and its caption rather than a broken-image icon. */

  document.querySelectorAll('.media img').forEach(function (img) {
    function fail() {
      var box = img.closest('.media');
      if (!box) return;
      box.classList.add('is-broken');
      box.setAttribute('data-fallback', img.alt || 'Photo');
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });
})();
