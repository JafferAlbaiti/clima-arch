/* =====================================
   CLIMA ARCH
   Case Study - DATA FILE
   Version 1.0

   This is a WORKED EXAMPLE. The numbers in the steps were
   produced by the CLIMA ARCH tools for Kampala on 6 Dec 2026
   using their default room. Replace the text and numbers with
   your own project when you have one.

   HOW TO EDIT
   -----------
   - Change the words in quotes. Keep the commas and brackets.
   - Each step has: tool (id of a tool card), name, result, decision.
   - To add a step, copy one { ... }, block into the steps list.
   - Set  example: false  when this is your own real project,
     and the "worked example" label will disappear.
===================================== */

const CLIMA_CASE_STUDY = {

  example: true,

  title: "A small classroom block in Kampala",
  tagline: "From site and climate to design decisions, using only the CLIMA ARCH tools.",

  brief: "A single-storey room of about 20 m² with a 3.0 m ceiling, used by a small group during the day. It must stay comfortable without air conditioning and use daylight instead of lamps.",

  site: "Kampala, Uganda (0.35° N, 32.58° E). Near the equator the sun is high and the day is about 12 hours long all year, so shade is needed on every side and the low east and west sun is the hardest to control.",

  steps: [
    {
      tool: "solar",
      name: "1 · Read the sun",
      result: "At 10:58 on 6 Dec the sun is about 56° above the horizon. Sunrise is 06:38, solar noon 12:41 and sunset 18:44. The day is about 12 hours 6 minutes long.",
      decision: "Use deep horizontal shading on sunward walls and expect strong sun through the whole day."
    },
    {
      tool: "orientation",
      name: "2 · Place the building",
      result: "Recommended orientation: long side facing north and south. A horizontal overhang of about 1.4 m above a 1.2 m window shades it whenever the sun is above 20° on the four key dates.",
      decision: "Run the long walls north and south, keep the east and west walls short with small openings, and build a 1.4 m overhang above the main windows."
    },
    {
      tool: "ventilation",
      name: "3 · Plan the airflow",
      result: "For a 20 m² room, about 4.0 m² of openable area is needed (1.8 m² inlet and 2.2 m² outlet). Cross-ventilation reaches about 15 m, so a 5 m deep room is well within range.",
      decision: "Put the inlet and outlet on opposite walls, keep the path clear of walls and heavy furniture, and add high vents so hot air can leave."
    },
    {
      tool: "daylight",
      name: "4 · Check the daylight",
      result: "The average daylight factor is 2.1%, rated well lit, with daylight reaching about 4.8 m of the 5 m depth. A window about 1.6 × 1.5 m is suggested.",
      decision: "Keep the window size, use light interior surfaces, and keep the overhang so glare stays low."
    },
    {
      tool: "materials",
      name: "5 · Choose the walls",
      result: "In a warm, humid climate the Materials Library favours light walls that do not store heat, kept shaded and ventilated.",
      decision: "Prefer a light wall material, check its U-value and source in the library, and protect it from rain with the wide eaves."
    },
    {
      tool: "library",
      name: "6 · Check against the design library",
      result: "The Climate Design Library lists what to do and avoid for each climate, including a ventilated roof space with ceiling insulation.",
      decision: "Add a ventilated roof space and ceiling insulation, and plant shade trees on the east and west."
    },
    {
      tool: "report",
      name: "7 · Record the result",
      result: "The Project Report gathers every result into one page that can be saved on the device, printed or copied as text.",
      decision: "Save the report with the case study so each decision can be traced to a tool result."
    }
  ],

  outcome: "A building shape, shading depth, opening size and wall approach, each backed by a result from a tool rather than a guess.",

  lessons: [
    "Shading depth and orientation are decided first, because they cost nothing to get right on paper and a lot to fix later.",
    "Ventilation and daylight pull in different directions, so the overhang has to be checked against both.",
    "The tools give early design guidance. Real projects still need site checks and local building rules."
  ]
};
