'use strict';
/* SecondWind — clickable mock-up. Vanilla JS, hash router, string-render screens. */

/* ============================== Sample data ============================== */
const NOW = 12 * 60 + 10; // mock clock: 12:10 pm
const DESIGNS = ['club', 'pave'];
/* Dates are integer offsets from the mock today (0 = Thu Oct 8 2026). All date math is UTC so DST never shifts a day. */
const D0 = Date.UTC(2026, 9, 8);
const MAXDAY = 56; // bookable window: today through 8 weeks ahead
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayDate = function (off) { return new Date(D0 + off * 864e5); };
function dayLong(off) { var d = dayDate(off); return WD[d.getUTCDay()] + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCDate(); } // Sat Oct 10
const dayLabel = function (off) { return off === 0 ? 'Today' : dayLong(off); };
function dayName(off) { var d = dayDate(off); return WDL[d.getUTCDay()] + ', ' + MONL[d.getUTCMonth()] + ' ' + d.getUTCDate(); } // Saturday, October 10
function monthIdx(off) { var d = dayDate(off); return (d.getUTCFullYear() - 2026) * 12 + d.getUTCMonth() - 9; } // 0 = October 2026
const RIDER = { lat: 37.7749, lng: -122.4194 }; // mock rider location: San Francisco
/* Refundable damage hold: the cost of a new Specialized Turbo charger (lists at $199.99), rounded up. */
const HOLD = 200;
/* Charger families and e-bike models (CTYPES, CHARGER_ORDER, BIKES) come from bikes.js. */
const bikeByName = function (n) { return n ? BIKES.find(function (b) { return b.name === n; }) || null : null; };
const defaultBike = function () { return bikeByName('Specialized Turbo Vado') || BIKES.find(function (b) { return CTYPES[b.t].ok; }) || null; };

