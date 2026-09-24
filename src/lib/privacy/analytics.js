export const CONSENT_COOKIE = 'pm_analytics_consent';
export const ANALYTICS_ID = 'G-GLBP63XJDH';
const allowedHosts = new Set([
  'posthumanmusic.eu', 'www.posthumanmusic.eu',
  'posthumanmusic.netlify.app', 'posthumanmusic2.netlify.app',
]);

export function readConsent(cookie = '') {
  const value = cookie.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(CONSENT_COOKIE + '='))?.slice(CONSENT_COOKIE.length + 1);
  return value === 'accepted' || value === 'declined' ? value : null;
}

export function consentCookie(value, secure = true) {
  return `${CONSENT_COOKIE}=${value}; Max-Age=31536000; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}

export function clearAnalyticsCookies(doc, hostname) {
  const names = doc.cookie.split(';').map((cookie) => cookie.trim().split('=')[0])
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  const domains = hostname.split('.');
  for (const name of names) {
    doc.cookie = `${name}=; Max-Age=0; Path=/`;
    for (let index = 0; index < domains.length - 1; index += 1) {
      doc.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domains.slice(index).join('.')}`;
    }
  }
}

// No third-party script or request is made before an explicit analytics choice.
// The old generic preference cookie is deliberately not treated as consent.
export function syncAnalytics(consent, win = window, doc = document) {
  const enabled = consent === 'accepted' && allowedHosts.has(win.location.hostname.toLowerCase());
  win[`ga-disable-${ANALYTICS_ID}`] = !enabled;
  if (!enabled) {
    clearAnalyticsCookies(doc, win.location.hostname);
    return;
  }
  if (doc.getElementById('posthuman-analytics')) return;
  win.dataLayer = win.dataLayer || [];
  win.gtag = function () { win.dataLayer.push(arguments); };
  win.gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  win.gtag('js', new Date());
  win.gtag('config', ANALYTICS_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = doc.createElement('script');
  script.id = 'posthuman-analytics';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
  script.onerror = () => script.remove();
  doc.head.appendChild(script);
}
