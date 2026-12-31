const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const IMG_DIR = path.join(ROOT, 'public', 'menu-images');

const CATEGORIES = [
  'Sweets',
  'Cakes',
  'Fried Items',
  'Arabian Injected Broast',
  'Burgers',
  'Pizza',
  'Sandwiches',
  'Dips',
  'Pasta',
  'Fries',
  'Boba Iced Teas',
  'Milk Boba Tea',
  'Shakes',
  'Smoothie',
  'Mocktails',
  'Iced Coffee',
  'Frappe',
  'Morning Breakfast',
  'Tea',
  'Hot Coffee',
];

const REGIONS = ['Front Desk', 'Pizza', 'Burger', 'Bar'];

// Exact KOT printer routing per owner specification:
// - Sweets, Cakes -> 'none' (Front Desk only — NO KOT printed; full billing & accounts!)
// - Arabian Injected Broast, Pizza, Pasta -> 'main' (Pizza Printer 192.168.10.134)
// - Fried Items, Burgers, Sandwiches, Dips, Fries, Morning Breakfast -> 'fryer' (Burger Printer 192.168.10.133)
// - Boba Iced Teas, Milk Boba Tea, Shakes, Smoothie, Mocktails, Iced Coffee, Frappe, Tea, Hot Coffee -> 'coffee' (Bar Printer 192.168.10.135)
const CATEGORY_STATION = {
  'Sweets': { station: 'none', region: 'Front Desk', prepTimeMin: 2 },
  'Cakes': { station: 'none', region: 'Front Desk', prepTimeMin: 2 },
  'Fried Items': { station: 'fryer', region: 'Burger', prepTimeMin: 12 },
  'Arabian Injected Broast': { station: 'main', region: 'Pizza', prepTimeMin: 18 },
  'Burgers': { station: 'fryer', region: 'Burger', prepTimeMin: 12 },
  'Pizza': { station: 'main', region: 'Pizza', prepTimeMin: 18 },
  'Sandwiches': { station: 'fryer', region: 'Burger', prepTimeMin: 10 },
  'Dips': { station: 'fryer', region: 'Burger', prepTimeMin: 2 },
  'Pasta': { station: 'main', region: 'Pizza', prepTimeMin: 15 },
  'Fries': { station: 'fryer', region: 'Burger', prepTimeMin: 8 },
  'Boba Iced Teas': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Milk Boba Tea': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Shakes': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Smoothie': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Mocktails': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Iced Coffee': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Frappe': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Morning Breakfast': { station: 'fryer', region: 'Burger', prepTimeMin: 12 },
  'Tea': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
  'Hot Coffee': { station: 'coffee', region: 'Bar', prepTimeMin: 5 },
};

