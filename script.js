(function () {
  'use strict';

  /* ===== Header scroll state ===== */
  var header = document.getElementById('header');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  /* ===== Scroll-spy: highlight active section in desktop nav ===== */
  var navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
  var linkById = {};
  navLinks.forEach(function (link) {
    linkById[link.getAttribute('href').substring(1)] = link;
  });
  var spySections = Object.keys(linkById)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) { link.classList.remove('is-active'); });
          var activeLink = linkById[entry.target.id];
          if (activeLink) activeLink.classList.add('is-active');
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    spySections.forEach(function (section) { spyObserver.observe(section); });
  }

  /* ===== Mobile menu ===== */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileOverlay = document.getElementById('mobile-overlay');
  var mobilePanel = document.getElementById('mobile-panel');
  var mobilePanelClose = document.getElementById('mobile-panel-close');
  var iconMenu = menuToggle.querySelector('.icon-menu');
  var iconClose = menuToggle.querySelector('.icon-close');
  var mobileLinks = document.querySelectorAll('.mobile-link');

  function openMenu() {
    mobileOverlay.classList.add('open');
    mobilePanel.classList.add('open');
    iconMenu.classList.add('hidden');
    iconClose.classList.remove('hidden');
    document.body.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileOverlay.classList.remove('open');
    mobilePanel.classList.remove('open');
    iconMenu.classList.remove('hidden');
    iconClose.classList.add('hidden');
    document.body.classList.remove('menu-open');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', function () {
    if (mobilePanel.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileOverlay.addEventListener('click', closeMenu);
  mobilePanelClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1100 && mobilePanel.classList.contains('open')) {
      closeMenu();
    }
  });

  /* ===== Smooth scroll for anchor links ===== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href').substring(1);
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ===== Scroll reveal ===== */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = parseInt(el.getAttribute('data-delay'), 10) || 0;
            setTimeout(function () {
              el.classList.add('is-visible');
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.2 }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ===== Testimonials carousel ===== */
  var carousel = document.getElementById('testimonials-carousel');

  if (carousel) {
    var slidesWrap = document.getElementById('testimonial-slides');
    var slides = Array.prototype.slice.call(slidesWrap.querySelectorAll('.testimonial-slide'));
    var dotsWrap = document.getElementById('testimonial-dots');
    var prevBtn = document.getElementById('testimonial-prev');
    var nextBtn = document.getElementById('testimonial-next');
    var progressBar = document.getElementById('testimonial-progress');
    var current = slides.findIndex(function (s) { return s.classList.contains('is-active'); });
    if (current < 0) current = 0;
    var AUTOPLAY_MS = 3000;
    var timer = null;

    function restartProgressBar() {
      if (!progressBar) return;
      progressBar.classList.remove('is-animating');
      void progressBar.offsetWidth;
      progressBar.classList.add('is-animating');
    }

    slides.forEach(function (slide, index) {
      var dot = document.createElement('button');
      dot.className = 'carousel-dot' + (index === current ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Ir para depoimento ' + (index + 1));
      dot.addEventListener('click', function () {
        goTo(index);
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
    });

    var dots = Array.prototype.slice.call(dotsWrap.children);

    function goTo(index) {
      slides[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      dots[current].classList.add('is-active');
      restartProgressBar();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(next, AUTOPLAY_MS);
      if (progressBar) progressBar.style.animationPlayState = 'running';
    }

    function stopAutoplay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (progressBar) progressBar.style.animationPlayState = 'paused';
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    nextBtn.addEventListener('click', function () {
      next();
      restartAutoplay();
    });

    prevBtn.addEventListener('click', function () {
      prev();
      restartAutoplay();
    });

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);

    /* ===== Lightbox: click a depoimento image to view it larger ===== */
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxClose = document.getElementById('lightbox-close');

    function openLightbox(img) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      stopAutoplay();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
      lightboxImg.removeAttribute('src');
      startAutoplay();
    }

    slides.forEach(function (slide) {
      var img = slide.querySelector('img');
      if (img) {
        img.addEventListener('click', function () { openLightbox(img); });
      }
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });

    restartProgressBar();
    startAutoplay();
  }

  /* ===== Animated stat counters ===== */
  var counters = document.querySelectorAll('[data-count-to]');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1200;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (el) {
      counterObserver.observe(el);
    });
  } else {
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
      el.textContent = target + (el.getAttribute('data-suffix') || '');
    });
  }

  /* ===== Footer year ===== */
  var footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = '© ' + new Date().getFullYear() + ' Conectta Soluções em Atendimento Ltda. Todos os direitos reservados.';
  }
})();
