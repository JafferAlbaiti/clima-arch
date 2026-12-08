/* =====================================
   CLIMA ARCH
   Climate Design Library - DATA FILE
   Version 1.0

   HOW TO EDIT
   -----------
   Each climate has a short summary and a list of "topics".
   To add advice to a topic, add one line inside its  do: [ ]
   or  avoid: [ ]  list.
   To add a whole new topic, copy one topic block, paste it
   in the same climate and change the words.
   The "tool" value links to a tool section on the page:
   solar, climate, orientation, ventilation, daylight,
   materials  (or leave it as "" for no link).

   These are general design principles for early design.
   Check them against your site and local building rules.
===================================== */

const CLIMA_LIBRARY = {

  humid: {
    label: "Warm-humid",
    places: "Lake Victoria shores, coast, Kampala-Entebbe lowlands",
    summary: "Warm all year with high humidity and heavy rain. The aim is to stay shaded, dry and breezy. Night cooling is weak, so heat must not be stored.",
    topics: [
      {
        key: "orientation", name: "Orientation and form", tool: "orientation",
        do: [
          "Long sides face north and south so the low east and west sun hits the short walls.",
          "Use a narrow plan, one room deep, so breezes can pass through every room.",
          "Raise the floor off damp ground where you can."
        ],
        avoid: [
          "Big glazed walls facing east or west.",
          "Deep, compact plans with rooms in the middle that get no air."
        ]
      },
      {
        key: "walls", name: "Walls", tool: "materials",
        do: [
          "Choose light walls that do not hold heat, such as timber, bamboo or lightweight blocks, kept shaded.",
          "Use porous screens or breeze blocks in places where privacy is needed but air must pass."
        ],
        avoid: [
          "Thick heavy walls in full sun. They stay warm all night with no cool air to flush them."
        ]
      },
      {
        key: "roof", name: "Roof", tool: "materials",
        do: [
          "Use a pitched roof with wide eaves to shed rain and shade the walls.",
          "Leave a ventilated air space under the roof and add ceiling insulation.",
          "Use a high ceiling or a ridge vent so hot air can rise out."
        ],
        avoid: [
          "Bare metal sheets directly over a room with no air gap or insulation.",
          "Flat roofs that collect water and heat."
        ]
      },
      {
        key: "openings", name: "Openings and ventilation", tool: "ventilation",
        do: [
          "Provide large openable areas on opposite walls for cross-ventilation.",
          "Put openings at body height for cooling, and high vents to release hot air.",
          "Use louvres that stay open in rain."
        ],
        avoid: [
          "Fixed glass that cannot open.",
          "Openings on one side only."
        ]
      },
      {
        key: "shading", name: "Shading", tool: "orientation",
        do: [
          "Add verandas and deep overhangs on every side that gets sun.",
          "Shade the east and west walls with trees, screens or a service block."
        ],
        avoid: [
          "Relying on curtains. The heat is already inside by then."
        ]
      },
      {
        key: "landscape", name: "Landscape and water", tool: "",
        do: [
          "Plant shade trees on the west and east, and keep the breeze path open.",
          "Drain water away from the walls and keep paving to a minimum."
        ],
        avoid: [
          "Dense shrubs close to windows that block air.",
          "Large paved areas that reflect heat into the house."
        ]
      }
    ]
  },

  dry: {
    label: "Hot-dry",
    places: "Karamoja, northern Kenya, parts of Somalia and Ethiopia lowlands",
    summary: "Very hot days, cool nights and low humidity. The aim is to block the day's heat, store it in heavy walls and release it at night.",
    topics: [
      {
        key: "orientation", name: "Orientation and form", tool: "orientation",
        do: [
          "Use a compact plan with a courtyard so most walls shade each other.",
          "Keep the long sides facing north and south with the fewest windows to the east and west.",
          "Group rooms close together to reduce the sun-facing surface."
        ],
        avoid: [
          "Spread-out plans with lots of exposed wall.",
          "Large windows facing the afternoon sun."
        ]
      },
      {
        key: "walls", name: "Walls", tool: "materials",
        do: [
          "Use thick, heavy walls such as earth, stone or dense block. They delay the heat so the inside stays cooler in the day.",
          "Paint outer walls a light colour to reflect sun."
        ],
        avoid: [
          "Thin, light walls that heat up and cool down fast."
        ]
      },
      {
        key: "roof", name: "Roof", tool: "materials",
        do: [
          "Use a heavy or well-insulated roof, shaded where possible.",
          "Light-coloured roofing reflects more heat.",
          "A roof terrace or a shaded roof cover gives a cool place to sleep outside."
        ],
        avoid: [
          "Dark, thin metal roofs with no insulation."
        ]
      },
      {
        key: "openings", name: "Openings and ventilation", tool: "ventilation",
        do: [
          "Keep windows small and deep, with shutters closed in the day.",
          "Open the house at night to flush out the stored heat.",
          "Place high openings so hot air can leave at night."
        ],
        avoid: [
          "Opening everything during the hot afternoon."
        ]
      },
      {
        key: "shading", name: "Shading", tool: "orientation",
        do: [
          "Shade every wall and opening with deep overhangs, screens or covered walkways.",
          "Use a courtyard with a tree or a small water feature to cool the air."
        ],
        avoid: [
          "Bare, sunlit courtyards."
        ]
      },
      {
        key: "landscape", name: "Landscape and water", tool: "",
        do: [
          "Plant drought-tolerant trees for shade near the walls.",
          "Use ground cover or gravel instead of bare hard surfaces."
        ],
        avoid: [
          "Large lawns that need constant watering."
        ]
      }
    ]
  },

  highland: {
    label: "Temperate highland",
    places: "Kabale, Kigezi, Mbale slopes, Nairobi highlands, Ethiopian plateau",
    summary: "Mild days and cool nights, sometimes cold and wet. The aim is to catch the sun, keep the warmth in and avoid damp.",
    topics: [
      {
        key: "orientation", name: "Orientation and form", tool: "orientation",
        do: [
          "Open the living spaces to the sun, in the direction that receives it in the cool hours.",
          "Use a compact form to lose less heat.",
          "Shelter the building from cold, wet winds."
        ],
        avoid: [
          "Placing main rooms where they stay in shadow all day."
        ]
      },
      {
        key: "walls", name: "Walls", tool: "materials",
        do: [
          "Medium to heavy walls with some insulation keep the warmth of the day through the night.",
          "Make sure walls can dry out and are protected from rain splash."
        ],
        avoid: [
          "Thin single-skin walls that lose heat quickly.",
          "Damp bases with no damp-proof course."
        ]
      },
      {
        key: "roof", name: "Roof", tool: "materials",
        do: [
          "Insulate the roof or ceiling. This is where most heat escapes.",
          "Use a steep pitch to shed heavy rain and add eaves for wall protection."
        ],
        avoid: [
          "Uninsulated metal sheets that are cold at night and noisy in rain."
        ]
      },
      {
        key: "openings", name: "Openings and ventilation", tool: "ventilation",
        do: [
          "Make south- or sun-facing windows larger to gather warmth.",
          "Keep openings that can close tightly, and provide small controllable vents for fresh air."
        ],
        avoid: [
          "Large gaps and draughts around frames."
        ]
      },
      {
        key: "daylight", name: "Daylight", tool: "daylight",
        do: [
          "Use daylight generously. Cloudy highland weather often needs larger windows.",
          "Rooflights can help deep rooms if they are well insulated."
        ],
        avoid: [
          "Small, dark rooms that need lights all day."
        ]
      },
      {
        key: "landscape", name: "Landscape and water", tool: "",
        do: [
          "Plant windbreaks on the side of the cold, prevailing wind.",
          "Keep trees back from the sun side in the cool season."
        ],
        avoid: [
          "Tall trees that shade the main rooms all day."
        ]
      }
    ]
  },

  moderate: {
    label: "Warm moderate",
    places: "Nairobi, Kampala hills, Mbarara, Dodoma",
    summary: "Warm days and cooler nights with moderate humidity. The aim is balance: shade and ventilation by day, some mass to calm the swings.",
    topics: [
      {
        key: "orientation", name: "Orientation and form", tool: "orientation",
        do: [
          "Long sides facing north and south, with little glass to the east and west.",
          "A plan one or two rooms deep that allows cross-ventilation."
        ],
        avoid: [
          "Deep plans that need lights and fans all day."
        ]
      },
      {
        key: "walls", name: "Walls", tool: "materials",
        do: [
          "Medium-weight walls such as brick or block balance warm days and cool nights.",
          "Shade the west wall most carefully."
        ],
        avoid: [
          "Unshaded, dark west walls."
        ]
      },
      {
        key: "roof", name: "Roof", tool: "materials",
        do: [
          "Use a ventilated roof space with ceiling insulation.",
          "Add overhangs sized with the Orientation tool."
        ],
        avoid: [
          "Bare metal over living rooms."
        ]
      },
      {
        key: "openings", name: "Openings and ventilation", tool: "ventilation",
        do: [
          "Provide openable windows on opposite sides, with adjustable shutters.",
          "Open the house in the evening and close it against the hottest sun."
        ],
        avoid: [
          "Windows that cannot be opened or shaded."
        ]
      },
      {
        key: "daylight", name: "Daylight", tool: "daylight",
        do: [
          "Use tall windows with a shaded top so light goes deep without glare.",
          "Light-coloured ceilings and walls help reflect daylight."
        ],
        avoid: [
          "Glare from large unshaded openings."
        ]
      },
      {
        key: "landscape", name: "Landscape and water", tool: "",
        do: [
          "Use trees for shade on the west and a path for the breeze.",
          "Harvest roof water for the garden."
        ],
        avoid: [
          "Hard paving right against the walls."
        ]
      }
    ]
  }

};
