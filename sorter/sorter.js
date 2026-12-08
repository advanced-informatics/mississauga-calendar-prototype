// Waste sorter prototype: find an item by search or category, or a recycling centre by address.
// Plain script (no modules) so it runs from disk. Nothing is sent or stored.
// Views are addressed after the #, so the browser's own back button works inside the iframe:
//   #/   #/items   #/items?q=pumpkin   #/category/garbage   #/item/pumpkin   #/centres   #/centres?address=a0   #/centre/fewster
(function () {
  var data = window.SORTER_DATA, addresses = window.CALENDAR_DATA.addresses;
  var root = document.getElementById('sorter');

  // --- Icons (24px line drawings) ---
  var icons = {
    back: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
    clear: '<path d="M6 6l12 12M18 6L6 18"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    rules: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', tips: '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.7.7-1 1.2-1 2H9c0-.8-.3-1.3-1-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', yes: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>', no: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    car: '<path d="M4 16v-4l2-6h12l2 6v4zM4 12h16M6 16v3M18 16v3"/>', money: '<circle cx="12" cy="12" r="9"/><path d="M15 9c-.5-1-1.5-1.5-3-1.5s-3 .7-3 2.2 1.3 2 3 2.3 3 .8 3 2.3-1.5 2.2-3 2.2-2.5-.5-3-1.5M12 6v12"/>',
    out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', recycle: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
    organics: '<path d="M4 10a8 6 0 0 1 16 0zM3 14h18M5 18h14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/>', yard: '<path d="M5 19C4 10 10 5 20 4c0 10-5 16-13 14M5 21c1-5 4-8 9-10"/>',
    garbage: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/>', centre: '<path d="M4 20V9l8-5 8 5v11zM9 20v-6h6v6"/>', special: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M10 5V3h4v2M13 9l-3 4h4l-3 4"/>'
  };
  function icon(name, cls) {
    var t = document.createElement('template');
    t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + icons[name] + '</svg>';
    return t.content.firstChild;
  }
  // make('a', { class: 'row', href: '#/' }, child, 'text', ...)
  function make(tag, attrs) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.append(arguments[i]);
    return n;
  }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function plural(n) { return n + (n === 1 ? ' result' : ' results'); }

  // --- Talking to the host page: our height, and where to scroll to after a change of view ---
  function reportHeight() {
    var bottom = root.offsetTop + root.offsetHeight, open = root.querySelector('.options:not([hidden])');
    if (open) bottom = Math.max(bottom, open.getBoundingClientRect().bottom + window.scrollY + 12);
    window.parent.postMessage({ type: 'sorter-height', height: bottom }, '*');
  }
  function scrollHost(top) {
    if (window.parent === window) window.scrollTo(0, top);
    else window.parent.postMessage({ type: 'sorter-scroll', top: top }, '*');
  }
  if ('ResizeObserver' in window) new ResizeObserver(reportHeight).observe(root);
  window.addEventListener('load', reportHeight);

  // --- Pieces shared by the views ---
  function picture(item) {
    var p = make('span', { class: 'pic', 'aria-hidden': 'true' });
    if (item.photo) p.append(make('img', { src: item.photo, alt: '' })); else p.append(item.emoji);
    return p;
  }
  function row(href, pic, name, hint) {
    return make('li', {}, make('a', { class: 'row', href: href }, pic,
      make('span', { class: 'row__text' }, make('span', { class: 'row__name' }, name), hint), icon('next', 'row__chevron')));
  }
  function hintText(text) { return make('span', { class: 'row__hint' }, text); }
  function rows(items) { var ul = make('ul', { class: 'rows' }); items.forEach(function (r) { ul.append(r); }); return ul; }
  function categoryRows() {
    return rows(data.categories.map(function (c) { return row('#/category/' + c.id, make('span', { class: 'pic' }, icon(c.icon)), c.label, hintText(c.hint)); }));
  }
  function itemRows(items) { return rows(items.map(function (i) { return row('#/item/' + i.id, picture(i), i.name); })); }
  function centreRows(list) {
    return rows(list.map(function (c) {
      var hint = make('span', {}, make('span', { class: 'row__hint' }, icon('pin'), c.address));
      if (c.km !== undefined) hint.append(make('span', { class: 'row__hint row__km' }, 'about ' + Math.max(1, Math.round(c.km)) + ' km away'));
      return row('#/centre/' + c.id, null, c.name, hint);
    }));
  }
  function sectionHead(title, extra) { return make('div', { class: 'section-head' }, make('h2', {}, title), extra); }
  function count(n) { return make('span', { class: 'count', role: 'status' }, plural(n)); }
  function topbar(title) {
    var back = make('button', { type: 'button', class: 'square', 'aria-label': 'Back' }, icon('back'));
    back.addEventListener('click', goBack);
    return make('div', { class: 'topbar' }, back, make('h1', { tabindex: '-1' }, title), make('a', { class: 'square', href: '#/', 'aria-label': 'Waste sorter home' }, icon('home')));
  }
  function panel(iconName, title, body, cls) {
    var p = make('section', { class: 'panel' + (cls ? ' ' + cls : '') }, make('h2', {}, icon(iconName), title));
    if (Array.isArray(body)) { var ul = make('ul'); body.forEach(function (t) { ul.append(make('li', {}, t)); }); p.append(ul); }
    else if (body) p.append(make('p', {}, body));
    return p;
  }
  function noMatch(text) { return make('p', { class: 'none', role: 'status' }, icon('search'), text); }
  function sampleNote() { return make('p', { class: 'sample' }, 'Prototype: sample content only. Please don\'t use it to decide where an item goes.'); }

  // --- Search box with suggestions (a combobox: arrow keys, Enter and Escape work) ---
  // opts: label, placeholder, value, find(text) -> [{ label, note }], choose(match), submit(text), clear()
  function searchBox(opts) {
    var input = make('input', { id: 'q', type: 'text', placeholder: opts.placeholder, autocomplete: 'off', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'options' });
    var list = make('ul', { id: 'options', class: 'options', role: 'listbox', 'aria-label': 'Suggestions', hidden: '' });
    var btn = make('button', { class: 'search__btn' }), found = [], active = -1;
    input.value = opts.value || '';
    function setButton(clears) {
      btn.type = clears ? 'button' : 'submit';
      btn.setAttribute('aria-label', clears ? 'Clear search' : 'Search');
      btn.replaceChildren(icon(clears ? 'clear' : 'search'));
      btn.onclick = clears ? opts.clear : null;
    }
    setButton(!!opts.value);
    function close() { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); reportHeight(); }
    function mark(i) {
      active = i;
      Array.from(list.children).forEach(function (li, n) { li.setAttribute('aria-selected', String(n === i)); });
      if (i >= 0) input.setAttribute('aria-activedescendant', 'option-' + i); else input.removeAttribute('aria-activedescendant');
    }
    function draw() {
      var text = input.value.trim();
      found = text.length < 2 ? [] : opts.find(text).slice(0, 6);
      list.replaceChildren();
      found.forEach(function (m, i) {
        var li = make('li', { id: 'option-' + i, role: 'option', 'aria-selected': 'false' });
        var at = m.label.toLowerCase().indexOf(text.toLowerCase());
        if (at < 0) li.append(m.label);
        else li.append(m.label.slice(0, at), make('strong', {}, m.label.slice(at, at + text.length)), m.label.slice(at + text.length));
        if (m.note) li.append(make('small', {}, ' (' + m.note + ')'));
        li.addEventListener('mousedown', function (e) { e.preventDefault(); });
        li.addEventListener('click', function () { opts.choose(m); });
        list.append(li);
      });
      if (!found.length) return close();
      list.hidden = false; mark(-1); input.setAttribute('aria-expanded', 'true'); reportHeight();
    }
    input.addEventListener('input', function () { setButton(false); draw(); });
    input.addEventListener('blur', close);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !list.hidden) {
        e.preventDefault();
        mark((active + (e.key === 'ArrowDown' ? 1 : -1) + found.length + (active < 0 && e.key === 'ArrowUp' ? 1 : 0)) % found.length);
      } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); opts.choose(found[active]); }
    });
    var form = make('form', { class: 'search', role: 'search' }, make('label', { for: 'q' }, opts.label), make('div', { class: 'search__row' }, input, btn), list);
    form.addEventListener('submit', function (e) { e.preventDefault(); var t = input.value.trim(); if (t) { close(); opts.submit(t); } else input.focus(); });
    return form;
  }

  // --- Items ---
  // Name matches first, then keyword and brand matches ("shoe" finds "Clothing and footwear"). A plural also tries its singular.
  function findItems(text) {
    var q = text.toLowerCase(), words = q.length > 3 && /s$/.test(q) ? [q, q.slice(0, -1)] : [q];
    function has(s) { return words.some(function (w) { return s.toLowerCase().indexOf(w) !== -1; }); }
    var byName = data.items.filter(function (i) { return has(i.name); });
    var byWord = data.items.filter(function (i) { return byName.indexOf(i) < 0 && i.keywords.some(has); });
    return byName.map(function (i) { return { item: i, label: i.name }; })
      .concat(byWord.map(function (i) { return { item: i, label: i.name, note: i.keywords.filter(has)[0] }; }));
  }
  function itemSearch(value) {
    return searchBox({
      label: 'Search by item or brand name', placeholder: 'e.g. pumpkin, battery, shoe', value: value, find: findItems,
      choose: function (m) { go('#/item/' + m.item.id); },
      submit: function (t) { go('#/items?q=' + encodeURIComponent(t)); },
      clear: function () { focusSearch = true; go('#/items'); }
    });
  }

  // --- Recycling centres ---
  function findAddresses(text) {
    var q = text.toLowerCase();
    return addresses.filter(function (a) { return a.label.toLowerCase().indexOf(q) !== -1; }).map(function (a) { return { address: a, label: a.label }; });
  }
  function kmBetween(p, c) {
    var rad = Math.PI / 180, x = (c.lng - p[1]) * rad * Math.cos((c.lat + p[0]) / 2 * rad), y = (c.lat - p[0]) * rad;
    return Math.sqrt(x * x + y * y) * 6371;
  }
  function nearest(address) {
    var p = data.positions[address.id];
    return data.centres.map(function (c) { return Object.assign({}, c, { km: kmBetween(p, c) }); })
      .sort(function (a, b) { return a.km - b.km; }).slice(0, data.nearestCount);
  }

  // --- Views: each returns its page title and fills the page ---
  var views = {
    '': function () {
      var fact = make('p', { 'aria-live': 'polite' }, data.facts[0]), dots = make('div', { class: 'dots', role: 'group', 'aria-label': 'Choose a fact' });
      data.facts.forEach(function (t, i) {
        var b = make('button', { type: 'button', 'aria-label': 'Fact ' + (i + 1) + ' of ' + data.facts.length, 'aria-pressed': String(i === 0) });
        b.addEventListener('click', function () {
          fact.textContent = t;
          Array.from(dots.children).forEach(function (d) { d.setAttribute('aria-pressed', String(d === b)); });
        });
        dots.append(b);
      });
      root.append(
        make('div', { class: 'banner' }, make('h1', { tabindex: '-1' }, 'Waste sorter'), make('p', {}, 'Find out what to do with an item or where to take it in Mississauga'),
          rows([
            row('#/items', make('span', { class: 'pic', 'aria-hidden': 'true' }, '🍎'), 'Item types', hintText('Search for an item and see the right disposal option')),
            row('#/centres', make('span', { class: 'pic', 'aria-hidden': 'true' }, '♻️'), 'Recycling centres', hintText('Find recycling centres and drop-off locations near you'))
          ])),
        sectionHead('Categories', make('a', { href: '#/items', 'aria-label': 'View all categories' }, 'View all')), categoryRows(),
        make('section', { class: 'fact' }, make('h2', {}, 'Did you know?'), fact), dots, sampleNote());
      return 'Waste sorter';
    },
    items: function (id, params) {
      var q = params.get('q');
      root.append(topbar('Item types'), itemSearch(q));
      if (q) {
        var found = findItems(q).map(function (m) { return m.item; });
        if (found.length) { root.append(sectionHead('Browse items', count(found.length)), itemRows(found)); return 'Search results'; }
        root.append(noMatch('We couldn\'t find any results for that item. Try searching with item or brand name or browse the categories below.'));
      }
      root.append(sectionHead('Categories'), categoryRows());
      return q ? 'No results' : 'Item types';
    },
    category: function (id) {
      var c = byId(data.categories, id);
      if (!c) return null;
      var items = data.items.filter(function (i) { return i.category === id; });
      root.append(topbar(c.label), itemSearch(), sectionHead('Browse items', count(items.length)), itemRows(items));
      return c.label;
    },
    item: function (id) {
      var i = byId(data.items, id);
      if (!i) return null;
      var dl = make('dl');
      i.where.forEach(function (w) { dl.append(make('dt', {}, w[0]), make('dd', {}, w[1])); });
      root.append(topbar(i.name), make('div', { class: 'answer' }, picture(i), dl), panel('rules', 'Collection rules', i.rules));
      if (i.locations) {
        var p = panel('pin', 'Locations', i.locations);
        p.append(make('a', { class: 'more', href: '#/centres' }, 'View locations', icon('next')));
        root.append(p);
      }
      if (i.recycling) {
        var r = panel('recycle', 'Recycling', data.recycling.text);
        r.append(make('a', { class: 'more', href: data.recycling.link, target: '_blank', rel: 'noopener', 'aria-label': data.recycling.label + ' (opens in a new tab)' }, data.recycling.label, icon('out')));
        root.append(r);
      }
      root.append(panel('tips', 'Tips', i.tips), sampleNote());
      return i.name;
    },
    centres: function (id, params) {
      var q = params.get('q'), a = byId(addresses, params.get('address'));
      root.append(topbar('Recycling centres'), searchBox({
        label: 'Add an address to see the nearest drop-off locations', placeholder: 'e.g. 300 City Centre Drive', value: a ? a.label : q, find: findAddresses,
        choose: function (m) { go('#/centres?address=' + m.address.id); },
        submit: function (t) { var f = findAddresses(t); go(f.length ? '#/centres?address=' + f[0].address.id : '#/centres?q=' + encodeURIComponent(t)); },
        clear: function () { focusSearch = true; go('#/centres'); }
      }));
      if (a) { var near = nearest(a); root.append(sectionHead('Nearest locations', count(near.length)), centreRows(near)); return 'Nearest locations'; }
      if (q) root.append(noMatch('This address is not found. Please review the address you have entered or check out the locations below.'));
      root.append(sectionHead('Locations'), centreRows(data.centres));
      return q ? 'Address not found' : 'Recycling centres';
    },
    centre: function (id) {
      var c = byId(data.centres, id);
      if (!c) return null;
      var map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address + ', Ontario');
      var hours = panel('clock', 'Hours of operation'), dl = make('dl', { class: 'hours' });
      c.hours.forEach(function (h) { dl.append(make('dt', {}, h[0]), make('dd', {}, h[1])); });
      hours.append(dl, make('p', {}, c.hoursNote));
      root.append(topbar(c.name),
        make('div', { class: 'place' }, make('p', {}, c.address), make('a', { class: 'square', href: map, target: '_blank', rel: 'noopener', 'aria-label': 'Open ' + c.name + ' in Google Maps (opens in a new tab)' }, icon('pin'))),
        hours, panel('yes', 'Accepted items', c.accepted, 'panel--yes'), panel('no', 'Not accepted', c.notAccepted, 'panel--no'),
        panel('car', 'Restrictions', c.restrictions), panel('money', 'Charges', c.charges), sampleNote());
      return c.name;
    }
  };

  // --- Moving between views ---
  // Each history entry remembers its position (step), which tells going back apart from opening the same view again.
  var step = 0, shown = '', focusSearch = false;
  function current() { return location.hash || '#/'; }
  function go(hash) { if (hash === current()) render(); else location.hash = hash; }
  function replaceWithHome() { history.replaceState({ step: step }, '', '#/'); arrive(false); }
  function goBack() { if (step > 0) history.back(); else replaceWithHome(); } // step 0: opened on a link straight to this view
  function render() {
    var parts = current().replace(/^#\/?/, '').split('?'), path = parts[0].split('/');
    var view = Object.prototype.hasOwnProperty.call(views, path[0]) ? views[path[0]] : null;
    root.replaceChildren();
    var title = view && view(path[1] || '', new URLSearchParams(parts[1] || ''));
    if (!title) return false;
    document.title = title === 'Waste sorter' ? title : title + ' - Waste sorter';
    shown = current();
    reportHeight();
    return true;
  }
  function arrive(wentBack) {
    var left = shown;
    if (!render()) return replaceWithHome(); // unknown link
    // Going back returns to the row that was opened; a new view starts at its heading.
    var row = wentBack && Array.from(root.querySelectorAll('a.row')).filter(function (r) { return r.getAttribute('href') === left; })[0];
    var target = row || (focusSearch && document.getElementById('q')) || root.querySelector('h1');
    focusSearch = false;
    target.focus({ preventScroll: true });
    scrollHost(row ? row.getBoundingClientRect().top + window.scrollY : 0);
  }
  window.addEventListener('hashchange', function () {
    var was = step, known = history.state && typeof history.state.step === 'number';
    step = known ? history.state.step : was + 1;
    if (!known) history.replaceState({ step: step }, '');
    arrive(step < was);
  });
  // First load, or a reload part way through. Focus stays where it is, so the host page isn't interrupted.
  if (history.state && typeof history.state.step === 'number') step = history.state.step;
  else history.replaceState({ step: 0 }, '');
  if (!render()) { history.replaceState({ step: step }, '', '#/'); render(); }
})();
