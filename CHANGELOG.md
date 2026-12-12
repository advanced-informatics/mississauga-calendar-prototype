# Changelog

Versions of the collection calendar prototype. Front end only, with fake data; designs by WIS's designer (Figma file "Mississauga Calendar Design").

## v0.11.0 (12 December 2026)

- The calendar uses the City's brand fonts, loaded from mississauga.ca rather than copied in: Gotham Narrow for text and Gotham for buttons. Text and links take the City pages' colours (#2E2E2E and #00629B). Asked for by the City on 11 December.
- The fonts come in regular and medium weights only, so bold text shows in medium, as it does on the City's pages.
- The page around the calendar uses the same font.

## v0.10.1 (10 December 2026)

- The Get reminders and Get calendar buttons show their labels from tablet width up, not only on desktop. Phones keep the icons, as agreed with the City on 10 December.

## v0.10.0 (10 December 2026)

Changes from the City's accessibility review of 9 December (WCAG 2.2 AA, with a screen reader), and the styling asked for on 8 December.

- Address search works with a screen reader: it says how many addresses were found, the up and down arrow keys move through them, Enter chooses one and Escape closes the list. A hidden instruction explains that suggestions appear as you type. The browser's own autofill list is switched off in the box, so it no longer reads as expanded when nothing has been typed.
- A business address, or any other address without City collection, now has its reason read out, not only shown.
- When an address is chosen, the next collection is read out, for example "Next collection: Friday, October 30: Garbage and Organics".
- The upcoming collection button reads as a date and its waste types, and the Garbage and Organics links can be reached with the keyboard once it is open.
- Each "Find out more" link names its waste type and date, so links on different cards no longer sound the same.
- The month picker says which month is selected, the arrow keys move through the months and Enter chooses one. Changing month reads out the month and how many collections it has.
- A collection moved by a holiday now names the right holiday: one moved from New Year's Day said Boxing Day.
- The calendar's background is the City pages' grey (#F7F7F7), with 30px of space around it to match their content.
- Automated checks for each point in the review, and an accessibility scan of every screen.

## v0.9.2 (8 December 2026)

- Usage counting no longer leaves Google Analytics cookies in the browser, and removes any left by v0.9.1.

## v0.9.1 (8 December 2026)

- Usage counting is on, with a Google Analytics test account, on this prototype's own page only. It stays off when another site embeds the calendar.

## v0.9.0 (8 December 2026)

- Ready to count how the calendar is used: schedule shown, address not serviced, address not found, reminder sign-up, download and print. It is switched off until a Google Analytics test account is added.
- When it is on, a note in the calendar says so. The address, what was typed and contact details are never sent, only the area, and no cookies are set.
- An example page shows what the City could see from this, with made-up figures.

## v0.8.0 (8 December 2026)

- Print calendar now fits 12 months on one page, in place of one month to a page. It starts from this month, on Letter paper in landscape.
- Each collection day has a letter for each waste type (G, R, O) with a key at the top, so it reads in black and white.
- Holidays are shaded, and a moved collection has a star. The holidays are listed at the bottom, with the old and new days where a collection moves.
- Still to be checked by the designer.

## v0.7.2 (8 December 2026)

- Holidays stand out in the calendar view and on the printed calendar: the day is shaded pale teal, with the holiday's name in a darker teal. Still to be checked by the designer.

## v0.7.1 (8 December 2026)

- Print calendar: a proper header on each page, with Mississauga, "Waste collection calendar" and the month. The City's name is in text, in place of its logo.
- The browser's own date, time and page title no longer print at the top.
- A little narrower, so the right-hand side is no longer cut off.

## v0.7.0 (8 December 2026)

- Print calendar now gives a calendar for the wall, in the style of the calendar view, in place of the list. It has one month to a page, from this month to the same month next year, on Letter paper in landscape.
- Each day has its waste types written out, so it reads in black and white. Holidays and moved collections are shown on their days.
- The printed page isn't drawn yet, so it is still to be checked by the designer.

## v0.6.3 (8 December 2026)

- Calendar view: the moved collection pop-up is smaller, with the message and close button in one row and no title.

## v0.6.2 (8 December 2026)

- Calendar view: the info icon on a moved day is now a button. It opens the same message as the list view, "Collection moved from Friday, December 25 (Christmas Day)". Not drawn yet, so still to be checked by the designer.

## v0.6.1 (8 December 2026)

Updates from the design.

- A moved collection now follows the design: under the waste types, with an info icon and the usual day in bold, "Collection moved from Friday, December 25 (Christmas Day)".
- The calendar view highlights the next collection date.
- Carried over from the design, and still to be checked by the designer: the moved collection note on tablet and desktop, and holidays in the calendar view.
- In the calendar view, the day a collection moves to has the info icon, and its pop-up says where the collection moved from. A holiday's name is in its day; on narrow frames the day has a ring and the names are listed below the month.
- The holidays and the rule for moving collections are still illustrative.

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
