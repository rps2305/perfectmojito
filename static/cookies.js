(function() {
  const productionHosts = new Set(['perfect-mojito.nl', 'www.perfect-mojito.nl']);
  const banner = document.getElementById('cookie-banner');
  const acceptButton = document.getElementById('cookie-accept');
  const declineButton = document.getElementById('cookie-decline');
  const storageKey = 'perfect-mojito-cookie-consent';
  let matomoLoaded = false;

  function safeGetConsent() {
    try {
      return window.localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function safeSetConsent(value) {
    try {
      window.localStorage.setItem(storageKey, value);
    } catch (error) {
      // Storage can be blocked; keep the banner functional without failing.
    }
  }

  function hideBanner() {
    if (banner) {
      banner.hidden = true;
    }
  }

  function loadMatomo() {
    if (matomoLoaded || !productionHosts.has(window.location.hostname)) {
      return;
    }

    const _paq = window._paq = window._paq || [];
    _paq.push(['trackPageView']);
    _paq.push(['enableLinkTracking']);
    _paq.push(['setTrackerUrl', 'https://matomo.puntuale.nl/matomo.php']);
    _paq.push(['setSiteId', '4']);

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://matomo.puntuale.nl/matomo.js';
    document.head.appendChild(script);
    matomoLoaded = true;
  }

  function acceptConsent() {
    safeSetConsent('accepted');
    hideBanner();
    loadMatomo();
  }

  function declineConsent() {
    safeSetConsent('declined');
    hideBanner();
  }

  const consent = safeGetConsent();
  if (consent === 'accepted') {
    hideBanner();
    loadMatomo();
  } else if (consent === 'declined') {
    hideBanner();
  }

  acceptButton?.addEventListener('click', acceptConsent);
  declineButton?.addEventListener('click', declineConsent);
})();
