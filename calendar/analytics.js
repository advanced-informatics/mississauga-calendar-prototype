// Usage events, for a proof of concept of what the City could measure. The calendar calls track() at each step;
// this file decides where the events go, so moving from GA4 to the City's Siteimprove changes only this file.
// Off until ga4 has a measurement ID (G-...). Never sent: the address, what was typed, or contact details.
(function () {
  var config = window.CALENDAR_ANALYTICS || { ga4: '' };
  window.track = function () {};
  if (!config.ga4) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  // No cookies and no advertising features. Without a cookie each load counts as a new user, so read events and not users.
  window.gtag('config', config.ga4, { client_storage: 'none', allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.ga4);
  document.head.appendChild(s);

  window.track = function (name, details) { window.gtag('event', name, details || {}); };
  document.getElementById('analytics-note').hidden = false;
})();
