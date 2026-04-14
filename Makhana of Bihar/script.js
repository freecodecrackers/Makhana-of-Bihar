/**
 * ============================================================
 *  SHELL & SEEDS — JAVASCRIPT
 *  script.js
 *
 *  Sections:
 *    1.  DOMContentLoaded Bootstrap
 *    2.  Navbar — Scroll Behaviour
 *    3.  Mobile Menu — Open / Close
 *    4.  Smooth Scroll — Anchor Links
 *    5.  Reveal on Scroll — IntersectionObserver
 *    6.  Product Order — WhatsApp Redirect
 *    7.  Contact Form — Validation & WhatsApp Submit
 *    8.  Helper Utilities
 * ============================================================
 */

'use strict';

/* ============================================================
   1. DOMCONTENTLOADED BOOTSTRAP
   All initialisation is deferred until the DOM is ready.
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initRevealObserver();
  initProductOrders();
  initContactForm();
  initCarousel();
});


/* ============================================================
   2. NAVBAR — SCROLL BEHAVIOUR
   Adds / removes the `.scrolled` class based on window.scrollY.
   The CSS handles the visual change (background, shadow, padding).
============================================================ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const SCROLL_THRESHOLD = 60; // px before navbar changes style

  const onScroll = () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  // Run once on load (in case page is already scrolled)
  onScroll();

  window.addEventListener('scroll', onScroll, { passive: true });
}


/* ============================================================
   3. MOBILE MENU — OPEN / CLOSE
   Toggles `.open` on the overlay and `.active` on the hamburger.
   Closes when: ✕ button clicked, any nav link clicked, or
   Escape key is pressed.
============================================================ */
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeBtn   = document.getElementById('mobileClose');

  if (!hamburger || !mobileMenu) return;

  const openMenu = () => {
    mobileMenu.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  };

  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  // Close on any mobile nav link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus(); // return focus for accessibility
    }
  });

  // Close if user clicks the overlay backdrop (outside menu content)
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });
}


/* ============================================================
   4. SMOOTH SCROLL — ANCHOR LINKS
   Intercepts all internal `#...` anchor clicks and performs a
   smooth scroll with an offset that accounts for the fixed navbar.
============================================================ */
function initSmoothScroll() {
  const NAVBAR_OFFSET = 80; // px — matches the collapsed navbar height

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');

      // Skip plain "#" (jump-to-top behaviour stays default)
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const targetTop = target.getBoundingClientRect().top + window.pageYOffset - NAVBAR_OFFSET;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
}


/* ============================================================
   5. REVEAL ON SCROLL — INTERSECTIONOBSERVER
   Adds `.visible` to every `.reveal` element when it enters
   the viewport. A staggered delay creates a cascade effect for
   sibling elements revealed in the same batch.
============================================================ */
function initRevealObserver() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  };

  // Track index per parent to stagger sibling cards
  const siblingCounters = new WeakMap();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el     = entry.target;
      const parent = el.parentElement;

      // Increment sibling counter for this parent
      if (!siblingCounters.has(parent)) siblingCounters.set(parent, 0);
      const idx = siblingCounters.get(parent);
      siblingCounters.set(parent, idx + 1);

      // Apply staggered delay (80 ms × position)
      const STAGGER = 80; // ms
      setTimeout(() => el.classList.add('visible'), idx * STAGGER);

      // Stop observing once animated
      observer.unobserve(el);
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}


/* ============================================================
   6. PRODUCT ORDER — WHATSAPP REDIRECT
   Attaches click listeners to every `.btn-order` button.
   Reads the `data-product` attribute and opens WhatsApp with
   a pre-filled message.
============================================================ */
function initProductOrders() {
  const WA_NUMBER = '918340472986';

  document.querySelectorAll('.btn-order').forEach(button => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product || 'your product';
      const message     = buildOrderMessage(productName);
      const waURL       = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;

      // Small visual feedback — briefly change button text
      const originalText = button.textContent;
      button.textContent = 'Redirecting…';
      button.disabled = true;

      setTimeout(() => {
        window.open(waURL, '_blank', 'noopener,noreferrer');
        button.textContent = originalText;
        button.disabled = false;
      }, 400);
    });
  });
}

/**
 * Builds a friendly WhatsApp order message.
 * @param  {string} productName
 * @returns {string}
 */
function buildOrderMessage(productName) {
  return (
    `Hi Shell & Seeds! 👋\n` +
    `I'd like to order: *${productName}*.\n` +
    `Please share availability, quantity options, and delivery details. Thank you!`
  );
}


