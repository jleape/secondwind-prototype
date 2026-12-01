'use strict';
/* SecondWind mock-up: charger families and e-bike models. Loaded before app.js.

   CTYPES[key]
     name   full charger name shown in lists
     short  short name for chips (14 characters or fewer)
     fits   one line on which bikes it fits ('' if none)
     ok     true if SecondWind hosts stock this charger at launch (false shows "Coming soon")
            Launch chargers: Turbo is 42V 4A; Turbo SL is 54.6V 3A. The 2025 Turbo Levo 4 needs the
            58.8V "3.1" charger instead, which hosts do not stock yet.
     watts  charger output in watts (0 for 'outlet': the rider brings their own)
     wh     typical battery size in Wh for bikes on this charger (used when the rider picked a charger, not a bike)
     range  typical full-charge range in miles for those bikes

   BIKES rows: [make, model, charger key, battery Wh, full-charge range in miles]

   DATA IS APPROXIMATE: researched November 2026 from manufacturer pages, retailer listings and bike media.
   Wh and range are the most common current configuration and a mid-point of claimed range; charger watts are
   volts x amps of the standard charger shipped with the bike. Lower-confidence: Aventon, Rad Power, Trek
   Allant+/Charter+/Verve+/Marlin+/Dual Sport+, TQ charger watts, Specialized Kenevo charger, 3.1 charger watts. */

const CTYPES = {
  'turbo': { name: 'Specialized Turbo', short: 'Turbo', fits: 'Fits Turbo Levo (to 2024), Kenevo, Vado, Como, Tero', ok: true, watts: 168, wh: 710, range: 55 },
  'turbo-sl': { name: 'Specialized Turbo SL', short: 'Turbo SL', fits: 'Fits Levo SL, Kenevo SL, Creo, Vado SL, Como SL', ok: true, watts: 164, wh: 320, range: 60 },
  'bosch-smart': { name: 'Bosch Smart System', short: 'Bosch Smart', fits: 'Fits Trek Powerfly, Rail+, Allant+, Verve+', ok: false, watts: 168, wh: 625, range: 50 },
  'lectric': { name: 'Lectric 48V', short: 'Lectric', fits: 'Fits Lectric XP, XPeak, XPedition, XPress', ok: false, watts: 109, wh: 600, range: 50 },
  'rad': { name: 'Rad Power 48V', short: 'Rad Power', fits: 'Fits RadWagon, RadRunner, RadRover, RadCity', ok: false, watts: 109, wh: 700, range: 45 },
  'aventon': { name: 'Aventon 36V', short: 'Aventon', fits: 'Fits Aventon Level, Aventure, Pace, Soltera', ok: false, watts: 168, wh: 700, range: 55 },
  'tq': { name: 'TQ HPR', short: 'TQ HPR', fits: 'Fits Trek Fuel EXe, Fuel+, Checkpoint+, Domane+ SLR', ok: false, watts: 118, wh: 400, range: 40 },
  'turbo-31': { name: 'Specialized Turbo 3.1', short: 'Turbo 3.1', fits: 'Fits Turbo Levo 4 (2025 on). The standard Turbo charger does not fit', ok: false, watts: 200, wh: 840, range: 45 },
  'bosch-classic': { name: 'Bosch eBike System 2', short: 'Bosch Classic', fits: 'Fits Bosch bikes from before 2022', ok: false, watts: 168, wh: 500, range: 45 },
  'outlet': { name: 'Outlet only', short: 'Own charger', fits: 'I carry my own charger', ok: true, watts: 0, wh: 0, range: 0 }
};
const CHARGER_ORDER = ['turbo', 'turbo-sl', 'bosch-smart', 'lectric', 'rad', 'aventon', 'tq', 'turbo-31', 'bosch-classic', 'outlet'];

const BIKES = [
  // Specialized
  ['Specialized', 'Turbo Levo (to 2024)', 'turbo', 700, 40],
  ['Specialized', 'Turbo Levo 4 (2025 on)', 'turbo-31', 840, 45],
  ['Specialized', 'Turbo Kenevo', 'turbo', 700, 35],
  ['Specialized', 'Turbo Vado', 'turbo', 710, 60],
  ['Specialized', 'Turbo Como', 'turbo', 710, 60],
  ['Specialized', 'Turbo Tero', 'turbo', 710, 55],
  ['Specialized', 'Turbo Tero X', 'turbo', 710, 55],
  ['Specialized', 'Turbo Levo SL', 'turbo-sl', 320, 40],
  ['Specialized', 'Turbo Kenevo SL', 'turbo-sl', 320, 35],
  ['Specialized', 'Turbo Creo', 'turbo-sl', 320, 80],
  ['Specialized', 'Turbo Vado SL', 'turbo-sl', 320, 80],
  ['Specialized', 'Turbo Como SL', 'turbo-sl', 320, 60],
  // Trek
  ['Trek', 'Powerfly', 'bosch-smart', 625, 45],
  ['Trek', 'Rail+', 'bosch-smart', 800, 40],
  ['Trek', 'Allant+', 'bosch-smart', 625, 60],
  ['Trek', 'Charter+', 'bosch-smart', 625, 55],
  ['Trek', 'Verve+', 'bosch-smart', 500, 50],
  ['Trek', 'Marlin+', 'bosch-smart', 400, 40],
  ['Trek', 'Dual Sport+', 'bosch-smart', 500, 50],
  ['Trek', 'Fuel EXe', 'tq', 360, 30],
  ['Trek', 'Fuel+', 'tq', 580, 40],
  ['Trek', 'Checkpoint+', 'tq', 360, 45],
  ['Trek', 'Domane+ SLR', 'tq', 360, 45],
  // Lectric
  ['Lectric', 'XP 4.0', 'lectric', 500, 45],
  ['Lectric', 'XPeak', 'lectric', 557, 50],
  ['Lectric', 'XPedition', 'lectric', 840, 60],
  ['Lectric', 'XP Trike', 'lectric', 624, 50],
  ['Lectric', 'XPress', 'lectric', 672, 50],
  ['Lectric', 'ONE', 'lectric', 672, 50],
  // Rad Power
  ['Rad Power', 'RadWagon 5', 'rad', 720, 60],
  ['Rad Power', 'RadRunner 3 Plus', 'rad', 672, 45],
  ['Rad Power', 'RadRover 6 Plus', 'rad', 672, 35],
  ['Rad Power', 'RadCity 5 Plus', 'rad', 672, 45],
  ['Rad Power', 'Radster', 'rad', 672, 45],
  ['Rad Power', 'RadExpand 5', 'rad', 500, 40],
  // Aventon
  ['Aventon', 'Level.3', 'aventon', 733, 60],
  ['Aventon', 'Aventure.3', 'aventon', 733, 55],
  ['Aventon', 'Pace 500.3', 'aventon', 550, 45],
  ['Aventon', 'Soltera 3', 'aventon', 400, 40],
  ['Aventon', 'Abound', 'aventon', 720, 45]
].map(function (b) { return { make: b[0], model: b[1], t: b[2], wh: b[3], range: b[4], name: b[0] + ' ' + b[1] }; });