const AMEN = {
  rack: ['rack', 'Bike rack in view'], restroom: ['restroom', 'Restrooms'], water: ['drop', 'Water refill'],
  pump: ['pump', 'Floor pump'], seat: ['seat', 'Outdoor seating']
};
const HOSTS = [
  { id: 'driftwood', name: 'Driftwood Coffee Roasters', type: 'Cafe', town: 'Half Moon Bay',
    ch: [{ t: 'turbo', n: 2, free: 1, next: '12:45 pm' }, { t: 'turbo-sl', n: 1, free: 1 }],
    g: [4.6, '1,284'], yp: [4.5, '412'], f: [4.9, '38'], deal: 'Free drip coffee with any pastry',
    hours: '6:30am–5pm', open: [390, 1020], amen: ['rack', 'restroom', 'water', 'seat'], lat: 37.4636, lng: -122.4286,
    rev: [['Dana R.', 'Charger was right by the bike rack. Finished a flat white and left at 90%.'], ['Marcus L.', 'Staff handed over the charger in a minute. Easy.']] },
  { id: 'harbor', name: 'Harbor Cyclery', type: 'Bike shop', town: 'Princeton-by-the-Sea',
    ch: [{ t: 'turbo', n: 2, free: 2 }, { t: 'turbo-sl', n: 2, free: 1, next: '1:00 pm' }],
    g: [4.8, '236'], yp: [4.5, '88'], f: [4.8, '21'], deal: '10% off tubes, tires and parts',
    hours: '9am–6pm', open: [540, 1080], amen: ['rack', 'restroom', 'water', 'pump'], lat: 37.5022, lng: -122.481,
    rev: [['Priya N.', 'A mechanic checked my tire pressure while I charged.'], ['Tom W.', 'Quick and clean. Two chargers free on a busy Sunday.']] },
  { id: 'stage', name: 'Stage Road Bakery', type: 'Bakery', town: 'Pescadero',
    ch: [{ t: 'turbo', n: 1, free: 0, next: '1:30 pm' }],
    g: [4.7, '903'], yp: [4.5, '521'], f: [4.7, '12'], deal: 'Free cookie with any sandwich',
    hours: '7am–4pm', open: [420, 960], amen: ['rack', 'water', 'seat'], lat: 37.2552, lng: -122.383,
    rev: [['Elena V.', 'Worth the climb. The cookie was huge and the charger just worked.'], ['Hugo B.', 'Only one charger, so book ahead.']] },
  { id: 'skyline', name: 'Skyline Fuel & Market', type: 'Gas station', town: 'Skyline Blvd',
    ch: [{ t: 'turbo', n: 1, free: 1 }, { t: 'turbo-sl', n: 1, free: 1 }],
    g: [4.2, '154'], yp: [4.0, '37'], f: [4.5, '9'], deal: '$1 off any cold drink',
    hours: '6am–9pm', open: [360, 1260], amen: ['restroom', 'water', 'pump'], lat: 37.3855, lng: -122.264,
    rev: [['Ravi S.', 'Not glamorous, but exactly what Skyline needs.'], ['Jo M.', 'A snack and 40 minutes of charge. Got home safe.']] },
  { id: 'westcliff', name: 'West Cliff Taproom', type: 'Restaurant', town: 'Santa Cruz',
    ch: [{ t: 'turbo', n: 2, free: 2 }],
    g: [4.5, '1,760'], yp: [4.0, '689'], f: [4.8, '17'], deal: 'Free fries with any burger',
    hours: '11am–9pm', open: [660, 1260], amen: ['rack', 'restroom', 'seat'], lat: 36.953, lng: -122.042,
    rev: [['Ana P.', 'Fries and a full battery before the climb home.'], ['Ben C.', 'Chargers sit inside the gate. My bike felt safe.']] },
  { id: 'seacliff', name: 'Cement Ship Lodge', type: 'Hotel', town: 'Aptos', hotel: true,
    ch: [{ t: 'turbo', n: 2, free: 0, next: '2:00 pm' }, { t: 'turbo-sl', n: 1, free: 1 }],
    g: [4.4, '612'], yp: [4.0, '203'], f: [4.9, '8'], deal: '15% off rooms for riders',
    hours: '24 hours', open: [0, 1440], amen: ['rack', 'restroom', 'water'], lat: 36.976, lng: -121.908,
    rev: [['Lena F.', 'Left the bike overnight. Full battery at breakfast.'], ['Chris D.', 'Front desk knew the process. Smooth.']] },
  { id: 'tam', name: 'Tam Junction Cafe', type: 'Cafe', town: 'Mill Valley',
    ch: [{ t: 'turbo-sl', n: 2, free: 2 }],
    g: [4.6, '488'], yp: [4.5, '190'], f: [4.6, '14'], deal: 'Second espresso free',
    hours: '7am–3pm', open: [420, 900], amen: ['rack', 'water', 'seat'], lat: 37.881, lng: -122.524,
    rev: [['Mia O.', 'The second espresso was a nice surprise.'], ['Sean K.', 'Great stop after the Headlands loop.']] },
  { id: 'tomales', name: 'Tomales Bay Provisions', type: 'Market', town: 'Point Reyes Station',
    ch: [{ t: 'turbo', n: 2, free: 1, next: '12:40 pm' }],
    g: [4.7, '642'], yp: [4.5, '208'], f: [4.8, '11'], deal: 'Free cold brew with any sandwich',
    hours: '8am–5pm', open: [480, 1020], amen: ['rack', 'restroom', 'water', 'seat'], lat: 38.0690, lng: -122.8070,
    rev: [['Greta H.', 'Charged up with oysters in sight. Hard to beat.'], ['Omar J.', 'Staff pointed me to the outlet by the picnic tables.']] },
  { id: 'bridgeway', name: 'Bridgeway Bikes', type: 'Bike shop', town: 'Sausalito',
    ch: [{ t: 'turbo', n: 2, free: 2 }, { t: 'turbo-sl', n: 1, free: 0, next: '1:15 pm' }],
    g: [4.8, '311'], yp: [4.5, '126'], f: [4.9, '19'], deal: 'Free tune-up check with any charge',
    hours: '9am–6pm', open: [540, 1080], amen: ['rack', 'restroom', 'water', 'pump'], lat: 37.8590, lng: -122.4850,
    rev: [['Kate L.', 'Perfect stop after the bridge. They topped off my tires too.'], ['Luis M.', 'Friendly crew and a clean, safe spot for the bike.']] },
  { id: 'bolinas', name: 'Bolinas Ridge Coffee', type: 'Cafe', town: 'Fairfax',
    ch: [{ t: 'turbo-sl', n: 1, free: 0, next: '1:45 pm' }],
    g: [4.6, '274'], yp: [4.5, '93'], f: [4.7, '9'], deal: '50¢ off any drip refill',
    hours: '7am–4pm', open: [420, 960], amen: ['rack', 'water', 'seat'], lat: 37.9870, lng: -122.5890,
    rev: [['Nina B.', 'Only one charger, so I booked ahead and it was waiting.'], ['Ari T.', 'Great coffee. The patio is a good place to wait.']] },
  { id: 'canada', name: 'Cañada Road Cafe', type: 'Cafe', town: 'Woodside',
    ch: [{ t: 'turbo', n: 1, free: 1 }],
    g: [4.5, '402'], yp: [4.0, '151'], f: [4.6, '13'], deal: 'Free oat milk upgrade',
    hours: '6:30am–3pm', open: [390, 900], amen: ['rack', 'restroom', 'seat'], lat: 37.4300, lng: -122.2540,
    rev: [['Will P.', 'Right on the Sunday loop. Easy in, easy out.'], ['Tess G.', 'Quiet spot and the charger was ready when I arrived.']] },
  { id: 'davenport', name: 'Coast Road Cantina', type: 'Restaurant', town: 'Davenport',
    ch: [{ t: 'turbo', n: 2, free: 0, next: '12:50 pm' }],
    g: [4.4, '958'], yp: [4.0, '344'], f: [4.7, '15'], deal: 'Free chips and salsa for riders',
    hours: '11am–8pm', open: [660, 1200], amen: ['rack', 'restroom', 'seat'], lat: 37.0110, lng: -122.1930,
    rev: [['Marco D.', 'Fish tacos while the bike charged. Both chargers got used.'], ['Isa R.', 'Busy at lunch, so reserve ahead.']] },
  { id: 'pogonip', name: 'Pogonip Bike Works', type: 'Bike shop', town: 'Santa Cruz',
    ch: [{ t: 'turbo', n: 3, free: 2, next: '1:10 pm' }, { t: 'turbo-sl', n: 1, free: 1 }],
    g: [4.9, '187'], yp: [4.5, '64'], f: [4.9, '22'], deal: '15% off helmets and lights',
    hours: '10am–6pm', open: [600, 1080], amen: ['rack', 'restroom', 'water', 'pump'], lat: 36.9741, lng: -122.0308,
    rev: [['Zoe F.', 'Three chargers and a mechanic who knows e-bikes.'], ['Dan K.', 'Charged while they fixed a rattle. Fair prices.']] },
  { id: 'esplanade', name: 'Esplanade Espresso', type: 'Cafe', town: 'Capitola',
    ch: [{ t: 'turbo', n: 1, free: 1 }, { t: 'turbo-sl', n: 2, free: 1, next: '12:40 pm' }],
    g: [4.6, '733'], yp: [4.5, '280'], f: [4.8, '16'], deal: 'Free cookie with any espresso drink',
    hours: '6:30am–4pm', open: [390, 960], amen: ['rack', 'restroom', 'water', 'seat'], lat: 36.9720, lng: -121.9530,
    rev: [['Hana S.', 'Two minutes from the beach path. Easy to find.'], ['Pete O.', 'Good espresso and a full battery. Nothing to complain about.']] },
  { id: 'coastside', name: 'Coastside Inn', type: 'Hotel', town: 'Half Moon Bay', hotel: true,
    ch: [{ t: 'turbo', n: 2, free: 2 }, { t: 'turbo-sl', n: 2, free: 1, next: '1:00 pm' }],
    g: [4.3, '521'], yp: [4.0, '176'], f: [4.8, '10'], deal: '10% off rooms for riders',
    hours: '24 hours', open: [0, 1440], amen: ['rack', 'restroom', 'water', 'seat'], lat: 37.4700, lng: -122.4330,
    rev: [['Beth A.', 'Left the bike on the charger overnight. Ready by breakfast.'], ['Raj N.', 'Front desk walked me through it in a minute.']] }
];
function miles(lat, lng) {
  var r = Math.PI / 180, dLat = (lat - RIDER.lat) * r, dLng = (lng - RIDER.lng) * r;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(RIDER.lat * r) * Math.cos(lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
HOSTS.forEach(function (h, i) { h.idx = i; h.mi = miles(h.lat, h.lng); });
const miText = function (h) { return h.mi + ' mi away'; };
const hostById = function (id) { return HOSTS.find(function (h) { return h.id === id; }); };

const DURS = [
  { k: '30', mins: 30, price: 4, label: '30 min' },
  { k: '60', mins: 60, price: 7, label: '60 min' },
  { k: '90', mins: 90, price: 10, label: '90 min' },
  { k: 'night', mins: 0, price: 12, label: 'Overnight', hotelOnly: true }
];
const PAST0 = [
  { host: 'Driftwood Coffee Roasters', date: 'Sep 28', dur: '60 min', price: 7, stars: 5 },
  { host: 'Stage Road Bakery', date: 'Sep 14', dur: '90 min', price: 10, stars: 4 },
  { host: 'Harbor Cyclery', date: 'Aug 30', dur: '30 min', price: 4, stars: 5 }
];
const TAGS_GOOD = ['Easy to find', 'Charger worked', 'Friendly staff', 'Good bike parking', 'Would stop again'];
const TAGS_BAD = ["Charger didn't work", 'Charger was in use', 'Wrong charger for my bike', 'Hard to find', 'Charged too slowly', 'Trouble checking in', 'Deal not honored', 'Nowhere safe for my bike', 'Other'];
/* 5 stars asks what went well; 1-4 asks what went wrong. */
const rateKind = function (n) { return n >= 5 ? 'good' : n ? 'bad' : ''; };
const HRES = [
  { id: 'jordan', name: 'Jordan P.', start: 495, end: 555, type: 'turbo', bike: 'Specialized Turbo Levo', unit: 'turbo-1', st: 'done', seed: 101 },
  { id: 'priya', name: 'Priya N.', start: 585, end: 645, type: 'turbo-sl', bike: 'Specialized Turbo Creo', unit: 'turbo-sl', st: 'done', seed: 102 },
  { id: 'maya', name: 'Maya T.', start: 675, end: 765, type: 'turbo', bike: 'Specialized Turbo Kenevo', unit: 'turbo-2', st: 'charging', seed: 103 },
  { id: 'leo', name: 'Leo R.', start: 750, end: 810, type: 'turbo-sl', bike: 'Specialized Turbo Levo SL', unit: 'turbo-sl', seed: 104 },
  { id: 'dev', name: 'Dev S.', start: 840, end: 900, type: 'turbo', bike: 'Specialized Turbo Vado', unit: 'turbo-1', seed: 105 },
  { id: 'chloe', name: 'Chloe M.', start: 930, end: 960, type: 'turbo-sl', bike: 'Specialized Turbo Vado SL', unit: 'turbo-sl', seed: 106 }
];
/* The host in the prototype is Driftwood. Each physical charger has a stable id; t is the charger type and u its index among that type
   (the same unit index booked() uses). */
const UNITS = [
  { id: 'turbo-1', name: 'Turbo 1', t: 'turbo', u: 0 },
  { id: 'turbo-2', name: 'Turbo 2', t: 'turbo', u: 1 },
  { id: 'turbo-sl', name: 'Turbo SL', t: 'turbo-sl', u: 0 }
];
const unitById = function (id) { return UNITS.find(function (x) { return x.id === id; }) || null; };
/* Mock riders for derived reservations on other days: [name, bike], by charger type. */
const POOL = {
  'turbo': [['Alex W.', 'Specialized Turbo Vado'], ['Bri C.', 'Specialized Turbo Como'], ['Cam O.', 'Specialized Turbo Levo (to 2024)'], ['Dana H.', 'Specialized Turbo Tero'],
    ['Eli F.', 'Specialized Turbo Kenevo'], ['Faye G.', 'Specialized Turbo Vado'], ['Gus L.', 'Specialized Turbo Como'], ['Hana B.', 'Specialized Turbo Tero X']],
  'turbo-sl': [['Ivan Q.', 'Specialized Turbo Creo'], ['June A.', 'Specialized Turbo Vado SL'], ['Kofi D.', 'Specialized Turbo Levo SL'], ['Lena M.', 'Specialized Turbo Como SL'],
    ['Milo T.', 'Specialized Turbo Creo'], ['Nora V.', 'Specialized Turbo Vado SL']]
};

/* ================================ State ================================== */
const state = {
  design: 'pave', mode: 'rider', charger: 'turbo', chargerChosen: false, bike: defaultBike() ? defaultBike().name : null,
  selected: null, filters: { avail: false, night: false }, when: null, dur: '60',
  bikeTab: 'find', bikeMake: '', bikeQuery: '', bikePick: defaultBike(), pending: 'turbo',
  reserve: { hostId: null, seed: '', day: 0, time: null, dur: '60', mo: 0 },
  bookings: [], booking: null, session: null, ended: null,
  rate: { stars: 0, tags: [], comment: '', done: false },
  past: PAST0.slice(), receipt: null,
  sheet: null,
  host: { open: true, hsession: null, redeemed: false },
  hostStatus: {}, mismatch: false,
  sched: { unit: null, day: 0, mo: 0 }
};

const store = {
  get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
};

/* ============================== Helpers ================================== */
const $ = function (id) { return document.getElementById(id); };
const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
const money = function (n) { return '$' + n; };

const P = {
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: '<path d="M12 3.5l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.9l6.1-.8z"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  ticket: '<path d="M4 8a2 2 0 0 1 0 4v0a2 2 0 0 1 0 4v2h16v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.4-1-1.3-1.5-2.5-1.5-1.5 0-2.5.8-2.5 1.8 0 2.4 5 1.2 5 3.6 0 1-1 1.8-2.5 1.8-1.200 0-2.100-.5-2.500-1.500M12 6.500V8M12 16v1.500"/>',
  store: '<path d="M4 9l1.5-5h13L20 9H4zM5 9v11h14V9M10 20v-5h4v5"/>',
  rack: '<path d="M5 18V9a3 3 0 0 1 6 0v9M13 18V9a3 3 0 0 1 6 0v9M3 18h18"/>',
  restroom: '<circle cx="8" cy="5" r="1.6"/><circle cx="16" cy="5" r="1.6"/><path d="M8 9v11M5 9h6M16 9v11M13.500 9h5l1 6h-7z"/>',
  drop: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
  pump: '<path d="M12 3v13M8 3h8M7 20h10M12 16v4"/>',
  seat: '<path d="M6 11V5M18 11V5M4 11h16M6 11v9M18 11v9M4 15h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  nav: '<path d="M12 3l7 17-7-4-7 4z"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .900-1 1.700M12 17v.1"/>',
  bike: '<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="M6 16l4-8h5l3 8M10 8l3 8M9 6h3"/>',
  alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
  edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  pin: '<path d="M12 21s6-5.500 6-11a6 6 0 0 0-12 0c0 5.500 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'
};
function ic(name, size, cls) {
  size = size || 22;
  return '<svg class="ic ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
}

function t12(m) {
  m = ((m % 1440) + 1440) % 1440;
  var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return { s: h + ':' + String(mm).padStart(2, '0'), ap: ap };
}
function fmt(m) { var t = t12(m); return t.s + ' ' + t.ap; }
function win(a, b) {
  var x = t12(a), y = t12(b);
  return x.ap === y.ap ? x.s + '–' + y.s + ' ' + y.ap : x.s + ' ' + x.ap + '–' + y.s + ' ' + y.ap;
}
function remText(min) {
  min = Math.max(0, Math.ceil(min));
  if (min >= 60) return Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') + ' min';
  return min + ' min';
}
function codeFor(seed, t) {
  var slot = Math.floor((t || Date.now()) / 30000);
  var x = Math.imul(seed * 7919 + slot, 2654435761) >>> 0;
  x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13;
  return String(1000 + ((x >>> 0) % 9000));
}
const chipLabel = function (t) { return t === 'outlet' ? 'Own charger' : CTYPES[t].short + ' charger'; };
const bikeObj = function () { return bikeByName(state.bike); };
const durMins = function (k) { return k === 'night' ? 0 : +k; };
/* Estimated charge for duration key k on the rider's charger at the bulk-charging rate (the last ~20% is much slower);
   bike size from their bike, else the charger family's typical bike. */
function chargeEst(k) {
  var t = state.charger, c = CTYPES[t], b = bikeObj();
  if (t === 'outlet' || !c.watts) return 'Depends on your charger';
  if (k === 'night') return 'Full charge';
  var wh = b ? b.wh : c.wh, range = b ? b.range : c.range;
  var pct = Math.min(100, Math.round(c.watts * (+k / 60) / wh * 100));
  return '+' + pct + '% · ~' + Math.round(range * pct / 100) + ' mi';
}
function mix(x) {
  x = Math.imul(x ^ (x >>> 16), 2246822519); x = Math.imul(x ^ (x >>> 13), 3266489917);
  return (x ^ (x >>> 16)) >>> 0;
}
/* Deterministic: is unit u of charger type t at host h booked for the 30-min slot starting at minute m on day offset `day`? (~27%) */
function modelBooked(h, t, u, day, m) {
  /* Today at Driftwood is the host's real list (HRES), so the rider's wheel and the host's schedule agree. */
  if (day === 0 && h.id === 'driftwood') {
    return HRES.some(function (r) { var q = unitById(r.unit); return q.t === t && q.u === u && r.start < m + 30 && r.end > m; });
  }
  var x = mix(h.idx + 1);
  x = mix(x ^ (CHARGER_ORDER.indexOf(t) + 1)); x = mix(x ^ ((u + 1) * 977));
  x = mix(x ^ ((day + 1) * 131)); x = mix(x ^ (m / 30));
  return x % 100 < 27;
}
/* The model plus the rider's own reservations (each sits on one physical unit, see riderHolds). */
function booked(h, t, u, day, m) {
  if (modelBooked(h, t, u, day, m)) return true;
  if (!state.bookings.length) return false;
  return riderHolds(h, day).some(function (p) { return p.t === t && p.u === u && m >= p.b.start && m < Math.min(p.b.start + p.b.dur, 1440); });
}
/* Is unit x (type t, index u) free of the model, today's real Driftwood list, and `placed` for minutes s..e on `day`? */
function unitFree(h, x, day, s, e, placed) {
  for (var m = Math.floor(s / 30) * 30; m < e; m += 30) { if (modelBooked(h, x.t, x.u, day, m)) return false; }
  if (day === 0 && h.id === 'driftwood' && HRES.some(function (r) { var q = unitById(r.unit); return q.t === x.t && q.u === x.u && r.start < e && r.end > s; })) return false;
  return !placed.some(function (p) { return p.t === x.t && p.u === x.u && p.b.start < e && p.b.start + p.b.dur > s; });
}
/* The rider's reservations at host h on `day`, each placed on the first compatible unit that is free then (an own-charger rider gets any unit). */
function riderHolds(h, day) {
  var out = [], cand = [];
  var bs = state.bookings.filter(function (b) { return b.hostId === h.id && b.day === day; }).sort(function (a, b) { return a.start - b.start; });
  if (!bs.length) return out;
  h.ch.forEach(function (c) { for (var u = 0; u < c.n; u++) cand.push({ t: c.t, u: u }); });
  bs.forEach(function (b) {
    var want = cand.filter(function (x) { return b.charger === 'outlet' || x.t === b.charger; });
    if (!want.length) want = cand;
    var e = b.start + b.dur;
    var pick = want.find(function (x) { return unitFree(h, x, day, b.start, e, out); }) || want[0];
    out.push({ b: b, t: pick.t, u: pick.u });
  });
  return out;
}
/* Chargers of `type` ('outlet' = any type) free at host h for a stay of `dur` minutes starting at minute m on day offset `day`:
   a unit counts when every 30-min slot the stay covers is unbooked and the host is open until the end (hotels are always open).
   dur 0 (overnight) only checks the arrival slot. */
function freeAt(h, type, day, m, dur) {
  var span = dur || 30, free = 0;
  if (!h.hotel && !(h.open[0] <= m && m + span <= h.open[1])) return 0;
  h.ch.forEach(function (c) {
    if (type !== 'outlet' && c.t !== type) return;
    for (var u = 0; u < c.n; u++) {
      var ok = true;
      for (var s2 = m; s2 < m + span; s2 += 30) { if (booked(h, c.t, u, day, s2)) { ok = false; break; } }
      if (ok) free++;
    }
  });
  return free;
}
function compat(h) {
  var list = state.charger === 'outlet' ? h.ch : h.ch.filter(function (c) { return c.t === state.charger; });
  var total = 0, free = 0, next = '';
  list.forEach(function (c) { total += c.n; free += c.free; if (!c.free && c.next && !next) next = c.next; });
  if (state.when) { free = total ? freeAt(h, state.charger, state.when.day, state.when.time, durMins(state.dur)) : 0; next = ''; }
  return { total: total, free: free, next: next };
}
function visible(h) {
  var f = state.filters, c = compat(h);
  if (state.when ? c.free < 1 : f.avail && c.free < 1) return false;
  if (f.night && !h.hotel) return false;
  return true;
}
const whenText = function () { return dayLong(state.when.day) + ' at ' + fmt(state.when.time) + ' for ' + state.dur + ' min'; };
function statusLine(h) {
  var c = compat(h), out = state.charger === 'outlet', w = state.when;
  var noun = out ? 'chargers' : CTYPES[state.charger].short + ' chargers';
  if (!c.total) return 'No ' + noun + ' here';
  if (w) {
    var one = out ? 'charger' : CTYPES[state.charger].short + ' charger';
    return c.free ? c.free + ' ' + (c.free === 1 ? one : noun) + ' free at ' + fmt(w.time) : 'None free at ' + fmt(w.time);
  }
  if (c.free) return c.free + ' of ' + c.total + ' ' + noun + ' free now';
  return 'Next free ' + (c.next || 'soon');
}
const from$ = function () { return 'from $4'; };

function sigHtml(cls) { return '<div class="sig ' + (cls || '') + '" aria-hidden="true"></div>'; }
function avatar(name, cls) {
  var ini = name.split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2);
  return '<span class="av ' + (cls || '') + '" aria-hidden="true">' + esc(ini) + '</span>';
}
function bib(code, id) {
  return '<div class="bib" role="group" aria-label="Check-in code"><i class="p1"></i><i class="p2"></i><i class="p3"></i><i class="p4"></i>' +
    '<span class="bib-l">Check-in code</span><div class="num"' + (id ? ' id="' + id + '"' : '') + '>' + code + '</div></div>';
}
function coupon(deal, extra) {
  return '<div class="coupon"><div class="c-body"><span class="label">Rider deal</span><p class="c-deal">' + esc(deal) + '</p></div>' +
    '<div class="c-div"></div><div class="c-body c-foot">' + (extra || '<span class="muted small">Show your pass to redeem</span>') + '</div></div>';
}
function backBtn(to, label) {
  return '<button type="button" class="back" data-action="go" data-to="' + to + '" aria-label="' + (label || 'Back') + '">' + ic('back', 24) + '</button>';
}
function ratingItem(label, r) {
  return '<div class="rt" aria-label="' + esc(label + ' ' + r[0] + ' (' + r[1] + ')') + '"><span class="label">' + esc(label) + '</span>' +
    '<span class="rt-v">' + ic('star', 18, 'fill') + '<b>' + r[0].toFixed(1) + '</b></span><span class="muted small">(' + r[1] + ')</span></div>';
}
function durOpt(k) { return DURS.find(function (d) { return d.k === k; }); }

function hostRes() {
  var list = HRES.map(function (r) { return Object.assign({}, r); });
  riderHolds(hostById('driftwood'), 0).forEach(function (p, i) {
    var u = UNITS.find(function (x) { return x.t === p.t && x.u === p.u; });
    list.push({ id: i ? 'sam' + (i + 1) : 'sam', name: 'Sam K.', start: p.b.start, end: p.b.start + p.b.dur, type: p.t, bike: state.bike || defaultBike().name, seed: p.b.seed, unit: u.id });
  });
  list.forEach(function (r) {
    r.status = state.hostStatus[r.id] || r.st || (r.start - NOW <= 60 ? 'arriving' : 'later');
    r.charger = unitById(r.unit).name;
  });
  return list.sort(function (a, b2) { return a.start - b2.start; });
}

/* One charger's reservations on a day, in time order: { id (today only), name, bike, start, end, st: done | charging | upcoming }.
   Today comes from the real list; other days are derived from the availability model (consecutive booked 30-min slots merge into one
   reservation) plus the rider's own reservations, so the host's view and the rider's wheel agree. */
function unitAgenda(x, day) {
  var h = hostById('driftwood'), out = [];
  if (day === 0) {
    hostRes().forEach(function (r) {
      if (r.unit === x.id) out.push({ id: r.id, name: r.name, bike: r.bike, start: r.start, end: r.end, st: r.status === 'done' || r.status === 'charging' ? r.status : 'upcoming' });
    });
    return out;
  }
  var run = null, add = function (end) {
    var pool = POOL[x.t], k = mix(mix(h.idx + day * 131 + run * 7919) ^ (x.u + 1)) % pool.length;
    out.push({ name: pool[k][0], bike: pool[k][1], start: run, end: end, st: 'upcoming' });
    run = null;
  };
  for (var m = 360; m <= 1260; m += 30) {
    var on = (h.hotel || (h.open[0] <= m && m + 30 <= h.open[1])) && modelBooked(h, x.t, x.u, day, m);
    if (on && run == null) run = m;
    else if (!on && run != null) add(m);
  }
  if (run != null) add(1290);
  riderHolds(h, day).forEach(function (p) {
    if (p.t === x.t && p.u === x.u) out.push({ name: 'Sam K.', bike: state.bike || defaultBike().name, start: p.b.start, end: Math.min(p.b.start + p.b.dur, 1440), st: 'upcoming' });
  });
  return out.sort(function (a, b) { return a.start - b.start; });
}
const bookedText = function (min) {
  var h = Math.floor(min / 60), m = min % 60;
  return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '');
};

