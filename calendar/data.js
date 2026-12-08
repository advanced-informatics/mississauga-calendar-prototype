// Test addresses: real Mississauga street names with made-up house numbers. Shown as "<street>, Mississauga",
// with no postal code (City, 29 Oct). Collection rules are invented. No WIS or City data.
// Each address has a weekday (0 = Sunday) and which week of the two-week cycle recycling falls on.
// The area is illustrative; usage events carry it in place of the address (analytics.js).
// Garbage and recycling alternate weekly; organics are collected every week.
// Addresses with no City collection still appear in the search, with a reason (noService) that picks the message.
// Descriptions, reason wording and links are placeholders, not City content.
window.CALENDAR_DATA = {
  wasteTypes: {
    garbage: {
      label: 'Garbage', colour: '#8a6d3b',
      description: 'Place garbage bin or bags at the curb by 7 a.m. on collection day. Bags must not weigh more than 20 kg (44 lbs).',
      link: '#garbage'
    },
    recycling: {
      label: 'Recycling', colour: '#1f6fb2',
      description: 'Place clean, dry containers, paper, flattened and bundled cardboard, foam packaging and other accepted materials in your blue bin.',
      link: '#recycling'
    },
    organics: {
      label: 'Organics', colour: '#2e8540',
      description: 'Put food scraps, including meat and fish bones, coffee grounds and other compostable matter in your green bin.',
      link: '#organics'
    }
  },
  // Why an address has no City collection (Figma 154:53, frame 208:3129). Placeholder wording until the City supplies its own.
  noServiceReasons: {
    business: {
      text: 'This is a business address. Businesses arrange their own waste collection with a private contractor.',
      link: '#business-waste'
    },
    condo: {
      text: 'This building is collected by a private contractor arranged by the building management, not by the City.',
      link: '#multi-residential'
    },
    development: {
      text: 'This is a new development that the City does not collect from yet.',
      link: '#new-developments'
    }
  },
  // Holidays for the mock: Ontario's public holidays and the Civic Holiday, to the end of the months shown,
  // with Boxing Day 2026 (a Saturday) on the Monday it is observed.
  // Illustrative only, not the City's list. Illustrative rule: a weekday holiday moves that day's collections and the rest
  // of the week's one day later, so a Friday collection moves to Saturday.
  holidays: [
    { date: '2026-12-25', name: 'Christmas Day' },
    { date: '2026-12-28', name: 'Boxing Day' },
    { date: '2027-01-01', name: "New Year's Day" },
    { date: '2027-02-15', name: 'Family Day' },
    { date: '2027-03-26', name: 'Good Friday' },
    { date: '2027-05-24', name: 'Victoria Day' },
    { date: '2027-07-01', name: 'Canada Day' },
    { date: '2027-08-02', name: 'Civic Holiday' },
    { date: '2027-09-06', name: 'Labour Day' },
    { date: '2027-10-11', name: 'Thanksgiving' }
  ],
  monthsAhead: 12,
  addresses: [
    { id: 'a0', area: 'City Centre', label: '300 City Centre Drive, Mississauga', weekday: 5, recyclingWeek: 1 },
    { id: 'a1', area: 'Streetsville', label: '245 Queen Street South, Mississauga', weekday: 5, recyclingWeek: 0 },
    { id: 'a2', area: 'Port Credit', label: '85 Lakeshore Road East, Mississauga', weekday: 3, recyclingWeek: 1 },
    { id: 'a3', area: 'Port Credit', label: '95 Lakeshore Road East, Mississauga', weekday: 3, recyclingWeek: 1 },
    { id: 'a4', area: 'Erin Mills', label: '3420 Mississauga Road, Mississauga', weekday: 1, recyclingWeek: 0 },
    { id: 'a5', area: 'Malton', label: '6900 Airport Road, Mississauga', weekday: null, recyclingWeek: 0, noService: 'development' },
    { id: 'a6', area: 'Meadowvale', label: '3115 Argentia Road, Mississauga', weekday: null, recyclingWeek: 0, noService: 'business' },
    { id: 'a7', area: 'City Centre', label: '4090 Confederation Parkway, Mississauga', weekday: null, recyclingWeek: 0, noService: 'condo' }
  ]
};
