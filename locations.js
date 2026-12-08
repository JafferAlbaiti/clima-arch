/* =====================================
   CLIMA ARCH
   PLACES (the list used by every tool)

   HOW TO ADD A PLACE
   1. Copy one line below, for example the Kampala line.
   2. Paste it on a new line inside the right country group
      (or start a new country group at the end).
   3. Change the key (a short lowercase word with no spaces),
      then the name, country, region, latitude, longitude and
      timezone. The region is the area of the country, for
      example "Central" or "Coast". Places with the same region
      are listed together, and people can search by region too.
   4. Keep the comma at the end of the line.
   5. Save. The place appears in every tool by itself.

   latitude  : north is positive, south is negative
   longitude : east is positive, west is negative
   timezone  : hours ahead of UTC (East Africa is 3)
===================================== */

const CLIMA_LOCATIONS = {

  // UGANDA — UTC+3
  kampala:       { name: "Kampala",     country: "Uganda", region: "Central", latitude: 0.3476,  longitude: 32.5825, timezone: 3 },
  entebbe:       { name: "Entebbe",     country: "Uganda", region: "Central", latitude: 0.0512,  longitude: 32.4637, timezone: 3 },
  jinja:         { name: "Jinja",       country: "Uganda", region: "Eastern", latitude: 0.4479,  longitude: 33.2026, timezone: 3 },
  gulu:          { name: "Gulu",        country: "Uganda", region: "Northern", latitude: 2.7746,  longitude: 32.2990, timezone: 3 },
  mbale:         { name: "Mbale",       country: "Uganda", region: "Eastern", latitude: 1.0644,  longitude: 34.1794, timezone: 3 },
  mbarara:       { name: "Mbarara",     country: "Uganda", region: "Western", latitude: -0.6072, longitude: 30.6545, timezone: 3 },
  "fort-portal": { name: "Fort Portal", country: "Uganda", region: "Western", latitude: 0.6710,  longitude: 30.2750, timezone: 3 },
  lira:          { name: "Lira",        country: "Uganda", region: "Northern", latitude: 2.2499,  longitude: 32.8998, timezone: 3 },
  arua:          { name: "Arua",        country: "Uganda", region: "Northern", latitude: 3.0201,  longitude: 30.9110, timezone: 3 },
  masaka:        { name: "Masaka",      country: "Uganda", region: "Central", latitude: -0.3136, longitude: 31.7409, timezone: 3 },
  kabale:        { name: "Kabale",      country: "Uganda", region: "Western", latitude: -1.2486, longitude: 29.9899, timezone: 3 },
  soroti:        { name: "Soroti",      country: "Uganda", region: "Eastern", latitude: 1.7147,  longitude: 33.6111, timezone: 3 },
  hoima:         { name: "Hoima",       country: "Uganda", region: "Western", latitude: 1.4356,  longitude: 31.3436, timezone: 3 },
  tororo:        { name: "Tororo",      country: "Uganda", region: "Eastern", latitude: 0.6929,  longitude: 34.1810, timezone: 3 },

  // KENYA — UTC+3
  nairobi:       { name: "Nairobi",     country: "Kenya", region: "Nairobi",  latitude: -1.2921, longitude: 36.8219, timezone: 3 },
  mombasa:       { name: "Mombasa",     country: "Kenya", region: "Coast",  latitude: -4.0435, longitude: 39.6682, timezone: 3 },
  kisumu:        { name: "Kisumu",      country: "Kenya", region: "Western Kenya",  latitude: -0.0917, longitude: 34.7680, timezone: 3 },
  nakuru:        { name: "Nakuru",      country: "Kenya", region: "Rift Valley",  latitude: -0.3031, longitude: 36.0800, timezone: 3 },
  eldoret:       { name: "Eldoret",     country: "Kenya", region: "Rift Valley",  latitude: 0.5143,  longitude: 35.2698, timezone: 3 },

  // TANZANIA — UTC+3
  "dar-es-salaam": { name: "Dar es Salaam", country: "Tanzania", region: "Coast", latitude: -6.7924, longitude: 39.2083, timezone: 3 },
  dodoma:        { name: "Dodoma",      country: "Tanzania", region: "Central", latitude: -6.1630, longitude: 35.7516, timezone: 3 },
  arusha:        { name: "Arusha",      country: "Tanzania", region: "Northern", latitude: -3.3869, longitude: 36.6830, timezone: 3 },
  mwanza:        { name: "Mwanza",      country: "Tanzania", region: "Lake zone", latitude: -2.5164, longitude: 32.9175, timezone: 3 },
  zanzibar:      { name: "Zanzibar City", country: "Tanzania", region: "Coast", latitude: -6.1659, longitude: 39.2026, timezone: 3 },

  // RWANDA — UTC+2
  kigali:        { name: "Kigali",      country: "Rwanda", region: "Kigali City", latitude: -1.9441, longitude: 30.0619, timezone: 2 },

  // BURUNDI — UTC+2
  bujumbura:     { name: "Bujumbura",   country: "Burundi", region: "Lake Tanganyika", latitude: -3.3614, longitude: 29.3599, timezone: 2 },

  // ETHIOPIA — UTC+3
  "addis-ababa": { name: "Addis Ababa", country: "Ethiopia", region: "Central highlands", latitude: 9.0300, longitude: 38.7400, timezone: 3 },

  // SOUTH SUDAN — UTC+2
  juba:          { name: "Juba",        country: "South Sudan", region: "Central Equatoria", latitude: 4.8594, longitude: 31.5713, timezone: 2 },

  // SOMALIA — UTC+3
  mogadishu:     { name: "Mogadishu",   country: "Somalia", region: "Southern coast", latitude: 2.0469, longitude: 45.3182, timezone: 3 }

};