/* ================================ Router ================================= */
function parse() {
  var p = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  if (p[0] === 'h') return { host: true, name: p[1] || 'today', id: p[2] };
  return { host: false, name: p[0] || '', id: p[1] };
}
function home(mode) {
  mode = mode || state.mode;
  if (mode === 'host') return '#/h/today';
  return state.chargerChosen ? '#/explore' : '#/bike';
}
function go(h) {
  state.sheet = null; state.mismatch = false;
  if (location.hash === h) render(false); else location.hash = h;
}

/* ============================== Rider screens ============================ */
const RS = {};
const HS = {};

/* Makes in the order they first appear in bikes.js. */
const MAKES = BIKES.reduce(function (m, b) { if (m.indexOf(b.make) < 0) m.push(b.make); return m; }, []);
/* Every query word must match the model name, in any order: words of 3+ letters anywhere, shorter ones (like "sl") only at the start of a word. */
function modelMatches(b, words) {
  var name = b.model.toLowerCase(), toks = name.split(/[^a-z0-9]+/);
  return words.every(function (w) {
    return w.length >= 3 ? name.indexOf(w) >= 0 : toks.some(function (t) { return t.indexOf(w) === 0; });
  });
}
function bikeResultsHtml() {
  var q = state.bikeQuery.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  var list = BIKES.filter(function (b) { return b.make === state.bikeMake && (!q.length || modelMatches(b, q)); });
  if (!list.length) return '<p class="muted pad-s">No ' + esc(state.bikeMake) + ' model matches. Try other words, or pick a charger instead.</p>';
  return list.map(function (b) {
    var on = state.bikePick === b;
    return '<button type="button" class="res" data-action="bike-pick" data-n="' + esc(b.name) + '" aria-pressed="' + on + '"><span>' + esc(b.model) + '</span>' +
      (CTYPES[b.t].ok ? '' : '<span class="tag">Coming soon</span>') + (on ? ic('check', 22) : '') + '</button>';
  }).join('');
}
RS.bike = function () {
  var tab = state.bikeTab, b = state.bikePick, ok, note = '';
  var body = '<div class="topbar">' + (state.chargerChosen ? backBtn('#/explore', 'Cancel') : '<span class="wordmark">SecondWind</span>') + '</div>' + sigHtml() +
    '<div class="sec"><h1 class="h1">What do you ride?</h1></div>' +
    '<div class="sec"><div class="seg" role="group" aria-label="How to choose">' +
    '<button type="button" data-action="bike-tab" data-tab="find" aria-pressed="' + (tab === 'find') + '">Find my bike</button>' +
    '<button type="button" data-action="bike-tab" data-tab="pick" aria-pressed="' + (tab === 'pick') + '">Pick a charger</button></div></div>';
  if (tab === 'find') {
    ok = !!(b && b.make === state.bikeMake && CTYPES[b.t].ok);
    body += '<div class="sec"><span class="label" id="make-l">Make</span><div class="chips wrap flush" role="radiogroup" aria-labelledby="make-l">' + MAKES.map(function (m) {
      return '<button type="button" class="chip" role="radio" aria-checked="' + (m === state.bikeMake) + '" data-action="bike-make" data-make="' + esc(m) + '">' + esc(m) + '</button>';
    }).join('') + '</div></div>' +
      '<div class="sec"><label class="label" for="bike-q">Model</label><input id="bike-q" class="input" type="search" autocomplete="off" autocapitalize="off" placeholder="Search ' + esc(state.bikeMake) + ' models" value="' + esc(state.bikeQuery) + '">' +
      '<div class="results" id="bike-results">' + bikeResultsHtml() + '</div></div>';
    /* The chosen bike's charger shows in the footer, above Continue, so it is always in view. */
    if (b && b.make === state.bikeMake) {
      note = '<p class="cta-note"><b>' + esc(b.model) + '</b> ' + (ok ? 'uses the <b>' + esc(CTYPES[b.t].name) + '</b> charger' :
        'needs the ' + esc(CTYPES[b.t].name) + ' charger <span class="tag">Coming soon</span>') + '</p>';
    }
  } else {
    ok = CTYPES[state.pending].ok;
    body += '<div class="sec"><div class="opts" role="radiogroup" aria-label="Charger type">' + CHARGER_ORDER.filter(function (k) { return CTYPES[k].ok; }).concat(CHARGER_ORDER.filter(function (k) { return !CTYPES[k].ok; })).map(function (k) {
      var c = CTYPES[k];
      return '<label class="opt' + (c.ok ? '' : ' off') + '"><input type="radio" name="ch" value="' + k + '"' + (state.pending === k ? ' checked' : '') + (c.ok ? '' : ' disabled') + '>' +
        '<span class="opt-t"><b>' + esc(c.name) + '</b>' + (c.fits ? '<small>' + esc(c.fits) + '</small>' : '') + '</span>' + (c.ok ? '' : '<span class="tag">Coming soon</span>') + '</label>';
    }).join('') + '</div></div>';
  }
  return { body: body + '<div class="spacer"></div>', cta: note + '<button type="button" class="btn primary" data-action="bike-continue"' + (ok ? '' : ' disabled') + '>Continue</button>', tabs: false };
};

