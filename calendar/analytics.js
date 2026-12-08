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

  // Google's script has no setting that stops its cookies and still reports. The calendar uses none of its own,
  // so here cookies are kept in memory and go when the page closes. Any left by v0.9.1 are removed first.
  document.cookie.split('; ').forEach(function (c) {
    if (c.indexOf('_ga') === 0) document.cookie = c.split('=')[0] + '=; path=/; domain=' + location.hostname + '; max-age=0';
  });
  var jar = {};
  Object.defineProperty(document, 'cookie', {
    get: function () { return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; '); },
    set: function (c) { var pair = c.split(';')[0], i = pair.indexOf('='); jar[pair.slice(0, i).trim()] = pair.slice(i + 1); }
  });

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  // No advertising features. Without a stored cookie each load counts as a new user, so read events and not users.
  window.gtag('config', config.ga4, { allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.ga4);
  document.head.appendChild(s);

  window.track = function (name, details) { window.gtag('event', name, details || {}); };
  document.getElementById('analytics-note').hidden = false;
})();
