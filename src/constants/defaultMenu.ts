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

export const KANAF_DEFAULT_CATEGORIES: string[] = [
  "Sweets",
  "Cakes",
  "Fried Items",
  "Arabian Injected Broast",
  "Burgers",
  "Pizza",
  "Sandwiches",
  "Dips",
  "Pasta",
  "Fries",
  "Boba Iced Teas",
  "Milk Boba Tea",
  "Shakes",
  "Smoothie",
  "Mocktails",
  "Iced Coffee",
  "Frappe",
  "Morning Breakfast",
  "Tea",
  "Hot Coffee"
];

export const KANAF_DEFAULT_REGIONS: string[] = [
  "Front Desk",
  "Pizza",
  "Burger",
  "Bar"
];

export const KANAF_DEFAULT_MENU: MenuItem[] = [
  {
    "id": "knf2-swt-01",
    "name": "Almond Biscuits",
    "price": 3000,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/knf-sweet-almond-biscuits.jpg"
  },
  {
    "id": "knf2-swt-02",
    "name": "Almond Macron",
    "price": 2500,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/knf-sweet-macaron.jpg"
  },
  {
    "id": "knf2-swt-03",
    "name": "Manpasand",
    "price": 2000,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/knf-sweet-mithai.jpg"
  },
  {
    "id": "knf2-swt-04",
    "name": "Special Sweet",
    "price": 1800,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/knf-sweet-mithai.jpg"
  },
  {
    "id": "knf2-swt-05",
    "name": "Mix Sweet",
    "price": 1650,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/knf-sweet-mithai.jpg"
  },
  {
    "id": "knf2-swt-06",
    "name": "Simple Sweet",
    "price": 1380,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "1 KG",
    "imageUri": "/menu-images/slt-des-gulab-jamun.jpg"
  },
  {
    "id": "knf2-swt-07",
    "name": "Brownie",
    "price": 599,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "With ice cream",
    "imageUri": "/menu-images/slt-des-hot-skillet-brownie.jpg"
  },
  {
    "id": "knf2-swt-08",
    "name": "Molten Lava",
    "price": 599,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "With ice cream",
    "imageUri": "/menu-images/slt-des-molten-lava.jpg"
  },
  {
    "id": "knf2-swt-09",
    "name": "Fruit Cake",
    "price": 430,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-fruit-cake.jpg"
  },
  {
    "id": "knf2-swt-10",
    "name": "Plain Cake",
    "price": 380,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-fruit-cake.jpg"
  },
  {
    "id": "knf2-swt-11",
    "name": "Sundae",
    "price": 380,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-sundae.jpg"
  },
  {
    "id": "knf2-swt-12",
    "name": "Pastry",
    "price": 350,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-pastry.jpg"
  },
  {
    "id": "knf2-swt-13",
    "name": "Filled Cookie",
    "price": 350,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-cookie.jpg"
  },
  {
    "id": "knf2-swt-14",
    "name": "Fudge Brownie",
    "price": 350,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-choc-brownie.jpg"
  },
  {
    "id": "knf2-swt-15",
    "name": "Dry Brownie",
    "price": 280,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-nutella-brownie.jpg"
  },
  {
    "id": "knf2-swt-16",
    "name": "Donut Filled",
    "price": 260,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-donut.jpg"
  },
  {
    "id": "knf2-swt-17",
    "name": "Cookies",
    "price": 230,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-cookie.jpg"
  },
  {
    "id": "knf2-swt-18",
    "name": "Donut Simple",
    "price": 150,
    "category": "Sweets",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-sweet-donut.jpg"
  },
  {
    "id": "knf2-cak-01",
    "name": "Strawberry Cheese Cake",
    "price": 1600,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-cake-strawberry-cheese.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1600
      },
      {
        "name": "2 Pound (2P)",
        "price": 3000
      }
    ]
  },
  {
    "id": "knf2-cak-02",
    "name": "Blueberry Cheese Cake",
    "price": 1600,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-cake-blueberry-cheese.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1600
      },
      {
        "name": "2 Pound (2P)",
        "price": 3000
      }
    ]
  },
  {
    "id": "knf2-cak-03",
    "name": "Pista Three Milk",
    "price": 1500,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-three-milk-cake.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1500
      },
      {
        "name": "2 Pound (2P)",
        "price": 2950
      }
    ]
  },
  {
    "id": "knf2-cak-04",
    "name": "Kunafa Pista",
    "price": 1500,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-kunafa.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1500
      },
      {
        "name": "2 Pound (2P)",
        "price": 2950
      }
    ]
  },
  {
    "id": "knf2-cak-05",
    "name": "Lotus Cake",
    "price": 1300,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-lotus-cheesecake.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1300
      },
      {
        "name": "2 Pound (2P)",
        "price": 2400
      }
    ]
  },
  {
    "id": "knf2-cak-06",
    "name": "Creamy Lotus Three Milk",
    "price": 1300,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-lotus-cheesecake.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1300
      },
      {
        "name": "2 Pound (2P)",
        "price": 2400
      }
    ]
  },
  {
    "id": "knf2-cak-07",
    "name": "Lotus Crunchy Three Milk",
    "price": 1300,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-three-milk-cake.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1300
      },
      {
        "name": "2 Pound (2P)",
        "price": 2400
      }
    ]
  },
  {
    "id": "knf2-cak-08",
    "name": "Dairy Milk Cake",
    "price": 1200,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-cake-chocolate.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1200
      },
      {
        "name": "2 Pound (2P)",
        "price": 2400
      }
    ]
  },
  {
    "id": "knf2-cak-09",
    "name": "Nutella",
    "price": 1200,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-nutella-brownie.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1200
      },
      {
        "name": "2 Pound (2P)",
        "price": 2300
      }
    ]
  },
  {
    "id": "knf2-cak-10",
    "name": "Red Velvet",
    "price": 1000,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/slt-des-red-velvet.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1000
      },
      {
        "name": "2 Pound (2P)",
        "price": 2000
      }
    ]
  },
  {
    "id": "knf2-cak-11",
    "name": "Caramel",
    "price": 1100,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-cake-caramel.jpg",
    "variants": [
      {
        "name": "1 Pound (1P)",
        "price": 1100
      },
      {
        "name": "2 Pound (2P)",
        "price": 2200
      }
    ]
  },
  {
    "id": "knf2-cak-12",
    "name": "Pastry (All Flavours)",
    "price": 350,
    "category": "Cakes",
    "region": "Front Desk",
    "station": "none",
    "prepTimeMin": 2,
    "description": "Slice / 1 Pc",
    "imageUri": "/menu-images/knf-sweet-pastry.jpg"
  },
  {
    "id": "knf2-frd-01",
    "name": "Sesame Chicken",
    "price": 460,
    "category": "Fried Items",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-app-chicken-dynamite.jpg",
    "variants": [
      {
        "name": "6 Pcs",
        "price": 460
      },
      {
        "name": "12 Pcs",
        "price": 920
      }
    ]
  },
  {
    "id": "knf2-frd-02",
    "name": "Buffalo Wings",
    "price": 460,
    "category": "Fried Items",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-app-honey-chilli-wings.jpg",
    "variants": [
      {
        "name": "6 Pcs",
        "price": 460
      },
      {
        "name": "12 Pcs",
        "price": 920
      }
    ]
  },
  {
    "id": "knf2-frd-03",
    "name": "Mexican Wings",
    "price": 450,
    "category": "Fried Items",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-app-honey-chilli-wings.jpg",
    "variants": [
      {
        "name": "6 Pcs",
        "price": 450
      },
      {
        "name": "12 Pcs",
        "price": 900
      }
    ]
  },
  {
    "id": "knf2-frd-04",
    "name": "Chicken Wings",
    "price": 400,
    "category": "Fried Items",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-app-honey-chilli-wings.jpg",
    "variants": [
      {
        "name": "6 Pcs",
        "price": 400
      },
      {
        "name": "12 Pcs",
        "price": 800
      }
    ]
  },
  {
    "id": "knf2-brs-01",
    "name": "Arabian Injected Broast",
    "price": 750,
    "category": "Arabian Injected Broast",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "description": "Served with bun, dip & fries",
    "imageUri": "/menu-images/slt-brs-chicken-broast.jpg",
    "variants": [
      {
        "name": "Qtr (2 Pcs)",
        "price": 750
      },
      {
        "name": "Half (4 Pcs)",
        "price": 1400
      },
      {
        "name": "Full (8 Pcs)",
        "price": 2350
      }
    ]
  },
  {
    "id": "knf2-brg-01",
    "name": "Mighty Zinger Burger",
    "price": 650,
    "category": "Burgers",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-zinger-burger.jpg"
  },
  {
    "id": "knf2-brg-02",
    "name": "Mushroom Swiss Burger",
    "price": 550,
    "category": "Burgers",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-beef-smash.jpg"
  },
  {
    "id": "knf2-brg-03",
    "name": "Zinger with Cheese Burger",
    "price": 450,
    "category": "Burgers",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-zinger-burger.jpg"
  },
  {
    "id": "knf2-brg-04",
    "name": "Zinger Burger",
    "price": 400,
    "category": "Burgers",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-chicken-smash.jpg"
  },
  {
    "id": "knf2-brg-05",
    "name": "Patty Burger",
    "price": 350,
    "category": "Burgers",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/slt-fst-grilled-burger.jpg"
  },
  {
    "id": "knf2-piz-01",
    "name": "Malai Chicken Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-cheese-lover.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-02",
    "name": "Chicken Legend Ranch Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-sultan-special.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-03",
    "name": "Chicken Peri Peri Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-tikka.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-04",
    "name": "KANAF Special Pizza",
    "price": 750,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-sultan-special.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-05",
    "name": "Kebab Crust Pizza",
    "price": 1400,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-kabab-crust.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-06",
    "name": "Crown Crust Pizza",
    "price": 1400,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-crown-crust.jpg",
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
    ]
  },
  {
    "id": "knf2-piz-07",
    "name": "Grilled Chicken Pizza",
    "price": 700,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-tikka.jpg",
    "variants": [
      {
        "name": "Small (7\")",
        "price": 700
      },
      {
        "name": "Medium (11\")",
        "price": 1300
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2250
      }
    ]
  },
  {
    "id": "knf2-piz-08",
    "name": "BBQ Chicken Pizza",
    "price": 700,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-tikka.jpg",
    "variants": [
      {
        "name": "Small (7\")",
        "price": 700
      },
      {
        "name": "Medium (11\")",
        "price": 1300
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2250
      }
    ]
  },
  {
    "id": "knf2-piz-09",
    "name": "Chicken Fajita Pizza",
    "price": 700,
    "category": "Pizza",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 18,
    "imageUri": "/menu-images/slt-piz-cheese-lover.jpg",
    "variants": [
      {
        "name": "Small (7\")",
        "price": 700
      },
      {
        "name": "Medium (11\")",
        "price": 1300
      },
      {
        "name": "Large (13\")",
        "price": 1850
      },
      {
        "name": "XL (16\")",
        "price": 2250
      }
    ]
  },
  {
    "id": "knf2-snd-01",
    "name": "Grilled Panini (with extra cheese)",
    "price": 550,
    "category": "Sandwiches",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 10,
    "imageUri": "/menu-images/slt-fst-sultan-panini.jpg"
  },
  {
    "id": "knf2-snd-02",
    "name": "Grilled Panini",
    "price": 450,
    "category": "Sandwiches",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 10,
    "imageUri": "/menu-images/slt-fst-grilled-panini.jpg"
  },
  {
    "id": "knf2-snd-03",
    "name": "Grilled Sandwich",
    "price": 450,
    "category": "Sandwiches",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 10,
    "imageUri": "/menu-images/slt-fst-club-sandwich.jpg"
  },
  {
    "id": "knf2-dip-01",
    "name": "Ranch Dip",
    "price": 80,
    "category": "Dips",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-dip-sauces.jpg"
  },
  {
    "id": "knf2-dip-02",
    "name": "Peri Peri Dip",
    "price": 80,
    "category": "Dips",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-dip-sauces.jpg"
  },
  {
    "id": "knf2-dip-03",
    "name": "Thousand Island Dip",
    "price": 80,
    "category": "Dips",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-dip-sauces.jpg"
  },
  {
    "id": "knf2-dip-04",
    "name": "Garlic Mayo Dip",
    "price": 80,
    "category": "Dips",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 2,
    "imageUri": "/menu-images/knf-dip-sauces.jpg"
  },
  {
    "id": "knf2-pst-01",
    "name": "Kanaf Special Pasta",
    "price": 999,
    "category": "Pasta",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 15,
    "imageUri": "/menu-images/slt-cnt-arrabbiata-pasta.jpg"
  },
  {
    "id": "knf2-pst-02",
    "name": "Crunchy Chicken Pasta",
    "price": 950,
    "category": "Pasta",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 15,
    "imageUri": "/menu-images/slt-cnt-fettuccine-alfredo.jpg"
  },
  {
    "id": "knf2-pst-03",
    "name": "Alfredo Pasta",
    "price": 950,
    "category": "Pasta",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 15,
    "imageUri": "/menu-images/slt-cnt-fettuccine-alfredo.jpg"
  },
  {
    "id": "knf2-pst-04",
    "name": "Lasagna",
    "price": 850,
    "category": "Pasta",
    "region": "Pizza",
    "station": "main",
    "prepTimeMin": 15,
    "imageUri": "/menu-images/knf-pasta-lasagna.jpg"
  },
  {
    "id": "knf2-frs-01",
    "name": "Loaded Fries",
    "price": 750,
    "category": "Fries",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 8,
    "description": "Large",
    "imageUri": "/menu-images/slt-app-loaded-fries.jpg"
  },
  {
    "id": "knf2-frs-02",
    "name": "Garlic Mayo Fries",
    "price": 350,
    "category": "Fries",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 8,
    "imageUri": "/menu-images/slt-app-loaded-fries.jpg",
    "variants": [
      {
        "name": "Regular",
        "price": 350
      },
      {
        "name": "Large",
        "price": 450
      }
    ]
  },
  {
    "id": "knf2-frs-03",
    "name": "Masala Fries",
    "price": 240,
    "category": "Fries",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 8,
    "imageUri": "/menu-images/slt-app-masala-fries.jpg",
    "variants": [
      {
        "name": "Regular",
        "price": 240
      },
      {
        "name": "Large",
        "price": 380
      }
    ]
  },
  {
    "id": "knf2-frs-04",
    "name": "Simple Fries",
    "price": 200,
    "category": "Fries",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 8,
    "imageUri": "/menu-images/slt-app-plain-fries.jpg",
    "variants": [
      {
        "name": "Regular",
        "price": 200
      },
      {
        "name": "Large",
        "price": 350
      }
    ]
  },
  {
    "id": "knf2-bit-01",
    "name": "Peach Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-bit-02",
    "name": "Strawberry Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-bit-03",
    "name": "Green Apple Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-bit-04",
    "name": "Pineapple Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-bit-05",
    "name": "Blueberry Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-bit-06",
    "name": "Lychee Boba Iced Tea",
    "price": 650,
    "category": "Boba Iced Teas",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-mbt-01",
    "name": "Classic Boba Tea",
    "price": 599,
    "category": "Milk Boba Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-milk-tea.jpg"
  },
  {
    "id": "knf2-mbt-02",
    "name": "Chocolate Boba Tea",
    "price": 599,
    "category": "Milk Boba Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-milk-tea.jpg"
  },
  {
    "id": "knf2-mbt-03",
    "name": "Caramel Boba Tea",
    "price": 599,
    "category": "Milk Boba Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-milk-tea.jpg"
  },
  {
    "id": "knf2-mbt-04",
    "name": "Hazelnut Boba Tea",
    "price": 599,
    "category": "Milk Boba Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-milk-tea.jpg"
  },
  {
    "id": "knf2-shk-01",
    "name": "Strawberry Ice Shakes",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-strawberry.jpg"
  },
  {
    "id": "knf2-shk-02",
    "name": "Oreo Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-shk-03",
    "name": "Blue Berry Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-strawberry.jpg"
  },
  {
    "id": "knf2-shk-04",
    "name": "Vanilla Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf2-shk-05",
    "name": "Mocha Fudge Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-shk-06",
    "name": "Chocolate Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-shk-07",
    "name": "Oreo Chocolate Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-shk-08",
    "name": "Fudge Brownie Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-shk-09",
    "name": "Choco Vanilla Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-crm-shake.jpg"
  },
  {
    "id": "knf2-shk-10",
    "name": "Triple Berry Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-strawberry.jpg"
  },
  {
    "id": "knf2-shk-11",
    "name": "Mango Ice Cream Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-mango.jpg"
  },
  {
    "id": "knf2-shk-12",
    "name": "Pistachio Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-mango.jpg"
  },
  {
    "id": "knf2-shk-13",
    "name": "Kulfa Shake",
    "price": 650,
    "category": "Shakes",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-mango.jpg"
  },
  {
    "id": "knf2-smt-01",
    "name": "Raspberry Smoothie",
    "price": 499,
    "category": "Smoothie",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-smoothie-berry.jpg"
  },
  {
    "id": "knf2-smt-02",
    "name": "Strawberry Smoothie",
    "price": 499,
    "category": "Smoothie",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-smoothie-berry.jpg"
  },
  {
    "id": "knf2-smt-03",
    "name": "Blueberry Smoothie",
    "price": 499,
    "category": "Smoothie",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-smoothie-berry.jpg"
  },
  {
    "id": "knf2-smt-04",
    "name": "Peach Smoothie",
    "price": 499,
    "category": "Smoothie",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-smoothie-berry.jpg"
  },
  {
    "id": "knf2-smt-05",
    "name": "Royal Triple Smoothie",
    "price": 499,
    "category": "Smoothie",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-smoothie-berry.jpg"
  },
  {
    "id": "knf2-mck-01",
    "name": "Lychee Rose Fizz",
    "price": 499,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf2-mck-02",
    "name": "Blue Lagoon",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf2-mck-03",
    "name": "Strawberry Cooler",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf2-mck-04",
    "name": "Pina Colada",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-pina-colada.jpg"
  },
  {
    "id": "knf2-mck-05",
    "name": "Blueberry Blast",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf2-mck-06",
    "name": "Peach Iced Tea",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-boba-fruit-tea.jpg"
  },
  {
    "id": "knf2-mck-07",
    "name": "Berry Trinity Cooler",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf2-mck-08",
    "name": "Kiwi Shooter",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-guava-mint.jpg"
  },
  {
    "id": "knf2-mck-09",
    "name": "Jack Rose",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-margarita.jpg"
  },
  {
    "id": "knf2-mck-10",
    "name": "Peach Kiwi Shooter",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-guava-mint.jpg"
  },
  {
    "id": "knf2-mck-11",
    "name": "Strawberry Rose Fizz",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-mojito.jpg"
  },
  {
    "id": "knf2-mck-12",
    "name": "Raspberry Kiwi Spark",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-colada.jpg"
  },
  {
    "id": "knf2-mck-13",
    "name": "Blueberry Mint Smash",
    "price": 450,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf2-mck-14",
    "name": "Strawberry Margarita",
    "price": 399,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-strawberry-margarita.jpg"
  },
  {
    "id": "knf2-mck-15",
    "name": "Peach Margarita",
    "price": 399,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-fresh-lime.jpg"
  },
  {
    "id": "knf2-mck-16",
    "name": "Blueberry Margarita",
    "price": 399,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-blueberry-lagoon.jpg"
  },
  {
    "id": "knf2-mck-17",
    "name": "Mint Margarita",
    "price": 350,
    "category": "Mocktails",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-mck-mint-margarita.jpg"
  },
  {
    "id": "knf2-icf-01",
    "name": "Iced Spanish Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-spanish-latte.jpg"
  },
  {
    "id": "knf2-icf-02",
    "name": "Vanilla Iced Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-vanilla-coffee.jpg"
  },
  {
    "id": "knf2-icf-03",
    "name": "Caramel Iced Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-caramel-coffee.jpg"
  },
  {
    "id": "knf2-icf-04",
    "name": "Hazelnut Iced Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-hazelnut-coffee.jpg"
  },
  {
    "id": "knf2-icf-05",
    "name": "Iced Salted Caramel Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-caramel-coffee.jpg"
  },
  {
    "id": "knf2-icf-06",
    "name": "Iced Honey Latte",
    "price": 560,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-irish-coffee.jpg"
  },
  {
    "id": "knf2-icf-07",
    "name": "Cocoa Milk",
    "price": 550,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-hot-chocolate.jpg"
  },
  {
    "id": "knf2-icf-08",
    "name": "Iced Americano",
    "price": 399,
    "category": "Iced Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-americano.jpg"
  },
  {
    "id": "knf2-frp-01",
    "name": "Chocolate Frappe",
    "price": 599,
    "category": "Frappe",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-mocha-frappe.jpg"
  },
  {
    "id": "knf2-frp-02",
    "name": "Vanilla Frappe",
    "price": 599,
    "category": "Frappe",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-vanilla-coffee.jpg"
  },
  {
    "id": "knf2-frp-03",
    "name": "Caramel Frappe",
    "price": 599,
    "category": "Frappe",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-caramel-frappe.jpg"
  },
  {
    "id": "knf2-frp-04",
    "name": "Lotus Frappe",
    "price": 599,
    "category": "Frappe",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-ice-caramel-frappe.jpg"
  },
  {
    "id": "knf2-frp-05",
    "name": "Oreo Frappe",
    "price": 599,
    "category": "Frappe",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/knf-shake-oreo.jpg"
  },
  {
    "id": "knf2-brk-01",
    "name": "French Toast",
    "price": 500,
    "category": "Morning Breakfast",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/knf-breakfast-french-toast.jpg"
  },
  {
    "id": "knf2-brk-02",
    "name": "Pan Cake",
    "price": 300,
    "category": "Morning Breakfast",
    "region": "Burger",
    "station": "fryer",
    "prepTimeMin": 12,
    "imageUri": "/menu-images/knf-breakfast-pancake.jpg",
    "variants": [
      {
        "name": "3 Pcs",
        "price": 300
      },
      {
        "name": "6 Pcs",
        "price": 600
      }
    ]
  },
  {
    "id": "knf2-tea-01",
    "name": "Simple Tea",
    "price": 180,
    "category": "Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-karak-tea.jpg"
  },
  {
    "id": "knf2-tea-02",
    "name": "Green (Mint) Tea",
    "price": 149,
    "category": "Tea",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-green-tea.jpg"
  },
  {
    "id": "knf2-hcf-01",
    "name": "Hazelnut Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-hazelnut-latte.jpg"
  },
  {
    "id": "knf2-hcf-02",
    "name": "Caramel Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-caramel-latte.jpg"
  },
  {
    "id": "knf2-hcf-03",
    "name": "Spanish Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-latte.jpg"
  },
  {
    "id": "knf2-hcf-04",
    "name": "Salted Caramel Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-caramel-latte.jpg"
  },
  {
    "id": "knf2-hcf-05",
    "name": "Honey Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-irish-latte.jpg"
  },
  {
    "id": "knf2-hcf-06",
    "name": "Vanilla Latte",
    "price": 520,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-french-vanilla-latte.jpg"
  },
  {
    "id": "knf2-hcf-07",
    "name": "Hot Chocolate",
    "price": 500,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-hot-chocolate.jpg"
  },
  {
    "id": "knf2-hcf-08",
    "name": "Cappuccino",
    "price": 480,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-cappuccino.jpg"
  },
  {
    "id": "knf2-hcf-09",
    "name": "Cafe Latte",
    "price": 480,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-latte.jpg"
  },
  {
    "id": "knf2-hcf-10",
    "name": "Cortado",
    "price": 480,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-cafe-mocha.jpg"
  },
  {
    "id": "knf2-hcf-11",
    "name": "Americano",
    "price": 320,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-americano.jpg"
  },
  {
    "id": "knf2-hcf-12",
    "name": "Macchiato",
    "price": 320,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "imageUri": "/menu-images/slt-bev-cappuccino.jpg"
  },
  {
    "id": "knf2-hcf-13",
    "name": "Espresso (Double Shot)",
    "price": 299,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "description": "Double Shot",
    "imageUri": "/menu-images/slt-bev-espresso.jpg"
  },
  {
    "id": "knf2-hcf-14",
    "name": "Espresso (Single Shot)",
    "price": 200,
    "category": "Hot Coffee",
    "region": "Bar",
    "station": "coffee",
    "prepTimeMin": 5,
    "description": "Single Shot",
    "imageUri": "/menu-images/slt-bev-espresso.jpg"
  }
];

// Legacy symbol aliases kept for internal compatibility across stores
export const SULTAN_DEFAULT_CATEGORIES = KANAF_DEFAULT_CATEGORIES;
export const SULTAN_DEFAULT_REGIONS = KANAF_DEFAULT_REGIONS;
export const SULTAN_DEFAULT_MENU = KANAF_DEFAULT_MENU;