/* The SecondWind mark: two wheels with a bolt leaning right between them. Colours follow the theme. */
function markSvg() {
  return '<svg class="mark" viewBox="0 14 240 120" role="img" aria-label="SecondWind logo"><circle cx="48" cy="75" r="38"/><circle cx="192" cy="75" r="38"/>' +
    '<path d="M156.6,18.1 L92.7,68.8 L114.3,79.3 L76.2,128.4 L149.4,76.9 L127.8,66.3 L168.2,23.7 Z"/></svg>';
}

function hostCard(h) {
  var c = compat(h), dim = !c.total;
  return '<a class="hcard' + (state.selected === h.id ? ' sel' : '') + '" href="#/host/' + h.id + '" data-id="' + h.id + '">' +
    '<div class="hc-row"><h3 class="h2">' + esc(h.name) + '</h3><span class="hc-price label">' + from$() + '</span></div>' +
    '<div class="muted">' + esc(h.type) + ' · ' + esc(h.town) + ' · ' + miText(h) + '</div>' +
    '<div class="hc-status"><span class="dot' + (c.free ? ' on' : '') + '"></span>' + esc(statusLine(h)) + (dim && h.ch.length ? ' <span class="tag">' + esc(h.ch.map(function (x) { return CTYPES[x.t].short; }).join(' / ')) + ' only</span>' : '') + '</div>' +
    '<div class="hc-meta"><span class="hc-r">' + ic('star', 16, 'fill') + 'Google ' + h.g[0].toFixed(1) + ' (' + h.g[1] + ')</span>' +
    '<span class="hc-r">' + ic('star', 16, 'fill') + 'SecondWind ' + h.f[0].toFixed(1) + ' (' + h.f[1] + ')</span></div>' +
    '<div class="hc-deal">' + esc(h.deal) + '</div></a>';
}

/* ---- Explore map: one Leaflet map, kept in a detached element and re-mounted after every render ---- */
var mapEl = null, map = null, cluster = null, tiles = null, tilesKey = '', pinMarkers = {};
const mapReady = function () { return !!(window.L && window.L.markerClusterGroup); };

function pinIcon(h) {
  var c = compat(h), cls = 'pin' + (!c.total ? ' dim' : c.free ? '' : ' full') + (state.selected === h.id ? ' sel' : '');
  return L.divIcon({ className: 'fl-pin', html: '<span class="' + cls + '" aria-hidden="true">' + c.free + '</span>', iconSize: [44, 44] });
}
/* Stadia serves its tiles without a key only on localhost; any other host (or ?tiles=osm) gets OpenStreetMap, tinted by CSS to suit the theme. */
const LOCAL = ['localhost', '127.0.0.1', '[::1]', '::1'].indexOf(location.hostname) >= 0;
const useOsm = function () { return !LOCAL || new URLSearchParams(location.search).get('tiles') === 'osm'; };
function applyTiles() {
  if (!map) return;
  var osm = useOsm(), dark = state.design === 'pave', key = osm ? 'osm' : dark ? 'dark' : 'light';
  if (tiles && tilesKey === key) return;
  if (tiles) map.removeLayer(tiles);
  tilesKey = key;
  tiles = osm ? L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, className: 'tiles-osm', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
  }) : L.tileLayer('https://tiles.stadiamaps.com/tiles/' + (dark ? 'alidade_smooth_dark' : 'alidade_smooth') + '/{z}/{x}/{y}{r}.png', {
    maxZoom: 19, attribution: '&copy; Stadia Maps &copy; OpenMapTiles &copy; OpenStreetMap'
  });
  tiles.addTo(map);
}
/* Extra room on the right keeps pins clear of the zoom and recenter buttons. */
const FIT_PAD = { paddingTopLeft: [36, 36], paddingBottomRight: [84, 36] };
function fitAll(animate) {
  map.fitBounds(L.latLngBounds(HOSTS.map(function (h) { return [h.lat, h.lng]; })), Object.assign({ animate: !!animate }, FIT_PAD));
}
/* Until the rider touches the map, keep every host in view even if the map's size settles late
   (fonts loading, Safari's toolbars, rotation). */
