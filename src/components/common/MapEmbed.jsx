import { CONTACT } from "../../config/contact.js";

// Where to find us. The map is searched by name and address, so it follows Google's own listing.
const QUERY = "Peacock Paints, Plot 56 Sixth Street, Industrial Area, Kampala, Uganda";
export const MAP_SRC = "https://maps.google.com/maps?q=" + encodeURIComponent(QUERY) + "&z=15&output=embed";
export const MAP_LINK = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(QUERY);

// interactive=false: used as a card cover, where a click should open the Contact page, not move the map.
export default function MapEmbed({ height = 260, interactive = true }) {
  return (
    <iframe title={"Map showing " + (CONTACT.companyName || "Peacock Paints")} src={MAP_SRC} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
      style={{ width: "100%", height, border: 0, display: "block", pointerEvents: interactive ? "auto" : "none" }} />
  );
}
