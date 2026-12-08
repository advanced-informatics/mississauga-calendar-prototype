# Changelog

Versions of the collection calendar and waste sorter prototypes. Front end only, with fake data; designs by WIS's designer (Figma file "Mississauga Calendar Design").

## v0.7.0 (8 December 2026)

The waste sorter, a first working version from the phone concepts (Figma page "Waste sorter"). The concepts haven't been reviewed yet, so expect it to change. The calendar is unchanged, apart from the link to the sorter in the stand-in page's side menu.

- Find an item by search or by category. Search also matches other words and brands: "shoe" finds "Clothing and footwear".
- An item shows where it goes, collection rules, tips and, where it applies, a link to the drop-off locations.
- Find a recycling centre from the full list, or enter an address to see the nearest three. Each has its hours, what it takes, restrictions and charges.
- Item and recycling centre details open as full pages, the first version in the design. A panel sliding up from the bottom could open out of sight in a frame as tall as its content.
- The browser's back button works inside the frame, and going back returns to the row that was opened.
- Different from the design: distances on the nearest locations, a bin icon for Garbage (the design's house is also the Home button), choosing a suggestion opens the item, no map view (not drawn yet), and typing errors corrected.
- Blue box items are found by search only, as the design has no category for them.
- Sample content: 27 items with placeholder wording, emoji in place of photos, the same sample details for every recycling centre, and approximate distances.
- Only the phone layout is drawn, so wider frames keep one column.
- Automated accessibility checks (WCAG A and AA) run on every sorter screen.

## v0.6.0 (26 November 2026)

Holidays, as a mock to show the idea. It will be updated once the designer has drawn how holidays look.

- Holidays are marked in the calendar view, with the holiday's name in its day.
- A collection moved by a holiday shows on its new day, with "Moved from" the usual day and the holiday's name, in the list, the calendar view, the calendar file and the printed list.
- The holidays and the rule are illustrative, not the City's: Ontario's public holidays and the Civic Holiday, and a weekday holiday moves that day's collections and the rest of the week's one day later, so a Friday collection moves to Saturday.

## v0.5.1 (10 November 2026)

Wording from the phone layout (Figma 154:53, changed 30 Oct).

- The waste type is "Garbage", not "General waste".
- Search: the label is "Type in your home address:" and the placeholder "e.g. 300 City Centre Drive".
- Waste descriptions: the designer's wording for garbage (curb by 7 a.m., bags no more than 20 kg), recycling and organics. Still placeholders until the City supplies its own.

## v0.5.0 (30 October 2026)

Changes from the calendar touch point with the City (29 Oct), from the design update of the same day (Figma 154:53, 176:2079, 204:2412).

- "Upcoming collection" is a heading above the card, like "Future collections".
- Selected address: the label sits above a field that looks like the search field, with the X to clear it, at every width.
- Addresses show as "street, Mississauga", with no postal code, in the suggestions too.
- Addresses with no City collection still appear in the search. Selecting one shows "No upcoming collections for the selected address", the reason and a "Find out more" link; the reminder and calendar buttons are hidden. Test addresses: 3115 Argentia Road (business), 4090 Confederation Parkway (condo), 6900 Airport Road (new development). The reason wording is a placeholder until the City supplies its own.
- Get calendar: a choice of Google Calendar, iCal or Microsoft Outlook, and Print calendar. In the prototype each application option downloads the same calendar file. Print gives the next twelve months as a list by month.
- The new states follow the phone design at every width until the wider designs are drawn.

## v0.4.2 (29 October 2026)

- Demo page: in the 75% layout the side menu is on the right, as on the City's site (City, 29 Oct). The calendar comes first in the page.

## v0.4.1 (29 October 2026)

- Demo page: the 75% layout applies from 769px up, where the side menu appears. Below 769px the frame is full width. The host page sets the frame's width; the calendar fills whatever it is given.

## v0.4.0 (29 October 2026)

The desktop layout (Figma 204:2412, 27 to 28 Oct).

- Future collections has a list and calendar toggle beside its heading.
- Calendar view: a month grid, Monday first, with each collection day's waste types; days from the next and previous month are greyed. On phones the days show coloured dots only.
- Selecting a waste type in the grid opens a short description with "Find out more"; Escape or the X closes it.

## v0.3.1 (27 October 2026)

- Test addresses use real Mississauga street names (Queen Street South, Lakeshore Road East, Mississauga Road, Airport Road) with made-up house numbers and postal codes. Collection days and waste descriptions are still placeholders until we have the City's wording.

## v0.3.0 (27 October 2026)

The mobile layout update (Figma 154:53, 26 Oct) and the new tablet and desktop layouts (Figma 176:2079).

- Tablet and desktop: "Selected address" and the address on one line, the X right beside them.
- Desktop (frame 993px and wider): the reminder and calendar buttons show their labels, "Get reminder" and "Get calendar".
- Reminder form errors: a summary at the top ("Please provide valid information") linking to each field to fix, an error under each field, and invalid fields outlined in red.
- Focus mode: fields show a clear blue ring when focused, by keyboard or click.
- Sign-up confirmation with a tick icon.
- Address suggestions include the postal code.
- Release notes page, linked from the top bar and the footer.

## v0.2.0 (26 October 2026)

The City's feedback of 23 October, from the post-feedback design (Figma 154:53).

- An X clears the selected address and returns to the search, in place of the pencil.
- Reminder and calendar are icon buttons with accessible labels, under the address and right-aligned.
- A "Future collections" heading above the month navigation.
- Twelve months ahead; the month list scrolls, and the calendar download covers the same months.
- Phone call reminders removed: email and SMS only.
- Test address "300 City Centre Drive" added.
- The demo page shows the version in its footer.

## v0.1.0 (22 October 2026)

First prototype, from Version 2.0 of the design (Figma 135:4837).

- Address search with suggestions and a not-found message.
- Upcoming collection first, then the month's collections, one expand control per collection.
- Month navigation with a month picker; empty states for no collections.
- Reminder sign-up form (nothing sent or stored) and an .ics calendar download.
- The City's breakpoints and type scale, sized by the frame's width; the frame reports its height so the host page can size the iframe.
- A stand-in host page with a full-width or 75% switch and a breakpoint readout.