var mapTouched = false;
function refitIfUntouched() {
  if (!map || !mapEl.isConnected) return;
  map.invalidateSize({ animate: false });
  if (!mapTouched) fitAll(false);
}
function createMap() {
  mapEl = document.createElement('div'); mapEl.className = 'map-in';
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) {
    mapEl.addEventListener(ev, function () { mapTouched = true; }, { capture: true, passive: true });
  });
  window.addEventListener('resize', refitIfUntouched);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refitIfUntouched);
  setTimeout(refitIfUntouched, 400);
  $('map').appendChild(mapEl);
  map = L.map(mapEl, { zoomControl: false, zoomSnap: 0.5, minZoom: 5, maxZoom: 18 });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  fitAll(false);
  applyTiles();
  L.control.zoom({ position: 'topright' }).addTo(map);
  var Recenter = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      var bar = L.DomUtil.create('div', 'leaflet-bar'), a = L.DomUtil.create('a', 'fl-recenter', bar);
      a.setAttribute('role', 'button'); a.tabIndex = 0; a.title = 'Show all hosts'; a.setAttribute('aria-label', 'Show all hosts');
      a.innerHTML = ic('locate', 22);
      L.DomEvent.disableClickPropagation(bar);
      L.DomEvent.on(a, 'click', function () { fitAll(true); });
      L.DomEvent.on(a, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { L.DomEvent.preventDefault(e); fitAll(true); } });
      return bar;
    }
  });
  map.addControl(new Recenter());
  cluster = L.markerClusterGroup({
    showCoverageOnHover: false, zoomToBoundsOnClick: false, spiderfyOnMaxZoom: true, maxClusterRadius: 48,
    iconCreateFunction: function (cl) {
      var ms = cl.getAllChildMarkers(), n = 0;
      ms.forEach(function (m) { n += m.options.free; });
      return L.divIcon({ className: 'fl-pin', iconSize: [52, 52],
        html: '<span class="cl' + (n ? '' : ' full') + '" role="img" aria-label="' + n + ' chargers free across ' + ms.length + ' hosts">' + n + '</span>' });
    }
  }).addTo(map);
  L.marker([RIDER.lat, RIDER.lng], { icon: L.divIcon({ className: 'fl-you', html: '<span aria-hidden="true"></span>', iconSize: [22, 22] }),
    interactive: false, keyboard: false, zIndexOffset: -1000 }).addTo(map);
  cluster.on('clusterclick', function (e) { e.layer.zoomToBounds(FIT_PAD); });
  map.on('moveend', updateList);
}
function refreshMarkers() {
  cluster.clearLayers(); pinMarkers = {};
  var ms = HOSTS.filter(visible).map(function (h) {
    var c = compat(h);
    var m = L.marker([h.lat, h.lng], { icon: pinIcon(h), title: h.name + ', ' + c.free + ' free', free: c.free, keyboard: true, zIndexOffset: state.selected === h.id ? 1000 : 0 });
    m.on('click', function () { selectHost(h.id); });
    pinMarkers[h.id] = m;
    return m;
  });
  cluster.addLayers(ms);
}
function selectHost(id) {
  var prev = state.selected; state.selected = id;
  [prev, id].forEach(function (i) {
    var m = i && pinMarkers[i];
    if (m) { m.setIcon(pinIcon(hostById(i))); m.setZIndexOffset(i === id ? 1000 : 0); }
  });
  var card = null;
  document.querySelectorAll('.hcard').forEach(function (c) { var on = c.dataset.id === id; c.classList.toggle('sel', on); if (on) card = c; });
  if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function mountMap() {
  var slot = $('map'); if (!slot) return;
  if (!mapReady()) { slot.innerHTML = '<p class="map-note">Map needs a connection</p>'; return; }
  if (!map) createMap(); else { slot.appendChild(mapEl); refitIfUntouched(); }
  refreshMarkers(); updateList();
}

function exploreList() {
  var vis = HOSTS.filter(visible), shown = vis;
  if (map) { var b = map.getBounds(); shown = vis.filter(function (h) { return b.contains([h.lat, h.lng]); }); }
  shown = shown.slice().sort(function (a, b2) { return a.mi - b2.mi; });
  return { vis: vis, shown: shown };
}
function listHead(x) {
  var n = x.shown.length;
  return n + (n === 1 ? ' host' : ' hosts') + (mapReady() ? ' in this area' : '');
}
function listHtml(x) {
  if (x.shown.length) return x.shown.map(hostCard).join('');
  if (x.vis.length) return '<p class="muted sec">Nothing in this part of the map. Zoom out.</p>';
  if (state.when) return '<div class="sec empty"><p class="muted">No chargers free ' + whenText() + '. Try another time.</p><button type="button" class="btn secondary slim" data-action="when-open">Pick another time</button></div>';
  return '<p class="muted sec">Nothing matches. Clear a filter.</p>';
}
function updateList() {
  var l = $('hlist'); if (!l) return;
  var x = exploreList();
  l.innerHTML = listHtml(x); $('list-h').textContent = listHead(x);
}

const whatLabel = function () { var b = bikeObj(); return b ? b.model : chipLabel(state.charger); };
const whenLabel = function () {
  var w = state.when;
  return (w ? dayLabel(w.day) + ' · ' + fmt(w.time) : 'Now') + ' · ' + state.dur + ' min';
};
RS.explore = function () {
  var f = state.filters, w = state.when, x = exploreList();
  var chips = [['avail', 'Available Now', f.avail && !w], ['night', 'Available Overnight', f.night]].map(function (c) {
    return '<button type="button" class="chip" data-action="filter" data-f="' + c[0] + '" aria-pressed="' + c[2] + '">' + c[1] + '</button>';
  }).join('');
  var body = '<div class="topbar brand">' + markSvg() + '<div class="brand-t"><span class="wordmark">SecondWind</span><span class="tagline">Reserve an e-bike charger.</span></div></div>' + sigHtml() +
    '<div class="qg"><span class="label q-l">What?</span>' +
    '<a class="chip chip-ch" href="#/bike" aria-label="Your bike: ' + esc(whatLabel()) + '">' + ic('bolt', 18) + '<span>' + esc(whatLabel()) + '</span>' + ic('chev', 16) + '</a>' +
    '<span class="label q-l">When?</span>' +
    '<button type="button" class="chip chip-when" data-action="when-open" aria-pressed="' + !!w + '">' + ic('cal', 18) + '<span>' + esc(whenLabel()) + '</span></button>' +
    '<div class="q-chips">' + chips + '</div></div>' +
    '<div class="q-where"><span class="label">Where?</span></div>' +
    '<div class="map" id="map"></div>' +
    '<div class="sec list-h"><h2 class="label" id="list-h">' + listHead(x) + '</h2></div>' +
    '<div class="list" id="hlist">' + listHtml(x) + '</div>';
  return { body: body, tabs: true, tab: 'explore' };
};

RS.host = function (id) {
  var h = hostById(id) || HOSTS[0];
  var body = '<div class="hero"><div class="hero-bar">' + backBtn('#/explore') + '</div>' +
    '<div class="photo" data-t="' + (h.idx % 4) + '"><span class="label">' + esc(h.type) + '</span></div></div>' +
    '<div class="sec"><h1 class="h1">' + esc(h.name) + '</h1><p class="muted">' + esc(h.type) + ' · ' + esc(h.town) + ' · ' + miText(h) + ' · ' + esc(h.hours) + '</p></div>' +
    '<div class="sec"><div class="ratings">' + ratingItem('Google', h.g) + ratingItem('Yelp', h.yp) + ratingItem('SecondWind riders', h.f) + '</div></div>' +
    '<div class="sec"><h2 class="label">Chargers here</h2><div class="rows">' + h.ch.map(function (c) {
      var fits = state.charger === c.t, w = state.when, n = w ? freeAt(h, c.t, w.day, w.time, durMins(state.dur)) : c.free;
      var txt = w ? (n ? n + ' free at ' : 'None free at ') + fmt(w.time) : (n ? n + ' free now' : 'Next free ' + esc(c.next || 'soon'));
      return '<div class="row"><div class="row-t"><b>' + c.n + '× ' + esc(CTYPES[c.t].name) + '</b><span class="muted small">' + txt + '</span></div>' + (fits ? '<span class="tag fill">Fits your bike</span>' : '') + '</div>';
    }).join('') + (h.hotel ? '<div class="row"><div class="row-t"><b>Overnight charging</b><span class="muted small">Leave your bike until morning</span></div></div>' : '') + '</div></div>' +
    '<div class="sec"><h2 class="label">The deal</h2>' + coupon(h.deal) + '</div>' +
    '<div class="sec"><h2 class="label">Amenities</h2><ul class="amen">' + h.amen.map(function (a) { return '<li>' + ic(AMEN[a][0], 22) + '<span>' + AMEN[a][1] + '</span></li>'; }).join('') + '</ul></div>' +
    '<div class="sec"><h2 class="label">Rider reviews</h2>' + h.rev.map(function (r) {
      return '<figure class="review"><blockquote>' + esc(r[1]) + '</blockquote><figcaption class="muted small">' + esc(r[0]) + ' · Charging experience</figcaption></figure>';
    }).join('') + '</div><div class="spacer"></div>';
  return { body: body, cta: '<a class="btn primary" href="#/reserve/' + h.id + '">Reserve a charger</a>', tabs: false };
};

/* ---- Shared "When" component: calendar + time wheel + duration. Used by the Explore sheet and inline on Reserve. ----
   The model `m` ({ day, time, dur, mo }) is state.sheet (ctx 'sheet') or state.reserve (ctx 'reserve'). time null = "Now" (sheet only). */
const WH = 44; // wheel row height in px
const wheelModel = function (ctx) { return ctx === 'sheet' ? state.sheet : ctx === 'sched' ? state.sched : state.reserve; };
function wheelSlots(day) {
  var out = [];
  for (var t = 360; t <= 1260; t += 30) { if (day === 0 && t < NOW) continue; out.push(t); }
  return out;
}
/* Normalise the model for its day, return the wheel items. cfg: { now: allow a "Now" item, host: reserve host or null }. */
function wheelItems(m, cfg) {
  var slots = wheelSlots(m.day), now = cfg.now && m.day === 0, dm = durMins(m.dur), items = [];
  if (now && (m.time == null || m.time < NOW)) m.time = null;
  else if (slots.indexOf(m.time) < 0) m.time = (m.time == null && slots.indexOf(750) >= 0) ? 750 : slots[0];
  if (now) items.push({ v: 'now', label: 'Now' });
  slots.forEach(function (t) {
    items.push({ v: t, label: fmt(t), taken: !!cfg.host && freeAt(cfg.host, state.charger, m.day, t, dm) === 0 });
  });
  return items;
}
/* dots: optional function(dayOffset) -> true to mark the day with a small dot (days with reservations). */
function calHtml(m, dots) {
  var first = Date.UTC(2026, 9 + m.mo, 1), off1 = Math.round((first - D0) / 864e5), lead = new Date(first).getUTCDay();
  var n = new Date(Date.UTC(2026, 10 + m.mo, 0)).getUTCDate(), d0 = new Date(first), i, off;
  var title = MONL[d0.getUTCMonth()] + ' ' + d0.getUTCFullYear();
  var out = '<div class="cal"><div class="cal-h"><button type="button" class="cal-nav" data-action="cal-nav" data-d="-1" aria-label="Previous month"' + (off1 <= 0 ? ' disabled' : '') + '>' + ic('back', 22) + '</button>' +
    '<b class="cal-m" aria-live="polite">' + title + '</b>' +
    '<button type="button" class="cal-nav" data-action="cal-nav" data-d="1" aria-label="Next month"' + (off1 + n > MAXDAY ? ' disabled' : '') + '>' + ic('chev', 22) + '</button></div>' +
    '<div class="cal-g" role="group" aria-label="' + title + '">' +
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (w) { return '<span class="cal-w label" aria-hidden="true">' + w + '</span>'; }).join('');
  for (i = 0; i < lead; i++) out += '<span></span>';
  for (i = 0; i < n; i++) {
    off = off1 + i;
    out += '<button type="button" class="cal-d' + (off === 0 ? ' today' : '') + '" data-action="cal-day" data-d="' + off + '" aria-pressed="' + (m.day === off) + '"' +
      (off < 0 || off > MAXDAY ? ' disabled' : '') + ' aria-label="' + dayName(off) + (off === 0 ? ', today' : '') + (dots && dots(off) ? ', has reservations' : '') + '">' + (i + 1) + (dots && off >= 0 && off <= MAXDAY && dots(off) ? '<i class="cal-dot" aria-hidden="true"></i>' : '') + '</button>';
  }
  return out + '</div></div>';
}
function wheelHtml(items, sel) {
  return '<div class="wheel-wrap"><div class="wheel" id="wheel" role="listbox" tabindex="0" aria-label="Start time">' + items.map(function (it, i) {
    var on = it.v === sel;
    return '<div class="wi' + (on ? ' on' : '') + (it.taken ? ' taken' : '') + '" role="option" id="wi-' + i + '" data-action="wheel-item" data-v="' + it.v + '" aria-selected="' + on + '"' + (it.taken ? ' aria-disabled="true"' : '') + '>' +
      it.label + (it.taken ? '<span class="sr"> taken</span>' : '') + '</div>';
  }).join('') + '</div></div>';
}
function durHtml(m, cfg) {
  return '<div class="durs" role="radiogroup" aria-label="How long">' + DURS.filter(function (d) { return !d.hotelOnly || (cfg.host && cfg.host.hotel); }).map(function (d) {
    return '<button type="button" class="dur" role="radio" aria-checked="' + (m.dur === d.k) + '" data-action="wh-dur" data-k="' + d.k + '">' +
      '<span class="dur-t"><b>' + d.label + '</b>' + (cfg.prices ? '<span class="dur-p">' + money(d.price) + '</span>' : '') + '</span>' +
      '<span class="dur-e">' + esc(chargeEst(d.k)) + '</span></button>';
  }).join('') + '</div>';
}
function whenCaption() {
  var b = bikeObj(), c = CTYPES[state.charger];
  if (state.charger === 'outlet') return 'You bring your own charger, so we can’t estimate the charge.';
  if (b) return 'Estimate for your ' + esc(b.model) + '. Charging slows above 80%.';
  return 'Typical for a ' + esc(c.short) + ' charger. <a class="lnk" href="#/bike">Add your bike</a> for a closer estimate. Charging slows above 80%.';
}
function whenHtml(ctx, m, cfg) {
  var items = wheelItems(m, cfg), sel = m.time == null ? 'now' : m.time;
  return '<div class="wh" data-ctx="' + ctx + '">' + calHtml(m) +
    '<div class="wh-row"><div class="wh-col"><span class="label">Start time</span>' + wheelHtml(items, sel) + '</div>' +
    '<div class="wh-col"><span class="label">How long</span>' + durHtml(m, cfg) + '</div></div>' +
    '<p class="wh-msg" id="wh-msg" role="status">' + (ctx === 'reserve' && reserveTaken() ? 'Taken. Scroll to another time.' : '') + '</p>' +
    '<p class="wh-cap muted small">' + whenCaption() + '</p></div>';
}
/* After any re-render, put the wheel back on the selected row (instantly), so the view matches the model. */
function restoreWheel() {
  var w = $('wheel'); if (!w) return;
  var i = Array.prototype.indexOf.call(w.children, w.querySelector('[aria-selected="true"]'));
  w.scrollTop = Math.max(0, i) * WH;
}
/* The wheel settled: read the centred row into the model and patch only the dependent DOM (never re-render, which would kill momentum). */
function settleWheel(w) {
  var n = w.children.length, i = Math.max(0, Math.min(n - 1, Math.round(w.scrollTop / WH))), it = w.children[i];
  w._tgt = null;
  if (!it || !w.isConnected) return; // a pending settle can outlive a wheel that was re-rendered away
  var ctx = w.closest('.wh').dataset.ctx, m = wheelModel(ctx);
  if (!m) return;
  m.time = it.dataset.v === 'now' ? null : +it.dataset.v;
  Array.prototype.forEach.call(w.children, function (c, j) { c.setAttribute('aria-selected', String(j === i)); c.classList.toggle('on', j === i); });
  w.setAttribute('aria-activedescendant', it.id);
  patchWhen(ctx);
}
function patchWhen(ctx) {
  if (ctx !== 'reserve') return;
  var t = reserveTaken(), msg = $('wh-msg'), b = document.querySelector('.cta [data-action="reserve"]');
  if (msg) msg.textContent = t ? 'Taken. Scroll to another time.' : '';
  if (b) b.disabled = t;
}
function wheelTo(w, i, smooth) {
  i = Math.max(0, Math.min(w.children.length - 1, i));
  w._tgt = i;
  w.scrollTo({ top: i * WH, behavior: smooth ? 'smooth' : 'auto' });
  if (Math.abs(w.scrollTop - i * WH) < 1) settleWheel(w);
}
function whenRerender(ctx) { if (ctx === 'sheet') renderSheet(); else render(true); }
var wheelTimer = null;
function onWheelScroll(e) {
  var w = e.target;
  if (!w || !w.classList || !w.classList.contains('wheel')) return;
  clearTimeout(wheelTimer);
  if (e.type === 'scrollend') settleWheel(w);
  else wheelTimer = setTimeout(function () { settleWheel(w); }, 140); // fallback where scrollend is missing
}

const reserveTaken = function () {
  var R = state.reserve, h = hostById(R.hostId);
  return R.time == null || freeAt(h, state.charger, R.day, R.time, durMins(R.dur)) === 0;
};

RS.reserve = function (id) {
  var h = hostById(id) || HOSTS[0], R = state.reserve;
  var w = state.when, wk = (w ? w.day + ':' + w.time : 'now') + ':' + state.dur + ':' + state.filters.night;
  if (R.hostId !== h.id || R.seed !== wk) {
    R.hostId = h.id; R.seed = wk;
    R.dur = w ? state.dur : (state.filters.night && h.hotel ? 'night' : state.dur);
    R.day = w ? w.day : 0; R.time = w ? w.time : null;
    if (!w) { // first slot that is free at this host today
      var free = wheelSlots(0).filter(function (t) { return freeAt(h, state.charger, 0, t, durMins(R.dur)) > 0; });
      R.time = free.length ? free[0] : null;
    }
    R.mo = monthIdx(R.day);
  }
  if (R.dur === 'night' && !h.hotel) R.dur = '60';
  var cur = durOpt(R.dur);
  var comp = whenHtml('reserve', R, { now: false, host: h, prices: true });
  var body = '<div class="topbar">' + backBtn('#/host/' + h.id) + '<span class="label">' + esc(h.name) + '</span></div>' +
    '<div class="sec"><h1 class="h1">Reserve a charger</h1></div>' +
    '<div class="sec tight">' + comp + '</div>' +
    '<div class="sec"><div class="rows">' +
    '<div class="row"><span>Charging</span><b>' + money(cur.price) + '</b></div>' +
    '<div class="row"><span>Refundable ' + money(HOLD) + ' hold: the cost of a replacement charger. Released after your session.</span></div>' +
    '<div class="row"><span>Free cancellation until 2 hours before</span></div></div></div><div class="spacer"></div>';
  return { body: body, cta: '<button type="button" class="btn primary" data-action="reserve"' + (reserveTaken() ? ' disabled' : '') + '>Reserve · ' + money(cur.price) + '</button>', tabs: false };
};

