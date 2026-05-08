/* =====================================================
   script.js  –  NovaTech User Interaction Tracking
   =====================================================

   WHAT THIS FILE DOES
   -------------------
   1. Initialises the dataLayer (required by GTM)
   2. Tracks: page_view, buy_click, contact_click,
              form_submit, scroll_50
   3. Pushes every event to window.dataLayer so GTM
      can pick it up and forward it to GA4
   4. Logs every push to the browser console so you
      can verify without GTM Preview mode
   5. Updates the on-page "Live Event Log" mockup

   HOW TO READ THIS FILE
   ----------------------
   Each section is clearly labelled.
   Search for "dataLayer.push" to find all tracking calls.

   ===================================================== */


/* ── SECTION 1: INITIALISE THE DATA LAYER ─────────────
   GTM expects window.dataLayer to be an array.
   We create it if it doesn't already exist (GTM may
   have created it earlier via the <head> snippet).
   ---------------------------------------------------- */
window.dataLayer = window.dataLayer || [];

let mockLog = document.getElementById('mockLog');


/**
 * pushEvent – central helper that:
 *   a) pushes to window.dataLayer  ← GTM reads this
 *   b) logs to the browser console ← dev visibility
 *   c) updates the on-page log panel
 *
 * @param {string} eventName   – GA4 event name (snake_case)
 * @param {Object} [params={}] – extra event parameters
 */
function pushEvent(eventName, params = {}) {
  const payload = {
    event: eventName,        // ← GTM Custom Event trigger matches this
    timestamp: new Date().toISOString(),
    page_path: window.location.pathname,
    ...params                // spread any extra GA4 parameters
  };

  // ── Push to dataLayer (GTM reads this automatically) ──
  window.dataLayer.push(payload);

  // ── Console log for debugging ──
  console.log('%c[dataLayer]', 'color:#4f8ef7;font-weight:bold', payload);

  // ── Update on-page live log panel ──
  addLogEntry(eventName, payload);
}


/* ── SECTION 2: PAGE VIEW TRACKING ────────────────────
   Fire immediately when the script loads.
   In GA4 + GTM, you also get an automatic page_view
   from the GA4 Configuration tag, but pushing it
   here gives you full control over the parameters.
   ---------------------------------------------------- */
pushEvent('page_view', {
  page_title:    document.title,
  page_location: window.location.href
});


/* ── SECTION 3: BUY NOW BUTTON ─────────────────────────
   Reads data-* attributes from the button so you can
   send product details to GA4 (great for e-commerce).
   ---------------------------------------------------- */
const buyBtn = document.getElementById('buyBtn');

if (buyBtn) {
  buyBtn.addEventListener('click', function () {
    // Read metadata stored in HTML data attributes
    const product  = this.dataset.product  || 'unknown';
    const price    = this.dataset.price    || '0';
    const currency = this.dataset.currency || 'USD';

    pushEvent('buy_click', {
      product_name: product,
      value:        Number(price),
      currency:     currency,
      // GA4 e-commerce recommended parameter
      items: [{
        item_name: product,
        price: Number(price),
        quantity: 1
      }]
    });

    // Visual feedback – pulse the button
    pulseElement(buyBtn);
  });
}


/* ── SECTION 4: CONTACT US BUTTON ──────────────────────
   Simple click tracker. GTM trigger: Custom Event
   where Event Name equals "contact_click".
   ---------------------------------------------------- */
const contactBtn = document.getElementById('contactBtn');

if (contactBtn) {
  contactBtn.addEventListener('click', function () {
    pushEvent('contact_click', {
      click_text:     this.innerText.trim(),
      click_location: 'hero_section'
    });

    // Smooth scroll to the contact form
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });

    pulseElement(contactBtn);
  });
}


/* ── SECTION 5: FORM SUBMIT TRACKING ───────────────────
   We validate the form first, then push the event.
   PRIVACY NOTE: Never send real email addresses to
   GA4. We hash or omit PII below.
   ---------------------------------------------------- */
const contactForm = document.getElementById('formSubmit');
const formSuccess = document.getElementById('formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault(); // stop default browser submission

    const nameInput  = document.getElementById('userName');
    const emailInput = document.getElementById('userEmail');

    // ── Basic validation ──
    let isValid = true;

    if (!nameInput.value.trim()) {
      markError(nameInput);
      isValid = false;
    } else {
      clearError(nameInput);
    }

    if (!isValidEmail(emailInput.value.trim())) {
      markError(emailInput);
      isValid = false;
    } else {
      clearError(emailInput);
    }

    if (!isValid) {
      console.warn('[Tracking] Form validation failed – event NOT pushed');
      return;
    }

    // ── Push form_submit event ──
    pushEvent('form_submit', {
      form_id:       'formSubmit',
      form_name:     'contact_form',
      has_message:   document.getElementById('userMessage').value.trim().length > 0,
      // ↓ Never send raw email to GA4. Instead send a
      //   hashed version for audience matching (optional).
      //   Here we just flag that an email was provided.
      email_provided: true
    });

    // ── Show success message ──
    formSuccess.hidden = false;
    contactForm.reset();

    // Reset validation states
    clearError(nameInput);
    clearError(emailInput);
  });
}


