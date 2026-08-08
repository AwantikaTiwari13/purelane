(function () {
  'use strict';
  var ProductRotator = function () { return Reflect.construct(HTMLElement, [], ProductRotator); };
  ProductRotator.prototype = Object.create(HTMLElement.prototype);
  ProductRotator.prototype.constructor = ProductRotator;
  Object.setPrototypeOf(ProductRotator, HTMLElement);

  ProductRotator.prototype.connectedCallback = function () {
    this.slides = Array.prototype.slice.call(this.querySelectorAll('[data-rot-slide]'));
    this.dots = Array.prototype.slice.call(this.querySelectorAll('[data-rot-dot]'));
    this.nameEl = this.querySelector('[data-rot-name]');
    this.noteEl = this.querySelector('[data-rot-note]');
    this.index = 0;
    this.timer = null;
    this.inView = false;
    this.observe();
    this.unsubscribeMotion = window.Purelane.motion.onChange(this.handleMotion.bind(this));
  };

  ProductRotator.prototype.disconnectedCallback = function () {
    this.stop();
    if (this.observer) { this.observer.disconnect(); this.observer = null; }
    if (this.unsubscribeMotion) { this.unsubscribeMotion(); this.unsubscribeMotion = null; }
  };

  ProductRotator.prototype.observe = function () {
    if (!('IntersectionObserver' in window)) { this.inView = true; this.start(); return; }
    var self = this;
    this.observer = new IntersectionObserver(function (entries) {
      self.inView = entries[0].isIntersecting;
      if (self.inView) { self.start(); } else { self.stop(); }
    }, { threshold: 0.25 });
    this.observer.observe(this);
  };

  ProductRotator.prototype.canRun = function () { return this.slides.length > 1 && !window.Purelane.motion.reduced; };
  ProductRotator.prototype.start = function () {
    if (!this.canRun() || !this.inView || this.timer) return;
    var interval = parseInt(this.dataset.interval, 10) || 2900;
    this.timer = window.setInterval(this.step.bind(this), interval);
  };
  ProductRotator.prototype.stop = function () { if (!this.timer) return; window.clearInterval(this.timer); this.timer = null; };

  ProductRotator.prototype.step = function () {
    this.index = (this.index + 1) % this.slides.length;
    for (var i = 0; i < this.slides.length; i++) { this.slides[i].classList.toggle('on', i === this.index); }
    for (var d = 0; d < this.dots.length; d++) { this.dots[d].classList.toggle('on', d === this.index); }
    var active = this.slides[this.index];
    if (this.nameEl) this.nameEl.textContent = active.getAttribute('data-name') || '';
    if (this.noteEl) this.noteEl.textContent = active.getAttribute('data-note') || '';
  };

  ProductRotator.prototype.handleMotion = function (isReduced) { if (isReduced) { this.stop(); } else { this.start(); } };

  if (!window.customElements.get('product-rotator')) { window.customElements.define('product-rotator', ProductRotator); }
})();