/* state.bookings holds every upcoming reservation; state.booking is the one open on the pass and session screens. */
function sortBookings() { state.bookings.sort(function (a, b) { return a.day - b.day || a.start - b.start; }); }
function ensureBooking() {
  if (!state.booking) {
    if (!state.bookings.length) state.bookings.push({ hostId: 'driftwood', day: 0, start: 750, dur: 60, durKey: '60', price: 7, charger: state.charger, seed: 4242 });
    state.booking = state.bookings[0];
  }
  return state.booking;
}
function dropBooking() {
  var i = state.bookings.indexOf(state.booking);
  if (i >= 0) state.bookings.splice(i, 1);
  state.booking = null;
}
const bookingEnd = function (b) { return b.start + b.dur; };
const bookingWin = function (b) {
  return b.durKey === 'night' ? fmt(b.start) + ' – 7:00 am next day' : win(b.start, bookingEnd(b));
};

RS.pass = function () {
  var b = ensureBooking(), h = hostById(b.hostId);
  var body = '<div class="topbar"><span class="label">Your pass</span></div>' +
    '<div class="sec"><div class="ticket"><div class="hero">' + sigHtml('big') +
    '<h1 class="h1">' + esc(h.name) + '</h1><p class="tk-line">' + dayLong(b.day) + ' · ' + bookingWin(b) + '</p>' +
    '<p class="muted">' + (b.charger === 'outlet' ? 'Outlet · bring your charger' : esc(CTYPES[b.charger].name) + ' charger') + '</p></div>' +
    '<div class="c-div"></div><div class="tk-body">' +
    '<div class="who">' + avatar('Sam K.') + '<div><b>Sam K.</b><div class="muted small">' + esc(state.bike || 'Own charger') + '</div></div></div>' +
    bib(codeFor(b.seed), 'bib-num') + '<div class="cd" aria-hidden="true"><i id="cd-bar"></i></div>' +
    '<p class="center muted small" id="cd-txt">New code in 30s</p>' +
    '<p class="center strong">Show this to staff when you arrive</p></div></div></div>' +
    '<div class="sec">' + coupon(h.deal) + '</div>' +
    '<div class="sec two"><button type="button" class="btn secondary" data-action="directions">' + ic('nav', 18) + 'Directions</button>' +
    '<button type="button" class="btn secondary" data-action="cancel-open">Cancel reservation</button></div>' +
    '<div class="sec"><button type="button" class="mock" data-action="simulate">Mock-up: simulate host check-in</button></div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'reservations' };
};

function startSession() {
  var b = ensureBooking();
  state.session = { start: Date.now(), dur: b.dur, extra: 0, hostId: b.hostId };
  if (b.hostId === 'driftwood') state.hostStatus.sam = 'charging';
}
const ratePerMin = function () { return state.session && state.session.night ? 0.17 : 0.39; };
function sessionCalc() {
  var s = state.session, el = (Date.now() - s.start) / 1000, rem = Math.max(0, s.dur - el);
  return { el: el, rem: rem, pct: Math.min(100, Math.round(el * ratePerMin())), mi: Math.round(el * 0.2), done: rem <= 0 };
}
RS.session = function () {
  if (!state.session) startSession();
  var b = ensureBooking(), h = hostById(state.session.hostId), c = sessionCalc();
  state.session.night = b.durKey === 'night';
  var body = '<div class="hero"><div class="topbar"><span class="label">' + esc(h.name) + '</span></div>' +
    '<div class="ring-wrap"><svg class="ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="ring-bg" cx="100" cy="100" r="88" pathLength="100"/><circle class="ring-fg" id="s-ring" cx="100" cy="100" r="88" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 100 100)"/></svg>' +
    '<div class="ring-in"><div class="bigtime" id="s-time">' + remText(c.rem) + '</div><div class="label" id="s-state">Charging</div></div></div></div>' +
    '<div class="sec"><div class="stats two"><div><div class="stat-n" id="s-pct">+' + c.pct + '%</div><div class="muted small">Estimated charge added</div></div>' +
    '<div><div class="stat-n" id="s-mi">' + c.mi + ' mi</div><div class="muted small">About, estimate</div></div></div></div>' +
    '<div class="sec">' + coupon(h.deal, '<span class="muted small">Ask for your deal before you leave</span>') + '</div><div class="spacer"></div>';
  return {
    body: body, tabs: false,
    cta: '<button type="button" class="btn primary" data-action="end-session">End session</button><button type="button" class="btn secondary" data-action="add30">Add 30 min · $4</button>'
  };
};

