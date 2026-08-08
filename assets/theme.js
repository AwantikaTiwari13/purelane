(function () {
  'use strict';
  var Purelane = (window.Purelane = window.Purelane || {});

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionListeners = [];
  var motion = {
    get reduced() { return motionQuery.matches; },
    onChange: function (fn) {
      motionListeners.push(fn);
      return function () { var i = motionListeners.indexOf(fn); if (i > -1) motionListeners.splice(i, 1); };
    }
  };
  function notifyMotionChange() { for (var i = 0; i < motionListeners.length; i++) { motionListeners[i](motionQuery.matches); } }
  if (typeof motionQuery.addEventListener === 'function') { motionQuery.addEventListener('change', notifyMotionChange); }
  else if (typeof motionQuery.addListener === 'function') { motionQuery.addListener(notifyMotionChange); }
  Purelane.motion = motion;

  var subscribers = [];
  var rafId = null;
  var pointerX = 0;
  var pointerY = 0;
  var state = { scrollY: 0, pointerX: 0, pointerY: 0, viewportHeight: 0 };
  function frame() {
    rafId = null;
    state.scrollY = window.scrollY || window.pageYOffset;
    state.pointerX = pointerX;
    state.pointerY = pointerY;
    state.viewportHeight = window.innerHeight;
    for (var i = 0; i < subscribers.length; i++) { subscribers[i](state); }
  }
  function request() { if (rafId === null) rafId = window.requestAnimationFrame(frame); }
  var scroll = {
    subscribe: function (fn) {
      subscribers.push(fn); request();
      return function () { var i = subscribers.indexOf(fn); if (i > -1) subscribers.splice(i, 1); };
    },
    request: request,
    get state() { return state; }
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  if (window.matchMedia('(min-width: 1024px)').matches) {
    window.addEventListener('mousemove', function (event) {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
      request();
    }, { passive: true });
  }
  Purelane.scroll = scroll;

  var observer = null;
  function showElement(el) { el.classList.add('in'); }
  function showAll(root) { var els = (root || document).querySelectorAll('.rv:not(.in)'); for (var i = 0; i < els.length; i++) showElement(els[i]); }
  function observeWithin(root) { var els = (root || document).querySelectorAll('.rv:not(.in)'); for (var i = 0; i < els.length; i++) observer.observe(els[i]); }
  var reveal = {
    init: function (root) {
      if (!('IntersectionObserver' in window) || motion.reduced) { showAll(root); return; }
      if (!observer) {
        observer = new IntersectionObserver(function (entries) {
          for (var i = 0; i < entries.length; i++) {
            if (!entries[i].isIntersecting) continue;
            showElement(entries[i].target);
            observer.unobserve(entries[i].target);
          }
        }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
      }
      observeWithin(root);
    },
    showAll: showAll
  };
  motion.onChange(function (isReduced) { if (isReduced) showAll(document); });
  Purelane.reveal = reveal;

  function randomBetween(min, max) { return Math.random() * (max - min) + min; }
  function buildBubbles() {
    var container = document.getElementById('bub');
    if (!container) return;
    var count = parseInt(container.getAttribute('data-count'), 10);
    if (isNaN(count)) count = 16;
    if (window.matchMedia('(max-width: 760px)').matches) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var b = document.createElement('span');
      b.style.setProperty('--x', randomBetween(2, 97).toFixed(1) + '%');
      b.style.setProperty('--s', randomBetween(3.3, 9).toFixed(1) + 'px');
      b.style.setProperty('--dur', randomBetween(13.7, 27).toFixed(1) + 's');
      b.style.setProperty('--dly', randomBetween(0.2, 19.6).toFixed(1) + 's');
      b.style.setProperty('--drift', randomBetween(-40, 38).toFixed(0) + 'px');
      frag.appendChild(b);
    }
    container.appendChild(frag);
  }

  var sceneObserver = null;
  var railObserver = null;
  function activateScene(depth) {
    var scenes = document.getElementById('scenes');
    if (!scenes) return;
    scenes.setAttribute('data-d', depth);
    var all = scenes.querySelectorAll('.scene');
    var target = 's' + depth;
    for (var i = 0; i < all.length; i++) { all[i].classList.toggle('on', all[i].classList.contains(target)); }
  }
  function buildRail() {
    var existing = document.getElementById('progress-rail');
    if (existing) existing.remove();
    if (!document.body.hasAttribute('data-progress-rail')) return;
    var zones = document.querySelectorAll('[data-rail-label]');
    if (zones.length < 2) return;
    var nav = document.createElement('nav');
    nav.className = 'rail';
    nav.id = 'progress-rail';
    nav.setAttribute('aria-label', 'Section progress');
    zones.forEach(function (zone, i) {
      if (!zone.id) zone.id = 'rail-zone-' + i;
      var a = document.createElement('a');
      a.href = '#' + zone.id;
      a.className = 'rail-dot';
      a.setAttribute('aria-label', zone.getAttribute('data-rail-label'));
      if (i === 0) a.classList.add('on');
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
    return nav;
  }
  function setupObservers() {
    var sceneZones = document.querySelectorAll('[data-scene]');
    var railZones = document.querySelectorAll('[data-rail-label]');
    if (sceneObserver) sceneObserver.disconnect();
    if (railObserver) railObserver.disconnect();
    if (!('IntersectionObserver' in window)) {
      if (sceneZones.length) { activateScene(sceneZones[0].getAttribute('data-scene') || 1); }
      return;
    }
    if (document.getElementById('scenes') && sceneZones.length) {
      sceneObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) { activateScene(entries[i].target.getAttribute('data-scene') || 1); }
        }
      }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
      for (var s = 0; s < sceneZones.length; s++) sceneObserver.observe(sceneZones[s]);
    }
    var rail = buildRail();
    if (rail && railZones.length) {
      var dots = rail.querySelectorAll('.rail-dot');
      railObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          var id = entries[i].target.id;
          for (var d = 0; d < dots.length; d++) { dots[d].classList.toggle('on', dots[d].getAttribute('href') === '#' + id); }
        }
      }, { rootMargin: '-42% 0px -58% 0px', threshold: 0 });
      for (var r = 0; r < railZones.length; r++) railObserver.observe(railZones[r]);
    }
  }
  Purelane.ambience = { rebuild: setupObservers };

  function boot() { reveal.init(document); buildBubbles(); setupObservers(); request(); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); } else { boot(); }

  document.addEventListener('shopify:section:load', function (event) { reveal.init(event.target); setupObservers(); request(); });
  document.addEventListener('shopify:section:unload', function () { setupObservers(); request(); });
  document.addEventListener('shopify:section:reorder', function () { setupObservers(); request(); });
  document.addEventListener('shopify:section:select', function (event) { showAll(event.target); });
})();
