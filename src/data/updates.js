// News & updates shown on the home page slider and the News & Updates page.
// SAMPLE CONTENT: the team replaces these with its own items (later, from the dashboard).
// Only facts from the catalogue and the site itself are used. No prices.
// Each item can have these optional extras:
//   image: "/news/cover.jpg"   imageAlt: "..."   pdf: "/news/newsletter.pdf"   gallery: [{ src: "/news/a.jpg", alt: "..." }]
// Files go in public/news/. See public/news/HOW-TO-ADD-NEWS.txt.
export const UPDATE_CATEGORIES = ["Product news", "Colour tips", "Company", "Newsletter"];

export const UPDATES = [
  {
    id: "new-year-2027", cat: "Company", date: "2026-12-30",
    title: "Happy New Year from all of us at Peacock Paints",
    summary: "Here's to a colourful 2027. Thank you for choosing us, again and again.",
    body: [
      "To every customer who has chosen Peacock Paints, thank you. You came back project after project, season after season, and every time you did, you gave us a reason to keep doing our best. Choosing us again and again is the greatest compliment we could ask for, and we do not take it for granted.",
      "From all of us at Peacock Paints, we wish you and your family a happy and prosperous new year.",
    ],
    image: "/news/new-year-2027.jpg", imageAlt: "Peacock Vinyl Silk, WeatherShield Plus and Acrylic Paint buckets under New Year fireworks",
    tone: "#5C2D6D",
  },
  {
    id: "prices-update", cat: "Company", date: "2026-12-07",
    title: "A note on our recent price changes",
    summary: "Why some of our prices have changed, and how we are working to keep you supplied.",
    body: [
      "Recently some of our prices have changed, and we are sorry for the inconvenience this has caused you and your customers. We want you to hear the reason from us.",
      "The dollar has strengthened against the shilling, which raises the cost of the imported raw materials our paints depend on. The conflict affecting global shipping has made those materials slower and more difficult to bring in, and higher fuel prices have pushed up the cost of transport.",
      "We have worked to keep this as small as we responsibly can, and our quality stays exactly where you expect it. We will keep working with our suppliers to secure steady stock, and our sales team is always ready to help you plan your quantities and get the best value for your project.",
      "Thank you for your understanding and for your continued trust in Peacock Paints.",
    ],
    cta: "Talk to our sales team", page: "contact", tone: "#5C2D6D",
  },
  {
    id: "rd-enamel-back", cat: "Product news", date: "2026-12-08",
    title: "RD Enamel is back: dries in under 15 minutes",
    summary: "Need a tough enamel for steel that dries fast and stays white? RD Enamel is back in stock.",
    body: [
      "Waiting on paint to dry costs you time. RD Enamel is a solvent based enamel that is touch dry in under 15 minutes, so your job moves on quickly and your finish is protected sooner.",
      "It is non-yellowing, so light colours stay true, and its hard, abrasion-resistant finish stands up to knocks and scuffs on steel. It also suits well-prepared wood, concrete and plastic, indoors and outdoors.",
      "Apply by brush or spray, mixed 4 litres of paint to 1 litre of Sync Thinner. Available in 4L and 20L, in Peacock, NCS, BS 4800, NOVA and RAL colours.",
    ],
    image: "/news/rd-enamel-cover.jpg", imageAlt: "RD Enamel 4 litre tin",
    cta: "See industrial coatings", page: "industrial-coatings", tone: "#c0512f",
  },
  {
    id: "multipurpose-sealer", cat: "Product news", date: "2026-12-08",
    title: "Floxy Multipurpose Sealer: our recommended choice",
    summary: "Concrete, steel, timber or stone left out in the sun? Seal it with Floxy Multipurpose Sealer.",
    body: [
      "Surfaces that live outdoors take a beating from the sun. Floxy Multipurpose Sealer is a UV resistant sealer built on a robust binder system, so the surface underneath stays protected.",
      "One product does the work on well prepared concrete, steel, timber and stonework. Apply by spray or roller; it is touch dry in 30 minutes and covers about 6 sqm per litre.",
      "For these jobs, Floxy Multipurpose Sealer is the product we recommend. Ask our team and we will help you choose the right pack size.",
    ],
    image: "/news/sealer-cover.jpg", imageAlt: "Floxy Multipurpose Sealer",
    cta: "See industrial coatings", page: "industrial-coatings", tone: "#1a3a5c",
  },
  {
    id: "st-primer", cat: "Product news", date: "2026-12-08",
    title: "Epoxy peeling or cracking? Start with Floxy ST Primer",
    summary: "Most epoxy failures begin before the first coat. Prime the surface properly.",
    body: [
      "It is a common story: epoxy goes on a concrete floor, and a few months later it lifts, peels or cracks. Very often the epoxy is not the problem. The primer was skipped, or the surface was not properly prepared.",
      "Floxy ST Primer is the primer to use before epoxy. It is a high solid, solvent free, two component epoxy primer that works on surfaces with little or no preparation. It forms a moisture barrier on damp concrete and gives corrosion protection to steel, so the coat on top has something solid to grip.",
      "Apply by airless spray, lint free roller or brush. Touch dry in 4 hours, recoatable in 10 to 12 hours. Supplied in 4L.",
    ],
    image: "/news/st-primer-cover.jpg", imageAlt: "Floxy ST Primer 4 litre tin",
    cta: "See industrial coatings", page: "industrial-coatings", tone: "#1a3a5c",
  },
  {
    id: "weathershield-plus-rain-sun", cat: "Product news", date: "2026-12-08",
    title: "Rain one hour, sun the next? WeatherShield Plus is ready",
    summary: "This season's weather swings fast. Higher coverage and excellent water repellence keep your exterior walls protected.",
    body: [
      "Heavy rain, then hot sun, then rain again. This season's weather has been changing fast, and exterior walls take the strain.",
      "WeatherShield Plus is our exterior emulsion built for exactly that. Its top features are higher coverage, so one tin goes further, and excellent water repellence, so rain beads off instead of soaking in. It resists heavy rainfall, sunlight, fungi and algae, and has excellent washability and high scrub resistance.",
      "Apply by roller or brush. Touch dry in 30 to 45 minutes. Available in 1L, 4L and 20L.",
    ],
    image: "/news/weathershield-cover.jpg", imageAlt: "WeatherShield Plus tin",
    cta: "See decorative paints", page: "decorative-paints", tone: "#2d4a3e",
  },
  {
    id: "chalkboard-paint", cat: "Product news", date: "2026-12-08",
    title: "New: Peacock Chalkboard Paint",
    summary: "Turn a wall, door or classroom board into a writeable, erasable surface.",
    body: [
      "Peacock Chalkboard Paint is an acrylic, water based paint made for classroom and cement based teaching boards. It also works on walls, doors and furniture, so a kitchen wall, a kids' room or a shop menu can become a board you write on with chalk and wipe clean.",
      "It is hard wearing, dead matt and easy to clean, with low odour and low VOC. It comes in black, in 1L and 4L tubs, and covers about 4-5 sqm per litre.",
      "To apply: make sure the surface is dry and free of dust and grease. Smooth rough surfaces with Peacock Skimmex, sand with 120 grit and wipe down with a damp cloth. Thin the paint and roll on a first coat with a low nap roller, leave it for 30 minutes, then apply the second coat. It is touch dry in 30 minutes and recoatable in 45-60 minutes.",
    ],
    image: "/news/chalkboard-paint-cover.jpg", imageAlt: "Peacock Chalkboard Paint in 4L and 1L tubs",
    cta: "See the paint", page: "decorative-paints", tone: "#c0512f",
  },
  {
    id: "pro-clean-range", cat: "Product news", date: "2026-12-08",
    title: "Meet Pro Clean: bleach, liquid soap and multi surface cleaner",
    summary: "Our range supports the coatings work, and is made for every day at home, school and the office.",
    body: [
      "Pro Clean is a new range from Peacock Paints. It supports our coatings and paint work, but it is made for the everyday: keeping homes, schools and offices clean.",
      "Pro Clean Bleach contains 3.5% available chlorine for powerful whitening and cleaning. Never mix it with acids or ammonia, and keep it out of reach of children.",
      "Pro Clean Multipurpose Liquid Soap cuts grease, removes dirt and cleans a wide range of surfaces, leaving a fresh fragrance.",
      "Pro Clean Multi Surface Industrial Cleaner is a water based, ready to use and biodegradable cleaner that lifts tough soils, stains and grime from hard floors. Apply with a mop, sponge or spray bottle, allow 6-10 minutes of contact time, then wipe or mop up and rinse well. Let the surface dry completely before use.",
      "All three come in 5 litre containers. Add them to your quote list like any other Peacock product.",
    ],
    image: "/news/pro-clean-cover.jpg", imageAlt: "Pro Clean multi surface cleaner, bleach and liquid soap in 5 litre containers",
    cta: "See the cleaners", page: "thinners-solvents", tone: "#1a8a7a",
  },
  {
    id: "made-in-uganda", cat: "Company", date: "2026-11-02",
    title: "Made in Uganda since 1988",
    summary: "Peacock Paints is produced in our own factory in Kampala.",
    body: ["Peacock Paints has been made in Uganda since 1988, from our factory in Kampala's Industrial Area.", "Our team can help with colour selection, surface preparation and on-site technical guidance."],
    cta: "Talk to our team", page: "contact", tone: "#5C2D6D",
  },
  {
    id: "quote-any-product", cat: "Product news", date: "2026-11-02",
    title: "Request a quote for any product",
    summary: "Build your list and send it to our sales desk by WhatsApp or email.",
    body: ["Browse the range, add the products you need to your list and send it to us on WhatsApp or by email. Our sales desk replies with your quotation.", "No payment is taken on the website."],
    cta: "Browse products", page: "decorative-paints", tone: "#c0512f",
  },
  {
    id: "estimator", cat: "Product news", date: "2026-10-28",
    title: "Paint estimator: how much do you need?",
    summary: "Work out the quantity for your job before you ask for a quote.",
    body: ["Our estimator helps you work out roughly how much product a job needs, so your quote request is right first time.", "Coverage depends on the surface and the number of coats. Check the product page for details."],
    cta: "Try the estimator", page: "estimator", tone: "#1a3a5c",
  },
  {
    id: "colour-from-photo", cat: "Colour tips", date: "2026-10-28",
    title: "Find a colour from a photo",
    summary: "Spotted a colour you love? Upload a photo and we find the closest Peacock colours.",
    body: ["Upload a photo, drag the magnifier over it and we show the closest Peacock colours.", "Screens and cameras change how a colour looks, so order a sample to see the real colour in your own light."],
    cta: "Try the colour picker", page: "colour-picker", tone: "#2d4a3e",
  },
  {
    id: "test-in-your-light", cat: "Colour tips", date: "2026-10-20",
    title: "Test a colour in your own light",
    summary: "The same colour looks different in morning light, evening light and under bulbs.",
    body: ["Before you commit, look at a sample on the wall at different times of day. Daylight, lamps and neighbouring colours all change what you see.", "You can add colour samples to your request."],
    cta: "Browse colours", page: "all-colours", tone: "#b4604a",
  },
  {
    id: "prepare-surface", cat: "Colour tips", date: "2026-10-12",
    title: "Prepare the surface first",
    summary: "A good finish starts with a clean, sound, dry surface.",
    body: ["Each product page has a surface checklist so you know what to do before you start. Follow the product data sheet for the full method."],
    cta: "See our products", page: "decorative-paints", tone: "#3f5a7a",
  },
];
