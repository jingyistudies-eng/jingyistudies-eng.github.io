/* ============================================================
   script.js — Teng Jing Yi Portfolio
   ============================================================ */

/* ----
   CONTACT PAGE — Contact & Booking Form (contact.html only)
   ---- */
(function () {
  const fDate = document.getElementById('fDate');
  if (!fDate) return; // Exit if not on contact.html

  // Set minimum date to today
  fDate.setAttribute('min', new Date().toISOString().split('T')[0]);

  // Time slot selection
  window.selectSlot = function (btn, value) {
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    document.getElementById('selectedSlot').value = value;
  };

  // Form validation & submission
  window.submitForm = function () {
    const name    = document.getElementById('fName').value.trim();
    const email   = document.getElementById('fEmail').value.trim();
    const company = document.getElementById('fCompany').value.trim();
    const type    = document.getElementById('fType').value;
    const date    = document.getElementById('fDate').value;
    const slot    = document.getElementById('selectedSlot').value;
    const message = document.getElementById('fMessage').value.trim();
    const err     = document.getElementById('formError');

    if (!name || !email || !company || !type || !date || !slot || !message) {
      err.textContent = '⚠ Please fill in all required fields and select a time slot.';
      err.style.display = 'block';
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      err.textContent = '⚠ Please enter a valid email address.';
      err.style.display = 'block';
      return;
    }

    err.style.display = 'none';
    document.getElementById('contactForm').style.display = 'none';
    document.getElementById('successMsg').style.display = 'block';
  };

  // Auto-scroll from resume section to booking section
  const nav = document.querySelector('nav');
  const navHeight = nav ? nav.offsetHeight : 60;
  const resumeSection = document.getElementById('resumeSection');
  const bookingSection = document.getElementById('bookingSection');
  if (!resumeSection || !bookingSection) return;

  let isSnapping = false;
  let hasSnapped = false;

  function smoothScrollTo(targetY, duration) {
    const startY = window.scrollY;
    const diff = targetY - startY;
    let startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress;
      window.scrollTo(0, startY + diff * ease);
      if (elapsed < duration) requestAnimationFrame(step);
      else isSnapping = false;
    }
    requestAnimationFrame(step);
  }

  window.addEventListener('scroll', function () {
    if (isSnapping) return;
    const scrollY = window.scrollY;
    if (scrollY < 30) { hasSnapped = false; return; }
    if (!hasSnapped) {
      const sectionTop = resumeSection.getBoundingClientRect().top + scrollY;
      const sectionHeight = resumeSection.offsetHeight;
      const triggerPoint = sectionTop + (sectionHeight / 3);
      if (scrollY >= triggerPoint - navHeight) {
        hasSnapped = true;
        isSnapping = true;
        const targetY = bookingSection.getBoundingClientRect().top + scrollY - navHeight;
        setTimeout(function () { smoothScrollTo(targetY, 700); }, 100);
      }
    }
  });
})();


/* ----
   ABOUT PAGE — Auto-scroll snap (about.html only)
   ---- */
(function () {
  const aboutHello = document.getElementById('aboutHello');
  if (!aboutHello) return; // Exit if not on about.html

  const aboutBackground = document.getElementById('aboutBackground');
  const nav = document.querySelector('nav');
  const navHeight = nav ? nav.offsetHeight : 60;

  let isSnapping = false;
  let hasSnapped = false;

  function smoothScrollTo(targetY, duration) {
    const startY = window.scrollY;
    const diff = targetY - startY;
    let startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress;
      window.scrollTo(0, startY + diff * ease);
      if (elapsed < duration) requestAnimationFrame(step);
      else isSnapping = false;
    }
    requestAnimationFrame(step);
  }

  window.addEventListener('scroll', function () {
    if (isSnapping) return;
    const scrollY = window.scrollY;
    if (scrollY < 30) { hasSnapped = false; return; }
    if (!hasSnapped) {
      const sectionTop = aboutHello.getBoundingClientRect().top + scrollY;
      const sectionHeight = aboutHello.offsetHeight;
      const triggerPoint = sectionTop + (sectionHeight / 3);
      if (scrollY >= triggerPoint - navHeight) {
        hasSnapped = true;
        isSnapping = true;
        const targetY = aboutBackground.getBoundingClientRect().top + scrollY - navHeight;
        setTimeout(function () { smoothScrollTo(targetY, 700); }, 100);
      }
    }
  });
})();


