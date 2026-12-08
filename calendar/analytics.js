// Usage events, for a proof of concept of what the City could measure. The calendar calls track() at each step;
// this file decides where the events go, so moving from GA4 to the City's Siteimprove changes only this file.
// On only on our own published prototype: not from disk, and not when another site embeds the calendar. Never sent: the address, what was typed, or contact details.
(function () {
  function onOurPage() {
    if (location.hostname !== 'advanced-informatics.github.io') return false;
    try { return window.top.location.hostname === location.hostname; } catch (e) { return false; } // another site's page
  }
  var config = window.CALENDAR_ANALYTICS || { ga4: onOurPage() ? 'G-GM4YPBL5K5' : '' }; // GA4 property "Mississauga calendar prototype"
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
