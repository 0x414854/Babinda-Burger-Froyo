/**
 * Canonical menu data.
 *
 * Prices and descriptions were transcribed from the restaurant's printed menu
 * boards (burger, breakfast and coffee menus, captured December 2026). Please
 * re-confirm prices with the owner before publishing; restaurant menus change
 * and transcribing photographed menus can introduce errors.
 *
 * Froyo is intentionally in-store only until the owner confirms cup sizes,
 * toppings and online pricing. Tacos and wings are retained as in-store
 * specials from recent social posts.
 */

export type MenuCategoryId =
  | "breakfast"
  | "breakfast-sides"
  | "smash-burgers"
  | "chicken-burgers"
  | "veggie"
  | "salads"
  | "big-plates"
  | "sides"
  | "kids"
  | "drinks"
  | "froyo"
  | "specials";

export type MenuOption = {
  id: string;
  name: string;
  priceCents: number;
};

export type MenuOptionGroup = {
  id: string;
  name: string;
  description?: string;
  required?: boolean;
  type: "single" | "multi";
  maxSelections?: number;
  options: MenuOption[];
};

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  priceLabel?: string;
  category: MenuCategoryId;
  image: string;
  imageAlt: string;
  tags?: string[];
  badge?: string;
  dietary?: string[];
  orderable: boolean;
  soldOut?: boolean;
  optionGroups?: MenuOptionGroup[];
  removableIngredients?: string[];
  sourceNote?: string;
};

export type MenuCategory = {
  id: MenuCategoryId;
  name: string;
  shortName: string;
  description: string;
  accent?: "orange" | "green" | "yellow" | "cream";
};

