// Completed projects: places where Peacock Paints has been used.
// No sample projects are shipped. Real projects come from the dashboard (database); add one here only once the client agrees. See public/projects/HOW-TO-ADD-PROJECTS.txt.
// Optional fields: image, imageAlt, video: { src, poster, caption }, gallery: [{ src, alt }], products: ["product-id", ...] (ids from the catalogue), client.
export const PROJECT_TYPES = ["Residential", "Commercial", "Industrial", "Public & institutional"];

export const TYPE_TONES = {
  "Residential": "#c0512f",
  "Commercial": "#1a3a5c",
  "Industrial": "#2d4a3e",
  "Public & institutional": "#5C2D6D",
};

export const PROJECTS = [
  {
    id: "nation-media-group",
    name: "Nation Media Group, Kampala",
    location: "Kampala", type: "Commercial", year: "2026",
    summary: "Peacock Paints repainted the Nation Media Group premises in Kampala, refreshing the Monitor Publications buildings in the group's signature blue and grey.",
    body: [
      "Outside, NMG's four-storey office block, the Monitor Publications building, the production halls and the boundary wall were finished in WeatherShield Plus, in Silver Grey with Signal Blue for the trims, pillars and bands.",
      "The roofs were refreshed with Floxy Tile Coating, the steel stair rails were coated in Super Gloss thinned with Sync Thinner, and inside, the walls were painted in Soft White Vinyl Silk Makula with Super Matt Emulsion on the ceilings.",
      "The result is a clean, uniform look across the whole site, protected against Kampala's sun and rain.",
    ],
    image: "/projects/nmg-cover.jpg", imageAlt: "The repainted four-storey Nation Media Group office block in blue and grey",
    gallery: [
      { src: "/projects/nmg-1.jpg", alt: "Monitor Publications building and boundary wall from the street" },
      { src: "/projects/nmg-2.jpg", alt: "The Monitor Publications building with its blue trim and outside stairs" },
      { src: "/projects/nmg-3.jpg", alt: "Front entrance of the Nation Media Group office block" },
      { src: "/projects/nmg-4.jpg", alt: "Courtyard and repainted Monitor Publications building" },
      { src: "/projects/nmg-5.jpg", alt: "The repainted boundary wall and gate" },
      { src: "/projects/nmg-6.jpg", alt: "The four-storey office block with its glass stair tower" },
      { src: "/projects/nmg-7.jpg", alt: "The office block and production hall roofs" },
    ],
    products: ["weathershield-plus", "vinyl-silk-makula", "floxy-tile-coating", "super-gloss", "super-matt-emulsion", "sync-thinner"],
    client: "Nation Media Group",
  },
  {
    id: "hill-preparatory-school",
    name: "Hill Preparatory School",
    location: "Naguru, Kampala", type: "Public & institutional", year: "2026",
    summary: "A newly constructed four-storey classroom block finished with Peacock Paints products, delivering durable, functional and attractive surfaces for a modern learning environment.",
    body: [
      "Hill Preparatory School in Naguru undertook the finishing of a newly constructed four-storey classroom block, requiring quality coating solutions for its interior and exterior surfaces.",
      "Peacock Paints products used on the project included WeatherShield, Super Matt, Mastic, Undercoat and Vinyl Silk Makula.",
      "The combination of these products provided the different coating solutions required for the building, supporting the protection, preservation and finishing of its surfaces.",
    ],
    image: "/projects/hill-prep-cover.jpg", imageAlt: "The finished four-storey classroom block at Hill Preparatory School, Naguru",
    gallery: [
      { src: "/projects/hill-prep-1.jpg", alt: "Front of the classroom block with the textured grey top band and painted walls" },
      { src: "/projects/hill-prep-2.jpg", alt: "The classroom block seen from the street" },
      { src: "/projects/hill-prep-3.jpg", alt: "The block's side wall and central stair tower" },
      { src: "/projects/hill-prep-4.jpg", alt: "The classroom block seen from below, between palm trees" },
      { src: "/projects/hill-prep-5.jpg", alt: "A finished classroom interior with painted walls and white ceiling" },
    ],
    products: ["weathershield-plus", "super-matt-emulsion", "mastic-textured-paint", "undercoat-emulsion", "vinyl-silk-makula"],
    client: "Hill Preparatory School",
  },
  {
    id: "darling-ltd-warehouse",
    name: "Darling Ltd Warehouse",
    location: "Namanve Industrial Park, Uganda", type: "Industrial", year: "2026",
    summary: "An industrial warehouse project at Namanve featuring specialised flooring solutions and road marking applications using Peacock Paints industrial coating systems.",
    body: [
      "Peacock Paints was involved in the Darling Ltd Warehouse project in Namanve Industrial Park, delivering specialised coating solutions for industrial surfaces.",
      "The project involved epoxy self-levelling flooring and multipurpose sealing applications, alongside road marking works.",
      "These applications demonstrate the role of specialised coating systems in protecting industrial surfaces and supporting functional, well-maintained working environments.",
    ],
    image: "/projects/darling-warehouse-cover.jpg", imageAlt: "Green epoxy floor with yellow lane markings in the Darling Ltd warehouse",
    video: { src: "/projects/darling-warehouse-line-marking.mp4", poster: "/projects/darling-warehouse-line-marking.jpg", caption: "Applying a yellow lane marking line on the warehouse floor" },
    gallery: [
      { src: "/projects/darling-warehouse-1.jpg", alt: "Green epoxy walkway with yellow edge lines beside a staircase" },
      { src: "/projects/darling-warehouse-2.jpg", alt: "Green epoxy floor meeting the grey floor at a lane corner" },
      { src: "/projects/darling-warehouse-3.jpg", alt: "Green lane and grey floor with painted columns" },
      { src: "/projects/darling-warehouse-4.jpg", alt: "Masking tape set out for the lane markings on the grey floor" },
      { src: "/projects/darling-warehouse-5.jpg", alt: "Smooth grey epoxy floor beside yellow and grey columns" },
      { src: "/projects/darling-warehouse-6.jpg", alt: "Grey epoxy floor and painted columns inside the warehouse" },
      { src: "/projects/darling-warehouse-7.jpg", alt: "Outside of the warehouse, painted yellow" },
      { src: "/projects/darling-warehouse-8.jpg", alt: "A Peacock Paints bucket on the freshly coated green floor" },
    ],
    products: ["epoxy-self-levelling", "floxy-multipurpose-sealer"],
    client: "Darling Ltd",
  },
  {
    id: "st-augustine-church",
    name: "St. Augustine Church",
    location: "Seeta, Mukono, Uganda", type: "Public & institutional", year: "2025",
    summary: "A church painting project in Seeta, Mukono, using Peacock Paints textured, gloss and weather-resistant systems to refresh the interior and exterior of a place of worship.",
    body: [
      "Peacock Paints supplied coating solutions for St. Augustine Church in Seeta, Mukono, helping give the building a clean, durable and welcoming finish.",
      "The project combined Mastic Textured Paint, Super Gloss and WeatherShield for the walls, columns, arches and trims, giving the church both character and protection against Uganda's sun and rain.",
      "It shows how the right paint system can care for a place of worship, keeping its architecture looking dignified while standing up to years of use.",
    ],
    image: "/projects/st-augustine-cover.jpg", imageAlt: "Arched walkway of St. Augustine Church, Seeta, freshly painted",
    gallery: [
      { src: "/projects/st-augustine-1.jpg", alt: "Church nave with painted columns leading to the altar" },
      { src: "/projects/st-augustine-2.jpg", alt: "Painted corridor beside the brick walls of the church" },
      { src: "/projects/st-augustine-3.jpg", alt: "Marbled finish on a church column" },
      { src: "/projects/st-augustine-4.jpg", alt: "Stack of Peacock Paints buckets used on the project" },
      { src: "/projects/st-augustine-5.jpg", alt: "Painted ceiling over the church corridor" },
      { src: "/projects/st-augustine-6.jpg", alt: "View of the nave from the balcony" },
    ],
    products: ["mastic-textured-paint", "super-gloss", "weathershield-plus"],
    client: "St. Augustine Church",
  },
];