// Exact 186 rows from the user's attached Excel sheet ("All Menu (POS Ready)")
// [category, name, variant, price, notes, imageFile]
const RAW_ROWS = [
  // 1. Sweets (18 items, 18 SKUs)
  ['Sweets', 'Almond Biscuits', '1 KG', 3000, '1 KG', 'knf-sweet-almond-biscuits.jpg'],
  ['Sweets', 'Almond Macron', '1 KG', 2500, '1 KG', 'knf-sweet-macaron.jpg'],
  ['Sweets', 'Manpasand', '1 KG', 2000, '1 KG', 'knf-sweet-mithai.jpg'],
  ['Sweets', 'Special Sweet', '1 KG', 1800, '1 KG', 'knf-sweet-mithai.jpg'],
  ['Sweets', 'Mix Sweet', '1 KG', 1650, '1 KG', 'knf-sweet-mithai.jpg'],
  ['Sweets', 'Simple Sweet', '1 KG', 1380, '1 KG', 'slt-des-gulab-jamun.jpg'],
  ['Sweets', 'Brownie', 'Regular', 599, 'With ice cream', 'slt-des-hot-skillet-brownie.jpg'],
  ['Sweets', 'Molten Lava', 'Regular', 599, 'With ice cream', 'slt-des-molten-lava.jpg'],
  ['Sweets', 'Fruit Cake', 'Regular', 430, '', 'knf-sweet-fruit-cake.jpg'],
  ['Sweets', 'Plain Cake', 'Regular', 380, '', 'knf-sweet-fruit-cake.jpg'],
  ['Sweets', 'Sundae', 'Regular', 380, '', 'knf-sweet-sundae.jpg'],
  ['Sweets', 'Pastry', 'Regular', 350, '', 'knf-sweet-pastry.jpg'],
  ['Sweets', 'Filled Cookie', 'Regular', 350, '', 'knf-sweet-cookie.jpg'],
  ['Sweets', 'Fudge Brownie', 'Regular', 350, '', 'slt-des-choc-brownie.jpg'],
  ['Sweets', 'Dry Brownie', 'Regular', 280, '', 'slt-des-nutella-brownie.jpg'],
  ['Sweets', 'Donut Filled', 'Regular', 260, '', 'knf-sweet-donut.jpg'],
  ['Sweets', 'Cookies', 'Regular', 230, '', 'knf-sweet-cookie.jpg'],
  ['Sweets', 'Donut Simple', 'Regular', 150, '', 'knf-sweet-donut.jpg'],

  // 2. Cakes (12 items, 23 SKUs)
  ['Cakes', 'Strawberry Cheese Cake', '1 Pound (1P)', 1600, '', 'knf-cake-strawberry-cheese.jpg'],
  ['Cakes', 'Strawberry Cheese Cake', '2 Pound (2P)', 3000, '', 'knf-cake-strawberry-cheese.jpg'],
  ['Cakes', 'Blueberry Cheese Cake', '1 Pound (1P)', 1600, '', 'knf-cake-blueberry-cheese.jpg'],
  ['Cakes', 'Blueberry Cheese Cake', '2 Pound (2P)', 3000, '', 'knf-cake-blueberry-cheese.jpg'],
  ['Cakes', 'Pista Three Milk', '1 Pound (1P)', 1500, '', 'slt-des-three-milk-cake.jpg'],
  ['Cakes', 'Pista Three Milk', '2 Pound (2P)', 2950, '', 'slt-des-three-milk-cake.jpg'],
  ['Cakes', 'Kunafa Pista', '1 Pound (1P)', 1500, '', 'slt-des-kunafa.jpg'],
  ['Cakes', 'Kunafa Pista', '2 Pound (2P)', 2950, '', 'slt-des-kunafa.jpg'],
  ['Cakes', 'Lotus Cake', '1 Pound (1P)', 1300, '', 'slt-des-lotus-cheesecake.jpg'],
  ['Cakes', 'Lotus Cake', '2 Pound (2P)', 2400, '', 'slt-des-lotus-cheesecake.jpg'],
  ['Cakes', 'Creamy Lotus Three Milk', '1 Pound (1P)', 1300, '', 'slt-des-lotus-cheesecake.jpg'],
  ['Cakes', 'Creamy Lotus Three Milk', '2 Pound (2P)', 2400, '', 'slt-des-lotus-cheesecake.jpg'],
  ['Cakes', 'Lotus Crunchy Three Milk', '1 Pound (1P)', 1300, '', 'slt-des-three-milk-cake.jpg'],
  ['Cakes', 'Lotus Crunchy Three Milk', '2 Pound (2P)', 2400, '', 'slt-des-three-milk-cake.jpg'],
  ['Cakes', 'Dairy Milk Cake', '1 Pound (1P)', 1200, '', 'knf-cake-chocolate.jpg'],
  ['Cakes', 'Dairy Milk Cake', '2 Pound (2P)', 2400, '', 'knf-cake-chocolate.jpg'],
  ['Cakes', 'Nutella', '1 Pound (1P)', 1200, '', 'slt-des-nutella-brownie.jpg'],
  ['Cakes', 'Nutella', '2 Pound (2P)', 2300, '', 'slt-des-nutella-brownie.jpg'],
  ['Cakes', 'Red Velvet', '1 Pound (1P)', 1000, '', 'slt-des-red-velvet.jpg'],
  ['Cakes', 'Red Velvet', '2 Pound (2P)', 2000, '', 'slt-des-red-velvet.jpg'],
  ['Cakes', 'Caramel', '1 Pound (1P)', 1100, '', 'knf-cake-caramel.jpg'],
  ['Cakes', 'Caramel', '2 Pound (2P)', 2200, '', 'knf-cake-caramel.jpg'],
  ['Cakes', 'Pastry (All Flavours)', 'Slice / 1 Pc', 350, 'Slice / 1 Pc', 'knf-sweet-pastry.jpg'],

  // 3. Fried Items (4 items, 8 SKUs)
  ['Fried Items', 'Sesame Chicken', '6 Pcs', 460, '', 'slt-app-chicken-dynamite.jpg'],
  ['Fried Items', 'Sesame Chicken', '12 Pcs', 920, '', 'slt-app-chicken-dynamite.jpg'],
  ['Fried Items', 'Buffalo Wings', '6 Pcs', 460, '', 'slt-app-honey-chilli-wings.jpg'],
  ['Fried Items', 'Buffalo Wings', '12 Pcs', 920, '', 'slt-app-honey-chilli-wings.jpg'],
  ['Fried Items', 'Mexican Wings', '6 Pcs', 450, '', 'slt-app-honey-chilli-wings.jpg'],
  ['Fried Items', 'Mexican Wings', '12 Pcs', 900, '', 'slt-app-honey-chilli-wings.jpg'],
  ['Fried Items', 'Chicken Wings', '6 Pcs', 400, '', 'slt-app-honey-chilli-wings.jpg'],
  ['Fried Items', 'Chicken Wings', '12 Pcs', 800, '', 'slt-app-honey-chilli-wings.jpg'],

  // 4. Arabian Injected Broast (1 item, 3 SKUs) -> PIZZA PRINTER (.134)
  ['Arabian Injected Broast', 'Arabian Injected Broast', 'Qtr (2 Pcs)', 750, 'Served with bun, dip & fries', 'slt-brs-chicken-broast.jpg'],
  ['Arabian Injected Broast', 'Arabian Injected Broast', 'Half (4 Pcs)', 1400, 'Served with bun, dip & fries', 'slt-brs-chicken-broast.jpg'],
  ['Arabian Injected Broast', 'Arabian Injected Broast', 'Full (8 Pcs)', 2350, 'Served with bun, dip & fries', 'slt-brs-chicken-broast.jpg'],

  // 5. Burgers (5 items, 5 SKUs) -> BURGER PRINTER (.133)
  ['Burgers', 'Mighty Zinger Burger', 'Regular', 650, '', 'slt-fst-zinger-burger.jpg'],
  ['Burgers', 'Mushroom Swiss Burger', 'Regular', 550, '', 'slt-fst-beef-smash.jpg'],
  ['Burgers', 'Zinger with Cheese Burger', 'Regular', 450, '', 'slt-fst-zinger-burger.jpg'],
  ['Burgers', 'Zinger Burger', 'Regular', 400, '', 'slt-fst-chicken-smash.jpg'],
  ['Burgers', 'Patty Burger', 'Regular', 350, '', 'slt-fst-grilled-burger.jpg'],

  // 6. Pizza (9 items, 34 SKUs) -> PIZZA PRINTER (.134)
  ['Pizza', 'Malai Chicken Pizza', 'Small (7")', 750, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Malai Chicken Pizza', 'Medium (11")', 1400, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Malai Chicken Pizza', 'Large (13")', 1950, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Malai Chicken Pizza', 'XL (16")', 2450, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Chicken Legend Ranch Pizza', 'Small (7")', 750, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'Chicken Legend Ranch Pizza', 'Medium (11")', 1400, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'Chicken Legend Ranch Pizza', 'Large (13")', 1950, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'Chicken Legend Ranch Pizza', 'XL (16")', 2450, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'Chicken Peri Peri Pizza', 'Small (7")', 750, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Chicken Peri Peri Pizza', 'Medium (11")', 1400, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Chicken Peri Peri Pizza', 'Large (13")', 1950, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Chicken Peri Peri Pizza', 'XL (16")', 2450, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'KANAF Special Pizza', 'Small (7")', 750, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'KANAF Special Pizza', 'Medium (11")', 1400, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'KANAF Special Pizza', 'Large (13")', 1950, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'KANAF Special Pizza', 'XL (16")', 2450, '', 'slt-piz-sultan-special.jpg'],
  ['Pizza', 'Kebab Crust Pizza', 'Medium (11")', 1400, '', 'slt-piz-kabab-crust.jpg'],
  ['Pizza', 'Kebab Crust Pizza', 'Large (13")', 1950, '', 'slt-piz-kabab-crust.jpg'],
  ['Pizza', 'Kebab Crust Pizza', 'XL (16")', 2450, '', 'slt-piz-kabab-crust.jpg'],
  ['Pizza', 'Crown Crust Pizza', 'Medium (11")', 1400, '', 'slt-piz-crown-crust.jpg'],
  ['Pizza', 'Crown Crust Pizza', 'Large (13")', 1950, '', 'slt-piz-crown-crust.jpg'],
  ['Pizza', 'Crown Crust Pizza', 'XL (16")', 2450, '', 'slt-piz-crown-crust.jpg'],
  ['Pizza', 'Grilled Chicken Pizza', 'Small (7")', 700, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Grilled Chicken Pizza', 'Medium (11")', 1300, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Grilled Chicken Pizza', 'Large (13")', 1850, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Grilled Chicken Pizza', 'XL (16")', 2250, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'BBQ Chicken Pizza', 'Small (7")', 700, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'BBQ Chicken Pizza', 'Medium (11")', 1300, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'BBQ Chicken Pizza', 'Large (13")', 1850, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'BBQ Chicken Pizza', 'XL (16")', 2250, '', 'slt-piz-tikka.jpg'],
  ['Pizza', 'Chicken Fajita Pizza', 'Small (7")', 700, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Chicken Fajita Pizza', 'Medium (11")', 1300, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Chicken Fajita Pizza', 'Large (13")', 1850, '', 'slt-piz-cheese-lover.jpg'],
  ['Pizza', 'Chicken Fajita Pizza', 'XL (16")', 2250, '', 'slt-piz-cheese-lover.jpg'],

  // 7. Sandwiches (3 items, 3 SKUs) -> BURGER PRINTER (.133)
  ['Sandwiches', 'Grilled Panini (with extra cheese)', 'Regular', 550, '', 'slt-fst-sultan-panini.jpg'],
  ['Sandwiches', 'Grilled Panini', 'Regular', 450, '', 'slt-fst-grilled-panini.jpg'],
  ['Sandwiches', 'Grilled Sandwich', 'Regular', 450, '', 'slt-fst-club-sandwich.jpg'],

  // 8. Dips (4 items, 4 SKUs) -> BURGER PRINTER (.133)
  ['Dips', 'Ranch Dip', 'Regular', 80, '', 'knf-dip-sauces.jpg'],
  ['Dips', 'Peri Peri Dip', 'Regular', 80, '', 'knf-dip-sauces.jpg'],
  ['Dips', 'Thousand Island Dip', 'Regular', 80, '', 'knf-dip-sauces.jpg'],
  ['Dips', 'Garlic Mayo Dip', 'Regular', 80, '', 'knf-dip-sauces.jpg'],

  // 9. Pasta (4 items, 4 SKUs) -> PIZZA PRINTER (.134)
  ['Pasta', 'Kanaf Special Pasta', 'Regular', 999, '', 'slt-cnt-arrabbiata-pasta.jpg'],
  ['Pasta', 'Crunchy Chicken Pasta', 'Regular', 950, '', 'slt-cnt-fettuccine-alfredo.jpg'],
  ['Pasta', 'Alfredo Pasta', 'Regular', 950, '', 'slt-cnt-fettuccine-alfredo.jpg'],
  ['Pasta', 'Lasagna', 'Regular', 850, '', 'knf-pasta-lasagna.jpg'],

  // 10. Fries (4 items, 7 SKUs) -> BURGER PRINTER (.133)
  ['Fries', 'Loaded Fries', 'Large', 750, 'Large', 'slt-app-loaded-fries.jpg'],
  ['Fries', 'Garlic Mayo Fries', 'Regular', 350, '', 'slt-app-loaded-fries.jpg'],
  ['Fries', 'Garlic Mayo Fries', 'Large', 450, '', 'slt-app-loaded-fries.jpg'],
  ['Fries', 'Masala Fries', 'Regular', 240, '', 'slt-app-masala-fries.jpg'],
  ['Fries', 'Masala Fries', 'Large', 380, '', 'slt-app-masala-fries.jpg'],
  ['Fries', 'Simple Fries', 'Regular', 200, '', 'slt-app-plain-fries.jpg'],
  ['Fries', 'Simple Fries', 'Large', 350, '', 'slt-app-plain-fries.jpg'],

  // 11. Boba Iced Teas (6 items, 6 SKUs) -> BAR PRINTER (.135)
  ['Boba Iced Teas', 'Peach Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],
  ['Boba Iced Teas', 'Strawberry Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],
  ['Boba Iced Teas', 'Green Apple Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],
  ['Boba Iced Teas', 'Pineapple Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],
  ['Boba Iced Teas', 'Blueberry Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],
  ['Boba Iced Teas', 'Lychee Boba Iced Tea', 'Regular', 650, '', 'knf-boba-fruit-tea.jpg'],

  // 12. Milk Boba Tea (4 items, 4 SKUs) -> BAR PRINTER (.135)
  ['Milk Boba Tea', 'Classic Boba Tea', 'Regular', 599, '', 'knf-boba-milk-tea.jpg'],
  ['Milk Boba Tea', 'Chocolate Boba Tea', 'Regular', 599, '', 'knf-boba-milk-tea.jpg'],
  ['Milk Boba Tea', 'Caramel Boba Tea', 'Regular', 599, '', 'knf-boba-milk-tea.jpg'],
  ['Milk Boba Tea', 'Hazelnut Boba Tea', 'Regular', 599, '', 'knf-boba-milk-tea.jpg'],

  // 13. Shakes (13 items, 13 SKUs) -> BAR PRINTER (.135)
  ['Shakes', 'Strawberry Ice Shakes', 'Regular', 650, '', 'knf-shake-strawberry.jpg'],
  ['Shakes', 'Oreo Shake', 'Regular', 650, '', 'knf-shake-oreo.jpg'],
  ['Shakes', 'Blue Berry Shake', 'Regular', 650, '', 'knf-shake-strawberry.jpg'],
  ['Shakes', 'Vanilla Shake', 'Regular', 650, '', 'slt-crm-shake.jpg'],
  ['Shakes', 'Mocha Fudge Shake', 'Regular', 650, '', 'knf-shake-oreo.jpg'],
  ['Shakes', 'Chocolate Shake', 'Regular', 650, '', 'knf-shake-oreo.jpg'],
  ['Shakes', 'Oreo Chocolate Shake', 'Regular', 650, '', 'knf-shake-oreo.jpg'],
  ['Shakes', 'Fudge Brownie Shake', 'Regular', 650, '', 'knf-shake-oreo.jpg'],
  ['Shakes', 'Choco Vanilla Shake', 'Regular', 650, '', 'slt-crm-shake.jpg'],
  ['Shakes', 'Triple Berry Shake', 'Regular', 650, '', 'knf-shake-strawberry.jpg'],
  ['Shakes', 'Mango Ice Cream Shake', 'Regular', 650, '', 'knf-shake-mango.jpg'],
  ['Shakes', 'Pistachio Shake', 'Regular', 650, '', 'knf-shake-mango.jpg'],
  ['Shakes', 'Kulfa Shake', 'Regular', 650, '', 'knf-shake-mango.jpg'],

  // 14. Smoothie (5 items, 5 SKUs) -> BAR PRINTER (.135)
  ['Smoothie', 'Raspberry Smoothie', 'Regular', 499, '', 'knf-smoothie-berry.jpg'],
  ['Smoothie', 'Strawberry Smoothie', 'Regular', 499, '', 'knf-smoothie-berry.jpg'],
  ['Smoothie', 'Blueberry Smoothie', 'Regular', 499, '', 'knf-smoothie-berry.jpg'],
  ['Smoothie', 'Peach Smoothie', 'Regular', 499, '', 'knf-smoothie-berry.jpg'],
  ['Smoothie', 'Royal Triple Smoothie', 'Regular', 499, '', 'knf-smoothie-berry.jpg'],

  // 15. Mocktails (17 items, 17 SKUs) -> BAR PRINTER (.135)
  ['Mocktails', 'Lychee Rose Fizz', 'Regular', 499, '', 'slt-mck-strawberry-mojito.jpg'],
  ['Mocktails', 'Blue Lagoon', 'Regular', 450, '', 'slt-mck-blueberry-lagoon.jpg'],
  ['Mocktails', 'Strawberry Cooler', 'Regular', 450, '', 'slt-mck-strawberry-colada.jpg'],
  ['Mocktails', 'Pina Colada', 'Regular', 450, '', 'slt-mck-pina-colada.jpg'],
  ['Mocktails', 'Blueberry Blast', 'Regular', 450, '', 'slt-mck-blueberry-lagoon.jpg'],
  ['Mocktails', 'Peach Iced Tea', 'Regular', 450, '', 'knf-boba-fruit-tea.jpg'],
  ['Mocktails', 'Berry Trinity Cooler', 'Regular', 450, '', 'slt-mck-strawberry-mojito.jpg'],
  ['Mocktails', 'Kiwi Shooter', 'Regular', 450, '', 'slt-mck-guava-mint.jpg'],
  ['Mocktails', 'Jack Rose', 'Regular', 450, '', 'slt-mck-strawberry-margarita.jpg'],
  ['Mocktails', 'Peach Kiwi Shooter', 'Regular', 450, '', 'slt-mck-guava-mint.jpg'],
  ['Mocktails', 'Strawberry Rose Fizz', 'Regular', 450, '', 'slt-mck-strawberry-mojito.jpg'],
  ['Mocktails', 'Raspberry Kiwi Spark', 'Regular', 450, '', 'slt-mck-strawberry-colada.jpg'],
  ['Mocktails', 'Blueberry Mint Smash', 'Regular', 450, '', 'slt-mck-blueberry-lagoon.jpg'],
  ['Mocktails', 'Strawberry Margarita', 'Regular', 399, '', 'slt-mck-strawberry-margarita.jpg'],
  ['Mocktails', 'Peach Margarita', 'Regular', 399, '', 'slt-mck-fresh-lime.jpg'],
  ['Mocktails', 'Blueberry Margarita', 'Regular', 399, '', 'slt-mck-blueberry-lagoon.jpg'],
  ['Mocktails', 'Mint Margarita', 'Regular', 350, '', 'slt-mck-mint-margarita.jpg'],

  // 16. Iced Coffee (8 items, 8 SKUs) -> BAR PRINTER (.135)
  ['Iced Coffee', 'Iced Spanish Latte', 'Regular', 560, '', 'slt-ice-spanish-latte.jpg'],
  ['Iced Coffee', 'Vanilla Iced Latte', 'Regular', 560, '', 'slt-ice-vanilla-coffee.jpg'],
  ['Iced Coffee', 'Caramel Iced Latte', 'Regular', 560, '', 'slt-ice-caramel-coffee.jpg'],
  ['Iced Coffee', 'Hazelnut Iced Latte', 'Regular', 560, '', 'slt-ice-hazelnut-coffee.jpg'],
  ['Iced Coffee', 'Iced Salted Caramel Latte', 'Regular', 560, '', 'slt-ice-caramel-coffee.jpg'],
  ['Iced Coffee', 'Iced Honey Latte', 'Regular', 560, '', 'slt-ice-irish-coffee.jpg'],
  ['Iced Coffee', 'Cocoa Milk', 'Regular', 550, '', 'slt-bev-hot-chocolate.jpg'],
  ['Iced Coffee', 'Iced Americano', 'Regular', 399, '', 'slt-bev-americano.jpg'],

  // 17. Frappe (5 items, 5 SKUs) -> BAR PRINTER (.135)
  ['Frappe', 'Chocolate Frappe', 'Regular', 599, '', 'slt-ice-mocha-frappe.jpg'],
  ['Frappe', 'Vanilla Frappe', 'Regular', 599, '', 'slt-ice-vanilla-coffee.jpg'],
  ['Frappe', 'Caramel Frappe', 'Regular', 599, '', 'slt-ice-caramel-frappe.jpg'],
  ['Frappe', 'Lotus Frappe', 'Regular', 599, '', 'slt-ice-caramel-frappe.jpg'],
  ['Frappe', 'Oreo Frappe', 'Regular', 599, '', 'knf-shake-oreo.jpg'],

  // 18. Morning Breakfast (2 items, 3 SKUs) -> BURGER PRINTER (.133)
  ['Morning Breakfast', 'French Toast', 'Regular', 500, '', 'knf-breakfast-french-toast.jpg'],
  ['Morning Breakfast', 'Pan Cake', '3 Pcs', 300, '', 'knf-breakfast-pancake.jpg'],
  ['Morning Breakfast', 'Pan Cake', '6 Pcs', 600, '', 'knf-breakfast-pancake.jpg'],

  // 19. Tea (2 items, 2 SKUs) -> BAR PRINTER (.135)
  ['Tea', 'Simple Tea', 'Regular', 180, '', 'slt-bev-karak-tea.jpg'],
  ['Tea', 'Green (Mint) Tea', 'Regular', 149, '', 'slt-bev-green-tea.jpg'],

  // 20. Hot Coffee (14 items, 14 SKUs) -> BAR PRINTER (.135)
  ['Hot Coffee', 'Hazelnut Latte', 'Regular', 520, '', 'slt-bev-hazelnut-latte.jpg'],
  ['Hot Coffee', 'Caramel Latte', 'Regular', 520, '', 'slt-bev-caramel-latte.jpg'],
  ['Hot Coffee', 'Spanish Latte', 'Regular', 520, '', 'slt-bev-latte.jpg'],
  ['Hot Coffee', 'Salted Caramel Latte', 'Regular', 520, '', 'slt-bev-caramel-latte.jpg'],
  ['Hot Coffee', 'Honey Latte', 'Regular', 520, '', 'slt-bev-irish-latte.jpg'],
  ['Hot Coffee', 'Vanilla Latte', 'Regular', 520, '', 'slt-bev-french-vanilla-latte.jpg'],
  ['Hot Coffee', 'Hot Chocolate', 'Regular', 500, '', 'slt-bev-hot-chocolate.jpg'],
  ['Hot Coffee', 'Cappuccino', 'Regular', 480, '', 'slt-bev-cappuccino.jpg'],
  ['Hot Coffee', 'Cafe Latte', 'Regular', 480, '', 'slt-bev-latte.jpg'],
  ['Hot Coffee', 'Cortado', 'Regular', 480, '', 'slt-bev-cafe-mocha.jpg'],
  ['Hot Coffee', 'Americano', 'Regular', 320, '', 'slt-bev-americano.jpg'],
  ['Hot Coffee', 'Macchiato', 'Regular', 320, '', 'slt-bev-cappuccino.jpg'],
  ['Hot Coffee', 'Espresso (Double Shot)', 'Double Shot', 299, 'Double Shot', 'slt-bev-espresso.jpg'],
  ['Hot Coffee', 'Espresso (Single Shot)', 'Single Shot', 200, 'Single Shot', 'slt-bev-espresso.jpg'],
];

if (RAW_ROWS.length !== 186) {
  throw new Error(`Expected exactly 186 SKU rows, got ${RAW_ROWS.length}`);
}

const CAT_SLUG = {
  'Sweets': 'swt',
  'Cakes': 'cak',
  'Fried Items': 'frd',
  'Arabian Injected Broast': 'brs',
  'Burgers': 'brg',
  'Pizza': 'piz',
  'Sandwiches': 'snd',
  'Dips': 'dip',
  'Pasta': 'pst',
  'Fries': 'frs',
  'Boba Iced Teas': 'bit',
  'Milk Boba Tea': 'mbt',
  'Shakes': 'shk',
  'Smoothie': 'smt',
  'Mocktails': 'mck',
  'Iced Coffee': 'icf',
  'Frappe': 'frp',
  'Morning Breakfast': 'brk',
  'Tea': 'tea',
  'Hot Coffee': 'hcf',
};

// Group rows into unique items (preserving exact order)
const grouped = new Map();
const catSeq = {};
for (const [category, name, variant, price, notes, imgFile] of RAW_ROWS) {
  if (!CATEGORIES.includes(category)) throw new Error(`Unknown category: ${category}`);
  const imgFullPath = path.join(IMG_DIR, imgFile);
  if (!fs.existsSync(imgFullPath)) {
    throw new Error(`Missing image file on disk: ${imgFullPath} (for ${name})`);
  }
  const key = `${category}|||${name.toLowerCase()}`;
  if (!grouped.has(key)) {
    catSeq[category] = (catSeq[category] || 0) + 1;
    const seqStr = String(catSeq[category]).padStart(2, '0');
    const meta = CATEGORY_STATION[category];
    grouped.set(key, {
      id: `knf2-${CAT_SLUG[category]}-${seqStr}`,
      name,
      price,
      category,
      region: meta.region,
      station: meta.station,
      prepTimeMin: meta.prepTimeMin,
      ...(notes ? { description: notes } : {}),
      imageUri: `/menu-images/${imgFile}`,
      _variants: [{ name: variant, price }],
    });
  } else {
    const existing = grouped.get(key);
    existing._variants.push({ name: variant, price });
    if (price < existing.price) existing.price = price;
    if (notes && !existing.description) existing.description = notes;
  }
}

const MENU_ITEMS = [];
for (const item of grouped.values()) {
  const { _variants, ...rest } = item;
  if (_variants.length > 1) {
    rest.variants = _variants;
  }
  MENU_ITEMS.push(rest);
}

// Strict programmatic audit against Excel Summary sheet!
const EXPECTED_SUMMARY = {
  'Sweets': [18, 18],
  'Cakes': [12, 23],
  'Fried Items': [4, 8],
  'Arabian Injected Broast': [1, 3],
  'Burgers': [5, 5],
  'Pizza': [9, 34],
  'Sandwiches': [3, 3],
  'Dips': [4, 4],
  'Pasta': [4, 4],
  'Fries': [4, 7],
  'Boba Iced Teas': [6, 6],
  'Milk Boba Tea': [4, 4],
  'Shakes': [13, 13],
  'Smoothie': [5, 5],
  'Mocktails': [17, 17],
  'Iced Coffee': [8, 8],
  'Frappe': [5, 5],
  'Morning Breakfast': [2, 3],
  'Tea': [2, 2],
  'Hot Coffee': [14, 14],
};

let totalItems = 0;
let totalSkus = 0;
const seenIds = new Set();
const seenCatName = new Set();
for (const cat of CATEGORIES) {
  const items = MENU_ITEMS.filter((m) => m.category === cat);
  const skus = items.reduce((s, m) => s + (Array.isArray(m.variants) && m.variants.length > 0 ? m.variants.length : 1), 0);
  const [expItems, expSkus] = EXPECTED_SUMMARY[cat];
  if (items.length !== expItems || skus !== expSkus) {
    throw new Error(`Count mismatch for ${cat}: expected ${expItems}/${expSkus}, got ${items.length}/${skus}`);
  }
  totalItems += items.length;
  totalSkus += skus;
  for (const it of items) {
    if (seenIds.has(it.id)) throw new Error(`Duplicate ID: ${it.id}`);
    seenIds.add(it.id);
    const cn = `${it.category}::${it.name.toLowerCase()}`;
    if (seenCatName.has(cn)) throw new Error(`Duplicate item: ${cn}`);
    seenCatName.add(cn);
  }
}

if (totalItems !== 140 || totalSkus !== 186) {
  throw new Error(`Grand total mismatch: items=${totalItems} skus=${totalSkus}`);
}

const byStation = MENU_ITEMS.reduce((acc, m) => {
  acc[m.station] = (acc[m.station] || 0) + 1;
  return acc;
}, {});
console.log('AUDIT PASSED 100%:', { categories: CATEGORIES.length, uniqueItems: totalItems, totalSkus, byStation });

// 1. Write src/constants/defaultMenu.ts
const defaultMenuTs = `export interface MenuVariant {
  name: string;
  price: number;
}

export interface ComboItem {
  menuItemId: string;
  name: string;
  qty: number;
  price?: number;
  variantName?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  region?: string;
  variants?: MenuVariant[];
  station?: 'main' | 'coffee' | 'fryer' | 'juice' | 'none';
  prepTimeMin?: number;
  imageUri?: string;
  description?: string;
  badge?: string;
  costPrice?: number;
  trackStock?: boolean;
  stockQty?: number;
  lowStockThreshold?: number;
  isDeal?: boolean;
  dealItems?: ComboItem[];
  dealOriginalPrice?: number;
}

export const KANAF_MENU_CATALOG_VERSION = 2;

export const KANAF_DEFAULT_CATEGORIES: string[] = ${JSON.stringify(CATEGORIES, null, 2)};

export const KANAF_DEFAULT_REGIONS: string[] = ${JSON.stringify(REGIONS, null, 2)};

export const KANAF_DEFAULT_MENU: MenuItem[] = ${JSON.stringify(MENU_ITEMS, null, 2)};

// Legacy symbol aliases kept for internal compatibility across stores
export const SULTAN_DEFAULT_CATEGORIES = KANAF_DEFAULT_CATEGORIES;
export const SULTAN_DEFAULT_REGIONS = KANAF_DEFAULT_REGIONS;
export const SULTAN_DEFAULT_MENU = KANAF_DEFAULT_MENU;
`;
fs.writeFileSync(path.join(ROOT, 'src', 'constants', 'defaultMenu.ts'), defaultMenuTs, 'utf8');
console.log('WROTE src/constants/defaultMenu.ts');

// 2. Update server.js INITIAL_STATE.menuItems, categories, regions, menuCatalogVersion
const serverPath = path.join(ROOT, 'server.js');
let serverCode = fs.readFileSync(serverPath, 'utf8');
const startMarker = '  menuItems: [';
const endMarker = '\n  staff: [';
const sIdx = serverCode.indexOf(startMarker);
const eIdx = serverCode.indexOf(endMarker, sIdx);
if (sIdx < 0 || eIdx < 0) {
  throw new Error(`Could not locate INITIAL_STATE menuItems block in server.js (sIdx=${sIdx}, eIdx=${eIdx})`);
}
const indentMenu = JSON.stringify(MENU_ITEMS, null, 2)
  .split('\n')
  .map((line, i) => (i === 0 ? line : '  ' + line))
  .join('\n');
const replacementBlock =
  `  menuCatalogVersion: 2,\n` +
  `  menuItems: ${indentMenu},\n` +
  `  categories: ${JSON.stringify(CATEGORIES)},\n` +
  `  zones: ['Main Hall'],\n` +
  `  regions: ${JSON.stringify(REGIONS)},`;
serverCode = serverCode.slice(0, sIdx) + replacementBlock + serverCode.slice(eIdx);
fs.writeFileSync(serverPath, serverCode, 'utf8');
console.log('UPDATED server.js INITIAL_STATE');

// 3. Update local seed kanaf-data.json (ONLY menuItems, categories, regions, menuCatalogVersion)
const dataPath = path.join(ROOT, 'kanaf-data.json');
if (fs.existsSync(dataPath)) {
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  data.menuCatalogVersion = 2;
  data.menuItems = MENU_ITEMS;
  data.categories = ['All', ...CATEGORIES];
  data.regions = REGIONS;
  data.lastUpdated = Date.now();
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
  console.log('UPDATED kanaf-data.json seed');
}
