// Menu as of the December 2026 price flyer. Dishes that aren't on the flyer are kept with
// `hidden: true` so the owner can bring them back from Admin → Menu.
export const menuCategories = [
  { id: "plates", label: "Individual Plates" },
  { id: "trays", label: "Party Trays & Catering" },
  { id: "okra", label: "Banku & Okra Soup" },
  { id: "sides", label: "Sides & Extras" },
  { id: "beverages", label: "Beverages" },
  { id: "special", label: "Wednesday Special" },
];

const plate = (id, name, price, image, description, extra = {}) => ({
  id,
  category: "plates",
  name,
  description,
  price: `$${price}`,
  image,
  alt: name,
  ...extra,
});
const side = (id, name, price, image, description, extra = {}) => ({
  id,
  category: "sides",
  name,
  description,
  price: `$${price}`,
  image,
  alt: name,
  ...extra,
});

export const menuItems = [
  // Individual Plates
  plate(108, "Jollof Rice with Chicken", 25, "/pictures/opt/jollof_main_dish.webp",
    "Smoky Ghanaian party jollof served with well-seasoned chicken.", { popular: true }),
  plate(301, "Jollof Rice with Fish", 30, "/pictures/opt/hero_trays.webp",
    "Our smoky jollof rice served with seasoned fried fish."),
  plate(302, "Banku with Tilapia", 35, "/pictures/opt/tilapia.webp",
    "Soft banku with a whole grilled tilapia and fresh hot pepper.", { popular: true }),
  plate(303, "Jollof Rice with Goat", 35, "/pictures/opt/jollof2.webp",
    "Jollof rice with tender, slow-cooked goat meat."),
  plate(304, "Banku and Okro", 35, "/pictures/opt/okro_soup_sq.webp",
    "Banku with rich okra soup — your choice of beef or goat.", { proteinOptions: ["Beef", "Goat"] }),
  plate(305, "Waakye", 25, "/pictures/opt/waakye_platter.webp",
    "Rice and beans cooked together the Ghanaian way, with all the trimmings."),
  plate(306, "Fried Rice", 25, "/pictures/opt/fried_rice.webp",
    "Ghanaian-style fried rice with mixed vegetables."),

  // Party Trays & Catering
  {
    id: 101,
    category: "trays",
    name: "Jollof or Fried Rice Tray",
    description: "Jollof Rice or Fried Rice with chicken or goat — made for parties, gatherings and catering.",
    image: "/pictures/opt/hero_jollof_chicken.webp",
    alt: "Jollof or fried rice party tray with chicken",
    popular: true,
    baseOptions: ["Jollof Rice", "Fried Rice"],
    sizes: [
      { label: "Small (Half Tray)", price: 85 },
      { label: "Medium (2/3 Tray)", price: 110 },
      { label: "Large (Full Tray)", price: 150 },
    ],
    proteinAddOns: [
      { name: "Chicken", prices: { "Small (Half Tray)": 25, "Medium (2/3 Tray)": 35, "Large (Full Tray)": 45 } },
      { name: "Goat", prices: { "Small (Half Tray)": 35, "Medium (2/3 Tray)": 45, "Large (Full Tray)": 60 } },
      { name: "No Protein", prices: { "Small (Half Tray)": 0, "Medium (2/3 Tray)": 0, "Large (Full Tray)": 0 } },
    ],
  },
  {
    id: 8,
    category: "trays",
    name: "Party Platter (Custom)",
    description: "A custom assortment of grilled meats and sides built around your party's size and taste — call us to build yours.",
    image: "/pictures/dishes.jpeg",
    alt: "Komla's Kitchen custom party platter with assorted dishes",
    callOnly: true,
    hidden: true,
  },

  // Banku & Okra Soup
  {
    id: 102,
    category: "okra",
    name: "Banku & Okra Soup",
    description: "Rich okra soup with banku, made to share. Priced by the number of banku pieces.",
    image: "/pictures/opt/okro_soup_sq.webp",
    alt: "Banku with okra soup",
    popular: true,
    sizes: [
      { label: "Small (6 pcs)", price: 85 },
      { label: "Medium (10 pcs)", price: 110 },
      { label: "Large (12 pcs)", price: 150 },
    ],
  },

  // Sides & Extras
  side(10, "Fried Plantain", 5, "/pictures/beans_and_plantain2.jpeg",
    "Golden, caramelised sweet plantain — goes with everything."),
  side(106, "Boiled Eggs", 5, "/pictures/opt/boiled_eggs.webp", "Simple boiled eggs, a classic side."),
  side(201, "Avocado", 5, null, "Fresh, creamy avocado to go with any plate."),
  side(203, "Cucumber Salad", 6, null, "Crisp, refreshing cucumber salad."),
  side(401, "Coleslaw", 5, null, "Creamy, crunchy coleslaw."),
  side(402, "Extra Chicken", 5, "/pictures/opt/chicken_bg.webp", "An extra piece of seasoned chicken for your plate."),
  side(403, "Extra Fish", 20, null, "An extra portion of seasoned fish."),
  side(105, "Grilled Tilapia (2 pcs)", 30, "/pictures/opt/tilapia.webp", "Two whole grilled tilapia, seasoned and charred."),
  side(13, "Kelewele", 25, "/pictures/kelewele.jpg", "Spiced fried plantain cubes with ginger and chili.", { hidden: true }),
  side(104, "Banku", 7, "/pictures/opt/banku.webp", "Traditional fermented corn and cassava dough.", { hidden: true }),
  side(107, "Ghana Salad", 20, "/pictures/opt/ghana_salad.webp", "Fresh Ghanaian-style salad with a creamy dressing.", { hidden: true }),
  side(202, "Whole Ripe Plantain", 6, null, "One whole ripe plantain, fried golden and sweet.", { hidden: true }),

  // Beverages
  {
    id: 11,
    category: "beverages",
    name: "Sobolo (Hibiscus Drink)",
    description: "Refreshing hibiscus drink blended with ginger, cloves and a hint of fruit.",
    price: "$5",
    image: "/pictures/sobolo.jpg",
    alt: "Sobolo hibiscus drink served chilled",
  },
  {
    id: 12,
    category: "beverages",
    name: "Ginger Lemonade",
    description: "Freshly squeezed lemon juice blended with real ginger.",
    price: "$12",
    image: null,
    alt: "Fresh ginger lemonade",
    hidden: true,
  },

  // Wednesday Special
  {
    id: 103,
    category: "special",
    name: "Beans and Plantain",
    description: "Creamy stewed beans with fried sweet plantain — our Wednesday special.",
    image: "/pictures/beans_and_plantain.jpeg",
    alt: "Beans and plantain",
    badge: "Wednesday Special",
    sizes: [
      { label: "Small", price: 25 },
      { label: "Medium", price: 35 },
      { label: "Large", price: 45 },
    ],
  },

  // No longer on the menu (hidden; can be switched back on in the admin)
  {
    id: 5,
    category: "plates",
    name: "Kontomire Stew",
    description: "Traditional cocoyam leaf stew with boiled eggs. Choose your protein.",
    image: "/pictures/kontomire_stew.jpg",
    alt: "Kontomire stew",
    sizes: [{ label: "Regular", price: 25 }],
    proteinOptions: ["Goat", "Fish/Mackerel"],
    hidden: true,
  },
  {
    id: 6,
    category: "plates",
    name: "Kontomire with Rice",
    description: "Kontomire stew over steamed white rice with boiled eggs. Choose your protein.",
    image: "/pictures/kontomire_stew2.jpg",
    alt: "Kontomire stew with rice",
    sizes: [{ label: "Regular", price: 30 }],
    proteinOptions: ["Goat", "Fish/Mackerel"],
    hidden: true,
  },
];

export const featuredDishes = menuItems.filter((item) => item.popular);