const burgerRemovals = (ingredients: string[]): MenuOptionGroup => ({
  id: "removals",
  name: "Leave anything out?",
  description: "No charge. We will leave ingredients out where possible.",
  type: "multi",
  options: ingredients.map((ingredient) => ({
    id: `no-${ingredient.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: `No ${ingredient.toLowerCase()}`,
    priceCents: 0,
  })),
});

const removalIds = (...ingredients: string[]) =>
  ingredients.map((ingredient) => `no-${ingredient.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);

const burger = (
  product: Omit<MenuProduct, "orderable"> & {
    removableIngredients?: string[];
    orderable?: boolean;
  },
): MenuProduct => ({
  orderable: product.orderable ?? true,
  ...product,
  optionGroups: product.removableIngredients?.length
    ? [burgerRemovals(product.removableIngredients)]
    : product.optionGroups,
});

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    shortName: "Breakfast",
    description: "Served from 8am. Big mornings, proper breakfasts.",
    accent: "yellow",
  },
  {
    id: "breakfast-sides",
    name: "Breakfast Sides",
    shortName: "Breakfast Sides",
    description: "Extra bits for the morning table.",
    accent: "yellow",
  },
  {
    id: "smash-burgers",
    name: "Smash Burgers",
    shortName: "Smash Burgers",
    description: "Crispy-edged beef, soft brioche and house-made sauce.",
    accent: "orange",
  },
  {
    id: "chicken-burgers",
    name: "Chicken Burgers",
    shortName: "Chicken",
    description: "Southern fried, grilled and stacked with the good stuff.",
    accent: "orange",
  },
  {
    id: "veggie",
    name: "Vegetarian",
    shortName: "Veggie",
    description: "Plant-based comfort, made properly.",
    accent: "green",
  },
  {
    id: "salads",
    name: "Salads",
    shortName: "Salads",
    description: "Fresh, generous and not an afterthought.",
    accent: "green",
  },
  {
    id: "big-plates",
    name: "Big Plates",
    shortName: "Big Plates",
    description: "When a burger isn't quite the whole story.",
    accent: "yellow",
  },
  {
    id: "sides",
    name: "Sides",
    shortName: "Sides",
    description: "The supporting cast that often steals the show.",
    accent: "yellow",
  },
  {
    id: "kids",
    name: "Kids",
    shortName: "Kids",
    description: "Small people, proper feeds. Includes a drink.",
    accent: "green",
  },
  {
    id: "drinks",
    name: "Drinks",
    shortName: "Drinks",
    description: "Coffee, shakes and cold ones.",
    accent: "cream",
  },
  {
    id: "froyo",
    name: "Froyo",
    shortName: "Froyo",
    description: "Creamy frozen yoghurt with a rotating flavour board. In store only.",
    accent: "green",
  },
  {
    id: "specials",
    name: "This Week",
    shortName: "Specials",
    description: "Tacos and wings from the Babinda kitchen. Ask us for today's pricing.",
    accent: "orange",
  },
];

export const MENU: MenuProduct[] = [
  // Breakfast
  {
    id: "bacon-eggs-beni",
    name: "Bacon & Eggs Beni",
    description:
      "Crispy bacon and perfectly poached eggs served on toasted sourdough, topped with rich, velvety hollandaise sauce.",
    priceCents: 1800,
    category: "breakfast",
    image: "/images/menu/breakfast-bacon-eggs-beni.webp",
    imageAlt: "Bacon and poached eggs with hollandaise on toasted sourdough",
    tags: ["Breakfast"],
    orderable: true,
  },
  {
    id: "salmon-eggs-beni",
    name: "Salmon Eggs Beni",
    description:
      "Smoked salmon and perfectly poached eggs served on toasted sourdough, topped with rich, velvety hollandaise sauce.",
    priceCents: 2200,
    category: "breakfast",
    image: "/images/menu/breakfast-salmon-eggs-beni.webp",
    imageAlt: "Smoked salmon and poached eggs with hollandaise",
    tags: ["Breakfast"],
    orderable: true,
  },
  {
    id: "breaky-burger",
    name: "Breaky Burger",
    description:
      "A hearty stack of crispy hash brown, smoky bacon and a perfectly cooked egg, finished with BBQ and tomato sauce on a soft, toasted brioche bun.",
    priceCents: 1600,
    category: "breakfast",
    image: "/images/menu/breakfast-breaky-burger.webp",
    imageAlt: "Breakfast burger with hash brown, bacon and egg",
    tags: ["Breakfast", "Popular"],
    removableIngredients: ["Hash brown", "Bacon", "Egg", "BBQ sauce", "Tomato sauce"],
    orderable: true,
  },
  {
    id: "boulders-big-breakfast",
    name: "Boulders Big Breakfast",
    description:
      "A full breakfast feast with two eggs your way, crispy bacon, chipolata sausages, a golden hash brown, baked beans, sautéed mushroom, grilled tomato and a slice of toasted sourdough.",
    priceCents: 2650,
    category: "breakfast",
    image: "/images/menu/breakfast-boulders.webp",
    imageAlt: "Big breakfast with eggs, bacon, sausage, beans and toast",
    tags: ["Breakfast"],
    removableIngredients: ["Bacon", "Sausages", "Hash brown", "Beans", "Mushroom", "Tomato"],
    orderable: true,
  },
  {
    id: "eggs-your-way",
    name: "Eggs Your Way",
    description: "Two eggs cooked just how you like them, with toasted sourdough and grilled tomato.",
    priceCents: 1200,
    category: "breakfast",
    image: "/images/menu/breakfast-eggs-your-way.webp",
    imageAlt: "Two fried eggs with sourdough toast and grilled tomato",
    tags: ["Breakfast"],
    orderable: true,
    optionGroups: [
      {
        id: "egg-style",
        name: "How would you like your eggs?",
        type: "single",
        required: true,
        options: [
          { id: "poached", name: "Poached", priceCents: 0 },
          { id: "fried", name: "Fried", priceCents: 0 },
          { id: "scrambled", name: "Scrambled", priceCents: 0 },
        ],
      },
    ],
  },
  {
    id: "smashed-avo",
    name: "Smashed Avo",
    description: "Freshly smashed avocado served on two slices of toasted sourdough.",
    priceCents: 1200,
    category: "breakfast",
    image: "/images/menu/breakfast-smashed-avo.webp",
    imageAlt: "Smashed avocado on toasted sourdough",
    tags: ["Breakfast"],
    dietary: ["Vegetarian"],
    orderable: true,
  },
  {
    id: "vegan-breakfast",
    name: "Vegan Breakfast",
    description:
      "A hearty plant-based spread featuring a savoury veggie patty, roasted red pepper, mushroom, fresh tomato, red onion and baked beans, served with toasted sourdough.",
    priceCents: 2300,
    category: "breakfast",
    image: "/images/menu/breakfast-vegan.webp",
    imageAlt: "Vegan breakfast with beans, mushrooms, tomato and greens",
    tags: ["Breakfast"],
    dietary: ["Vegan"],
    orderable: true,
  },
  {
    id: "kids-breakfast",
    name: "Kids Breakfast",
    description:
      "A simple start with a freshly cooked egg, crispy bacon and toasted sourdough, served with a side of tomato sauce.",
    priceCents: 1100,
    category: "kids",
    image: "/images/menu/kids-breakfast.webp",
    imageAlt: "Kids breakfast with egg, bacon and toasted sourdough",
    tags: ["Breakfast", "Kids"],
    orderable: true,
  },

  // Breakfast sides
  {
    id: "hash-brown",
    name: "Hash Brown",
    description: "A golden, crispy hash brown.",
    priceCents: 300,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Hash brown — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
  },
  {
    id: "double-bacon",
    name: "Double Bacon",
    description: "A double serve of crispy bacon.",
    priceCents: 400,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Double bacon — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
  },
  {
    id: "egg-made-your-way",
    name: "Egg (Made Your Way)",
    description: "One egg cooked just how you like it.",
    priceCents: 400,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Egg made your way — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
    optionGroups: [
      {
        id: "egg-style",
        name: "How would you like your egg?",
        type: "single",
        required: true,
        options: [
          { id: "poached", name: "Poached", priceCents: 0 },
          { id: "fried", name: "Fried", priceCents: 0 },
          { id: "scrambled", name: "Scrambled", priceCents: 0 },
        ],
      },
    ],
  },
  {
    id: "chipolata",
    name: "Chipolata",
    description: "A savoury chipolata sausage.",
    priceCents: 500,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Chipolata — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
  },
  {
    id: "avocado",
    name: "Avocado",
    description: "Fresh sliced avocado.",
    priceCents: 500,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Avocado — photo coming soon",
    tags: ["Breakfast side"],
    dietary: ["Vegan", "Vegetarian"],
    orderable: true,
  },
  {
    id: "double-slice-sourdough",
    name: "Double Slice Sourdough",
    description: "Two slices of toasted sourdough.",
    priceCents: 600,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Double slice sourdough — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
  },
  {
    id: "smoked-salmon-side",
    name: "Smoked Salmon",
    description: "A serve of smoked salmon.",
    priceCents: 1000,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Smoked salmon — photo coming soon",
    tags: ["Breakfast side", "Seafood"],
    orderable: true,
  },
  {
    id: "baked-beans",
    name: "Baked Beans",
    description: "A warm serve of baked beans.",
    priceCents: 400,
    category: "breakfast-sides",
    image: "/images/menu/photo-placeholder.webp",
    imageAlt: "Baked beans — photo coming soon",
    tags: ["Breakfast side"],
    orderable: true,
  },

  // Smash burgers
  burger({
    id: "babinda-smashed-beef",
    name: "Babinda Smashed Beef",
    description:
      "Juicy smashed beef layered with melted cheese, tangy pickles and our signature house-made sauce, all tucked into a soft, toasted brioche bun.",
    priceCents: 1500,
    category: "smash-burgers",
    image: "/images/menu/burger-babinda-smash.webp",
    imageAlt: "Babinda smashed beef burger with cheese, pickles and house sauce",
    tags: ["The classic"],
    removableIngredients: ["Cheese", "Pickles", "House sauce"],
  }),
  burger({
    id: "boulders-smashed-beef",
    name: "Boulder's Smashed Beef",
    description:
      "Double smashed beef layered with double melted cheese, tangy pickles and our signature house-made sauce, all tucked into a soft, toasted brioche bun.",
    priceCents: 2000,
    category: "smash-burgers",
    image: "/images/menu/burger-boulders-smash.webp",
    imageAlt: "Double smashed beef burger with double cheese and pickles",
    tags: ["Double"],
    removableIngredients: ["Cheese", "Pickles", "House sauce"],
  }),
  burger({
    id: "daintree-aussie",
    name: "Daintree Aus Burger",
    description:
      "A hearty beef patty stacked with crispy bacon, a perfectly fried egg, melted cheese, fresh lettuce and tomato, beetroot, finished with smoky BBQ sauce and creamy aioli, all served on a soft, toasted brioche bun.",
    priceCents: 2050,
    category: "smash-burgers",
    image: "/images/menu/burger-daintree-aussie.webp",
    imageAlt: "Daintree Aus burger with bacon, egg, beetroot and cheese",
    tags: ["Best seller", "The full works"],
    badge: "Best seller",
    removableIngredients: [
      "Bacon",
      "Egg",
      "Cheese",
      "Lettuce",
      "Tomato",
      "Beetroot",
      "BBQ sauce",
      "Aioli",
    ],
  }),
  burger({
    id: "fnq-smashed-beef",
    name: "FNQ Smashed Beef",
    description:
      "Smashed beef topped with crispy bacon, fresh lettuce and tomato, drizzled with smoky BBQ sauce and creamy aioli, all served on a soft, toasted brioche bun.",
    priceCents: 1900,
    category: "smash-burgers",
    image: "/images/menu/burger-fnq-smash.webp",
    imageAlt: "FNQ smashed beef burger with bacon, lettuce, tomato and house sauce",
    tags: ["Bacon", "Local favourite"],
    removableIngredients: ["Bacon", "Lettuce", "Tomato", "BBQ sauce", "Aioli"],
  }),
  burger({
    id: "cane-cutter-barn-yard",
    name: "Cane Cutter Barn Yard",
    description:
      "A stacked feast of crispy southern fried chicken and double smashed beef patties, layered with melted cheese, smoky bacon, tangy pickles and our house-made sauce, all packed into a soft, toasted brioche bun.",
    priceCents: 2990,
    category: "smash-burgers",
    image: "/images/menu/burger-cane-cutter.webp",
    imageAlt: "Cane Cutter Barn Yard burger stacked with bacon, egg and beef",
    tags: ["The big one"],
    removableIngredients: ["Chicken", "Cheese", "Bacon", "Pickles", "House sauce"],
  }),
  burger({
    id: "outback-stack",
    name: "Outback Stack",
    description:
      "A juicy beef patty topped with melted cheese, crispy bacon, golden onion rings and tangy pickles, finished with our house-made sauce on a soft, toasted brioche bun.",
    priceCents: 2100,
    category: "smash-burgers",
    image: "/images/menu/burger-outback-stack.webp",
    imageAlt: "Outback Stack burger with bacon and onion rings",
    tags: ["Onion rings"],
    removableIngredients: ["Cheese", "Bacon", "Onion rings", "Pickles", "House sauce"],
  }),
  // Chicken
  burger({
    id: "mirriwinni-fried-chicken",
    name: "Mirriwinni Fried Chicken",
    description:
      "Crispy southern fried chicken layered with smoky bacon, melted cheese, fresh lettuce and tomato, finished with creamy Caesar dressing on a toasted brioche bun.",
    priceCents: 1990,
    category: "chicken-burgers",
    image: "/images/menu/chicken-mirriwinni.webp",
    imageAlt: "Mirriwinni fried chicken burger with bacon, cheese and salad",
    tags: ["Best seller"],
    badge: "Local favourite",
    removableIngredients: ["Bacon", "Cheese", "Lettuce", "Tomato", "Caesar dressing"],
  }),
  burger({
    id: "babinda-grilled-chicken",
    name: "Babinda Grilled Chicken",
    description:
      "Tender grilled chicken breast with fresh slaw and creamy avocado, finished with a smooth aioli on a soft, toasted brioche bun.",
    priceCents: 1500,
    category: "chicken-burgers",
    image: "/images/menu/chicken-babinda-grilled.webp",
    imageAlt: "Grilled chicken burger with slaw, avocado and aioli",
    tags: ["Grilled"],
    removableIngredients: ["Slaw", "Avocado", "Aioli"],
  }),
  burger({
    id: "fnq-grilled-chicken",
    name: "FNQ Grilled Chicken",
    description:
      "Grilled chicken breast topped with crispy bacon, melted cheese, sweet pineapple and fresh slaw, finished with creamy aioli on a soft brioche bun.",
    priceCents: 1900,
    category: "chicken-burgers",
    image: "/images/menu/chicken-fnq-grilled.webp",
    imageAlt: "FNQ grilled chicken burger with pineapple, bacon and slaw",
    tags: ["Pineapple"],
    removableIngredients: ["Bacon", "Cheese", "Pineapple", "Slaw", "Aioli"],
  }),

  // Vegetarian
  burger({
    id: "cassowary-veggie-burger",
    name: "Cassowary Veggie Burger",
    description:
      "A flavour-packed plant-based patty topped with cheese, crisp lettuce, fresh tomato and tangy pickles, finished with our house-made sauce on a soft toasted brioche bun.",
    priceCents: 1690,
    category: "veggie",
    image: "/images/menu/veggie-cassowary.webp",
    imageAlt: "Cassowary veggie burger with lettuce, tomato and pickles",
    tags: ["Plant-based"],
    dietary: ["Vegetarian"],
    removableIngredients: ["Cheese", "Lettuce", "Tomato", "Pickles", "House sauce"],
  }),

  // Salads
  {
    id: "chicken-caesar-salad",
    name: "Chicken Caesar Salad",
    description:
      "Grilled chicken breast on crisp cos lettuce, topped with crispy bacon, parmesan, croutons, a fried egg and creamy Caesar dressing.",
    priceCents: 2000,
    category: "salads",
    image: "/images/menu/salad-chicken-caesar.webp",
    imageAlt: "Chicken Caesar salad with bacon, egg and parmesan",
    tags: ["Fresh"],
    orderable: true,
  },
  {
    id: "calamari-avo-salad",
    name: "Calamari & Avo Salad",
    description:
      "Tender calamari with sliced avocado, crisp lettuce, carrot, red onion and cherry tomatoes, finished with a drizzle of Babinda glaze.",
    priceCents: 2000,
    category: "salads",
    image: "/images/menu/salad-calamari-avo.webp",
    imageAlt: "Calamari and avocado salad with egg and greens",
    tags: ["Seafood"],
    orderable: true,
  },
  {
    id: "mango-chicken-salad",
    name: "Mango Chicken Salad",
    description:
      "Grilled chicken tenders with fresh mango, mixed greens, cherry tomatoes and crunchy sesame seeds, tossed in a tangy sesame dressing.",
    priceCents: 2200,
    category: "salads",
    image: "/images/menu/salad-mango-chicken.webp",
    imageAlt: "Mango chicken salad with greens and sesame seeds",
    tags: ["Tropical"],
    orderable: true,
  },

  // Big plates
  {
    id: "chicken-parmi",
    name: "Chicken Parmi",
    description:
      "Crispy golden chicken schnitzel topped with rich Napoli sauce and melted cheese, served with a side of hot chips and fresh garden salad.",
    priceCents: 2500,
    category: "big-plates",
    image: "/images/menu/plate-chicken-parmi.webp",
    imageAlt: "Chicken parmi with chips and garden salad",
    tags: ["Big plate"],
    orderable: true,
  },
  {
    id: "crumbed-steak",
    name: "Crumbed Steak",
    description:
      "Tender steak, lightly crumbed and fried until golden and crispy, served with hot chips and a fresh garden salad.",
    priceCents: 2500,
    category: "big-plates",
    image: "/images/menu/plate-crumbed-steak.webp",
    imageAlt: "Crumbed steak with chips and garden salad",
    tags: ["Big plate"],
    orderable: true,
  },
  {
    id: "fish-and-chips",
    name: "Fish & Chips",
    description:
      "Fresh Barra fillet coated in a light, crispy batter and fried until golden, served with hot chips and a fresh garden salad.",
    priceCents: 2000,
    category: "big-plates",
    image: "/images/menu/plate-fish-and-chips.webp",
    imageAlt: "Battered fish with chips and garden salad",
    tags: ["Barramundi"],
    orderable: true,
  },
  {
    id: "steak-sanga",
    name: "Steak Sanga",
    description:
      "Juicy steak served in toasted sourdough with fresh lettuce, tomato, melted cheese and smoky BBQ sauce, accompanied by a side of hot chips.",
    priceCents: 2000,
    category: "big-plates",
    image: "/images/menu/plate-steak-sanga.webp",
    imageAlt: "Steak sandwich with chips",
    tags: ["Sandwich"],
    orderable: true,
  },
  {
    id: "salt-pepper-calamari-plate",
    name: "Salt & Pepper Calamari",
    description:
      "Lightly coated calamari seasoned with salt and pepper, fried until golden and tender, served with hot chips, a fresh garden salad and a wedge of lemon.",
    priceCents: 1800,
    category: "big-plates",
    image: "/images/menu/plate-salt-pepper-calamari.webp",
    imageAlt: "Salt and pepper calamari with chips, salad and lemon",
    tags: ["Seafood"],
    orderable: true,
  },

  // Sides
  {
    id: "onion-rings",
    name: "Onion Rings",
    description: "Golden, crunchy onion rings.",
    priceCents: 950,
    category: "sides",
    image: "/images/menu/side-onion-rings.webp",
    imageAlt: "Golden onion rings with dipping sauce",
    orderable: true,
  },
  {
    id: "chips",
    name: "Chips",
    description: "Hot, golden chips.",
    priceCents: 650,
    category: "sides",
    image: "/images/menu/side-chips.webp",
    imageAlt: "Hot golden chips",
    tags: ["Essential"],
    orderable: true,
  },
  {
    id: "sweet-potato-fries",
    name: "Sweet Potato Fries",
    description: "Crispy sweet potato fries.",
    priceCents: 950,
    category: "sides",
    image: "/images/menu/side-sweet-potato-fries.webp",
    imageAlt: "Crispy sweet potato fries",
    orderable: true,
  },
  {
    id: "loaded-potato-gems",
    name: "Loaded Potato Gems",
    description:
      "Golden, crunchy potato gems loaded with rich cheese sauce, smoky bacon bits and fresh spring onion.",
    priceCents: 1600,
    category: "sides",
    image: "/images/menu/side-loaded-potato-gems.webp",
    imageAlt: "Loaded potato gems with cheese sauce, bacon and spring onion",
    tags: ["Loaded"],
    orderable: true,
  },
  {
    id: "mozza-sticks",
    name: "Mozza Sticks (6)",
    description: "Six golden mozzarella sticks.",
    priceCents: 1500,
    category: "sides",
    image: "/images/menu/side-mozza-sticks.webp",
    imageAlt: "Mozzarella sticks with tomato dipping sauce",
    orderable: true,
  },
  {
    id: "loaded-fries",
    name: "Loaded Fries",
    description:
      "Crispy golden fries smothered in rich cheese sauce, topped with smoky bacon bits and fresh spring onion.",
    priceCents: 1700,
    category: "sides",
    image: "/images/menu/side-loaded-fries.webp",
    imageAlt: "Loaded fries with cheese sauce, bacon and spring onion",
    tags: ["Loaded"],
    orderable: true,
  },
  {
    id: "salt-pepper-calamari-side",
    name: "Salt & Pepper Calamari",
    description: "Lightly seasoned, golden calamari.",
    priceCents: 1300,
    category: "sides",
    image: "/images/menu/side-calamari.webp",
    imageAlt: "Salt and pepper calamari rings",
    orderable: true,
  },
  {
    id: "garden-salad",
    name: "Garden Salad",
    description: "A fresh garden salad.",
    priceCents: 600,
    category: "sides",
    image: "/images/menu/side-garden-salad.webp",
    imageAlt: "Fresh garden salad with lettuce, tomato and carrot",
    dietary: ["Vegetarian"],
    orderable: true,
  },

  // Kids
  {
    id: "kids-burger",
    name: "Kids Burger",
    description:
      "Your choice of juicy beef or crispy chicken, served simply on a soft bun with chips and tomato sauce. Includes a drink of choice.",
    priceCents: 1200,
    category: "kids",
    image: "/images/menu/kids-burger.webp",
    imageAlt: "Kids burger with chips and tomato sauce",
    tags: ["Includes a drink"],
    orderable: true,
    optionGroups: [
      {
        id: "kids-protein",
        name: "Choose your burger",
        type: "single",
        required: true,
        options: [
          { id: "beef", name: "Beef", priceCents: 0 },
          { id: "chicken", name: "Crispy chicken", priceCents: 0 },
        ],
      },
    ],
  },
  {
    id: "kids-nuggets",
    name: "Kids Chicken Nuggets",
    description: "Four chicken nuggets served with chips and tomato sauce. Includes a drink of choice.",
    priceCents: 1200,
    category: "kids",
    image: "/images/menu/kids-nuggets.webp",
    imageAlt: "Kids chicken nuggets with chips and tomato sauce",
    tags: ["Includes a drink"],
    orderable: true,
  },

  // Drinks
  {
    id: "tea",
    name: "Tea",
    description: "A hot cup of tea.",
    priceCents: 600,
    category: "drinks",
    image: "/images/menu/drink-tea.webp",
    imageAlt: "Hot cup of tea",
    orderable: true,
  },
  {
    id: "coffee",
    name: "Coffee",
    description:
      "Barista-made coffee, mocha, hot chocolate or chai latte. Choose your style.",
    priceCents: 600,
    category: "drinks",
    image: "/images/menu/drink-coffee.webp",
    imageAlt: "Freshly made latte",
    tags: ["Barista"],
    orderable: true,
    optionGroups: [
      {
        id: "coffee-style",
        name: "Choose your drink",
        type: "single",
        required: true,
        options: [
          { id: "espresso", name: "Espresso", priceCents: 0 },
          { id: "espresso-macchiato", name: "Espresso Macchiato", priceCents: 0 },
          { id: "long-black", name: "Long Black", priceCents: 0 },
          { id: "cappuccino", name: "Cappuccino", priceCents: 0 },
          { id: "latte", name: "Latte", priceCents: 0 },
          { id: "flat-white", name: "Flat White", priceCents: 0 },
          { id: "mocha", name: "Mocha", priceCents: 0 },
          { id: "hot-chocolate", name: "Hot Chocolate", priceCents: 0 },
          { id: "chai-latte", name: "Chai Latte", priceCents: 0 },
        ],
      },
    ],
  },
  {
    id: "soft-drink-can",
    name: "Soft Drink — Can",
    description: "A chilled can of soft drink.",
    priceCents: 450,
    category: "drinks",
    image: "/images/menu/drink-can.webp",
    imageAlt: "Chilled can of soft drink",
    orderable: true,
  },
  {
    id: "soft-drink-bottle",
    name: "Soft Drink — Bottle",
    description: "A chilled bottle of soft drink.",
    priceCents: 500,
    category: "drinks",
    image: "/images/menu/drink-bottle.webp",
    imageAlt: "Chilled bottles of soft drink",
    orderable: true,
  },
  {
    id: "milkshake",
    name: "Milkshake",
    description:
      "Large 600ml milkshake — choose vanilla, chocolate, strawberry or caramel.",
    priceCents: 900,
    category: "drinks",
    image: "/images/menu/drink-milkshake.webp",
    imageAlt: "Chocolate milkshake with whipped cream",
    tags: ["Large 600ml"],
    orderable: true,
    optionGroups: [
      {
        id: "shake-flavour",
        name: "Choose a flavour",
        type: "single",
        required: true,
        options: [
          { id: "vanilla", name: "Vanilla", priceCents: 0 },
          { id: "chocolate", name: "Chocolate", priceCents: 0 },
          { id: "strawberry", name: "Strawberry", priceCents: 0 },
          { id: "caramel", name: "Caramel", priceCents: 0 },
        ],
      },
    ],
  },

  // Froyo — in store only until the owner confirms cup sizes, toppings and online pricing.
  {
    id: "froyo-original",
    name: "Original Froyo",
    description:
      "Creamy original frozen yoghurt from the rotating flavour board. Build your cup at the toppings bar in store.",
    priceCents: 0,
    priceLabel: "In store",
    category: "froyo",
    image: "/images/menu/froyo-original.webp",
    imageAlt: "Original froyo cup with fruit and boba toppings",
    tags: ["In store", "Rotating flavours"],
    dietary: ["Vegetarian"],
    orderable: false,
    sourceNote: "Flavour verified from the restaurant's social posts. Price and cup sizes are confirmed in store.",
  },
  {
    id: "froyo-coconut",
    name: "Coconut Froyo",
    description:
      "A tropical coconut frozen yoghurt, served from the rotating flavour board with your choice of toppings in store.",
    priceCents: 0,
    priceLabel: "In store",
    category: "froyo",
    image: "/images/menu/froyo-coconut.webp",
    imageAlt: "Coconut froyo served in a coconut shell",
    tags: ["In store", "Tropical"],
    dietary: ["Vegetarian"],
    orderable: false,
    sourceNote: "Flavour verified from the restaurant's social posts. Price and cup sizes are confirmed in store.",
  },
  {
    id: "froyo-salted-caramel",
    name: "Salted Caramel Froyo",
    description:
      "A recent rotating favourite. Ask the team what's swirling today and build your cup at the toppings bar.",
    priceCents: 0,
    priceLabel: "In store",
    category: "froyo",
    image: "/images/menu/froyo-salted-caramel.webp",
    imageAlt: "Salted caramel froyo with caramel sauce and a biscuit",
    tags: ["In store", "Rotating flavour"],
    dietary: ["Vegetarian"],
    orderable: false,
    sourceNote: "Flavour verified from a recent restaurant social post. Availability rotates.",
  },

  // Specials — kept from recent social posts, pricing not published.
  {
    id: "tacos",
    name: "$5 Tacos — Tuesday & Wednesday",
    description:
      "Choose from fish, chicken, pulled pork or pulled brisket. Available all day on Tuesdays and Wednesdays.",
    priceCents: 0,
    priceLabel: "$5 in store",
    category: "specials",
    image: "/images/menu/special-tacos.webp",
    imageAlt: "Tacos with fresh salad and lime",
    tags: ["Tue & Wed", "$5"],
    badge: "Taco days",
    orderable: false,
    sourceNote: "Verified from the restaurant's social posts. Specials are not available for online ordering.",
  },
  {
    id: "wings",
    name: "House Wings",
    description:
      "Serve of wings with house-made sauce. Current flavours: House BBQ Glaze and Chilli Salt.",
    priceCents: 0,
    priceLabel: "Ask us",
    category: "specials",
    image: "/images/menu/special-wings.webp",
    imageAlt: "House-glazed chicken wings",
    tags: ["New"],
    orderable: false,
    sourceNote: "Verified from the restaurant's social posts. Pricing and availability are confirmed in store.",
  },
];

export const MENU_BY_ID = new Map(MENU.map((product) => [product.id, product]));

export const ORDERABLE_MENU = MENU.filter((product) => product.orderable);

export const CATEGORY_BY_ID = new Map(
  MENU_CATEGORIES.map((category) => [category.id, category]),
);

export function getProductsByCategory(category: MenuCategoryId) {
  return MENU.filter((product) => product.category === category);
}

export function getSignatureProducts() {
  return ["daintree-aussie", "mirriwinni-fried-chicken", "boulders-smashed-beef"]
    .map((id) => MENU_BY_ID.get(id))
    .filter((product): product is MenuProduct => Boolean(product));
}

export function formatMenuPrice(product: Pick<MenuProduct, "priceCents" | "priceLabel">) {
  if (product.priceLabel) return product.priceLabel;
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
  }).format(product.priceCents / 100);
}

export const REMOVAL_HELPERS = { removalIds };
