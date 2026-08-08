(function () {
  'use strict';

  var SiteHeader = function () { return Reflect.construct(HTMLElement, [], SiteHeader); };
  SiteHeader.prototype = Object.create(HTMLElement.prototype);
  SiteHeader.prototype.constructor = SiteHeader;
  Object.setPrototypeOf(SiteHeader, HTMLElement);
  SiteHeader.prototype.connectedCallback = function () {
    this.onScroll = this.handleScroll.bind(this);
    if (window.Purelane && window.Purelane.scroll) { this.unsubscribe = window.Purelane.scroll.subscribe(this.onScroll); }
  };
  SiteHeader.prototype.disconnectedCallback = function () { if (this.unsubscribe) { this.unsubscribe(); this.unsubscribe = null; } };
  SiteHeader.prototype.handleScroll = function (state) { this.classList.toggle('up', state.scrollY > 90); };
  if (!window.customElements.get('site-header')) { window.customElements.define('site-header', SiteHeader); }

  var FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';
  var MobileMenu = function () { return Reflect.construct(HTMLElement, [], MobileMenu); };
  MobileMenu.prototype = Object.create(HTMLElement.prototype);
  MobileMenu.prototype.constructor = MobileMenu;
  Object.setPrototypeOf(MobileMenu, HTMLElement);

  MobileMenu.prototype.connectedCallback = function () {
    this.panel = this.querySelector('.mobile-menu__panel');
    this.trigger = document.querySelector('[data-mobile-menu-toggle]');
    this.overlay = this.querySelector('.mobile-menu__overlay');
    this.closeBtn = this.querySelector('[data-mobile-menu-close]');
    this.isOpen = false;
    this.lastFocused = null;
    this.onKeydown = this.handleKeydown.bind(this);
    this.onTriggerClick = this.open.bind(this);
    this.onCloseClick = this.close.bind(this);
    if (this.trigger) this.trigger.addEventListener('click', this.onTriggerClick);
    if (this.overlay) this.overlay.addEventListener('click', this.onCloseClick);
    if (this.closeBtn) this.closeBtn.addEventListener('click', this.onCloseClick);
  };

  MobileMenu.prototype.disconnectedCallback = function () {
    if (this.trigger) this.trigger.removeEventListener('click', this.onTriggerClick);
    if (this.overlay) this.overlay.removeEventListener('click', this.onCloseClick);
    if (this.closeBtn) this.closeBtn.removeEventListener('click', this.onCloseClick);
    document.removeEventListener('keydown', this.onKeydown);
    document.documentElement.style.overflow = '';
  };

  MobileMenu.prototype.open = function () {
    if (this.isOpen) return;
    this.isOpen = true;
    this.lastFocused = document.activeElement;
    this.classList.add('is-open');
    this.setAttribute('aria-hidden', 'false');
    if (this.trigger) this.trigger.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', this.onKeydown);
    var focusables = this.panel.querySelectorAll(FOCUSABLE);
    if (focusables.length) focusables[0].focus();
  };

  MobileMenu.prototype.close = function () {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.classList.remove('is-open');
    this.setAttribute('aria-hidden', 'true');
    if (this.trigger) this.trigger.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', this.onKeydown);
    if (this.lastFocused && typeof this.lastFocused.focus === 'function') { this.lastFocused.focus(); }
  };

  MobileMenu.prototype.handleKeydown = function (event) {
    if (event.key === 'Escape') { this.close(); return; }
    if (event.key !== 'Tab') return;
    var focusables = Array.prototype.slice.call(this.panel.querySelectorAll(FOCUSABLE));
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  if (!window.customElements.get('mobile-menu')) { window.customElements.define('mobile-menu', MobileMenu); }
})();
