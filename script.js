/**
 * NovaWeb - interactions
 * Handles: mobile nav, header scroll state, smooth in-page behavior,
 * solution prefill, form validation/demo submit, reveal animations, back-to-top.
 */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mainNav = document.getElementById('mainNav');
  var backToTop = document.getElementById('backToTop');
  var form = document.getElementById('contactForm');
  var feedback = document.getElementById('formFeedback');
  var projectType = document.getElementById('projectType');

  /* -----------------------------
     Header scroll state
  ----------------------------- */
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -----------------------------
     Mobile menu
  ----------------------------- */
  function openMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.add('open');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('nav-open');
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    // Close when clicking a nav link
    mainNav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('open')) return;
      if (header && !header.contains(e.target)) {
        closeMenu();
      }
    });

    // Reset on desktop resize
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 120);
    });
  }

  /* -----------------------------
     Prefill solution from cards
  ----------------------------- */
  function prefillSolution(value) {
    if (!projectType || !value) return;

    var options = Array.prototype.slice.call(projectType.options);
    var match = options.find(function (opt) { return opt.value === value; });

    if (match) {
      projectType.value = value;
    } else {
      projectType.value = 'Индивидуальный проект';
      var message = document.getElementById('message');
      if (message && !message.value.trim()) {
        message.value = 'Интересует: ' + value;
      }
    }

    // Soft highlight
    projectType.classList.remove('error');
    projectType.style.transition = 'box-shadow 0.25s ease, border-color 0.25s ease';
    projectType.style.boxShadow = '0 0 0 4px rgba(46, 122, 102, 0.10)';
    setTimeout(function () {
      projectType.style.boxShadow = '';
    }, 900);
  }

  document.querySelectorAll('[data-pick]').forEach(function (el) {
    el.addEventListener('click', function () {
      var value = el.getAttribute('data-pick');
      prefillSolution(value);

      // If it's a button (not a link), scroll to contact manually
      var href = el.getAttribute('href');
      if (!href) {
        var contact = document.getElementById('contact');
        if (contact) {
          contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(function () {
            var nameField = document.getElementById('name');
            if (nameField) {
              try { nameField.focus({ preventScroll: true }); } catch (e) {}
            }
          }, 450);
        }
      }
    });
  });

  /* -----------------------------
     Form validation + demo submit
  ----------------------------- */
  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = 'form-feedback ' + (type || '');
  }

  function clearFeedback() {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  }

  function setError(field, hasError) {
    if (!field) return;
    if (hasError) field.classList.add('error');
    else field.classList.remove('error');
  }

  function isValidContact(value) {
    var trimmed = value.trim();
    if (trimmed.length < 5) return false;
    // Allow phone numbers or telegram handles / links
    var hasDigits = /\d{7,}/.test(trimmed.replace(/\D/g, ''));
    var hasTelegram = /@|t\.me|telegram/i.test(trimmed);
    var hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return hasDigits || hasTelegram || hasEmail;
  }

  if (form) {
    // Clear errors on input
    ['name', 'contact', 'message'].forEach(function (id) {
      var field = document.getElementById(id);
      if (!field) return;
      field.addEventListener('input', function () {
        setError(field, false);
        clearFeedback();
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFeedback();

      var nameField = document.getElementById('name');
      var contactField = document.getElementById('contact');
      var messageField = document.getElementById('message');

      var nameVal = nameField ? nameField.value.trim() : '';
      var contactVal = contactField ? contactField.value.trim() : '';
      var typeVal = projectType ? projectType.value : 'Подобрать решение';
      var messageVal = messageField ? messageField.value.trim() : '';

      var firstInvalid = null;

      if (nameVal.length < 2) {
        setError(nameField, true);
        firstInvalid = firstInvalid || nameField;
      }
      if (!isValidContact(contactVal)) {
        setError(contactField, true);
        firstInvalid = firstInvalid || contactField;
      }

      if (firstInvalid) {
        showFeedback('Пожалуйста, укажите имя и корректный контакт для связи.', 'error');
        try { firstInvalid.focus({ preventScroll: false }); } catch (err) {}
        return;
      }

      // Demo submission: open mail client with prefilled message
      var subject = encodeURIComponent('Заявка с сайта NovaWeb: ' + typeVal);
      var body = encodeURIComponent(
        'Имя: ' + nameVal + '\n' +
        'Контакт: ' + contactVal + '\n' +
        'Тип проекта: ' + typeVal + '\n' +
        'Комментарий: ' + (messageVal || '—') + '\n\n' +
        'Отправлено с сайта NovaWeb.'
      );

      var mailto = 'mailto:azamatfm0109@gmail.com?subject=' + subject + '&body=' + body;

      showFeedback('Спасибо! Сейчас откроется письмо для отправки заявки.', 'success');

      var submitBtn = form.querySelector('.form-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';
      }

      setTimeout(function () {
        window.location.href = mailto;

        // Restore form after handoff
        setTimeout(function () {
          form.reset();
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.style.opacity = '';
          }
          showFeedback('Если письмо не открылось, напишите нам напрямую: azamatfm0109@gmail.com', 'success');
        }, 900);
      }, 450);
    });
  }

  /* -----------------------------
     Reveal on scroll
  ----------------------------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    // Respect reduced motion
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      });

      items.forEach(function (el) { observer.observe(el); });
    } else {
      // Fallback: show everything
      items.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  // Run reveal after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReveal);
  } else {
    initReveal();
  }

  /* -----------------------------
     Back to top
  ----------------------------- */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -----------------------------
     Anchor focus offset safety
  ----------------------------- */
  // Ensure hash navigation accounts for fixed header in browsers lacking CSS scroll-margin support
  function offsetAnchorScroll() {
    if (!window.location.hash) return;
    var target = document.querySelector(window.location.hash);
    if (!target) return;
    var headerHeight = header ? header.offsetHeight : 80;
    var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  }

  window.addEventListener('hashchange', function () {
    // Small delay to let default jump happen, then correct
    setTimeout(offsetAnchorScroll, 10);
  });

})();
