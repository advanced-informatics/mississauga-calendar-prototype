// Sample content for the waste sorter. Placeholder wording, not City or Region advice: the City's own content replaces this file.
// Places are the Community Recycling Centres named in the design (Figma page "Waste sorter"), all with the design's sample
// hours, items and charges. Coordinates are approximate and only used to put the nearest places first.
// Pictures are emoji stand-ins until the City supplies photos: add `photo: 'file.jpg'` to an item to use a real one.
(function () {
  var sampleCentre = {
    hours: [['Monday - Friday', '8:30 AM - 4:30 PM'], ['Saturday', '8:30 AM - 4:30 PM'], ['Sunday', '8:30 AM - 4:30 PM']],
    hoursNote: 'The CRC is closed on all statutory and provincial holidays.',
    accepted: ['Batteries', 'Electronics', 'Household hazardous waste', 'Yard waste'],
    notAccepted: ['Garbage', 'Green bin organics'],
    restrictions: 'No big vehicles allowed',
    charges: 'Most items are free, some items may have a fee'
  };
  function centre(id, name, address, lat, lng) {
    return Object.assign({ id: id, name: name, address: address, lat: lat, lng: lng }, sampleCentre);
  }

  window.SORTER_DATA = {
    categories: [
      { id: 'organics', label: 'Organics', hint: 'Green bin / food waste', icon: 'organics' },
      { id: 'yard', label: 'Yard waste', hint: 'Leaves, branches, garden waste', icon: 'yard' },
      { id: 'garbage', label: 'Garbage', hint: 'Regular household garbage', icon: 'garbage' },
      { id: 'centre', label: 'Recycling centre', hint: 'Items that need to go to a CRC', icon: 'centre' },
      { id: 'special', label: 'Special', hint: 'Hazardous/special handling', icon: 'special' }
    ],
    facts: [
      'Batteries should never go in household bins because they can cause fires.',
      'Donating or reusing an item keeps it out of the garbage altogether.',
      'Some items have more than one option. A pumpkin can go in your green bin or your own composter.'
    ],
    // where: one or more [heading, text]. keywords: other words and brands residents may search for.
    // category null: found by search only. The design has no blue box category yet.
    items: [
      { id: 'pumpkin', name: 'Pumpkin', emoji: '🎃', category: 'organics', keywords: ['halloween', 'jack-o-lantern', 'squash', 'gourd'],
        where: [['Green bin', 'Cut it up so it fits and the lid closes'], ['Yard waste', 'Put it out with your leaves and garden waste'], ['Backyard composter', 'Chop it into small pieces first']],
        rules: ['Remove candles, paint and decorations first.', 'Put your green bin at the curb by 7 a.m. on collection day.'],
        tips: ['Small pieces break down faster in a composter.'] },
      { id: 'pumpkin-seeds', name: 'Pumpkin seeds', emoji: '🌰', category: 'organics', keywords: ['seed', 'nuts'],
        where: [['Green bin', 'Put raw or cooked seeds in your green bin']],
        rules: ['Put your green bin at the curb by 7 a.m. on collection day.'], tips: ['Seeds can sprout in a backyard composter.'] },
      { id: 'banana-peel', name: 'Banana peel', emoji: '🍌', category: 'organics', keywords: ['fruit', 'food scraps', 'vegetable'],
        where: [['Green bin', 'Put fruit and vegetable scraps in your green bin'], ['Backyard composter', 'Fruit and vegetable scraps can be composted at home']],
        rules: ['Put your green bin at the curb by 7 a.m. on collection day.'], tips: ['Remove stickers first.'] },
      { id: 'coffee-grounds', name: 'Coffee grounds', emoji: '☕', category: 'organics', keywords: ['filter', 'tea', 'tea bag'],
        where: [['Green bin', 'Put grounds and paper filters in your green bin']],
        rules: ['Put your green bin at the curb by 7 a.m. on collection day.'], tips: ['Let them cool first.'] },
      { id: 'pizza-box', name: 'Pizza box', emoji: '🍕', category: 'organics', keywords: ['takeout', 'cardboard', 'greasy'],
        where: [['Green bin', 'Greasy parts go in your green bin'], ['Blue box', 'Clean parts go in your blue box']],
        rules: ['Remove any plastic, and flatten the clean parts.'], tips: ['Tear the box in two if only one side is greasy.'] },

      { id: 'leaves', name: 'Leaves', emoji: '🍂', category: 'yard', keywords: ['garden', 'fall', 'rake'],
        where: [['Yard waste', 'Put leaves out with your yard waste']],
        rules: ['Keep plastic bags, soil and stones out of yard waste.'], locations: 'Some drop-off locations accept yard waste.', tips: ['Leaves can be used as mulch on garden beds.'] },
      { id: 'branches', name: 'Branches', emoji: '🪵', category: 'yard', keywords: ['tree', 'twigs', 'wood', 'brush'],
        where: [['Yard waste', 'Tie branches in bundles']],
        rules: ['Follow the size limits for yard waste collection.'], locations: 'Some drop-off locations accept yard waste.', tips: ['Use string, not wire or plastic.'] },
      { id: 'garden-plants', name: 'Garden plants', emoji: '🪴', category: 'yard', keywords: ['flowers', 'weeds', 'houseplant'],
        where: [['Yard waste', 'Take plants out of their pots first']],
        rules: ['Shake off as much soil as you can.'], locations: 'Some drop-off locations accept yard waste.', tips: ['Keep the pots to use again.'] },

      { id: 'artificial-christmas-tree', name: 'Artificial Christmas tree', emoji: '🎄', category: 'garbage', keywords: ['xmas', 'holiday', 'plastic tree'],
        where: [['Garbage', 'If the tree is no longer usable, place it out as garbage'], ['Donate or reuse', 'If it is still in good condition, consider donating it or reusing it next season']],
        rules: ['Make sure the tree is free of decorations, lights, tinsel, and stands before disposal.', 'If it is too large, cut it into smaller pieces and follow your local size limits for garbage collection.'],
        locations: 'See nearby drop-off locations that may accept bulky household items or reusable Christmas trees.',
        tips: ['Remove all ornaments, hooks, lights, and tinsel.', 'Do not place an artificial tree in the organics or yard waste stream.', 'If the tree is still usable, donation is the preferred option.'] },
      { id: 'balloons', name: 'Balloons', emoji: '🎈', category: 'garbage', keywords: ['party', 'foil', 'latex'],
        where: [['Garbage', 'Let the air out, then put them in the garbage']], rules: ['Put garbage at the curb by 7 a.m. on collection day.'], tips: ['Do not release balloons outdoors.'] },
      { id: 'candles', name: 'Candles', emoji: '🕯️', category: 'garbage', keywords: ['wax', 'tea light'],
        where: [['Garbage', 'Make sure they are out and cool']], rules: ['Put garbage at the curb by 7 a.m. on collection day.'], tips: ['Candle jars can be washed and used again.'] },
      { id: 'cigarettes', name: 'Cigarettes', emoji: '🚬', category: 'garbage', keywords: ['butts', 'smoking', 'ash'],
        where: [['Garbage', 'Make sure they are fully out and cold']], rules: ['Put cold ashes and butts in a closed bag.'], tips: ['Vapes and e-cigarettes contain batteries, so keep them out of the garbage.'] },
      { id: 'keys', name: 'Key(s)', emoji: '🔑', category: 'garbage', keywords: ['metal', 'lock'],
        where: [['Garbage', 'Put old keys in the garbage']], rules: ['Put garbage at the curb by 7 a.m. on collection day.'], tips: ['Take off any tag that shows your address.'] },
      { id: 'mattress', name: 'Mattress', emoji: '🛏️', category: 'garbage', keywords: ['bed', 'box spring', 'furniture', 'bulky'],
        where: [['Garbage', 'Put it out as a bulky item'], ['Donate or reuse', 'If it is clean and in good condition, consider donating it']],
        rules: ['Follow the rules for bulky items.'], locations: 'Some drop-off locations may accept bulky household items.', tips: ['Keep it dry until collection day.'] },
      { id: 'pencils-and-crayons', name: 'Pencils and crayons', emoji: '🖍️', category: 'garbage', keywords: ['crayola', 'school', 'art', 'markers'],
        where: [['Garbage', 'Put broken or used ones in the garbage'], ['Donate or reuse', 'Schools and community groups may take usable ones']], rules: ['Put garbage at the curb by 7 a.m. on collection day.'], tips: ['Check what your school collects.'] },
      { id: 'photographs-and-pictures', name: 'Photographs and pictures', emoji: '🖼️', category: 'garbage', keywords: ['photo', 'print', 'polaroid'],
        where: [['Garbage', 'Photo paper goes in the garbage']], rules: ['Put garbage at the curb by 7 a.m. on collection day.'], tips: ['Frames in good condition can be donated.'] },

      { id: 'pumpkin-oil', name: 'Pumpkin oil', emoji: '🫙', category: 'centre', keywords: ['cooking oil', 'olive oil', 'grease', 'fat'],
        where: [['Recycling centre', 'Take it to a recycling centre in a sealed container']], rules: ['Do not pour oil down the drain.'], locations: 'See the drop-off locations near you.', tips: ['Let hot oil cool before you pour it into a container.'] },
      { id: 'clothing-and-footwear', name: 'Clothing and footwear', emoji: '👟', category: 'centre', keywords: ['shoe', 'shoes', 'boots', 'textiles', 'shirt', 'nike'],
        where: [['Donate or reuse', 'Donate clean, dry items in good condition'], ['Recycling centre', 'Some locations have a donation bin']], rules: ['Keep clothing out of your blue box and green bin.'], locations: 'See the drop-off locations near you.', tips: ['Tie pairs of shoes together.'] },
      { id: 'laptop', name: 'Laptop', emoji: '💻', category: 'centre', keywords: ['computer', 'electronics', 'apple', 'dell', 'tablet'],
        where: [['Recycling centre', 'Take it to a recycling centre that accepts electronics']], rules: ['Electronics are not collected at the curb.'], locations: 'See the drop-off locations near you.', tips: ['Delete your personal information first.'] },
      { id: 'television', name: 'Television', emoji: '📺', category: 'centre', keywords: ['tv', 'screen', 'monitor', 'electronics', 'samsung'],
        where: [['Recycling centre', 'Take it to a recycling centre that accepts electronics']], rules: ['Electronics are not collected at the curb.'], locations: 'See the drop-off locations near you.', tips: ['Keep the remote and cables with it.'] },

      { id: 'batteries', name: 'Batteries', emoji: '🔋', category: 'special', keywords: ['battery', 'duracell', 'energizer', 'lithium', 'aa'],
        where: [['Hazardous waste', 'Take batteries to a recycling centre. Never put them in household bins']], rules: ['Keep batteries out of your garbage, blue box and green bin.'], locations: 'See the drop-off locations near you.', tips: ['Put tape over the ends before you store them.', 'Keep damaged batteries away from anything that burns.'] },
      { id: 'paint', name: 'Paint', emoji: '🎨', category: 'special', keywords: ['stain', 'varnish', 'can of paint'],
        where: [['Hazardous waste', 'Take leftover paint to a recycling centre in its own can']], rules: ['Do not pour paint down the drain.'], locations: 'See the drop-off locations near you.', tips: ['Keep the lid on and the label readable.'] },
      { id: 'light-bulbs', name: 'Light bulbs', emoji: '💡', category: 'special', keywords: ['lamp', 'fluorescent', 'cfl', 'tube'],
        where: [['Hazardous waste', 'Take fluorescent bulbs and tubes to a recycling centre']], rules: ['Keep fluorescent bulbs out of your household bins.'], locations: 'See the drop-off locations near you.', tips: ['Wrap bulbs so they do not break on the way.'] },
      { id: 'propane-tank', name: 'Propane tank', emoji: '🔥', category: 'special', keywords: ['bbq', 'barbecue', 'gas', 'cylinder'],
        where: [['Hazardous waste', 'Take tanks to a recycling centre, even if they are empty']], rules: ['Never put a tank in your household bins.'], locations: 'See the drop-off locations near you.', tips: ['Many stores exchange empty barbecue tanks.'] },

      { id: 'cardboard-box', name: 'Cardboard box', emoji: '📦', category: null, recycling: true, keywords: ['carton', 'amazon', 'paper'],
        where: [['Blue box', 'Flatten clean, dry cardboard and put it in your blue box']], rules: ['Remove packing foam and plastic first.'], tips: ['Greasy cardboard goes in your green bin.'] },
      { id: 'plastic-bottle', name: 'Plastic bottle', emoji: '🧴', category: null, recycling: true, keywords: ['water bottle', 'pop', 'shampoo'],
        where: [['Blue box', 'Empty and rinse it, then put it in your blue box']], rules: ['Keep the lid on.'], tips: ['A refillable bottle saves throwing one away.'] },
      { id: 'aluminum-can', name: 'Aluminum can', emoji: '🥫', category: null, recycling: true, keywords: ['tin', 'pop can', 'soup'],
        where: [['Blue box', 'Empty and rinse it, then put it in your blue box']], rules: ['Keep cans loose, not in a bag.'], tips: ['Put the lid inside the can.'] }
    ],
    recycling: { text: 'Blue box recycling in Ontario is run by Circular Materials, not by the City.', link: 'https://www.circularmaterials.ca/', label: 'Circular Materials' },
    centres: [
      centre('brampton', 'Brampton CRC', '395 Chrysler Dr., Brampton', 43.743, -79.700),
      centre('heart-lake', 'Heart Lake CRC', '420 Railside Dr., Brampton', 43.703, -79.810),
      centre('bolton', 'Bolton CRC', '109 Industrial Rd., Bolton', 43.869, -79.722),
      centre('caledon', 'Caledon CRC', '1795 Quarry Dr., Caledon', 43.850, -79.990),
      centre('battleford', 'Battleford CRC', '2255 Battleford Rd., Mississauga', 43.595, -79.746),
      centre('fewster', 'Fewster CRC', '1126 Fewster Dr., Mississauga', 43.637, -79.609)
    ],
    nearestCount: 3,
    // Approximate positions for the calendar's test addresses (calendar/data.js), by address id.
    positions: {
      a0: [43.589, -79.644], a1: [43.581, -79.714], a2: [43.553, -79.582], a3: [43.553, -79.581],
      a4: [43.549, -79.662], a5: [43.708, -79.640], a6: [43.598, -79.787], a7: [43.583, -79.645]
    }
  };
})();