RS.rate = function () {
  var R = state.rate;
  if (!state.ended && !R.done) state.ended = { hostId: 'driftwood', total: 7, mins: 60 };
  var e = state.ended || state.receipt, h = hostById(e.hostId);
  if (R.done) {
    var body0 = '<div class="topbar"><span class="label">Receipt</span></div>' + sigHtml() +
      '<div class="sec"><div class="done-mark">' + ic('check', 40) + '</div><h1 class="h1">Thank you</h1><p class="muted">Your rating helps the next rider.</p>' + (R.stars < 5 ? '<p class="muted">Sorry it wasn\'t perfect. We\'ll look into it.</p>' : '') + '</div>' +
      '<div class="sec"><div class="rows"><div class="row"><span>' + esc(h.name) + '</span></div><div class="row"><span>Hold released</span><b>' + money(HOLD) + '</b></div><div class="row"><span>Total paid</span><b>$' + e.total.toFixed(2) + '</b></div></div></div><div class="spacer"></div>';
    return { body: body0, cta: '<a class="btn primary" href="#/reservations" data-action="rate-reset">View reservations</a>', tabs: false };
  }
  var body = '<div class="topbar"><span class="label">' + esc(h.name) + '</span></div>' +
    '<div class="sec"><h1 class="h1">How was the charging?</h1></div>' +
    '<div class="sec"><div class="stars" role="group" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star" data-action="star" data-n="' + n + '" aria-label="' + n + (n === 1 ? ' star' : ' stars') + '" aria-pressed="' + (R.stars === n) + '">' + ic('star', 40, n <= R.stars ? 'fill' : '') + '</button>';
    }).join('') + '</div></div>' +
    (R.stars ? '<div class="sec"><h2 class="label">' + (R.stars === 5 ? 'What went well?' : R.stars === 4 ? 'What could have been better?' : 'What went wrong?') + '</h2><div class="chips wrap flush">' +
      (R.stars === 5 ? TAGS_GOOD : TAGS_BAD).map(function (t) {
        return '<button type="button" class="chip" data-action="tag" data-tag="' + esc(t) + '" aria-pressed="' + (R.tags.indexOf(t) >= 0) + '">' + esc(t) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="sec"><label class="label" for="comment">Comment (optional)</label><textarea id="comment" class="input area" rows="3" placeholder="' + (R.stars === 5 ? 'Anything else?' : 'Tell us what happened') + '">' + esc(R.comment) + '</textarea></div>' : '') +
    '<div class="spacer"></div>';
  return { body: body, cta: '<button type="button" class="btn primary" data-action="submit-rate"' + (R.stars ? '' : ' disabled') + '>Submit</button>', tabs: false };
};

RS.reservations = function () {
  var body = '<div class="topbar"><span class="wordmark">Reservations</span></div>' + sigHtml() +
    '<div class="sec"><h2 class="label">Upcoming</h2>';
  if (state.bookings.length) {
    body += state.bookings.map(function (b, i) {
      return '<a class="res-item" href="#/pass" data-action="open-res" data-i="' + i + '"><div><b>' + esc(hostById(b.hostId).name) + '</b><div class="muted">' + dayLong(b.day) + ' · ' + bookingWin(b) + '</div></div><span class="res-r">' + money(b.price) + ic('chev', 16) + '</span></a>';
    }).join('');
  } else body += '<p class="muted">Nothing booked. Find a charger on Explore.</p>';
  body += '</div><div class="sec"><h2 class="label">Past</h2>' + state.past.map(function (p) {
    return '<div class="res-item"><div><b>' + esc(p.host) + '</b><div class="muted">' + p.date + ' · ' + p.dur + ' · ' + money(p.price) + '</div></div>' +
      '<span class="res-r">' + ic('star', 16, 'fill') + p.stars + '</span></div>';
  }).join('') + '</div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'reservations' };
};

RS.profile = function () {
  var row = function (icon, label, val, href, act) {
    var inner = ic(icon, 22) + '<span class="pr-l">' + label + '</span><span class="muted pr-v">' + val + '</span>' + ic('chev', 16);
    return href ? '<a class="prow" href="' + href + '">' + inner + '</a>' : '<button type="button" class="prow" data-action="' + act + '">' + inner + '</button>';
  };
  var body = '<div class="topbar"><span class="wordmark">Profile</span></div>' + sigHtml() +
    '<div class="sec who big">' + avatar('Sam K.', 'lg') + '<div><h1 class="h1">Sam K.</h1><p class="muted">' + esc(state.bike || chipLabel(state.charger)) + '</p></div></div>' +
    '<div class="sec rows">' + row('bike', 'My bike and charger', esc(chipLabel(state.charger)), '#/bike') +
    row('card', 'Payment', 'Visa ·· 4242', '', 'toast-pay') +
    row('help', 'Help', '', '', 'toast-help') + '</div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'profile' };
};

/* ============================== Host screens ============================= */
const STAT = { done: 'Done', charging: 'Charging', arriving: 'Arriving', later: 'Later' };
HS.today = function () {
  var list = hostRes();
  var cs = function (name, txt, on) { return '<div class="row"><div class="row-t"><b>' + name + '</b><span class="muted small">' + txt + '</span></div><span class="dot' + (on ? '' : ' on') + '"></span></div>'; };
  var body = '<div class="topbar"><span class="wordmark">Today</span><span class="tag">Host</span></div>' + sigHtml() +
    '<div class="sec"><p class="muted">Driftwood Coffee Roasters · ' + (state.host.open ? 'Open' : 'Paused') + '</p></div>' +
    '<div class="sec"><h2 class="label">Chargers</h2><div class="rows">' +
    UNITS.map(function (x) {
      var cur = list.find(function (r) { return r.unit === x.id && r.status === 'charging'; });
      return cs(x.name, cur ? 'Charging · ' + esc(cur.name) : 'Free', !cur);
    }).join('') + '</div></div>' +
    '<div class="sec"><h2 class="label">Reservations</h2><div class="rows">' + list.map(function (r) {
      var tag = r.status === 'arriving' ? 'Arriving ' + fmt(r.start).replace(' pm', '').replace(' am', '') : STAT[r.status];
      var cls = r.status === 'charging' ? 'fill' : r.status === 'arriving' ? 'ink' : '';
      var inner = avatar(r.name) + '<div class="row-t"><b>' + esc(r.name) + '</b><span class="muted small">' + win(r.start, r.end) + ' · ' + esc(CTYPES[r.type].short) + '</span></div><span class="tag ' + cls + '">' + tag + '</span>';
      if (r.status === 'done') return '<div class="row res-row">' + inner + '</div>';
      return '<a class="row res-row" href="' + (r.status === 'charging' ? '#/h/session/' : '#/h/checkin/') + r.id + '">' + inner + '</a>';
    }).join('') + '</div></div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'today' };
};

function findRes(id) { return hostRes().find(function (r) { return r.id === id; }) || hostRes().find(function (r) { return r.id === 'leo'; }); }

HS.checkin = function (id) {
  var r = findRes(id);
  var body = '<div class="topbar">' + backBtn('#/h/today') + '<span class="label">Check in</span></div>' +
    '<div class="sec center">' + avatar(r.name, 'lg') + '<h1 class="h1">' + esc(r.name) + '</h1><p class="muted">' + esc(r.bike) + '</p>' +
    '<p class="strong">' + win(r.start, r.end) + '</p><p class="muted">Hand over ' + r.charger + ' · ' + esc(CTYPES[r.type].name) + '</p></div>' +
    '<div class="sec">' + bib(codeFor(r.seed)) + '<p class="center strong">Match this to the rider’s phone</p>' +
    (state.mismatch ? '<div class="note warn">Ask the rider to reopen their pass and read the code again. Keep the charger until it matches.</div>' : '') + '</div><div class="spacer"></div>';
  return {
    body: body, tabs: false,
    cta: '<button type="button" class="btn primary" data-action="h-start" data-id="' + r.id + '">Code matches — start charging</button>' +
      '<button type="button" class="btn text" data-action="h-nomatch">Doesn’t match</button>'
  };
};

function hsCalc() {
  var s = state.host.hsession, el = (Date.now() - s.start) / 1000;
  return Math.max(0, s.dur - el);
}
HS.session = function (id) {
  var r = findRes(id), hs = state.host.hsession;
  if (!hs || hs.id !== r.id) {
    var dur = r.end - r.start;
    state.host.hsession = { id: r.id, dur: dur, start: r.id === 'maya' ? Date.now() - (dur - 34) * 1000 : Date.now() };
    state.host.redeemed = false;
    state.hostStatus[r.id] = 'charging';
  }
  var red = state.host.redeemed;
  var body = '<div class="hero"><div class="topbar">' + backBtn('#/h/today') + '<span class="label">Charging</span></div>' +
    '<div class="center hero-in"><div class="bigtime" id="hs-time">' + remText(hsCalc()) + '</div><p class="muted">left · ' + r.charger + ' · ' + esc(r.name) + '</p></div></div>' +
    '<div class="sec"><h2 class="label">Rider deal</h2>' + coupon(hostById('driftwood').deal,
      '<button type="button" class="btn ' + (red ? 'primary' : 'secondary') + ' slim" data-action="h-redeem" aria-pressed="' + red + '">' + (red ? ic('check', 18) + 'Deal redeemed' : 'Mark deal redeemed') + '</button>') + '</div>' +
    '<div class="sec"><button type="button" class="btn text" data-action="h-report">' + ic('alert', 18) + 'Report a problem</button></div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'today', cta: '<button type="button" class="btn primary" data-action="h-end" data-id="' + r.id + '">End session</button>' };
};

HS.earnings = function () {
  var weeks = [38, 52, 44, 52], max = 60;
  var bars = weeks.map(function (v, i) {
    var hgt = Math.round(v / max * 100), x = 20 + i * 76;
    return '<rect class="bar' + (i === 3 ? ' cur' : '') + '" x="' + x + '" y="' + (120 - hgt) + '" width="56" height="' + hgt + '"/>' +
      '<text x="' + (x + 28) + '" y="' + (112 - hgt) + '" text-anchor="middle" class="bar-v">$' + v + '</text>' +
      '<text x="' + (x + 28) + '" y="140" text-anchor="middle" class="bar-l">Wk ' + (i + 1) + '</text>';
  }).join('');
  var h = hostById('driftwood');
  var body = '<div class="topbar"><span class="wordmark">Earnings</span><span class="tag">Host</span></div>' + sigHtml() +
    '<div class="sec"><p class="label">This month</p><div class="stat-big">$186</div><p class="muted">Charging share earned</p></div>' +
    '<div class="sec"><div class="stats two"><div><div class="stat-n">88</div><div class="muted small">Sessions</div></div><div><div class="stat-n">61</div><div class="muted small">Deals redeemed</div></div></div></div>' +
    '<div class="sec"><h2 class="label">Weekly earnings</h2><svg class="chart" viewBox="0 0 340 150" role="img" aria-label="Weekly earnings: week 1 $38, week 2 $52, week 3 $44, week 4 $52">' + bars + '</svg></div>' +
    '<div class="sec"><h2 class="label">Ratings</h2><div class="ratings">' + ratingItem('Google', h.g) + ratingItem('Yelp', h.yp) + ratingItem('SecondWind riders', h.f) + '</div></div>' +
    '<div class="sec"><div class="row"><span>Next payout</span><b>Oct 15 · $186</b></div></div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'earnings' };
};

/* Short status of a charger for today: charging now, its next reservation, or free all day. */
function unitStatus(x) {
  var list = unitAgenda(x, 0), cur = list.find(function (r) { return r.st === 'charging'; });
  if (cur) return 'Charging until ' + fmt(cur.end);
  var next = list.find(function (r) { return r.st === 'upcoming'; });
  return next ? 'Next: ' + fmt(next.start) : 'Free today';
}
HS.offer = function () {
  var H = state.host, h = hostById('driftwood');
  var body = '<div class="topbar"><span class="wordmark">Offer</span><span class="tag">Host</span></div>' + sigHtml() +
    '<div class="sec"><div class="row sw-row"><div class="row-t"><b>' + (H.open ? 'Open' : 'Paused') + '</b><span class="muted small">' + (H.open ? 'Accepting reservations' : 'No new reservations') + '</span></div>' +
    '<button type="button" class="switch" role="switch" aria-checked="' + H.open + '" aria-label="Accepting reservations" data-action="offer-toggle"><i></i></button></div></div>' +
    '<div class="sec"><div class="row"><span>Hours</span><b>' + h.hours + '</b></div></div>' +
    '<div class="sec"><h2 class="label">Chargers</h2><div class="rows">' + UNITS.map(function (x) {
      return '<a class="row unit" href="#/h/charger/' + x.id + '"><div class="row-t"><b>' + x.name + '</b><span class="muted small">' + esc(CTYPES[x.t].name) + ' · ' + unitStatus(x) + '</span></div>' + ic('chev', 16) + '</a>';
    }).join('') + '</div></div>' +
    '<div class="sec"><div class="row-h"><h2 class="label">Rider deal</h2><button type="button" class="btn text slim" data-action="edit-deal">' + ic('edit', 16) + 'Edit</button></div>' + coupon(h.deal) + '</div>' +
    '<div class="sec"><button type="button" class="prow" data-action="h-report">' + ic('alert', 22) + '<span class="pr-l">Report a problem</span>' + ic('chev', 16) + '</button></div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'offer' };
};

/* One charger's schedule: month calendar (dot = has reservations) and the agenda for the chosen day. */
HS.charger = function (id) {
  var x = unitById(id) || UNITS[0], S = state.sched;
  if (S.unit !== x.id) { S.unit = x.id; S.day = 0; S.mo = 0; }
  var list = unitAgenda(x, S.day), mins = list.reduce(function (n, r) { return n + r.end - r.start; }, 0);
  var tagCls = { done: '', charging: 'fill', upcoming: 'ink' }, tagTxt = { done: 'Done', charging: 'Charging', upcoming: 'Upcoming' };
  var head = '<b>' + dayLong(S.day) + '</b> <span class="muted">· ' + (list.length ? list.length + (list.length === 1 ? ' reservation' : ' reservations') + ' · ' + bookedText(mins) + ' booked' : 'No reservations') + '</span>';
  var rows = list.map(function (r) {
    var inner = '<div class="row-t"><b>' + win(r.start, r.end) + '</b><span class="muted small">' + esc(r.name) + ' · ' + esc(r.bike.replace(/^Specialized /, '')) + '</span></div>' +
      '<span class="tag ' + tagCls[r.st] + '">' + tagTxt[r.st] + '</span>';
    if (r.id && r.st !== 'done') return '<a class="row res-row" href="' + (r.st === 'charging' ? '#/h/session/' : '#/h/checkin/') + r.id + '">' + inner + '</a>';
    return '<div class="row res-row">' + inner + '</div>';
  }).join('');
  var body = '<div class="topbar">' + backBtn('#/h/offer') + '<span class="label">' + x.name + '</span></div>' +
    '<div class="sec tight"><h1 class="h1">' + x.name + '</h1><p class="muted">' + esc(CTYPES[x.t].name) + ' · Reservations</p></div>' +
    '<div class="sec tight"><div class="wh" data-ctx="sched">' + calHtml(S, function (d) { return unitAgenda(x, d).length > 0; }) + '</div></div>' +
    '<div class="sec"><h2 class="ag-h">' + head + '</h2>' + (rows ? '<div class="rows">' + rows + '</div>' : '') + '</div><div class="spacer"></div>';
  return { body: body, tabs: true, tab: 'offer' };
};

/* ================================ Render ================================= */
const $screen = $('screen'), $tabs = $('tabs'), $sheet = $('sheet-root');
const RTABS = [['explore', 'Explore', 'explore', '#/explore'], ['reservations', 'Reservations', 'ticket', '#/reservations'], ['profile', 'Profile', 'user', '#/profile']];
const HTABS = [['today', 'Today', 'bolt', '#/h/today'], ['earnings', 'Earnings', 'coin', '#/h/earnings'], ['offer', 'Offer', 'store', '#/h/offer']];

function render(keep) {
  var r = parse(), map = r.host ? HS : RS, fn = map[r.name];
  if (!fn) { location.replace(home(r.host ? 'host' : 'rider')); return; }
  var old = $('scroll'), top = keep && old ? old.scrollTop : 0;
  state.mode = r.host ? 'host' : 'rider';
  store.set('fl.mode', state.mode);
  var out = fn(r.id) || {};
  $screen.innerHTML = '<div class="scroll' + (out.cta ? ' has-cta' : '') + (out.tabs ? '' : ' no-tabs') + '" id="scroll">' + out.body + '</div>' +
    (out.cta ? '<div class="cta">' + out.cta + '</div>' : '');
  $('scroll').scrollTop = top;
  $tabs.hidden = !out.tabs;
  $('app').classList.toggle('with-tabs', !!out.tabs);
  $tabs.innerHTML = (r.host ? HTABS : RTABS).map(function (t) {
    return '<a href="' + t[3] + '"' + (out.tab === t[0] ? ' aria-current="page"' : '') + '>' + ic(t[2], 24) + '<span>' + t[1] + '</span></a>';
  }).join('');
  document.querySelectorAll('.rb-toggle button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)); });
  mountMap();
  renderSheet();
  restoreWheel();
  tick();
}

function sheetBody(s) {
  var b = state.booking, R = state.reserve;
  if (s.kind === 'pay') {
    return '<h2 class="h1">Pay ' + money(s.price) + ' with Visa ·· 4242</h2><p class="muted">Plus a refundable ' + money(HOLD) + ' hold, released after your session. Mock-up: no real payment.</p>' +
      '<button type="button" class="btn primary" data-action="pay">Confirm and pay</button><button type="button" class="btn text" data-action="sheet-close">Not now</button>';
  }
  if (s.kind === 'cancel') {
    return '<h2 class="h1">Cancel this reservation?</h2><p class="muted">Free cancellation until 2 hours before your slot. Your hold is released.</p>' +
      '<button type="button" class="btn primary" data-action="cancel-confirm">Cancel reservation</button><button type="button" class="btn text" data-action="sheet-close">Keep it</button>';
  }
  if (s.kind === 'report') {
    return '<h2 class="h1">Report a problem</h2><div class="rows">' + ['Charger damaged', 'Charger missing', 'Rider issue', 'Other'].map(function (o) {
      return '<button type="button" class="prow" data-action="report-opt" data-o="' + o + '"><span class="pr-l">' + o + '</span>' + ic('chev', 16) + '</button>';
    }).join('') + '</div>';
  }
  if (s.kind === 'deal') {
    return '<h2 class="h1">Edit rider deal</h2><label class="label" for="deal-input">Deal</label><input id="deal-input" class="input" type="text" value="' + esc(hostById('driftwood').deal) + '">' +
      '<button type="button" class="btn primary" data-action="save-deal">Save</button><button type="button" class="btn text" data-action="sheet-close">Cancel</button>';
  }
  if (s.kind === 'when') {
    return '<h2 class="h1">When do you want to charge?</h2>' +
      '<div class="sheet-scroll">' + whenHtml('sheet', s, { now: true, host: null, prices: false }) + '</div>' +
      '<div class="sheet-cta"><button type="button" class="btn primary" data-action="when-apply">Show chargers</button></div>';
  }
  return '';
}
function renderSheet() {
  var s = state.sheet, old = document.querySelector('.sheet-scroll'), top = old ? old.scrollTop : 0;
  $sheet.hidden = !s;
  $sheet.innerHTML = s ? '<div class="scrim" data-action="sheet-close"></div><div class="sheet' + (s.kind === 'when' ? ' when' : '') + '" role="dialog" aria-modal="true"' + (s.kind === 'when' ? ' aria-label="When do you want to charge?"' : '') + '><div class="grab"></div>' + sheetBody(s) + '</div>' : '';
  var sc = document.querySelector('.sheet-scroll');
  if (sc && old) sc.scrollTop = top;
  restoreWheel();
}
function toast(msg) {
  var t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  $('app').appendChild(t);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2300);
}

/* ============================ Live updates (1s) ========================== */
function tick() {
  var r = parse(), el;
  if (!r.host && r.name === 'pass' && state.booking) {
    var secs = 30 - ((Date.now() / 1000) % 30);
    el = $('bib-num'); if (el) { var c = codeFor(state.booking.seed); if (el.textContent !== c) el.textContent = c; }
    el = $('cd-bar'); if (el) el.style.width = (secs / 30 * 100).toFixed(1) + '%';
    el = $('cd-txt'); if (el) el.textContent = 'New code in ' + Math.ceil(secs) + 's';
  }
  if (!r.host && r.name === 'session' && state.session) {
    var c2 = sessionCalc();
    el = $('s-time'); if (el) el.textContent = remText(c2.rem);
    el = $('s-pct'); if (el) el.textContent = '+' + c2.pct + '%';
    el = $('s-mi'); if (el) el.textContent = c2.mi + ' mi';
    el = $('s-ring'); if (el) el.setAttribute('stroke-dasharray', (Math.min(1, c2.el / state.session.dur) * 100).toFixed(1) + ' 100');
    el = $('s-state'); if (el) el.textContent = c2.done ? 'Complete' : 'Charging';
  }
  if (r.host && r.name === 'session' && state.host.hsession) {
    el = $('hs-time'); if (el) el.textContent = remText(hsCalc());
  }
}
setInterval(tick, 1000);

/* ================================ Actions ================================ */
const A = {
  go: function (el) { go(el.dataset.to); },
  mode: function (el) { state.mode = el.dataset.mode; go(home(state.mode)); },
  'bike-tab': function (el) {
    state.bikeTab = el.dataset.tab;
    if (state.bikeTab === 'pick' && state.bikePick && CTYPES[state.bikePick.t].ok) state.pending = state.bikePick.t;
    render(true);
  },
  'bike-make': function (el) {
    var m = el.dataset.make;
    if (m === state.bikeMake) return;
    state.bikeMake = m; state.bikeQuery = '';
    if (state.bikePick && state.bikePick.make !== m) state.bikePick = null;
    render(true);
  },
  'bike-pick': function (el) {
    state.bikePick = bikeByName(el.dataset.n);
    if (!state.bikePick) return;
    if (CTYPES[state.bikePick.t].ok) state.pending = state.bikePick.t;
    render(true);
  },
  'bike-continue': function () {
    var viaBike = state.bikeTab === 'find';
    var t = viaBike ? state.bikePick && state.bikePick.make === state.bikeMake && state.bikePick.t : state.pending;
    if (!t || !CTYPES[t].ok) return;
    state.charger = t; state.chargerChosen = true;
    state.bike = viaBike ? state.bikePick.name : null;
    store.set('fl.charger', t); store.set('fl.bike', state.bike || '');
    go('#/explore');
  },
  filter: function (el) {
    var k = el.dataset.f;
    if (k === 'avail' && state.when) { state.when = null; state.filters.avail = true; }
    else state.filters[k] = !state.filters[k];
    render(true);
  },
  'when-open': function () {
    var w = state.when, day = w ? w.day : 0;
    state.sheet = { kind: 'when', day: day, time: w ? w.time : null, dur: state.dur, mo: monthIdx(day) };
    renderSheet();
  },
  'when-apply': function () {
    var s = state.sheet;
    state.dur = s.dur;
    if (s.day === 0 && s.time == null) state.when = null;
    else { state.when = { day: s.day, time: s.time }; state.filters.avail = false; }
    state.sheet = null; render(true);
  },
  'cal-day': function (el) { var ctx = el.closest('.wh').dataset.ctx; wheelModel(ctx).day = +el.dataset.d; whenRerender(ctx); },
  'cal-nav': function (el) { var ctx = el.closest('.wh').dataset.ctx; wheelModel(ctx).mo += +el.dataset.d; whenRerender(ctx); },
  'wh-dur': function (el) { var ctx = el.closest('.wh').dataset.ctx; wheelModel(ctx).dur = el.dataset.k; whenRerender(ctx); },
  'wheel-item': function (el) { var w = el.parentNode; wheelTo(w, Array.prototype.indexOf.call(w.children, el), true); },
  reserve: function () {
    var R = state.reserve; if (reserveTaken()) return;
    state.sheet = { kind: 'pay', price: durOpt(R.dur).price }; renderSheet();
  },
  pay: function () {
    var R = state.reserve, d = durOpt(R.dur), h = hostById(R.hostId);
    var mins = d.k === 'night' ? 24 * 60 + 420 - R.time : d.mins;
    state.booking = { hostId: h.id, day: R.day, start: R.time, dur: mins, durKey: d.k, price: d.price, charger: state.charger, seed: 4242 + state.bookings.length * 37 };
    state.bookings.push(state.booking); sortBookings();
    state.session = null; state.rate = { stars: 0, tags: [], comment: '', done: false }; state.ended = null;
    delete state.hostStatus.sam;
    go('#/pass');
  },
  'sheet-close': function () { state.sheet = null; renderSheet(); },
  directions: function () { toast('Mock-up: opens your maps app'); },
  'cancel-open': function () { state.sheet = { kind: 'cancel' }; renderSheet(); },
  'open-res': function (el) { state.booking = state.bookings[+el.dataset.i] || null; state.session = null; },
  'cancel-confirm': function () { dropBooking(); state.session = null; delete state.hostStatus.sam; go('#/reservations'); toast('Reservation cancelled'); },
  simulate: function () { startSession(); go('#/session'); },
  add30: function () { state.session.dur += 30; state.session.extra += 4; render(true); toast('Added 30 min · $4'); },
  'end-session': function () {
    var b = ensureBooking(), s = state.session || { extra: 0 };
    state.ended = { hostId: b.hostId, total: b.price + s.extra, mins: b.dur + s.extra * 7.5 };
    state.session = null; delete state.hostStatus.sam;
    go('#/rate');
  },
  star: function (el) {
    var n = +el.dataset.n;
    if (rateKind(n) !== rateKind(state.rate.stars)) state.rate.tags = []; // switching between the compliment and issue sets clears tags
    state.rate.stars = n; render(true);
  },
  tag: function (el) {
    var t = el.dataset.tag, i = state.rate.tags.indexOf(t);
    if (i >= 0) state.rate.tags.splice(i, 1); else state.rate.tags.push(t);
    render(true);
  },
  'submit-rate': function () {
    var e = state.ended || { hostId: 'driftwood', total: 7 }, h = hostById(e.hostId);
    state.past.unshift({ host: h.name, date: 'Oct 8', dur: (e.mins >= 600 ? 'Overnight' : Math.round(e.mins || 60) + ' min'), price: e.total, stars: state.rate.stars });
    state.receipt = e; state.rate.done = true; dropBooking(); state.ended = null;
    render(false);
  },
  'rate-reset': function () { state.rate = { stars: 0, tags: [], comment: '', done: false }; state.receipt = null; },
  'toast-pay': function () { toast('Mock-up: Visa ·· 4242 is the only card'); },
  'toast-help': function () { toast('Mock-up: Help opens support'); },
  'h-start': function (el) {
    var r = findRes(el.dataset.id);
    state.host.hsession = { id: r.id, dur: r.end - r.start, start: Date.now() };
    state.host.redeemed = false; state.hostStatus[r.id] = 'charging';
    go('#/h/session/' + r.id);
  },
  'h-nomatch': function () { state.mismatch = true; render(true); },
  'h-redeem': function () { state.host.redeemed = !state.host.redeemed; render(true); },
  'h-end': function (el) { state.hostStatus[el.dataset.id] = 'done'; state.host.hsession = null; go('#/h/today'); },
  'h-report': function () { state.sheet = { kind: 'report' }; renderSheet(); },
  'report-opt': function () { state.sheet = null; renderSheet(); toast('Reported. We will follow up (mock-up)'); },
  'offer-toggle': function () { state.host.open = !state.host.open; render(true); },
  'edit-deal': function () { state.sheet = { kind: 'deal' }; renderSheet(); },
  'save-deal': function () {
    var v = ($('deal-input').value || '').trim();
    if (v) hostById('driftwood').deal = v;
    state.sheet = null; render(true);
  }
};

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  var f = A[el.dataset.action];
  if (f) f(el, e);
});
document.addEventListener('scroll', onWheelScroll, true);
document.addEventListener('scrollend', onWheelScroll, true);
document.addEventListener('keydown', function (e) {
  var t = e.target;
  if (t && t.classList && t.classList.contains('wheel') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    wheelTo(t, (t._tgt != null ? t._tgt : Math.round(t.scrollTop / WH)) + (e.key === 'ArrowDown' ? 1 : -1), true);
    return;
  }
  if (e.key === 'Escape' && state.sheet) { state.sheet = null; renderSheet(); return; }
  if (e.key === ' ' && e.target.classList && e.target.classList.contains('leaflet-marker-icon')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', function (e) {
  if (e.target.id === 'bike-q') { state.bikeQuery = e.target.value; $('bike-results').innerHTML = bikeResultsHtml(); }
  else if (e.target.id === 'comment') state.rate.comment = e.target.value;
});
document.addEventListener('change', function (e) {
  if (e.target.name === 'ch') state.pending = e.target.value;
});
$('design-select').addEventListener('change', function (e) { setDesign(e.target.value); });
window.addEventListener('hashchange', function () { state.sheet = null; render(false); });

/* ================================== Init ================================= */
function setDesign(d) {
  if (DESIGNS.indexOf(d) < 0) d = 'pave';
  state.design = d;
  document.documentElement.dataset.design = d;
  $('design-select').value = d;
  applyTiles();
  store.set('fl.design2', d);
}

(function init() {
  var q = new URLSearchParams(location.search);
  setDesign(q.get('design') || store.get('fl.design2') || 'pave');
  var ch = q.get('charger') || store.get('fl.charger');
  if (ch && CTYPES[ch] && CTYPES[ch].ok) {
    state.charger = ch; state.pending = ch; state.chargerChosen = true;
    var bk = BIKES.find(function (b) { return b.t === ch && b.name === store.get('fl.bike'); }), db = defaultBike();
    if (bk) { state.bikePick = bk; state.bike = bk.name; }
    else if (db && ch === db.t && !store.get('fl.bike')) { state.bikePick = db; state.bike = db.name; }
    else { state.bikePick = null; state.bike = store.get('fl.bike') || null; if (!state.bike) state.bikeTab = 'pick'; }
  }
  state.bikeMake = bikeObj() ? bikeObj().make : MAKES[0];
  var m = q.get('mode') || store.get('fl.mode');
  state.mode = m === 'host' ? 'host' : 'rider';
  var h = location.hash;
  if (!h || h === '#' || h === '#/') history.replaceState(null, '', location.pathname + location.search + home(state.mode));
  render(false);
})();