/* ── SECTION 6: SCROLL DEPTH TRACKING ─────────────────
   Tracks when user scrolls 50% of the page.
   Also drives the progress bar at the top of the page.

   HOW IT WORKS
   ------------
   scrollY            = pixels scrolled from top
   document.body.scrollHeight = total page height in px
   window.innerHeight = visible viewport height in px

   Scroll percentage = scrollY / (totalHeight - viewportHeight)
   ---------------------------------------------------- */
const scrollFill  = document.getElementById('scrollFill');
const scrollToast = document.getElementById('scrollToast');

// Flag so we only fire scroll_50 once per page load
let scroll50Fired = false;

function handleScroll() {
  const scrollTop    = window.scrollY;
  const docHeight    = document.body.scrollHeight;
  const windowHeight = window.innerHeight;
  const scrollable   = docHeight - windowHeight;

  // Avoid division by zero on very short pages
  if (scrollable <= 0) return;

  const scrollPercent = Math.round((scrollTop / scrollable) * 100);

  // ── Update progress bar width ──
  if (scrollFill) {
    scrollFill.style.width = Math.min(scrollPercent, 100) + '%';
  }

  // ── Fire scroll_50 exactly once ──
  if (scrollPercent >= 50 && !scroll50Fired) {
    scroll50Fired = true;

    pushEvent('scroll_50', {
      scroll_depth:   50,
      scroll_unit:    'percent',
      page_height_px: docHeight
    });

    // Show the toast notification
    showToast(scrollToast);
  }
}

// Throttle the scroll handler for performance
// (runs at most once every 100ms instead of every pixel)
window.addEventListener('scroll', throttle(handleScroll, 100), { passive: true });


/* ── SECTION 7: UTILITY FUNCTIONS ──────────────────────
   Small helpers used throughout the tracking script.
   ---------------------------------------------------- */

/**
 * throttle – limits how often a function can run.
 * Used on the scroll listener to avoid firing hundreds
 * of times per second, which would slow the page.
 */
function throttle(fn, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/** isValidEmail – simple regex check */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** markError / clearError – visual form validation feedback */
function markError(el) {
  el.classList.add('error');
  el.focus();
}
function clearError(el) {
  el.classList.remove('error');
}

/**
 * pulseElement – temporary CSS class for click feedback.
 * You can add a @keyframes "pulse" animation in CSS to
 * make the button flash on click.
 */
function pulseElement(el) {
  el.classList.add('clicked');
  setTimeout(() => el.classList.remove('clicked'), 400);
}

/**
 * showToast – briefly shows a bottom notification bar.
 * Auto-hides after 3 seconds.
 */
function showToast(toastEl) {
  if (!toastEl) return;
  toastEl.hidden = false;
  // Force reflow so the CSS transition plays
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  setTimeout(() => {
    toastEl.classList.remove('show');
    setTimeout(() => { toastEl.hidden = true; }, 500);
  }, 3000);
}


/* ── SECTION 8: ON-PAGE LIVE EVENT LOG ─────────────────
   Updates the "📡 Live Event Log" panel in the hero
   so users can see events firing in real time without
   opening DevTools.
   ---------------------------------------------------- */

function addLogEntry(eventName, payload) {
  if (!mockLog) return;

  const entry    = document.createElement('p');
  entry.className = 'log-entry';

  // Format timestamp as HH:MM:SS
  const now  = new Date();
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map(n => String(n).padStart(2, '0'))
    .join(':');

  entry.innerHTML =
    `<span class="log-time">${time}</span>` +
    `<strong>${eventName}</strong>`;

  // Show extra params if present (excluding internal ones)
  const extras = Object.entries(payload)
    .filter(([k]) => !['event','timestamp','page_path','page_location','page_title'].includes(k))
    .map(([k,v]) => `${k}: ${JSON.stringify(v)}`)
    .join(', ');

  if (extras) {
    entry.innerHTML += ` <span style="color:var(--text-muted);font-size:0.75rem">{${extras}}</span>`;
  }

  mockLog.appendChild(entry);

  // Auto-scroll log panel to the latest entry
  mockLog.scrollTop = mockLog.scrollHeight;
}


/* ── SECTION 9: GTM DEBUG HELPER ───────────────────────
   Expose the dataLayer in a readable way from the
   browser console. Type  __dl()  in DevTools to see
   all pushes made so far.
   ---------------------------------------------------- */
window.__dl = function () {
  console.table(window.dataLayer);
  return window.dataLayer;
};

console.log(
  '%c[NovaTech Tracking] Loaded ✓\n' +
  '%cType __dl() in the console to inspect all dataLayer pushes.',
  'color:#4f8ef7;font-weight:bold;font-size:14px',
  'color:#7a7f99;font-size:12px'
);
