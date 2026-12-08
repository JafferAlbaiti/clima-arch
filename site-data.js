/* =====================================
   CLIMA ARCH
   Site content - DATA FILE (About, Services, Projects, Contact)
   Version 1.0

   HOW TO EDIT
   -----------
   Change the words inside the quotes. Keep the commas, quotes
   and brackets. To add a service or project, copy one
   { ... }, block and paste it in the same list.

   CONTACT: type your email and WhatsApp number below.
   WhatsApp number uses digits only with the country code,
   for example Uganda: "2567XXXXXXXX" (no + and no spaces).
   Leave a value as "" to hide that option.
===================================== */

const CLIMA_SITE = {

  contact: {
    email: "ajalbaity14@gmail.com",
    whatsapp: "256744941544",
    place: "Uganda",
    note: "Questions about the tools, a project idea or a collaboration are all welcome."
  },

  about: {
    heading: "Climate-responsive architecture, made practical",
    story: "CLIMA ARCH is a design workspace for East Africa. It turns sun, climate, airflow, daylight and materials into clear guidance that anyone designing a building can use early in the process, on a phone, with no special software.",
    mission: "To make climate-responsive design easy to understand and easy to use across East Africa.",
    values: [
      { name: "Place first", text: "Every result starts from the real location, its sun and its climate." },
      { name: "Show the working", text: "Results come with their method and sources so they can be checked." },
      { name: "Simple and open", text: "Built to work on an ordinary phone, with plain words instead of jargon." }
    ]
  },

  services: [
    {
      name: "Sun and solar analysis",
      summary: "Where the sun is, and when, for your site.",
      details: [
        "Sun position, sunrise, sunset and day length for any chosen date and time.",
        "A sky-dome compass and a sun-path chart.",
        "Plain-language advice on shading for the current sun angle."
      ],
      tool: "solar"
    },
    {
      name: "Climate study",
      summary: "Understand the site's climate and what it means for design.",
      details: [
        "Long-term climate averages for the chosen place.",
        "A design-climate type such as warm-humid or hot-dry.",
        "Notes on what the climate asks of the building."
      ],
      tool: "climate"
    },
    {
      name: "Orientation and shading",
      summary: "Choose a building direction and size overhangs.",
      details: [
        "Best orientation for the site.",
        "How much sun each wall receives.",
        "Overhang depth for the key dates of the year."
      ],
      tool: "orientation"
    },
    {
      name: "Ventilation and daylight",
      summary: "Plan airflow and check how well a room is lit.",
      details: [
        "Opening sizes and cross-ventilation reach for your climate.",
        "Average daylight factor and how deep daylight reaches.",
        "Suggestions for improving a room."
      ],
      tool: "ventilation"
    },
    {
      name: "Materials guidance",
      summary: "Compare wall materials for heat, weight and climate fit.",
      details: [
        "U-values and weight for common wall materials, with sources.",
        "Fit for each East African climate type.",
        "Notes on what to watch for with each material."
      ],
      tool: "materials"
    },
    {
      name: "Project reports and comparison",
      summary: "Bring results together and compare design ideas.",
      details: [
        "One report that gathers every tool's result.",
        "Save two concepts and compare them on the same measures.",
        "Print, save as PDF or copy as text."
      ],
      tool: "report"
    }
  ],

  projects: [
    {
      name: "Small classroom block, Kampala",
      place: "Kampala, Uganda",
      status: "Worked example",
      summary: "A 20 m² room taken from site and climate to design decisions using only the CLIMA ARCH tools.",
      link: "case-study"
    }
  ]

};
