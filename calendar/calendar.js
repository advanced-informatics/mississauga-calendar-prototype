// Calendar prototype: search, upcoming collection, month switching, expandable cards, empty states,
// reminder sign-up with validation (nothing is sent), and a calendar download or print.
// Plain script (no modules) so it runs from disk.
(function () {
  var data = window.CALENDAR_DATA;
  var el = function (id) { return document.getElementById(id); };
  var views = { search: el('search'), result: el('result'), reminder: el('reminder'), calendar: el('calendar-panel') };
  var input = el('address'), list = el('suggestions'), notFound = el('not-found');
  var state = { address: null, months: [], monthIndex: 0, upcoming: null, view: 'list' };

  // --- Tell the host page our height, so it can size the iframe (no inner scrollbar). ---
  function reportHeight() {
    var cal = el('cal');
    var bottom = cal.offsetTop + cal.offsetHeight;
    var menu = el('month-list');
    if (!menu.hidden) bottom = Math.max(bottom, menu.getBoundingClientRect().bottom + window.scrollY + 8);
    var pop = document.querySelector('.popover');
    if (pop) bottom = Math.max(bottom, pop.getBoundingClientRect().bottom + window.scrollY + 8);
    window.parent.postMessage({ type: 'calendar-height', height: bottom }, '*');
  }
  if ('ResizeObserver' in window) new ResizeObserver(reportHeight).observe(el('cal'));
  window.addEventListener('load', reportHeight);

  // One polite live region for every change a screen reader should hear (City accessibility review, 9 Dec).
  // Cleared first and filled a moment later, so the same words twice are still read out.
  var announcer = el('announcer'), announceTimer = null;
  function announce(text) {
    announcer.textContent = '';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { announcer.textContent = text; }, 100);
  }

  function show(name, focusEl) {
    Object.keys(views).forEach(function (k) { views[k].hidden = (k !== name); });
    if (focusEl) focusEl.focus();
    reportHeight();
  }

  // --- Schedule rules: weekly organics, garbage and recycling on alternate weeks. ---
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function weekIndex(date) {
    var epoch = Date.UTC(2026, 0, 5); // a Monday
    var day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.floor((day - epoch) / (7 * 86400000));
  }
  // Holidays (mock): a weekday holiday moves that day's collections and the rest of the week's one day later.
  var holidays = {};
  (data.holidays || []).forEach(function (h) {
    var p = h.date.split('-');
    holidays[new Date(+p[0], +p[1] - 1, +p[2]).toDateString()] = h.name;
  });
  function holidayOn(d) { return holidays[d.toDateString()] || null; }
  function holidayEarlierInWeek(d) {
    var back = (d.getDay() + 6) % 7; // days since Monday
    // Nearest first: in a week with two holidays (Boxing Day and New Year's Day), the later one is the reason.
    for (var i = 0; i <= back; i++) {
      var h = new Date(d);
      h.setDate(h.getDate() - i);
      if (holidayOn(h)) return holidayOn(h);
    }
    return null;
  }
  function collectionsFor(address, from, to) {
    var out = [];
    if (address.weekday === null) return out;
    var first = dayStart(from), d = new Date(first);
    d.setDate(d.getDate() - 1); // a collection moved forward from the day before can land in range
    while (d <= to) {
      if (d.getDay() === address.weekday) {
        var alt = (weekIndex(d) % 2 === address.recyclingWeek) ? 'recycling' : 'garbage';
        var item = { date: new Date(d), types: [alt, 'organics'] };
        var holiday = holidayEarlierInWeek(d);
        if (holiday) {
          item.movedFrom = new Date(d);
          item.holiday = holiday;
          item.date.setDate(item.date.getDate() + 1);
        }
        if (item.date >= first && item.date <= to) out.push(item);
      }
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  var infoIcon = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8.5"/><path d="M9 4.8v5M9 12.6v.4"/></svg>';
  // On a card or in the calendar view's pop-up: the words, with an info icon and the usual day in bold (Figma 236:2678).
  function movedText(item) { return 'Collection moved from ' + dateFmt.format(item.movedFrom) + ' (' + item.holiday + ')'; }
  function movedLine(item) {
    var line = make('span', 'card__note');
    line.innerHTML = infoIcon;
    var text = make('span', '', 'Collection moved from ');
    text.appendChild(make('strong', '', dateFmt.format(item.movedFrom)));
    text.appendChild(document.createTextNode(' (' + item.holiday + ')'));
    line.appendChild(text);
    return line;
  }
  function lastDay() {
    var last = state.months[state.months.length - 1];
    return new Date(last.getFullYear(), last.getMonth() + 1, 0);
  }

  // --- Rendering helpers ---
  var dateFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
  var monthFmt = new Intl.DateTimeFormat('en-CA', { month: 'long', year: 'numeric' });
  var uid = 0;

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function dot(key) {
    var d = make('span', 'dot');
    d.style.background = data.wasteTypes[key].colour;
    d.setAttribute('aria-hidden', 'true');
    return d;
  }
  // Inside the card's button, so spans rather than a list: a button may only hold phrasing content.
  function typesList(types) {
    var box = make('span', 'types');
    types.forEach(function (key) {
      var row = make('span');
      row.appendChild(dot(key));
      row.appendChild(document.createTextNode(data.wasteTypes[key].label));
      box.appendChild(row);
    });
    return box;
  }
  function typeNames(types) {
    var n = types.map(function (k) { return data.wasteTypes[k].label; });
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0];
  }
  // What a screen reader says for a card: "Friday, October 30: Garbage and Organics", not the words run together.
  function cardName(item) {
    return dateFmt.format(item.date) + ': ' + typeNames(item.types) + (item.holiday ? '. ' + movedText(item) : '');
  }
  function details(types, date) {
    var div = make('div', 'details');
    types.forEach(function (key) {
      var t = data.wasteTypes[key];
      var item = make('div', 'detail');
      var name = make('div', 'detail__name');
      name.appendChild(dot(key));
      name.appendChild(document.createTextNode(t.label));
      item.appendChild(name);
      item.appendChild(make('p', '', t.description));
      var a = make('a', '', 'Find out more');
      a.href = t.link;
      a.setAttribute('aria-label', 'Find out more about ' + t.label.toLowerCase() + ', collected ' + dateFmt.format(date));
      item.appendChild(a);
      div.appendChild(item);
    });
    return div;
  }
  // One expand control per card, as agreed with the City on 22 October.
  function card(item, isNext) {
    var wrap = make('div', 'card' + (isNext ? ' card--next' : ''));
    var id = 'card-details-' + (++uid);
    var toggle = make('button', 'card__toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', id);
    toggle.setAttribute('aria-label', cardName(item));
    var body = make('span');
    body.appendChild(make('span', 'card__date', dateFmt.format(item.date)));
    var summary = typesList(item.types);
    body.appendChild(summary);
    if (item.holiday) body.appendChild(movedLine(item));
    toggle.appendChild(body);
    toggle.insertAdjacentHTML('beforeend', '<svg class="card__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
    var more = details(item.types, item.date);
    more.id = id;
    more.hidden = true;
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      more.hidden = open;
      summary.hidden = !open;
      reportHeight();
    });
    wrap.appendChild(toggle);
    wrap.appendChild(more);
    return wrap;
  }
  function message(text) { return make('p', 'message', text); }
  // "Upcoming collection" is a heading above the card, like "Future collections" (City, 29 Oct; Figma 154:53).
  function upcomingSection(item) {
    var frag = document.createDocumentFragment();
    frag.appendChild(make('h2', 'section-title section-title--first', 'Upcoming collection'));
    frag.appendChild(card(item, true));
    return frag;
  }
  // An address the City doesn't collect from: say so, and why (Figma 154:53, frame 208:3129).
  function noService(address) {
    var box = make('div', 'no-service');
    var status = make('p', 'status');
    status.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
    status.appendChild(make('span', '', 'No upcoming collections for the selected address'));
    box.appendChild(status);
    var reason = address.noService && data.noServiceReasons[address.noService];
    if (reason) {
      box.appendChild(make('p', 'no-service__text', reason.text));
      var a = make('a', 'more-link', 'Find out more');
      a.href = reason.link;
      a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
      box.appendChild(a);
    }
    return box;
  }

  // --- Schedule view ---
  function showAddress(address) {
    var today = dayStart(new Date());
    state.address = address;
    state.months = [];
    for (var i = 0; i <= data.monthsAhead; i++) state.months.push(new Date(today.getFullYear(), today.getMonth() + i, 1));
    state.monthIndex = 0;
    var all = collectionsFor(address, today, lastDay());
    state.upcoming = all[0] || null;

    el('selected-address').textContent = address.label;
    var up = el('upcoming');
    up.innerHTML = '';
    up.appendChild(state.upcoming ? upcomingSection(state.upcoming) : noService(address));
    document.querySelector('.actions').hidden = !state.upcoming;
    el('future-head').hidden = !state.upcoming;
    el('month-nav').hidden = !state.upcoming;
    el('month-collections').hidden = !state.upcoming;
    if (state.upcoming) renderMonth();
    show('result', el('change-address'));
    if (state.upcoming) announce('Collection schedule for ' + address.label + '. Next collection: ' + cardName(state.upcoming) + '.');
    else {
      var reason = address.noService && data.noServiceReasons[address.noService];
      announce('No upcoming collections for the selected address.' + (reason ? ' ' + reason.text : ''));
    }
    window.track(state.upcoming ? 'schedule_shown' : 'not_serviced', { area: address.area });
  }

  function renderMonth(say) {
    var m = state.months[state.monthIndex];
    var monthEnd = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    var from = m;
    if (state.monthIndex === 0) { from = new Date(state.upcoming.date); from.setDate(from.getDate() + 1); }
    var items = collectionsFor(state.address, from, monthEnd);

    el('month-btn').innerHTML = monthFmt.format(m) +
      ' <svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;vertical-align:-2px;fill:none;stroke:currentColor;stroke-width:2"><path d="M6 9l6 6 6-6"/></svg>';
    el('month-btn').setAttribute('aria-label', 'Month: ' + monthFmt.format(m) + '. Choose a month');
    el('prev-month').disabled = state.monthIndex === 0;
    el('next-month').disabled = state.monthIndex === state.months.length - 1;

    var box = el('month-collections');
    box.innerHTML = '';
    if (state.view === 'calendar') box.appendChild(monthGrid(m));
    else if (items.length) items.forEach(function (c) { box.appendChild(card(c, false)); });
    else box.appendChild(message('No upcoming collections for the selected month.'));
    if (say) announce(monthFmt.format(m) + ': ' + (items.length ? items.length + (items.length === 1 ? ' collection' : ' collections') : 'no collections'));
    reportHeight();
  }

  // --- Calendar view: month grid, Monday first, with the next month's days greyed (Figma 204:2412) ---
  var dayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  var longDayFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
  // On a day a collection moved to, the icon opens the same message as the list view.
  function movedButton(item) {
    var b = make('button', 'grid__moved');
    b.type = 'button';
    b.setAttribute('aria-label', 'Collection moved, ' + longDayFmt.format(item.date));
    b.innerHTML = infoIcon;
    b.addEventListener('click', function (e) { e.stopPropagation(); openPopover(b, null, item); });
    return b;
  }
  function monthGrid(m) {
    var today = dayStart(new Date());
    var start = new Date(m.getFullYear(), m.getMonth(), 1);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    var end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    end.setDate(end.getDate() + (6 - (end.getDay() + 6) % 7));
    var byDay = {};
    collectionsFor(state.address, start, end).forEach(function (c) { byDay[c.date.toDateString()] = c; });

    var grid = make('div', 'grid');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', monthFmt.format(m));
    var shownHolidays = [];
    dayNames.forEach(function (n) { grid.appendChild(make('div', 'grid__head', n)); });
    for (var d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      var cell = make('div', 'grid__cell');
      if (d.getMonth() !== m.getMonth()) cell.classList.add('is-other');
      if (d.getTime() === today.getTime()) cell.classList.add('is-today');
      // The next collection's date stands out (Figma 204:2023).
      var isNext = state.upcoming && d.toDateString() === state.upcoming.date.toDateString();
      if (isNext) cell.classList.add('is-next');
      var num = make('span', 'grid__num', String(d.getDate()));
      cell.appendChild(num);
      var holiday = holidayOn(d);
      if (holiday) {
        cell.classList.add('is-holiday');
        cell.appendChild(make('span', 'grid__holiday', holiday));
        shownHolidays.push(longDayFmt.format(d) + ': ' + holiday);
      }
      var c = byDay[d.toDateString()];
      var types = c ? c.types : [];
      if (types.length) {
        if (c.holiday) cell.appendChild(movedButton(c));
        var ul = make('ul', 'grid__types');
        var dayLabel = longDayFmt.format(d) + (c.holiday ? ', moved for ' + c.holiday : '') + (isNext ? ', next collection' : '');
        types.forEach(function (key) {
          var item = c; // c changes as the loop moves on
          var li = make('li');
          var b = make('button', 'grid__type');
          b.type = 'button';
          b.setAttribute('aria-label', data.wasteTypes[key].label + ', ' + dayLabel);
          b.appendChild(dot(key));
          b.appendChild(make('span', 'grid__label', data.wasteTypes[key].label));
          b.addEventListener('click', function (e) { e.stopPropagation(); openPopover(b, key, item); });
          li.appendChild(b);
          ul.appendChild(li);
        });
        cell.appendChild(ul);
      }
      grid.appendChild(cell);
    }
    var frag = document.createDocumentFragment();
    frag.appendChild(grid);
    // Narrow frames have no room for a holiday's name in its day, so the day has a marker and the names are listed here.
    if (shownHolidays.length) {
      var key = make('ul', 'holiday-key');
      key.setAttribute('aria-label', 'Holidays');
      shownHolidays.forEach(function (text) { key.appendChild(make('li', '', text)); });
      frag.appendChild(key);
    }
    return frag;
  }

  // --- Popover in the calendar view: a waste type, or (no key) why the day's collection moved ---
  var popover = null, popoverFrom = null;
  function closePopover() {
    if (!popover) return;
    popover.remove();
    popover = null;
    if (popoverFrom) popoverFrom.focus();
    popoverFrom = null;
    reportHeight();
  }
  function openPopover(from, key, item) {
    closePopover();
    var t = key && data.wasteTypes[key], title = t ? t.label : longDayFmt.format(item.date);
    popover = make('div', 'popover' + (t ? '' : ' popover--note'));
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', title);
    var head = make('div', 'popover__head');
    var name = make('div', 'detail__name');
    // Why a collection moved is one compact row, with no title: the pop-up sits on its day.
    if (t) {
      name.appendChild(dot(key));
      name.appendChild(document.createTextNode(title));
    }
    head.appendChild(t ? name : movedLine(item));
    var x = make('button', 'popover__close');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.addEventListener('click', closePopover);
    head.appendChild(x);
    popover.appendChild(head);
    if (t && item.holiday) popover.appendChild(movedLine(item));
    if (t) {
      popover.appendChild(make('p', '', t.description));
      var a = make('a', '', 'Find out more');
      a.href = t.link;
      a.setAttribute('aria-label', 'Find out more about ' + t.label.toLowerCase() + ', collected ' + dateFmt.format(item.date));
      popover.appendChild(a);
    }

    var box = el('month-collections');
    box.appendChild(popover);
    var b = from.getBoundingClientRect(), r = box.getBoundingClientRect();
    var left = Math.min(b.left - r.left, r.width - popover.offsetWidth);
    popover.style.left = Math.max(0, left) + 'px';
    popover.style.top = (b.bottom - r.top + 4) + 'px';
    popoverFrom = from;
    x.focus();
    reportHeight();
  }
  document.addEventListener('click', function (e) {
    if (popover && !e.target.closest('.popover')) closePopover();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePopover(); });

  function setView(v) {
    state.view = v;
    el('view-list').setAttribute('aria-pressed', String(v === 'list'));
    el('view-calendar').setAttribute('aria-pressed', String(v === 'calendar'));
    closePopover();
    renderMonth();
  }
  el('view-list').addEventListener('click', function () { setView('list'); });
  el('view-calendar').addEventListener('click', function () { setView('calendar'); });
  function setMonth(i) {
    state.monthIndex = Math.max(0, Math.min(state.months.length - 1, i));
    closeMonthList();
    renderMonth(true);
  }
  el('prev-month').addEventListener('click', function () { setMonth(state.monthIndex - 1); });
  el('next-month').addEventListener('click', function () { setMonth(state.monthIndex + 1); });

  // --- Month picker: a button that opens a listbox (City accessibility review, 9 Dec) ---
  // Focus moves to the list; the arrow keys move the active month, which the screen reader reads with
  // its selected state (aria-activedescendant); Enter or a click chooses it and focus returns to the button.
  var monthActive = 0;
  function setMonthActive(i) {
    var ul = el('month-list'), opts = ul.querySelectorAll('[role="option"]');
    monthActive = Math.max(0, Math.min(opts.length - 1, i));
    opts.forEach(function (o, k) { o.classList.toggle('is-active', k === monthActive); });
    ul.setAttribute('aria-activedescendant', opts[monthActive].id);
    opts[monthActive].scrollIntoView({ block: 'nearest' });
  }
  function openMonthList() {
    var ul = el('month-list');
    ul.innerHTML = '';
    state.months.forEach(function (m, i) {
      var li = make('li');
      li.id = 'month-opt-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === state.monthIndex));
      li.appendChild(document.createTextNode(monthFmt.format(m)));
      var r = make('span', 'radio');
      r.setAttribute('aria-hidden', 'true');
      li.appendChild(r);
      li.addEventListener('click', function () { setMonth(i); el('month-btn').focus(); });
      ul.appendChild(li);
    });
    ul.hidden = false;
    el('month-btn').setAttribute('aria-expanded', 'true');
    ul.focus();
    setMonthActive(state.monthIndex);
    reportHeight();
  }
  function closeMonthList() {
    el('month-list').hidden = true;
    el('month-list').removeAttribute('aria-activedescendant');
    el('month-btn').setAttribute('aria-expanded', 'false');
    reportHeight();
  }
  el('month-btn').addEventListener('click', function () {
    if (el('month-list').hidden) openMonthList(); else closeMonthList();
  });
  el('month-list').addEventListener('keydown', function (e) {
    var last = state.months.length - 1;
    if (e.key === 'ArrowDown') setMonthActive(monthActive + 1);
    else if (e.key === 'ArrowUp') setMonthActive(monthActive - 1);
    else if (e.key === 'Home') setMonthActive(0);
    else if (e.key === 'End') setMonthActive(last);
    else if (e.key === 'Enter' || e.key === ' ') { setMonth(monthActive); el('month-btn').focus(); }
    else if (e.key === 'Tab') { closeMonthList(); return; }
    else return;
    e.preventDefault();
  });
  document.addEventListener('click', function (e) {
    if (!el('month-list').hidden && !e.target.closest('.month-picker')) closeMonthList();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el('month-list').hidden) { closeMonthList(); el('month-btn').focus(); }
  });

  // --- Search with suggestions ---
  function matches(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    return data.addresses.filter(function (a) { return a.label.toLowerCase().indexOf(q) !== -1; });
  }
  // Suggestions follow the combobox pattern: focus stays in the field, the arrow keys move the active
  // suggestion (aria-activedescendant), Enter chooses it, Escape closes the list (City accessibility review, 9 Dec).
  var suggestActive = -1, suggestFound = [];
  function setSuggestActive(i) {
    var opts = list.querySelectorAll('[role="option"]');
    suggestActive = i;
    opts.forEach(function (o, k) { o.setAttribute('aria-selected', String(k === i)); });
    if (i >= 0) { input.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  }
  function closeSuggestions() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setSuggestActive(-1);
    reportHeight();
  }
  function renderSuggestions() {
    var found = matches(input.value);
    suggestFound = found;
    list.innerHTML = '';
    notFound.hidden = true;
    found.forEach(function (a, i) {
      var li = make('li', '', a.label);
      li.id = 'suggestion-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.addEventListener('click', function () { showAddress(a); });
      list.appendChild(li);
    });
    list.hidden = !found.length;
    input.setAttribute('aria-expanded', String(found.length > 0));
    setSuggestActive(-1);
    if (found.length) announce(found.length + (found.length === 1 ? ' address' : ' addresses') + ' found. Use the up and down arrow keys to choose.');
    else if (input.value.trim().length >= 2) announce('No addresses found.');
    reportHeight();
  }
  input.addEventListener('keydown', function (e) {
    var n = suggestFound.length, open = !list.hidden;
    if (e.key === 'ArrowDown' && n) {
      if (!open) { list.hidden = false; input.setAttribute('aria-expanded', 'true'); }
      setSuggestActive(suggestActive < n - 1 ? suggestActive + 1 : 0);
    } else if (e.key === 'ArrowUp' && open && n) {
      setSuggestActive(suggestActive > 0 ? suggestActive - 1 : n - 1);
    } else if (e.key === 'Enter' && open && suggestActive >= 0) {
      showAddress(suggestFound[suggestActive]);
    } else if (e.key === 'Escape' && open) {
      closeSuggestions();
    } else return;
    e.preventDefault();
  });
  input.addEventListener('input', renderSuggestions);
  views.search.addEventListener('submit', function (e) {
    e.preventDefault();
    var found = matches(input.value);
    if (found.length === 1) showAddress(found[0]);
    else if (!found.length) { list.hidden = true; notFound.hidden = false; reportHeight(); window.track('address_not_found'); }
    else renderSuggestions();
  });
  el('change-address').addEventListener('click', function () {
    input.value = '';
    list.hidden = true;
    notFound.hidden = true;
    show('search', input);
  });

  // --- Reminder sign-up (prototype: nothing is sent or stored) ---
  var channels = [
    { key: 'email', label: 'By email',      field: 'Email address', type: 'email', placeholder: 'address@example.com' },
    { key: 'sms',   label: 'By SMS',        field: 'Mobile number', type: 'tel',   placeholder: 'XXX-XXX-XXXX' }
  ];
  function timeOptions() {
    var out = [];
    for (var h = 7; h <= 20; h++) out.push((h < 10 ? '0' : '') + h + ':00');
    return out;
  }
  function select(id, label, options, value) {
    var s = make('select', 'field-select');
    s.id = id;
    s.setAttribute('aria-label', label);
    options.forEach(function (o) {
      var opt = make('option', '', o);
      if (o === value) opt.selected = true;
      s.appendChild(opt);
    });
    return s;
  }
  function buildReminderForm() {
    var box = el('channels');
    box.innerHTML = '';
    channels.forEach(function (c) {
      var wrap = make('div', 'channel');
      var label = make('label');
      var cb = make('input');
      cb.type = 'checkbox';
      cb.id = 'ch-' + c.key;
      label.appendChild(cb);
      label.appendChild(document.createTextNode(c.label));
      wrap.appendChild(label);

      var fields = make('div', 'channel__fields');
      fields.hidden = true;
      var fl = make('label', 'field', c.field);
      fl.htmlFor = 'in-' + c.key;
      var inp = make('input', 'field-input');
      inp.type = c.type;
      inp.id = 'in-' + c.key;
      inp.placeholder = c.placeholder;
      inp.setAttribute('aria-describedby', 'err-' + c.key);
      var err = make('p', 'error');
      err.id = 'err-' + c.key;
      err.hidden = true;
      var tl = make('div', 'field', 'Notification time');
      var row = make('div', 'field-row');
      row.appendChild(select('when-' + c.key, c.label + ': which day', ['The day before', 'The same day'], 'The day before'));
      row.appendChild(select('time-' + c.key, c.label + ': time', timeOptions(), '11:00'));
      [fl, inp, err, tl, row].forEach(function (n) { fields.appendChild(n); });
      wrap.appendChild(fields);

      cb.addEventListener('change', function () {
        fields.hidden = !cb.checked;
        if (cb.checked) inp.focus();
        el('sign-up').disabled = !box.querySelector('input[type="checkbox"]:checked');
        reportHeight();
      });
      box.appendChild(wrap);
    });
    el('sign-up').disabled = true;
    el('error-summary').hidden = true;
    el('reminder-form').hidden = false;
    el('reminder-done').hidden = true;
  }
  function validate(c, value) {
    if (!value.trim()) return 'Enter your ' + c.field.toLowerCase() + '.';
    if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter an email address like name@example.com.';
    if (c.type === 'tel' && value.replace(/\D/g, '').length < 10) return 'Enter a 10-digit number, like 905-555-0100.';
    return '';
  }
  function showSummary(bad) {
    var box = el('error-summary'), ul = el('error-list');
    ul.innerHTML = '';
    bad.forEach(function (c) {
      var li = make('li'), a = make('a', '', c.field);
      a.href = '#in-' + c.key;
      a.addEventListener('click', function (e) { e.preventDefault(); el('in-' + c.key).focus(); });
      li.appendChild(a);
      ul.appendChild(li);
    });
    box.hidden = !bad.length;
    if (bad.length) box.focus();
  }
  el('reminder-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var chosen = [], bad = [];
    channels.forEach(function (c) {
      if (!el('ch-' + c.key).checked) return;
      var inp = el('in-' + c.key), err = el('err-' + c.key);
      var problem = validate(c, inp.value);
      err.textContent = problem;
      err.hidden = !problem;
      inp.setAttribute('aria-invalid', String(!!problem));
      if (problem) bad.push(c);
      chosen.push(c.label.replace('By ', '') + ' (' + el('when-' + c.key).value.toLowerCase() + ', ' + el('time-' + c.key).value + ')');
    });
    showSummary(bad);
    reportHeight();
    if (bad.length) return;
    el('reminder-summary').textContent = 'Reminders for ' + state.address.label + ': ' + chosen.join('; ') + '.';
    el('reminder-form').hidden = true;
    el('reminder-done').hidden = false;
    el('reminder-done').focus();
    reportHeight();
    window.track('reminder_sign_up', { channel: channels.filter(function (c) { return el('ch-' + c.key).checked; }).map(function (c) { return c.key; }).join(' and ') });
  });
  el('open-reminder').addEventListener('click', function () {
    buildReminderForm();
    show('reminder', el('reminder-back'));
  });
  el('reminder-back').addEventListener('click', function () { show('result', el('open-reminder')); });
  el('reminder-finish').addEventListener('click', function () { show('result', el('open-reminder')); });

  // --- Calendar file (.ics) for the months shown ---
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function icsDate(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function buildIcs() {
    var items = collectionsFor(state.address, dayStart(new Date()), lastDay());
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Prototype//Collection schedule//EN', 'CALSCALE:GREGORIAN',
                 'X-WR-CALNAME:Collection schedule'];
    items.forEach(function (c) {
      var next = new Date(c.date);
      next.setDate(next.getDate() + 1);
      var names = c.types.map(function (k) { return data.wasteTypes[k].label; }).join(', ');
      lines.push('BEGIN:VEVENT', 'UID:' + state.address.id + '-' + icsDate(c.date) + '@prototype.invalid', 'DTSTAMP:' + stamp,
                 'DTSTART;VALUE=DATE:' + icsDate(c.date), 'DTEND;VALUE=DATE:' + icsDate(next),
                 'SUMMARY:Collection: ' + names + (c.holiday ? ' (moved for ' + c.holiday + ')' : ''), 'LOCATION:' + state.address.label.replace(/,/g, '\\,'),
                 'TRANSP:TRANSPARENT', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  var icsUrl = null;
  el('open-calendar').addEventListener('click', function () {
    if (icsUrl) URL.revokeObjectURL(icsUrl);
    icsUrl = URL.createObjectURL(new Blob([buildIcs()], { type: 'text/calendar' }));
    Array.prototype.forEach.call(document.querySelectorAll('.ics-link'), function (a) { a.href = icsUrl; });
    show('calendar', el('calendar-back'));
  });
  Array.prototype.forEach.call(document.querySelectorAll('.ics-link'), function (a) {
    a.addEventListener('click', function () { window.track('calendar_download', { app: a.dataset.app }); });
  });
  el('calendar-back').addEventListener('click', function () { show('result', el('open-calendar')); });

  // --- Print: a wall calendar, 12 months on one landscape page ---
  // Each collection day has a letter per waste type, explained in the key, so it reads in black and white.
  var fullDayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var printedFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  var shortFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
  function letter(key) {
    var type = data.wasteTypes[key], n = make('span', 'wall__type', type.label.charAt(0));
    n.style.background = type.colour;
    return n;
  }
  function printMonth(m, byDay) {
    var month = make('section', 'wall__month');
    month.appendChild(make('h2', '', monthFmt.format(m)));
    var before = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    var table = make('table'), thead = make('thead'), tbody = make('tbody'), names = make('tr');
    fullDayNames.forEach(function (n) {
      var th = make('th', '', n.slice(0, 2));
      th.scope = 'col';
      th.abbr = n;
      names.appendChild(th);
    });
    thead.appendChild(names);
    table.appendChild(thead);
    table.appendChild(tbody);
    for (var w = 0; w < Math.ceil((before + days) / 7); w++) {
      var tr = make('tr');
      for (var i = 0; i < 7; i++) {
        var n = 1 - before + w * 7 + i, td = make('td');
        if (n < 1 || n > days) {
          td.className = 'is-other';
        } else {
          var d = new Date(m.getFullYear(), m.getMonth(), n), c = byDay[d.toDateString()];
          td.appendChild(make('div', 'wall__num', n + (c && c.holiday ? '*' : '')));
          if (holidayOn(d)) td.classList.add('is-holiday');
          if (c) {
            td.classList.add('is-collection');
            var types = make('div', 'wall__types');
            c.types.forEach(function (key) { types.appendChild(letter(key)); });
            td.appendChild(types);
          }
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    month.appendChild(table);
    return month;
  }
  function printYear() {
    var months = state.months.slice(0, 12), first = months[0], lastMonth = months[11];
    var end = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0), byDay = {};
    var collections = collectionsFor(state.address, first, end);
    collections.forEach(function (c) { byDay[c.date.toDateString()] = c; });

    var page = make('div', 'wall');
    var head = make('div', 'wall__head');
    // The City's name in text stands in for its logo.
    var brand = make('div', 'wall__brand');
    brand.appendChild(make('strong', '', 'Mississauga'));
    brand.appendChild(make('span', '', 'Waste collection calendar'));
    head.appendChild(brand);
    head.appendChild(make('h1', '', monthFmt.format(first) + ' to ' + monthFmt.format(lastMonth)));
    page.appendChild(head);

    var info = make('div', 'wall__info');
    var address = make('p', 'wall__address', 'Collection days for ');
    address.appendChild(make('strong', '', state.address.label));
    info.appendChild(address);
    var key = make('ul', 'wall__key');
    function keyItem(sample, text) {
      var li = make('li');
      li.appendChild(sample);
      li.appendChild(document.createTextNode(text));
      key.appendChild(li);
    }
    Object.keys(data.wasteTypes).forEach(function (k) { keyItem(letter(k), data.wasteTypes[k].label); });
    keyItem(make('span', 'wall__swatch'), 'Holiday');
    keyItem(make('strong', '', '*'), 'Moved collection');
    info.appendChild(key);
    page.appendChild(info);

    var grid = make('div', 'wall__months');
    months.forEach(function (m) { grid.appendChild(printMonth(m, byDay)); });
    page.appendChild(grid);

    // Every holiday in the 12 months and, where it moves this address's collection, the old and new days.
    var list = make('ul', 'wall__holidays');
    for (var d = new Date(first); d <= end; d.setDate(d.getDate() + 1)) {
      if (!holidayOn(d)) continue;
      var li = make('li');
      li.appendChild(make('strong', '', holidayOn(d) + ', ' + shortFmt.format(d).replace(/^\w+\.?,? /, '')));
      collections.forEach(function (c) {
        var gap = Math.round((c.date - d) / 86400000);
        if (c.holiday === holidayOn(d) && gap > 0 && gap < 7) {
          li.appendChild(make('span', '', shortFmt.format(c.movedFrom) + ' moves to ' + shortFmt.format(c.date)));
        }
      });
      list.appendChild(li);
    }
    page.appendChild(list);
    page.appendChild(make('p', 'wall__foot', 'Printed ' + printedFmt.format(new Date()) + '. Prototype: test data only.'));
    return page;
  }
  el('print-calendar').addEventListener('click', function () {
    var sheet = el('print-sheet');
    sheet.innerHTML = '';
    sheet.appendChild(printYear());
    window.track('calendar_print');
    window.print();
  });
})();