/* ----
   HOME PAGE — Sticky Nav + Services Carousel + Live Clock (index.html only)
   ---- */
(function () {
  const svcTrack = document.getElementById('svcTrack');
  if (!svcTrack) return; // Exit if not on index.html

  /* ── Sticky nav scroll helper ── */
  window.stickyScrollTo = function (id) {
    const el = document.getElementById(id);
    const nav = document.querySelector('nav');
    const navH = nav ? nav.offsetHeight : 60;
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  /* ── Services Carousel ── */
  const viewport    = document.getElementById('svcViewport');
  const leftBtn     = document.getElementById('svcLeft');
  const rightBtn    = document.getElementById('svcRight');
  const dotsCont    = document.getElementById('svcDots');
  const cards       = Array.from(svcTrack.querySelectorAll('.card-highlight'));
  const TOTAL       = cards.length; // 8
  const GAP         = 24;           // matches CSS gap: 1.5rem

  let currentPage = 0;

  function getVisCount() {
    return window.innerWidth >= 768 ? 3 : 1;
  }

  function getTotalPages() {
    return Math.ceil(TOTAL / getVisCount());
  }

  // Size each card to fit exactly N cards in the viewport
  function setCardWidths() {
    const vis = getVisCount();
    const vw  = viewport.offsetWidth;
    const w   = Math.floor((vw - GAP * (vis - 1)) / vis);
    cards.forEach(c => {
      c.style.width     = w + 'px';
      c.style.flexBasis = w + 'px';
    });
  }

  // Build dot buttons
  function buildDots() {
    dotsCont.innerHTML = '';
    const n = getTotalPages();
    for (let i = 0; i < n; i++) {
      const btn = document.createElement('button');
      btn.className = 'svc-dot' + (i === currentPage ? ' active' : '');
      btn.setAttribute('aria-label', 'Go to page ' + (i + 1));
      btn.addEventListener('click', () => goTo(i));
      dotsCont.appendChild(btn);
    }
  }

  function updateDots() {
    dotsCont.querySelectorAll('.svc-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentPage);
    });
  }

  // Navigate to a page (loops around)
  function goTo(page) {
    const totalPages = getTotalPages();
    currentPage = ((page % totalPages) + totalPages) % totalPages;
    setCardWidths();
    const vis    = getVisCount();
    const cardW  = cards[0].offsetWidth;
    const offset = currentPage * vis * (cardW + GAP);
    svcTrack.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  leftBtn.addEventListener('click',  () => goTo(currentPage - 1));
  rightBtn.addEventListener('click', () => goTo(currentPage + 1));

  // Keyboard accessibility
  document.addEventListener('keydown', function (e) {
    if (!viewport) return;
    if (e.key === 'ArrowRight') goTo(currentPage + 1);
    if (e.key === 'ArrowLeft')  goTo(currentPage - 1);
  });

  // Init carousel
  setCardWidths();
  buildDots();
  goTo(0);

  // Recalculate on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      currentPage = 0;
      setCardWidths();
      buildDots();
      goTo(0);
    }, 200);
  });

  /* ── Singapore Live Clock ── */
  const sgTimeEl = document.getElementById('sgTime');
  if (sgTimeEl) {
    function tick() {
      sgTimeEl.textContent = new Intl.DateTimeFormat('en-SG', {
        timeZone:  'Asia/Singapore',
        hour:      '2-digit',
        minute:    '2-digit',
        second:    '2-digit',
        hour12:    true
      }).format(new Date());
    }
    tick();
    setInterval(tick, 1000);
  }

})();
