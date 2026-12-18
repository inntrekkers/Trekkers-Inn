/* ============================================================
   SITE CONFIG — the one file to edit
   ============================================================ */
window.TREKKERS_CONFIG = {
  // ⚠️ REPLACE THIS with your real GA4 Measurement ID (GA4 > Admin > Data Streams).
  // Leave as-is to disable analytics (logs a warning but does nothing).
  gaId: 'G-DJF2LRBD3W',

  // Contact (used by main.js if you want dynamic values later)
  whatsapp: '254722830135',
  phone:    '+254768750970'
};

/* ---- GA4 loader (only if gaId is set and valid) ---- */
(function () {
  const cfg = window.TREKKERS_CONFIG;
  if (!cfg || !cfg.gaId) return;
  if (!/^G-[A-Z0-9]{6,}$/.test(cfg.gaId) || cfg.gaId === 'G-XXXXXXXXXX') {
    console.warn('[Trekkers] GA4 ID still placeholder — analytics disabled. Edit js/config.js.');
    return;
  }

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${cfg.gaId}`;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', cfg.gaId, { send_page_view: true });
})();