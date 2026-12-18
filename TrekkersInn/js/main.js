/* ============================================================
   TREKKERS INN — INTERACTIONS
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Sticky header shrink ---------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Footer year ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll('.reveal, .reveal-group');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* ============================================================
     LIGHTBOX
     ============================================================ */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg     = document.getElementById('lightbox-img');
    const lbLoader  = document.getElementById('lightbox-loader');
    const lbTitle   = document.getElementById('lightbox-title');
    const lbDesc    = document.getElementById('lightbox-desc');
    const lbCounter = document.getElementById('lightbox-counter');
    const btnPrev   = lightbox.querySelector('.lightbox-prev');
    const btnNext   = lightbox.querySelector('.lightbox-next');
    const btnClose  = lightbox.querySelector('.lightbox-close');

    const figureEls = Array.from(document.querySelectorAll('.gallery-feature, .gallery-item'));
    const photos = figureEls.map(el => ({
      src: el.dataset.src,
      caption: el.dataset.caption || '',
      description: el.dataset.description || '',
      el
    }));

    let currentIndex = 0;
    let idleTimer = null;
    let isAnimating = false;

    /* ---------- Preload cache ---------- */
    const preloadCache = new Map();
    function preload(src) {
      if (!src || preloadCache.has(src)) return;
      const img = new Image();
      img.src = src;
      preloadCache.set(src, img);
    }
    function preloadNeighbors(i) {
      const n = photos.length;
      preload(photos[(i + 1) % n].src);
      preload(photos[(i - 1 + n) % n].src);
    }

    /* ---------- Photo swapping ---------- */
    function updateMeta(i) {
      lbTitle.textContent = photos[i].caption;
      lbDesc.textContent = photos[i].description;
      lbCounter.textContent = `${i + 1} / ${photos.length}`;
    }

    function swapImage(src) {
      const temp = new Image();
      temp.onload = () => {
        lbImg.src = src;
        lbImg.alt = photos[currentIndex].caption;
        lbImg.classList.remove('fading');
        lbLoader.classList.remove('visible');
      };
      temp.onerror = () => {
        lbLoader.classList.remove('visible');
        lbImg.classList.remove('fading');
      };
      temp.src = src;
    }

    function showPhoto(i, animate = true) {
      if (isAnimating) return;
      currentIndex = (i + photos.length) % photos.length;
      const photo = photos[currentIndex];

      const cached = preloadCache.get(photo.src);
      const alreadyLoaded = cached && cached.complete;
      if (!alreadyLoaded) lbLoader.classList.add('visible');
      else lbLoader.classList.remove('visible');

      updateMeta(currentIndex);
      preloadNeighbors(currentIndex);

      if (animate) {
        isAnimating = true;
        lbImg.classList.add('fading');
        setTimeout(() => {
          swapImage(photo.src);
          isAnimating = false;
        }, 200);
      } else {
        swapImage(photo.src);
      }

      if (typeof gtag === 'function') {
        gtag('event', 'view_gallery_image', {
          image_caption: photo.caption,
          image_index: currentIndex + 1,
          total_images: photos.length
        });
      }

      try {
        history.replaceState(null, '', `#photo-${currentIndex + 1}`);
      } catch (e) { /* ignore */ }
    }

    /* ---------- Open / close ---------- */
    function openLightbox(index) {
      currentIndex = index;
      showPhoto(index, false);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      if (header) header.classList.add('header-hidden');
      resetIdleTimer();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.classList.remove('idle');
      document.body.classList.remove('lightbox-open');
      if (header) header.classList.remove('header-hidden');
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) { /* ignore */ }
    }

    function nextPhoto() { showPhoto(currentIndex + 1); }
    function prevPhoto() { showPhoto(currentIndex - 1); }

    function resetIdleTimer() {
      clearTimeout(idleTimer);
      lightbox.classList.remove('idle');
      idleTimer = setTimeout(() => {
        if (lightbox.classList.contains('open')) {
          lightbox.classList.add('idle');
        }
      }, 2000);
    }

    /* ---------- Wire clicks ---------- */
    figureEls.forEach((el, idx) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(idx);
      });
    });

    if (btnNext) btnNext.addEventListener('click', (e) => { e.stopPropagation(); nextPhoto(); resetIdleTimer(); });
    if (btnPrev) btnPrev.addEventListener('click', (e) => { e.stopPropagation(); prevPhoto(); resetIdleTimer(); });
    if (btnClose) btnClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    const stage = lightbox.querySelector('.lightbox-stage');
    if (stage) {
      stage.addEventListener('click', (e) => {
        if (e.target === stage) closeLightbox();
      });
    }

    /* ---------- Keyboard ---------- */
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') { nextPhoto(); resetIdleTimer(); }
      else if (e.key === 'ArrowLeft')  { prevPhoto(); resetIdleTimer(); }
    });

    lightbox.addEventListener('mousemove', resetIdleTimer);

    /* ---------- Touch gestures ---------- */
    let touchStartX = 0, touchStartY = 0, touchEndX = 0, touchEndY = 0;
    let isSwiping = false;

    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchEndX = touchStartX;
      touchEndY = touchStartY;
      isSwiping = true;
      resetIdleTimer();
    }, { passive: true });

    lightbox.addEventListener('touchmove', (e) => {
      if (!isSwiping || e.touches.length !== 1) return;
      touchEndX = e.touches[0].clientX;
      touchEndY = e.touches[0].clientY;
      const dx = touchEndX - touchStartX;
      const dy = touchEndY - touchStartY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });

    lightbox.addEventListener('touchend', () => {
      if (!isSwiping) return;
      isSwiping = false;
      const dx = touchEndX - touchStartX;
      const dy = touchEndY - touchStartY;
      const minSwipeX = 50;
      const minSwipeY = 90;
      if (Math.abs(dx) > minSwipeX && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) nextPhoto();
        else prevPhoto();
      } else if (dy > minSwipeY && Math.abs(dy) > Math.abs(dx)) {
        closeLightbox();
      }
    });

    /* ---------- Deep-link / history ---------- */
    const hashMatch = window.location.hash.match(/^#photo-(\d+)$/);
    if (hashMatch) {
      const idx = parseInt(hashMatch[1], 10) - 1;
      if (idx >= 0 && idx < photos.length) {
        setTimeout(() => openLightbox(idx), 120);
      }
    }

    window.addEventListener('popstate', () => {
      if (!lightbox.classList.contains('open')) return;
      const h = window.location.hash;
      if (!h || !h.startsWith('#photo-')) closeLightbox();
    });
  }

  /* ============================================================
     WhatsApp booking form
     ============================================================ */
  const waForm = document.getElementById('whatsapp-form');
  if (waForm) {
    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name     = document.getElementById('wa-name').value.trim();
      const room     = document.getElementById('wa-room').value;
      const checkin  = document.getElementById('wa-checkin').value;
      const checkout = document.getElementById('wa-checkout').value;
      const guests   = document.getElementById('wa-guests').value;
      const message  = document.getElementById('wa-message').value.trim();

      const lines = [
        "Hello Trekkers Inn! I'd like to book a room.", "",
        `Name: ${name}`,
        `Room: ${room}`
      ];
      if (checkin)  lines.push(`Check-in: ${checkin}`);
      if (checkout) lines.push(`Check-out: ${checkout}`);
      lines.push(`Guests: ${guests}`);
      if (message)  lines.push(`Message: ${message}`);
      lines.push("", "Thank you!");

      const text = encodeURIComponent(lines.join('\n'));

      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_booking_initiated', { room_type: room, guests });
      }
      window.open(`https://wa.me/254722830135?text=${text}`, '_blank', 'noopener');
    });
  }

  /* ---------- GA4 click tracking ---------- */
  document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
    link.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
          page_location: window.location.pathname,
          link_text: link.textContent.trim()
        });
      }
    });
  });
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'phone_call_click', { page_location: window.location.pathname });
      }
    });
  });

  /* ---------- Floating WhatsApp button ---------- */
  (function createWhatsAppFloat() {
    if (document.querySelector('.wa-float')) return;

    const wa = document.createElement('a');
    wa.className = 'wa-float';
    wa.href = 'https://wa.me/254722830135?text=' +
              encodeURIComponent("Hello Trekkers Inn, I'd like to book a room.");
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.setAttribute('aria-label', 'Chat on WhatsApp');
    wa.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.52 3.48A11.87 11.87 0 0 0 12.05 0C5.5 0 .2 5.3.2 11.85a11.78 11.78 0 0 0 1.62 5.92L.06 24l6.37-1.67a11.87 11.87 0 0 0 5.62 1.43h.01c6.55 0 11.86-5.3 11.86-11.85 0-3.17-1.23-6.15-3.4-8.43zM12.06 21.8h-.01a9.9 9.9 0 0 1-5.05-1.39l-.36-.21-3.78.99 1.01-3.69-.24-.38a9.86 9.86 0 0 1-1.5-5.27c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.45-4.43 9.94-9.82 9.94zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.03 1-1.03 2.45 0 1.44 1.06 2.84 1.21 3.04.15.2 2.09 3.19 5.07 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z"/>
      </svg>
    `;
    document.body.appendChild(wa);
    /* GA4 tracking handled by the generic wa.me listener above */
  })();

});