/* ============================================================
   7. CONTACT FORM — VALIDATION & WHATSAPP SUBMIT
   • Validates required fields before submission.
   • On success: shows a confirmation message, resets the form,
     and opens WhatsApp with the user's details pre-filled.
============================================================ */
function initContactForm() {
  const form        = document.getElementById('contactForm');
  const successMsg  = document.getElementById('formSuccess');
  const WA_NUMBER   = '918340472986';

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // --- Collect values ---
    const name    = getFieldValue('name');
    const phone   = getFieldValue('phone');
    const product = getFieldValue('product');
    const message = getFieldValue('message');

    // --- Basic validation ---
    if (!name.trim()) {
      showFieldError('name', 'Please enter your name.');
      return;
    }
    if (!phone.trim() || !isValidPhone(phone)) {
      showFieldError('phone', 'Please enter a valid phone number.');
      return;
    }

    clearFieldErrors();

    // --- Build WhatsApp message ---
    const waMessage = buildContactMessage({ name, phone, product, message });
    const waURL     = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMessage)}`;

    // --- Show success UI ---
    showFormSuccess(successMsg);
    form.reset();

    // --- Open WhatsApp after brief delay (UX: let user read success msg) ---
    setTimeout(() => {
      window.open(waURL, '_blank', 'noopener,noreferrer');
    }, 800);
  });
}

/**
 * Returns the trimmed value of a form field by its id.
 * @param  {string} id
 * @returns {string}
 */
function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

/**
 * Loose phone validation: 7–15 digits, optional leading +.
 * @param  {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  return /^\+?\d{7,15}$/.test(phone.replace(/[\s\-()]/g, ''));
}

/**
 * Highlights a field in error and shows an inline error message.
 * @param {string} fieldId
 * @param {string} msg
 */
function showFieldError(fieldId, msg) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  field.style.borderColor = '#e53935';
  field.focus();

  // Remove existing error (if any) before adding a new one
  const existingError = field.parentElement.querySelector('.field-error');
  if (existingError) existingError.remove();

  const errorEl = document.createElement('p');
  errorEl.className   = 'field-error';
  errorEl.textContent = msg;
  errorEl.style.cssText = 'margin-top:6px; font-size:0.8rem; color:#e53935;';

  field.parentElement.appendChild(errorEl);
}

/**
 * Removes all inline field errors and resets border colours.
 */
function clearFieldErrors() {
  document.querySelectorAll('.field-error').forEach(el => el.remove());
  document.querySelectorAll('#contactForm input, #contactForm textarea, #contactForm select')
    .forEach(el => (el.style.borderColor = ''));
}

/**
 * Builds a formatted WhatsApp message from contact form data.
 * @param {{ name: string, phone: string, product: string, message: string }} data
 * @returns {string}
 */
function buildContactMessage({ name, phone, product, message }) {
  let text = `Hi Shell & Seeds! 👋\n\n`;
  text    += `*Name:* ${name}\n`;
  text    += `*Phone:* ${phone}\n`;
  if (product) text += `*Interested in:* ${product}\n`;
  if (message) text += `*Message:* ${message}\n`;
  text    += `\nLooking forward to hearing from you!`;
  return text;
}

/**
 * Shows the success message and auto-hides it after 5 seconds.
 * @param {HTMLElement} el
 */
function showFormSuccess(el) {
  if (!el) return;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 5000);
}


/* ============================================================
   8. HELPER UTILITIES
============================================================ */

/**
 * Debounce — limits how often a function fires on rapid events.
 * Not used internally but exported for potential future use.
 *
 * @param  {Function} fn
 * @param  {number}   delay  — milliseconds
 * @returns {Function}
 */
// eslint-disable-next-line no-unused-vars
function debounce(fn, delay = 200) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}


/* ============================================================
   9. BANNER CAROUSEL — Full-Width Hero-Style Slider
   Features:
   • Auto-play (5 s) with pause on hover
   • Prev / Next arrow buttons
   • Dot indicator click-to-jump
   • Touch & mouse swipe support
   • Keyboard ← → navigation
   • Smooth CSS transition (slide in/out)
============================================================ */
/* ============================================================
   9. BANNER CAROUSEL — Full-Width Promotional Slider
   Features:
   • Cross-fade + slide transition between 4 coloured panels
   • Auto-play (5 s) — pauses on hover / focus / touch
   • Prev / Next arrow buttons
   • Dot indicator pills (click to jump)
   • Progress bar fill tracks current slide
   • Touch / mouse swipe support
   • Keyboard: ← → arrows
   • Accessible: aria-live, aria-selected, focus management
============================================================ */
function initCarousel() {
  const slider      = document.getElementById('bSlider');
  if (!slider) return;

  const slides      = Array.from(slider.querySelectorAll('.bslide'));
  const prevBtn     = document.getElementById('bPrev');
  const nextBtn     = document.getElementById('bNext');
  const dotsWrap    = document.getElementById('bsDots');
  const progressFill= document.getElementById('bsProgressFill');

  if (!slides.length) return;

  const TOTAL       = slides.length;
  const AUTO_DELAY  = 5000;   // ms between auto-advances
  let   current     = 0;
  let   autoTimer   = null;
  let   isAnimating = false;

  /* ── Transition to a slide ─────────────────────────────── */
  function goTo(next, direction = 'forward') {
    if (isAnimating || next === current) return;
    isAnimating = true;

    const leaving  = slides[current];
    const entering = slides[next];

    // Set up entering slide off-screen
    entering.style.transform = direction === 'forward' ? 'translateX(100%)' : 'translateX(-100%)';
    entering.style.opacity   = '0';
    entering.style.position  = 'absolute';
    entering.style.pointerEvents = 'none';
    // Force reflow
    void entering.offsetWidth;

    // Activate entering
    entering.classList.add('is-active');

    // Slide in
    requestAnimationFrame(() => {
      entering.style.transform = 'translateX(0)';
      entering.style.opacity   = '1';

      // Slide out leaving
      leaving.style.transform  = direction === 'forward' ? 'translateX(-80px)' : 'translateX(80px)';
      leaving.style.opacity    = '0';
    });

    // Cleanup after transition
    setTimeout(() => {
      leaving.classList.remove('is-active');
      leaving.style.transform   = '';
      leaving.style.opacity     = '';
      leaving.style.position    = '';
      leaving.style.pointerEvents = '';
      entering.style.transform  = '';
      entering.style.opacity    = '';
      entering.style.position   = '';
      entering.style.pointerEvents = 'auto';
      current     = next;
      isAnimating = false;
      syncUI();
    }, 680);

    // Update UI immediately for snappy dots/progress
    updateDots(next);
    updateProgress(next);
  }

  /* ── Navigation helpers ────────────────────────────────── */
  function next() { goTo((current + 1) % TOTAL, 'forward'); }
  function prev() { goTo((current - 1 + TOTAL) % TOTAL, 'backward'); }

  /* ── Auto-play ─────────────────────────────────────────── */
  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, AUTO_DELAY);
  }
  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  /* ── Sync UI ───────────────────────────────────────────── */
  function syncUI() {
    updateDots(current);
    updateProgress(current);
  }

  function updateDots(idx) {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.bs-dot').forEach((dot, i) => {
      const active = i === idx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function updateProgress(idx) {
    if (!progressFill) return;
    progressFill.style.width = `${((idx + 1) / TOTAL) * 100}%`;
  }

  /* ── Arrow buttons ─────────────────────────────────────── */
  if (prevBtn) {
    prevBtn.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => { stopAuto(); next(); startAuto(); });
  }

  /* ── Dot clicks ────────────────────────────────────────── */
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.bs-dot').forEach((dot, i) => {
      dot.addEventListener('click', () => {
        stopAuto();
        goTo(i, i > current ? 'forward' : 'backward');
        startAuto();
      });
    });
  }

  /* ── Keyboard ──────────────────────────────────────────── */
  slider.setAttribute('tabindex', '0');
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { stopAuto(); prev(); startAuto(); }
    if (e.key === 'ArrowRight') { stopAuto(); next(); startAuto(); }
  });

  /* ── Hover pause ───────────────────────────────────────── */
  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);
  slider.addEventListener('focusin',   stopAuto);
  slider.addEventListener('focusout',  startAuto);

  /* ── Touch / mouse swipe ───────────────────────────────── */
  let touchStartX = 0;
  let mouseStartX = 0;
  let isDragging  = false;

  // Touch
  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopAuto();
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 50) {
      delta < 0 ? next() : prev();
    }
    startAuto();
  }, { passive: true });

  // Mouse drag
  slider.addEventListener('mousedown', (e) => {
    isDragging  = true;
    mouseStartX = e.clientX;
    stopAuto();
    e.preventDefault();
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const delta = e.clientX - mouseStartX;
    if (Math.abs(delta) > 60) {
      delta < 0 ? next() : prev();
    }
    startAuto();
  });

  /* ── Init ──────────────────────────────────────────────── */
  // Make sure first slide is correctly positioned
  slides.forEach((slide, i) => {
    if (i === 0) {
      slide.classList.add('is-active');
    } else {
      slide.classList.remove('is-active');
      slide.style.opacity   = '0';
      slide.style.transform = 'translateX(100%)';
      slide.style.position  = 'absolute';
    }
  });

  syncUI();
  startAuto();
}

// Safely bootstrap — won't double-fire
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCarousel);
} else {
  initCarousel();
}
