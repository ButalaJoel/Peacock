// News & updates shown on the home page slider and the News & Updates page.
// SAMPLE CONTENT: the team replaces these with its own items (later, from the dashboard).
// Only facts from the catalogue and the site itself are used. No prices.
// Each item can have these optional extras:
//   image: "/news/cover.jpg"   imageAlt: "..."   pdf: "/news/newsletter.pdf"   gallery: [{ src: "/news/a.jpg", alt: "..." }]
// Files go in public/news/. See public/news/HOW-TO-ADD-NEWS.txt.
export const UPDATE_CATEGORIES = ["Product news", "Colour tips", "Company", "Newsletter"];

export const UPDATES = [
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
    summary: "Three 5 litre cleaners from Peacock for homes, shops and workplaces.",
    body: [
      "Pro Clean is a new range of cleaning products from Peacock Paints, so the same name that paints your walls can help keep them and everything around them clean.",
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
