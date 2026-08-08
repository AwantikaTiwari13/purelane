(function () {
  'use strict';
  var SHADOW_KEYFRAMES = [
    { filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' },
    { filter: 'drop-shadow(0 42px 68px rgba(2,20,19,.68))' },
    { filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' }
  ];
  var SHADOW_OPTIONS = { duration: 7000, iterations: Infinity, easing: 'ease-in-out' };

  var HeroCarousel = function () { return Reflect.construct(HTMLElement, [], HeroCarousel); };
  HeroCarousel.prototype = Object.create(HTMLElement.prototype);
  HeroCarousel.prototype.constructor = HeroCarousel;
  Object.setPrototypeOf(HeroCarousel, HTMLElement);

  HeroCarousel.prototype.connectedCallback = function () {
    this.slides = Array.prototype.slice.call(this.querySelectorAll('[data-hero-slide]'));
    this.dots = Array.prototype.slice.call(this.querySelectorAll('[data-hero-dots] button'));
    this.status = this.querySelector('[data-hero-status]');
    this.index = 0;
    this.timer = null;
    this.inView = false;
    this.paused = false;
    this.shadowAnimation = null;
    this.unsubscribeScroll = null;
    this.unsubscribeMotion = null;
    this.interval = parseInt(this.dataset.interval, 10) || 3800;
    this.autoplayEnabled = this.dataset.autoplay === 'true';
    this.onPointerEnter = this.pause.bind(this);
    this.onPointerLeave = this.resume.bind(this);
    this.onFocusIn = this.pause.bind(this);
    this.onFocusOut = this.onFocusOutHandler.bind(this);
    this.onDotClick = this.onDotClickHandler.bind(this);
    this.onScroll = this.applyParallax.bind(this);
    this.onMotionChange = this.handleMotionChange.bind(this);
    this.bindEvents();
    this.observe();
    this.subscribeToScroll();
    this.startShadow();
    this.unsubscribeMotion = window.Purelane.motion.onChange(this.onMotionChange);
  };

  HeroCarousel.prototype.disconnectedCallback = function () {
    this.stop();
    this.stopShadow();
    if (this.observer) { this.observer.disconnect(); this.observer = null; }
    if (this.unsubscribeScroll) { this.unsubscribeScroll(); this.unsubscribeScroll = null; }
    if (this.unsubscribeMotion) { this.unsubscribeMotion(); this.unsubscribeMotion = null; }
    this.removeEventListener('mouseenter', this.onPointerEnter);
    this.removeEventListener('mouseleave', this.onPointerLeave);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    for (var i = 0; i < this.dots.length; i++) { this.dots[i].removeEventListener('click', this.onDotClick); }
  };

  HeroCarousel.prototype.bindEvents = function () {
    this.addEventListener('mouseenter', this.onPointerEnter);
    this.addEventListener('mouseleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    for (var i = 0; i < this.dots.length; i++) { this.dots[i].addEventListener('click', this.onDotClick); }
  };

  HeroCarousel.prototype.onFocusOutHandler = function (event) {
    if (this.contains(event.relatedTarget)) return;
    this.resume();
  };

  HeroCarousel.prototype.onDotClickHandler = function (event) {
    var next = this.dots.indexOf(event.currentTarget);
    if (next < 0 || next === this.index) return;
    this.stop();
    this.goTo(next);
    this.start();
  };

  HeroCarousel.prototype.goTo = function (next) {
    if (!this.slides.length) return;
    this.index = (next + this.slides.length) % this.slides.length;
    for (var i = 0; i < this.slides.length; i++) { this.slides[i].classList.toggle('on', i === this.index); }
    for (var d = 0; d < this.dots.length; d++) {
      var isActive = d === this.index;
      this.dots[d].classList.toggle('on', isActive);
      if (isActive) { this.dots[d].setAttribute('aria-current', 'true'); } else { this.dots[d].removeAttribute('aria-current'); }
    }
    this.announce();
  };

  HeroCarousel.prototype.next = function () { this.goTo(this.index + 1); };

  HeroCarousel.prototype.announce = function () {
    if (!this.status || !this.slides.length) return;
    var label = this.slides[this.index].getAttribute('data-label') || '';
    var position = this.index + 1;
    this.status.textContent = label ? label + ', ' + position + ' of ' + this.slides.length : position + ' of ' + this.slides.length;
  };

  HeroCarousel.prototype.canAutoplay = function () {
    return this.autoplayEnabled && this.slides.length > 1 && !window.Purelane.motion.reduced;
  };
  HeroCarousel.prototype.start = function () {
    if (!this.canAutoplay() || !this.inView || this.paused || this.timer) return;
    this.timer = window.setInterval(this.next.bind(this), this.interval);
  };
  HeroCarousel.prototype.stop = function () { if (!this.timer) return; window.clearInterval(this.timer); this.timer = null; };
  HeroCarousel.prototype.pause = function () { this.paused = true; this.stop(); };
  HeroCarousel.prototype.resume = function () { this.paused = false; this.start(); };

  HeroCarousel.prototype.observe = function () {
    if (!('IntersectionObserver' in window)) { this.inView = true; this.start(); return; }
    var self = this;
    this.observer = new IntersectionObserver(function (entries) {
      self.inView = entries[0].isIntersecting;
      if (self.inView) { self.start(); self.startShadow(); } else { self.stop(); self.pauseShadow(); }
    }, { threshold: 0.2 });
    this.observer.observe(this);
  };

  HeroCarousel.prototype.subscribeToScroll = function () {
    if (window.Purelane.motion.reduced) return;
    this.unsubscribeScroll = window.Purelane.scroll.subscribe(this.onScroll);
  };
  HeroCarousel.prototype.applyParallax = function (state) {
    if (window.Purelane.motion.reduced) return;
    var f = Math.min(state.scrollY / 700, 1);
    var x = (state.pointerX * -16).toFixed(2);
    var y = (-f * 54 + state.pointerY * -10).toFixed(2);
    var scale = (1 - f * 0.06).toFixed(3);
    this.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    this.style.opacity = (1 - f * 0.55).toFixed(3);
  };
  HeroCarousel.prototype.clearParallax = function () { this.style.transform = ''; this.style.opacity = ''; };

  HeroCarousel.prototype.startShadow = function () {
    if (window.Purelane.motion.reduced || typeof this.animate !== 'function') return;
    if (this.shadowAnimation) { this.shadowAnimation.play(); return; }
    this.shadowAnimation = this.animate(SHADOW_KEYFRAMES, SHADOW_OPTIONS);
  };
  HeroCarousel.prototype.pauseShadow = function () { if (this.shadowAnimation) this.shadowAnimation.pause(); };
  HeroCarousel.prototype.stopShadow = function () { if (!this.shadowAnimation) return; this.shadowAnimation.cancel(); this.shadowAnimation = null; };

  HeroCarousel.prototype.handleMotionChange = function (isReduced) {
    if (isReduced) {
      this.stop(); this.stopShadow(); this.clearParallax();
      if (this.unsubscribeScroll) { this.unsubscribeScroll(); this.unsubscribeScroll = null; }
      return;
    }
    this.subscribeToScroll(); this.startShadow(); this.start();
  };

  if (!window.customElements.get('hero-carousel')) { window.customElements.define('hero-carousel', HeroCarousel); }
})();
