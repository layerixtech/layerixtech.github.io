/* Layerix Technology — shared site behaviour (no dependencies) */
(function () {
  'use strict';

  // Business contact email. It is also written into the HTML of every page (footer, contact forms);
  // change it everywhere if it ever changes.
  var CONTACT_EMAIL = 'layerix.india@gmail.com';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Header: shadow once the page scrolls ------------------------------- */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;
    var update = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* Mobile menu -------------------------------------------------------- */
  function initMobileMenu() {
    var toggle = $('.menu-toggle');
    var menu = $('#site-menu');
    if (!toggle || !menu) return;
    var desktop = window.matchMedia('(min-width: 1024px)');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    desktop.addEventListener('change', function () { if (desktop.matches) setOpen(false); });
  }

  /* Products dropdown (desktop disclosure) ----------------------------- */
  function initDropdowns() {
    $all('.has-dropdown').forEach(function (item) {
      var btn = $('.nav-link', item);
      var panel = $('.dropdown', item);
      if (!btn || !panel) return;

      function setOpen(open) {
        btn.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
      }
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(btn.getAttribute('aria-expanded') !== 'true');
      });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
      });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) setOpen(false);
      });
      document.addEventListener('click', function (e) {
        if (!item.contains(e.target)) setOpen(false);
      });
    });
  }

  /* Footer year -------------------------------------------------------- */
  function initYear() {
    var year = String(new Date().getFullYear());
    $all('[data-year]').forEach(function (el) { el.textContent = year; });
  }

  /* Gentle reveal on scroll -------------------------------------------- */
  function initReveal() {
    var items = $all('.reveal');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Enquiry forms ------------------------------------------------------ */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function fieldWrap(input) { return input.closest('.field'); }

  function errorFor(input) {
    var v = input.value.trim();
    var label = input.getAttribute('data-name') || 'This field';
    var lower = label.toLowerCase();
    if (input.required && !v) {
      if (input.tagName === 'SELECT') return 'Please choose ' + (/^[aeiou]/.test(lower) ? 'an ' : 'a ') + lower + '.';
      return 'Please enter your ' + lower + '.';
    }
    if (v && input.type === 'email' && !EMAIL_RE.test(v)) return 'Enter an email address in the format name@example.com.';
    var min = parseInt(input.getAttribute('data-minlength') || '0', 10);
    if (v && min && v.length < min) return label + ' should be at least ' + min + ' characters so we can understand your request.';
    return '';
  }

  function showError(input, message) {
    var wrap = fieldWrap(input);
    if (!wrap) return;
    var box = $('.field-error', wrap);
    var text = box && $('.msg', box);
    wrap.classList.toggle('has-error', !!message);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (text) text.textContent = message;
  }

  function buildBody(form) {
    var lines = [];
    $all('[data-name]', form).forEach(function (input) {
      if (input.name === 'message') return;
      lines.push(input.getAttribute('data-name') + ': ' + (input.value.trim() || 'Not provided'));
    });
    var msg = form.elements.message ? form.elements.message.value.trim() : '';
    return lines.join('\n') + '\n\nMessage:\n' + msg + '\n';
  }

  function initForms() {
    $all('[data-enquiry-form]').forEach(function (form) {
      var inputs = $all('input[data-name], select[data-name], textarea[data-name]', form);
      var status = $('.form-status', form);
      var copyBtn = status && $('[data-copy]', status);
      var lastText = '';

      inputs.forEach(function (input) {
        var revalidate = function () { if (fieldWrap(input).classList.contains('has-error')) showError(input, errorFor(input)); };
        input.addEventListener('input', revalidate);
        input.addEventListener('change', revalidate);
        input.addEventListener('blur', function () { if (input.value.trim()) showError(input, errorFor(input)); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var firstInvalid = null;
        inputs.forEach(function (input) {
          var msg = errorFor(input);
          showError(input, msg);
          if (msg && !firstInvalid) firstInvalid = input;
        });
        if (firstInvalid) {
          if (status) status.classList.remove('is-visible');
          firstInvalid.focus();
          return;
        }

        var topicField = form.elements.topic;
        var subjectPrefix = form.getAttribute('data-subject') || 'Layerix website enquiry';
        var subject = subjectPrefix + (topicField && topicField.value ? ': ' + topicField.value : '');
        lastText = buildBody(form);
        window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastText);

        if (status) {
          status.classList.add('is-visible');
          status.focus();
        }
      });

      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var text = 'To: ' + CONTACT_EMAIL + '\n\n' + lastText;
          var done = function () { copyBtn.textContent = 'Copied to clipboard'; };
          if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy your enquiry:', text); });
          } else {
            window.prompt('Copy your enquiry:', text);
          }
        });
      }
    });
  }

  /* Contact page: topic cards + ?topic= preselect ---------------------- */
  function initTopics() {
    var select = $('#topic');
    if (!select) return;
    var cards = $all('[data-topic]');

    function choose(value, scroll) {
      var match = Array.prototype.some.call(select.options, function (o) { return o.value === value; });
      if (!match) return;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      cards.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-topic') === value)); });
      if (scroll) {
        var target = $('#enquiry-form');
        if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        window.setTimeout(function () { var n = $('#name'); if (n) n.focus({ preventScroll: true }); }, reduceMotion ? 0 : 450);
      }
    }

    cards.forEach(function (card) {
      card.addEventListener('click', function () { choose(card.getAttribute('data-topic'), true); });
    });
    select.addEventListener('change', function () {
      cards.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-topic') === select.value)); });
    });

    var params = new URLSearchParams(window.location.search);
    if (params.get('topic')) choose(params.get('topic'), false);
  }

  /* Contact email placeholders ----------------------------------------- */
  function initEmailLinks() {
    $all('[data-contact-email]').forEach(function (el) {
      el.textContent = CONTACT_EMAIL;
      if (el.tagName === 'A') el.href = 'mailto:' + CONTACT_EMAIL;
    });
  }

  /* Profile links still waiting for real URLs -------------------------- */
  function initPlaceholderLinks() {
    $all('[data-placeholder-link]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPlaceholderLinks();
    initHeader();
    initMobileMenu();
    initDropdowns();
    initYear();
    initReveal();
    initEmailLinks();
    initForms();
    initTopics();
  });
})();

