export interface MenuVariant {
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
  station?: 'main' | 'coffee' | 'fryer' | 'juice';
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

export const KANAF_DEFAULT_CATEGORIES: string[] = [
  'Pizza',
  'Burgers',
  'Panini',
  'Pasta',
  'Fried Items',
  'Fries',
  'Dips',
  'Ice Cream Shakes',
  'Mocktails',
  'Smoothies',
  'Hot Coffee',
  'Frappe Cold Coffee',
  'Ice Latte (Non-Blended)',
  'Tea',
  'Drinks',
];

export const KANAF_DEFAULT_REGIONS: string[] = [
  'Kitchen',
  'Fryer Bar',
  'Coffee Bar',
];

export const KANAF_DEFAULT_MENU: MenuItem[] = [
  {
    "id": "knf-piz-01",
    "name": "Grilled Chicken Pizza",
    "price": 650,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 650
      },
      {
        "name": "Medium (11\")",
        "price": 1250
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2200
      }
    ],
    "imageUri": "/menu-images/slt-piz-tikka.jpg"
  },
  {
    "id": "knf-piz-02",
    "name": "BBQ Pizza",
    "price": 650,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 650
      },
      {
        "name": "Medium (11\")",
        "price": 1250
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2200
      }
    ],
    "imageUri": "/menu-images/slt-piz-tikka.jpg"
  },
  {
    "id": "knf-piz-03",
    "name": "Chicken Fajita",
    "price": 650,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 650
      },
      {
        "name": "Medium (11\")",
        "price": 1250
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2200
      }
    ],
    "imageUri": "/menu-images/slt-piz-sultan-special.jpg"
  },
  {
    "id": "knf-piz-04",
    "name": "Hawaiian Pizza",
    "price": 650,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 650
      },
      {
        "name": "Medium (11\")",
        "price": 1250
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2200
      }
    ],
    "imageUri": "/menu-images/slt-piz-cheese-lover.jpg"
  },
  {
    "id": "knf-piz-05",
    "name": "Malai Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 750
      },
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-cheese-lover.jpg"
  },
  {
    "id": "knf-piz-06",
    "name": "Legend Ranch Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 750
      },
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-sultan-special.jpg"
  },
  {
    "id": "knf-piz-07",
    "name": "Creamy Peri Peri Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 750
      },
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-train.jpg"
  },
  {
    "id": "knf-piz-08",
    "name": "Kanaf Special Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "badge": "Special",
    "prepTimeMin": 18,
    "variants": [
      {
        "name": "Small (7\")",
        "price": 750
      },
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-sultan-special.jpg"
  },
  {
    "id": "knf-piz-09",
    "name": "Kebab Crust",
    "price": 1400,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 20,
    "variants": [
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-kabab-crust.jpg"
  },
  {
    "id": "knf-piz-10",
    "name": "Crown Crust",
    "price": 1400,
    "category": "Pizza",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 20,
    "variants": [
      {
        "name": "Medium (11\")",
        "price": 1400
      },
      {
        "name": "Large (13\")",
        "price": 1950
      },
      {
        "name": "XL (16\")",
        "price": 2450
      }
    ],
    "imageUri": "/menu-images/slt-piz-crown-crust.jpg"
  },
  {
    "id": "knf-brg-01",
    "name": "Patty Burger",
    "price": 350,
    "category": "Burgers",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-chicken-smash.jpg"
  },
  {
    "id": "knf-brg-02",
    "name": "Zinger Burger",
    "price": 400,
    "category": "Burgers",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-zinger-burger.jpg"
  },
  {
    "id": "knf-brg-03",
    "name": "Zinger Burger (with cheese)",
    "price": 450,
    "category": "Burgers",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-zinger-burger.jpg"
  },
  {
    "id": "knf-brg-04",
    "name": "Zinger Hot Garlic",
    "price": 500,
    "category": "Burgers",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-grilled-burger.jpg"
  },
  {
    "id": "knf-brg-05",
    "name": "Mighty Zinger Burger",
    "price": 650,
    "category": "Burgers",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 14,
    "imageUri": "/menu-images/slt-fst-beef-smash.jpg"
  },
  {
    "id": "knf-pan-01",
    "name": "Grilled Sandwich",
    "price": 350,
    "category": "Panini",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-club-sandwich.jpg"
  },
  {
    "id": "knf-pan-02",
    "name": "Grilled Panini",
    "price": 450,
    "category": "Panini",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-grilled-panini.jpg"
  },
  {
    "id": "knf-pan-03",
    "name": "Grilled Panini (with extra cheese)",
    "price": 550,
    "category": "Panini",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-jalapeno-panini.jpg"
  },
  {
    "id": "knf-pas-01",
    "name": "Crunchy Chicken Pasta",
    "price": 900,
    "category": "Pasta",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 16,
    "imageUri": "/menu-images/slt-cnt-arrabbiata-pasta.jpg"
  },
  {
    "id": "knf-pas-02",
    "name": "Alfredo Pasta",
    "price": 900,
    "category": "Pasta",
    "region": "Kitchen",
    "station": "main",
    "prepTimeMin": 16,
    "imageUri": "/menu-images/slt-cnt-fettuccine-alfredo.jpg"
  },
  {
    "id": "knf-pas-03",
    "name": "Kanaf Special Pasta",
    "price": 950,
    "category": "Pasta",
    "region": "Kitchen",
    "station": "main",
    "badge": "Special",
    "prepTimeMin": 16,
    "imageUri": "/menu-images/slt-cnt-fettuccine-alfredo.jpg"
  },
  {
    "id": "knf-fry-01",
    "name": "Crispy Chicken (with bun, fries & dip)",
    "price": 320,
    "category": "Fried Items",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 14,
    "variants": [
      {
        "name": "1pc",
        "price": 320
      },
      {
        "name": "3pc",
        "price": 800
      },
      {
        "name": "5pc",
        "price": 1200
      }
    ],
    "imageUri": "/menu-images/slt-brs-chicken-broast.jpg"
  },
  {
    "id": "knf-fry-02",
    "name": "Mexican Wings (with dip)",
    "price": 450,
    "category": "Fried Items",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 12,
    "variants": [
      {
        "name": "6pc",
        "price": 450
      },
      {
        "name": "12pc",
        "price": 900
      }
    ],
    "imageUri": "/menu-images/slt-app-honey-chilli-wings.jpg"
  },
  {
    "id": "knf-fry-03",
    "name": "Wings (with dip)",
    "price": 400,
    "category": "Fried Items",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 12,
    "variants": [
      {
        "name": "6pc",
        "price": 400
      },
      {
        "name": "12pc",
        "price": 800
      }
    ],
    "imageUri": "/menu-images/slt-app-honey-chilli-wings.jpg"
  },
  {
    "id": "knf-fry-04",
    "name": "Chicken Nuggets",
    "price": 380,
    "category": "Fried Items",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 10,
    "variants": [
      {
        "name": "6pc",
        "price": 380
      },
      {
        "name": "12pc",
        "price": 650
      }
    ],
    "imageUri": "/menu-images/slt-app-chicken-dynamite.jpg"
  },
  {
    "id": "knf-frs-01",
    "name": "Simple Fries",
    "price": 200,
    "category": "Fries",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 8,
    "variants": [
      {
        "name": "Regular",
        "price": 200
      },
      {
        "name": "Large",
        "price": 350
      }
    ],
    "imageUri": "/menu-images/slt-app-plain-fries.jpg"
  },
  {
    "id": "knf-frs-02",
    "name": "Masala Fries",
    "price": 240,
    "category": "Fries",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 8,
    "variants": [
      {
        "name": "Regular",
        "price": 240
      },
      {
        "name": "Large",
        "price": 380
      }
    ],
    "imageUri": "/menu-images/slt-app-masala-fries.jpg"
  },
  {
    "id": "knf-frs-03",
    "name": "Garlic Mayo Fries",
    "price": 350,
    "category": "Fries",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 8,
    "variants": [
      {
        "name": "Regular",
        "price": 350
      },
      {
        "name": "Large",
        "price": 450
      }
    ],
    "imageUri": "/menu-images/slt-app-loaded-fries.jpg"
  },
  {
    "id": "knf-frs-04",
    "name": "Loaded Fries",
    "price": 650,
    "category": "Fries",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 10,
    "variants": [
      {
        "name": "Large",
        "price": 650
      }
    ],
    "imageUri": "/menu-images/slt-app-loaded-fries.jpg"
  },
  {
    "id": "knf-dip-01",
    "name": "Ranch",
    "price": 60,
    "category": "Dips",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-sau-zeera-raita.jpg"
  },
  {
    "id": "knf-dip-02",
    "name": "Garlic Mayo",
    "price": 60,
    "category": "Dips",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-sau-zeera-raita.jpg"
  },
  {
    "id": "knf-dip-03",
    "name": "Peri Peri",
    "price": 60,
    "category": "Dips",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-sau-imli.jpg"
  },
  {
    "id": "knf-dip-04",
    "name": "Kanaf Special",
    "price": 80,
    "category": "Dips",
    "region": "Fryer Bar",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-sau-imli.jpg"
  },
  {
    "id": "knf-shk-01",
    "name": "Strawberry Ice Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf-shk-02",
    "name": "Oreo Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-shk-03",
    "name": "Blue Berry Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf-shk-04",
    "name": "Vanilla Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf-shk-05",
    "name": "Mocha Fudge Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-shk-06",
    "name": "Chocolate Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-shk-07",
    "name": "Oreo Chocolate Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-shk-08",
    "name": "Fudge Brownie Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-shk-09",
    "name": "Choco Vanilla Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf-shk-10",
    "name": "Triple Berry Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf-shk-11",
    "name": "Mango Ice Cream Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf-shk-12",
    "name": "Pistachio Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf-shk-13",
    "name": "Kulfa Shake",
    "price": 650,
    "category": "Ice Cream Shakes",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf-mck-01",
    "name": "Mint Margarita",
    "price": 350,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-mint-margarita.jpg"
  },
  {
    "id": "knf-mck-02",
    "name": "Peach Margarita",
    "price": 350,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-fresh-lime.jpg"
  },
  {
    "id": "knf-mck-03",
    "name": "Blue Berry Margarita",
    "price": 350,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf-mck-04",
    "name": "Strawberry Margarita",
    "price": 350,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-margarita.jpg"
  },
  {
    "id": "knf-mck-05",
    "name": "Peach Ice Tea",
    "price": 360,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-fresh-lime.jpg"
  },
  {
    "id": "knf-mck-06",
    "name": "Strawberry Cooler",
    "price": 390,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf-mck-07",
    "name": "Blue Berry Blast",
    "price": 390,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf-mck-08",
    "name": "Pina Colada",
    "price": 400,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-pina-colada.jpg"
  },
  {
    "id": "knf-mck-09",
    "name": "Kiwi Shooter",
    "price": 420,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-guava-mint.jpg"
  },
  {
    "id": "knf-mck-10",
    "name": "Blue Lagoon",
    "price": 430,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf-mck-11",
    "name": "Raspberry Kiwi Spark",
    "price": 430,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-guava-mint.jpg"
  },
  {
    "id": "knf-mck-12",
    "name": "Berry Trinity Cooler",
    "price": 450,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf-mck-13",
    "name": "Jack Rose",
    "price": 450,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-margarita.jpg"
  },
  {
    "id": "knf-mck-14",
    "name": "Peach Kiwi Paradise",
    "price": 450,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-guava-mint.jpg"
  },
  {
    "id": "knf-mck-15",
    "name": "Strawberry Rose Fizz",
    "price": 450,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf-mck-16",
    "name": "Blue Berry Mint Smash",
    "price": 450,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-mint-mojito.jpg"
  },
  {
    "id": "knf-mck-17",
    "name": "Lychee Rose Fizz",
    "price": 490,
    "category": "Mocktails",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf-smt-01",
    "name": "Raspberry Smoothie",
    "price": 500,
    "category": "Smoothies",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf-smt-02",
    "name": "Strawberry Smoothie",
    "price": 500,
    "category": "Smoothies",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-strawberry-margarita.jpg"
  },
  {
    "id": "knf-smt-03",
    "name": "Blueberry Smoothie",
    "price": 500,
    "category": "Smoothies",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf-smt-04",
    "name": "Peach Smoothie",
    "price": 500,
    "category": "Smoothies",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-pina-colada.jpg"
  },
  {
    "id": "knf-smt-05",
    "name": "Royal Triple Smoothie",
    "price": 500,
    "category": "Smoothies",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf-hcf-01",
    "name": "Espresso",
    "price": 200,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 4,
    "variants": [
      {
        "name": "Single Shot",
        "price": 200
      },
      {
        "name": "Double Shot",
        "price": 260
      },
      {
        "name": "Macchiato",
        "price": 280
      }
    ],
    "imageUri": "/menu-images/slt-bev-espresso.jpg"
  },
  {
    "id": "knf-hcf-02",
    "name": "Americano",
    "price": 320,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 4,
    "imageUri": "/menu-images/slt-bev-americano.jpg"
  },
  {
    "id": "knf-hcf-03",
    "name": "Cappuccino",
    "price": 480,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-cappuccino.jpg"
  },
  {
    "id": "knf-hcf-04",
    "name": "Cafe Latte",
    "price": 480,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-latte.jpg"
  },
  {
    "id": "knf-hcf-05",
    "name": "Hot Chocolate",
    "price": 500,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-hot-chocolate.jpg"
  },
  {
    "id": "knf-hcf-06",
    "name": "Irish",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-irish-latte.jpg"
  },
  {
    "id": "knf-hcf-07",
    "name": "Vanilla Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-french-vanilla-latte.jpg"
  },
  {
    "id": "knf-hcf-08",
    "name": "Hazelnut",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-hazelnut-latte.jpg"
  },
  {
    "id": "knf-hcf-09",
    "name": "Caramel",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-caramel-latte.jpg"
  },
  {
    "id": "knf-hcf-10",
    "name": "Spanish Latte",
    "price": 550,
    "category": "Hot Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-spanish-latte.jpg"
  },
  {
    "id": "knf-frp-01",
    "name": "Chocolate Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-frp-02",
    "name": "Vanilla Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-vanilla-coffee.jpg"
  },
  {
    "id": "knf-frp-03",
    "name": "Caramel Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-caramel-frappe.jpg"
  },
  {
    "id": "knf-frp-04",
    "name": "Lotus Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-caramel-frappe.jpg"
  },
  {
    "id": "knf-frp-05",
    "name": "Oreo Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-frp-06",
    "name": "Fudge Frappe",
    "price": 580,
    "category": "Frappe Cold Coffee",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 6,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf-icl-01",
    "name": "Irish Americano",
    "price": 480,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-irish-coffee.jpg"
  },
  {
    "id": "knf-icl-02",
    "name": "Spanish Iced Latte",
    "price": 500,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-spanish-latte.jpg"
  },
  {
    "id": "knf-icl-03",
    "name": "Caramel Iced Latte",
    "price": 560,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-caramel-coffee.jpg"
  },
  {
    "id": "knf-icl-04",
    "name": "Vanilla Iced Latte",
    "price": 560,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-vanilla-coffee.jpg"
  },
  {
    "id": "knf-icl-05",
    "name": "Hazelnut Iced Latte",
    "price": 560,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-hazelnut-coffee.jpg"
  },
  {
    "id": "knf-icl-06",
    "name": "Irish Iced Latte",
    "price": 560,
    "category": "Ice Latte (Non-Blended)",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-irish-coffee.jpg"
  },
  {
    "id": "knf-tea-01",
    "name": "Simple Chai",
    "price": 120,
    "category": "Tea",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-karak-tea.jpg"
  },
  {
    "id": "knf-tea-02",
    "name": "Cardamom Chai",
    "price": 150,
    "category": "Tea",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-karak-tea.jpg"
  },
  {
    "id": "knf-drk-01",
    "name": "Mineral Water",
    "price": 50,
    "category": "Drinks",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 1,
    "variants": [
      {
        "name": "0.5L",
        "price": 50
      },
      {
        "name": "1.5L",
        "price": 100
      }
    ],
    "imageUri": "/menu-images/slt-drk-water.jpg"
  },
  {
    "id": "knf-drk-02",
    "name": "Soft Drink",
    "price": 70,
    "category": "Drinks",
    "region": "Coffee Bar",
    "station": "coffee",
    "prepTimeMin": 1,
    "variants": [
      {
        "name": "NR",
        "price": 70
      },
      {
        "name": "0.5L",
        "price": 120
      },
      {
        "name": "1.5L",
        "price": 220
      }
    ],
    "imageUri": "/menu-images/slt-drk-soft-drink.jpg"
  }
];

// Legacy symbol aliases kept for internal compatibility across stores
export const SULTAN_DEFAULT_CATEGORIES = KANAF_DEFAULT_CATEGORIES;
export const SULTAN_DEFAULT_REGIONS = KANAF_DEFAULT_REGIONS;
export const SULTAN_DEFAULT_MENU = KANAF_DEFAULT_MENU;
