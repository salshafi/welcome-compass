// SAMPLE DATA ONLY: every venue below is fictional and for demonstration.
const p = (id, name, city, country, category, tags, description) => ({ id, name, city, country, category, tags, description: `Sample listing: ${description}`, reviews: [] });

export const seed = [
  p(1, "Harbour Light Inn", "Halifax", "Canada", "Hotel", ["Gender-neutral washrooms", "Staff training"], "a small waterfront hotel."),
  p(2, "Maple & Mint Café", "Ottawa", "Canada", "Café", ["Safe space sticker", "Accessible entrance"], "a neighbourhood café."),
  p(3, "Lagoon Tours", "Lisbon", "Portugal", "Tour", ["Inclusive guides", "Multilingual"], "walking tours of the old town."),
  p(4, "Northern Lights Lodge", "Tromsø", "Norway", "Hotel", ["Staff training", "Accessible entrance"], "a lodge for aurora trips."),
  p(5, "Casa Brisa Hostel", "Mexico City", "Mexico", "Hostel", ["Gender-neutral washrooms", "Multilingual"], "a social hostel."),
  p(6, "Rideau Roast", "Ottawa", "Canada", "Café", ["Accessible entrance", "Quiet hours"], "specialty coffee near the canal."),
  p(7, "Canal Street Bistro", "Montréal", "Canada", "Restaurant", ["Safe space sticker", "Multilingual"], "a French-Canadian bistro."),
  p(8, "Old Quarter Museum", "Québec City", "Canada", "Museum", ["Accessible entrance", "Inclusive guides"], "a history museum with guided tours."),
  p(9, "Alfama Rooftop Hostel", "Lisbon", "Portugal", "Hostel", ["Gender-neutral washrooms", "Safe space sticker"], "a hostel with city views."),
  p(10, "Fjord & Co. Tours", "Bergen", "Norway", "Tour", ["Inclusive guides", "Staff training"], "small-group fjord day trips."),
  p(11, "Zócalo Gallery Café", "Mexico City", "Mexico", "Café", ["Multilingual", "Safe space sticker"], "a café inside an art gallery."),
  p(12, "Prairie Sky Hotel", "Winnipeg", "Canada", "Hotel", ["Staff training", "Quiet hours"], "a downtown business hotel."),
  p(13, "Lantern Night Bar", "Berlin", "Germany", "Bar", ["Safe space sticker", "Gender-neutral washrooms"], "a cocktail bar with live music."),
  p(14, "Spree Riverside Museum", "Berlin", "Germany", "Museum", ["Accessible entrance", "Multilingual"], "a science and technology museum."),
  p(15, "Kyoto Garden Inn", "Kyoto", "Japan", "Hotel", ["Staff training", "Multilingual"], "a quiet inn beside a garden."),
  p(16, "Tide & Table", "Halifax", "Canada", "Restaurant", ["Accessible entrance", "Safe space sticker"], "a seafood restaurant."),
  p(17, "Cedar Trail Walks", "Vancouver", "Canada", "Tour", ["Inclusive guides", "Accessible entrance"], "forest walks for all abilities."),
  p(18, "Harbourfront Hostel", "Vancouver", "Canada", "Hostel", ["Gender-neutral washrooms", "Quiet hours"], "a hostel near the seawall.")
];

export const ALLOWED_CATEGORIES = ["Hotel", "Café", "Restaurant", "Bar", "Tour", "Museum", "Hostel"];