/* Slideshow: photos advance every 4 s, the video plays through once, then the next slide. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-slideshow]').forEach(function (box) {
    const slides = Array.from(box.querySelectorAll('.slide'));
    const dots = Array.from(box.querySelectorAll('.slide-dots button'));
    if (slides.length < 2) return;
    let i = 0, timer = null, hovering = false, visible = false;
    function clear() { if (timer) { clearTimeout(timer); timer = null; } }
    function schedule() {
      clear();
      if (reduce || hovering || !visible) return;
      const v = slides[i].querySelector('video');
      if (v) {
        v.currentTime = 0;
        const p = v.play(); if (p && p.catch) p.catch(function () { timer = setTimeout(next, 4000); });
      } else {
        timer = setTimeout(next, 4000);
      }
    }
    function show(n) {
      const old = slides[i].querySelector('video'); if (old) old.pause();
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      schedule();
    }
    function next() { show(i + 1); }
    slides.forEach(function (s) { const v = s.querySelector('video'); if (v) v.addEventListener('ended', function () { if (!hovering) next(); }); });
    function stop(e) { e.preventDefault(); e.stopPropagation(); }
    const prev = box.querySelector('.slide-btn--prev'), nxt = box.querySelector('.slide-btn--next');
    if (prev) prev.addEventListener('click', function (e) { stop(e); show(i - 1); });
    if (nxt) nxt.addEventListener('click', function (e) { stop(e); show(i + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function (e) { stop(e); show(k); }); });
    box.addEventListener('mouseenter', function () { hovering = true; clear(); });
    box.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) schedule(); else { clear(); const v = slides[i].querySelector('video'); if (v) v.pause(); }
      }, { threshold: 0.3 }).observe(box);
    } else { visible = true; }
    show(0);
  });
})();

/* NFC page: sound toggle for the muted autoplay video; pause when off screen. */
(function () {
  const v = document.querySelector('.nfc-video');
  if (!v) return;
  const btn = document.querySelector('.nfc-sound');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); v.setAttribute('controls', ''); }
  if (btn) btn.addEventListener('click', function () {
    v.muted = !v.muted;
    if (!v.muted) { const p = v.play(); if (p && p.catch) p.catch(function () {}); }
    btn.setAttribute('aria-pressed', String(!v.muted));
    btn.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { if (v.hasAttribute('autoplay')) { const p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else v.pause();
    }, { threshold: 0.25 }).observe(v);
  }
})();
