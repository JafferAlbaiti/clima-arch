/* =====================================
   CLIMA ARCH
   MATERIALS (the list used by the Materials Library,
   the Project Comparison and the Project Report)

   HOW TO ADD A MATERIAL
   1. Copy one whole block, from { to }, for example the
      softwood block. Paste it after another block and make
      sure there is a comma between the blocks.
   2. Change the values:
        key       short lowercase word, different from the others
        name      the name shown on the card
        group     "Masonry", "Timber and plant" or "Earth"
                  (a new group name makes a new filter button)
        density   kg per cubic metre
        lambda    thermal conductivity in W/mK (lower insulates better)
        thickness typical wall thickness in metres (0.20 = 200 mm)
        source    one of the names in CLIMA_MATERIAL_SOURCES below
        carbon, uses, good, watch: text for the card
   3. Only use numbers you can point to a source for.
      If you add a new source, add it to CLIMA_MATERIAL_SOURCES.
   4. Save. The material appears everywhere by itself.
===================================== */

const CLIMA_MATERIALS = [
  {
    key: "brick",
    name: "Fired clay brick",
    group: "Masonry",
    density: 1700, lambda: 0.77, thickness: 0.23,
    source: "SEAI",
    carbon: "211–242 kgCO₂e per tonne (BEIS 2019)",
    uses: "Walls, floors, paving, chimneys.",
    good: [
      "Durable, fire resistant and familiar to local builders.",
      "Medium to heavy mass, so it evens out daily temperature swings."
    ],
    watch: [
      "Firing uses a lot of fuel. Ask where the kiln fuel comes from, since wood-fired kilns drive deforestation.",
      "A 230 mm wall stays warm into the evening. Shade it and ventilate in warm-humid climates."
    ]
  },
  {
    key: "block-heavy",
    name: "Concrete block (heavy)",
    group: "Masonry",
    density: 2000, lambda: 1.33, thickness: 0.20,
    source: "SEAI",
    carbon: "Concrete: 132 kgCO₂e per tonne (BEIS 2019). Cement is the main source.",
    uses: "Walls, foundations, retaining walls, floors.",
    good: [
      "Strong, widely made and usually cheap.",
      "High mass stores heat and cools slowly."
    ],
    watch: [
      "Conducts heat easily, so sun-facing walls pass heat inside. Shade them and plaster in a light colour.",
      "Hollow blocks are lighter than this solid figure and hold air in the cores."
    ]
  },
  {
    key: "block-medium",
    name: "Concrete block (medium weight)",
    group: "Masonry",
    density: 1400, lambda: 0.57, thickness: 0.20,
    source: "SEAI",
    carbon: "Concrete: 132 kgCO₂e per tonne (BEIS 2019).",
    uses: "Walls and partitions.",
    good: [
      "Insulates about twice as well as heavyweight block.",
      "Lighter to handle and still gives some thermal mass."
    ],
    watch: [
      "Check the product is available locally before designing around it.",
      "Still needs shade and a light finish in sunny walls."
    ]
  },
  {
    key: "limestone",
    name: "Hard limestone",
    group: "Masonry",
    density: 2200, lambda: 1.7, thickness: 0.30,
    source: "SEAI",
    carbon: "Not given in the sources used here.",
    uses: "Walls, foundations, floors, paving.",
    good: [
      "Very durable and very high thermal mass.",
      "Can be quarried near the site in some areas, which saves transport."
    ],
    watch: [
      "Thick walls are heavy and slow to build.",
      "Poor insulator, so it suits hot-dry or highland designs more than warm-humid ones."
    ]
  },
  {
    key: "softwood",
    name: "Softwood timber",
    group: "Timber and plant",
    density: 500, lambda: 0.13, thickness: 0.05,
    source: "SEAI",
    carbon: "Stores carbon: about 712 kgCO₂e per m³ for kiln-dried softwood (Wood for Good 2017).",
    uses: "Roof structure, frames, doors, boards, flooring.",
    good: [
      "Light, quick to build with and a good insulator.",
      "Stores carbon while it stays in use."
    ],
    watch: [
      "Termites and damp are the main risks. Treat it and keep it off wet ground.",
      "Use timber from managed plantations."
    ]
  },
  {
    key: "hardwood",
    name: "Hardwood timber",
    group: "Timber and plant",
    density: 700, lambda: 0.18, thickness: 0.05,
    source: "SEAI",
    carbon: "Not given in the sources used here.",
    uses: "Structure, doors, windows, floors, outdoor use.",
    good: [
      "Stronger and more durable than softwood.",
      "Naturally resists some termites and rot, depending on species."
    ],
    watch: [
      "Many hardwoods grow slowly. Buy from certified or plantation sources.",
      "Costs more than softwood."
    ]
  },
  {
    key: "bamboo",
    name: "Bamboo (engineered products)",
    group: "Timber and plant",
    density: 800, lambda: 0.28, thickness: 0.04,
    source: "Springer",
    range: "Measured 0.20–0.35 W/mK and 600–1000 kg/m³ across products",
    carbon: "Fast-growing renewable. No carbon figure in the sources used here.",
    uses: "Frames, screens, roofs, ventilated panels and floors.",
    good: [
      "Grows fast and is strong for its weight.",
      "Light panels and screens suit warm-humid climates."
    ],
    watch: [
      "Needs treatment against borers, fungus and damp, and a dry base.",
      "Figures are for engineered bamboo boards. Whole poles and woven panels differ."
    ]
  },
  {
    key: "earth",
    name: "Earth (cob or adobe)",
    group: "Earth",
    density: 1620, lambda: 0.52, thickness: 0.30,
    source: "SEAI",
    carbon: "Low when the soil is dug on site. Added cement raises it.",
    uses: "Walls, floors, thick garden and boundary walls.",
    good: [
      "Made from local soil, so transport and cost can be very low.",
      "Heavy mass with moderate insulation, giving a calm indoor temperature."
    ],
    watch: [
      "Needs a raised stone or concrete plinth and wide roof overhangs against rain.",
      "Stabilised blocks (cement or lime) are stronger but vary with soil. Test blocks made with your own soil."
    ]
  },
  {
    key: "aerated",
    name: "Autoclaved aerated block",
    group: "Masonry",
    density: 700, lambda: 0.20, thickness: 0.20,
    source: "SEAI",
    carbon: "Not given in the sources used here.",
    uses: "Walls and partitions.",
    good: [
      "Light and a strong insulator for a masonry unit.",
      "Easy to cut and lay."
    ],
    watch: [
      "Check local supply and price first, since it may be imported.",
      "Soft surface, so protect it from rain and knocks."
    ]
  }
];

const CLIMA_MATERIAL_SOURCES = {
  SEAI: {
    label: "SEAI DEAP guide: thermal conductivity",
    url: "https://deapguide.seai.ie/fabric/heat-loss-u-value/thermal-conductivity"
  },
  Springer: {
    label: "Springer: thermal conductivity of engineered bamboo",
    url: "https://link.springer.com/article/10.1007%2Fs10853-015-9610-z"
  }
};
