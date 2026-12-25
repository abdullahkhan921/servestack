import {
  Category,
  Expense,
  InventoryItem,
  MenuItem,
  Order,
  Promotion,
  Purchase,
  Review,
  RiderProfile,
  Supplier,
} from '../types';

export const CHEEZIOUS_BRANCHES = [
  {
    name: 'Satellite Town, Rawalpindi',
    address: 'Commercial Market, 4th Road, Satellite Town, Rawalpindi',
    hours: '11:00 AM – 03:00 AM',
    distance: '0.4 KM away from you',
    lat: 33.6362,
    lng: 73.0714,
    eta: '25–35 mins',
  },
  {
    name: 'F-7 Markaz, Islamabad',
    address: 'Jinnah Super Market, F-7 Markaz, Islamabad',
    hours: '11:00 AM – 03:00 AM',
    distance: '4.2 KM away from you',
    lat: 33.7215,
    lng: 73.0561,
    eta: '30–40 mins',
  },
  {
    name: 'F-10 Markaz, Islamabad',
    address: 'Plot 14, Main Markaz F-10, Islamabad',
    hours: '11:00 AM – 03:00 AM',
    distance: '6.8 KM away from you',
    lat: 33.6915,
    lng: 73.0128,
    eta: '30–40 mins',
  },
  {
    name: 'G-11 Markaz, Islamabad',
    address: 'Main Commercial Avenue, G-11 Markaz, Islamabad',
    hours: '11:00 AM – 03:00 AM',
    distance: '8.1 KM away from you',
    lat: 33.6688,
    lng: 72.9985,
    eta: '25–35 mins',
  },
  {
    name: 'Bahria Town Phase 7, Rawalpindi',
    address: 'Clock Tower Square, Bahria Town Phase 7, Rawalpindi',
    hours: '11:00 AM – 03:00 AM',
    distance: '11.5 KM away from you',
    lat: 33.5225,
    lng: 73.0951,
    eta: '30–45 mins',
  },
  {
    name: 'Saddar, Rawalpindi',
    address: 'Bank Road, Saddar Cantt, Rawalpindi',
    hours: '11:00 AM – 03:00 AM',
    distance: '3.9 KM away from you',
    lat: 33.5978,
    lng: 73.0551,
    eta: '25–35 mins',
  },
];

// Exact Cheezious Website Hero Carousel Banners
export const HERO_SLIDES = [
  {
    id: 1,
    alt: 'ServeStack Fast Delivery — Confirm Ayega!',
    image:
      'https://assets.cheezious.com/banners/website/1792497558929-web%20banner%20KV-02.jpg.jpeg',
    categoryFilter: 'Special Pizza',
  },
  {
    id: 2,
    alt: 'ServeStack Live Rider Delivery & Tracking',
    image:
      'https://assets.cheezious.com/banners/website/1792497525682-web%20banner%20KV-01.jpg.jpeg',
    categoryFilter: 'Pizza Deals',
  },
];

// Exact 17 Cheezious Categories in order with real CDN thumbnails
export const DEMO_CATEGORIES: Category[] = [
  { id: 1, name: 'New Arrival', imageUrl: 'https://assets.cheezious.com/categories/1793194158368-1790584795130-Chicken%20Strips%20Thumbnail.png' },
  { id: 2, name: 'Thin Crust Pizza', imageUrl: 'https://assets.cheezious.com/categories/1790940091893-Vegetable%20Pizza.jpg' },
  { id: 3, name: 'Malai Tikka', imageUrl: 'https://assets.cheezious.com/categories/1775130480806-Malai%20Tikka%20-%20800x800.png' },
  { id: 4, name: 'Beef Pepperoni Pizza', imageUrl: 'https://assets.cheezious.com/categories/1775116241933-800%20X%20800%20PIZZA.jpg' },
  { id: 5, name: 'Starters', imageUrl: 'https://assets.cheezious.com/categories/1775308190148-Calzone%20chunks.jpg' },
  { id: 6, name: 'Somewhat Local', imageUrl: 'https://assets.cheezious.com/categories/1775308243643-Chicken%20tandoori.jpg' },
  { id: 7, name: 'Somewhat Sooper', imageUrl: 'https://assets.cheezious.com/categories/1775308784454-Euro.jpg' },
  { id: 8, name: 'Cheezy Treats', imageUrl: 'https://assets.cheezious.com/categories/1775115539843-Cheezy%20Treats.jpg' },
  { id: 9, name: 'Pizza Deals', imageUrl: 'https://assets.cheezious.com/categories/1775308920609-Large%20Pizza%20Deal.jpg' },
  { id: 10, name: 'Sandwiches & Platters', imageUrl: 'https://assets.cheezious.com/categories/1775308470766-Special%20Roasted%20Platter.jpg' },
  { id: 11, name: 'Special Pizza', imageUrl: 'https://assets.cheezious.com/categories/1775308520529-Crown%20Crust%20Pizza.jpg' },
  { id: 12, name: 'Somewhat Amazing', imageUrl: 'https://assets.cheezious.com/categories/1775115900667-somewhat%20Amazing.jpg' },
  { id: 13, name: 'Pastas', imageUrl: 'https://assets.cheezious.com/categories/1775115649089-pastas.jpg' },
  { id: 14, name: 'Burgerz', imageUrl: 'https://assets.cheezious.com/categories/1775308623340-Burgers.jpg' },
  { id: 15, name: 'Side Orders', imageUrl: 'https://assets.cheezious.com/categories/1775115783934-side%20order.jpg' },
  { id: 16, name: 'Addons', imageUrl: 'https://assets.cheezious.com/products/1790617594801-Ranch.png' },
  { id: 17, name: 'Soft Drinks', imageUrl: 'https://assets.cheezious.com/products/1775118532012-Cold%20Drink.jpg' },
];

const catByName = (name: string) =>
  DEMO_CATEGORIES.find((c) => c.name === name) || DEMO_CATEGORIES[0];

const rawProducts: {
  category: string;
  name: string;
  description: string;
  price: number;
  startingPrice: boolean;
  imageUrl: string;
  featured?: boolean;
}[] = [
  // New Arrival
  { category: 'New Arrival', name: 'Chicken Strips', description: '3 Crispy Chicken Strips served with your choice of signature dip sauce.', price: 390, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1790584795130-Chicken%20Strips%20Thumbnail.png', featured: true },

  // Thin Crust Pizza
  { category: 'Thin Crust Pizza', name: 'Thin Crust Tikka', description: 'Juicy tikka chicken, mozzarella cheese blend, and onions served on a perfectly crispy thin crust.', price: 1290, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808558901-Chicken%20Tikka.jpg' },
  { category: 'Thin Crust Pizza', name: 'Thin Crust Fajita', description: 'Tender fajita chicken with mozzarella blend, onions and bell pepper on a crispy thin crust.', price: 1290, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808489172-Chicken%20Fajita.jpg' },
  { category: 'Thin Crust Pizza', name: 'Thin Crust Cheese Lover', description: 'Extra special mozzarella blend and signature sauce on a crispy thin crust.', price: 1290, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808868243-Cheese%20Lover.jpg' },
  { category: 'Thin Crust Pizza', name: 'Thin Crust Veggie', description: 'Cheese blend, mushrooms, sweet corn, black olives, onions, capsicum and tomatoes on crispy thin crust.', price: 1290, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808599399-Vegetable%20Pizza.jpg' },
  { category: 'Thin Crust Pizza', name: 'Thin Crust Beef Pepperoni', description: 'A crispy thin crust topped with beef pepperoni, mozzarella cheese, and rich marinara sauce.', price: 1480, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808837672-Beef%20Pepperoni.jpg' },

  // Malai Tikka
  { category: 'Malai Tikka', name: 'Malai Tikka', description: 'A flavorful Pizza loaded with fresh BBQ Malai Tikka chunks and topped with a swirl of creamy sauce.', price: 1530, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808345402-Malai%20Tikka%20Pan.jpg', featured: true },

  // Beef Pepperoni Pizza
  { category: 'Beef Pepperoni Pizza', name: 'Beef Pepperoni Pan', description: 'Freshly baked pan crust, soft inside and golden-crisp outside, topped with beef pepperoni and melted mozzarella.', price: 1480, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808662311-Beef%20Pepperoni%20Pan.jpg' },

  // Starters
  { category: 'Starters', name: 'Behari Rolls', description: '4 pcs Behari Rolls stuffed with the yummiest mix served with dip sauce.', price: 660, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785076443054-Behari_Rolls_optimized_500.jpg' },
  { category: 'Starters', name: 'Arabic Rolls', description: '4 pcs Arabic Rolls stuffed with the yummiest mix served with dip sauce.', price: 660, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785076465427-Arabic_Rolls_optimized_500.jpg' },
  { category: 'Starters', name: 'Calzone Chunks', description: '4 pcs Stuffed Calzone Chunks served with Sauce & Fries.', price: 1100, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785076419712-Calzone_Chunks_optimized_500.jpg' },
  { category: 'Starters', name: 'Flaming Wings', description: 'Fresh oven baked wings tossed in hot Peri Peri Sauce and served with Dip Sauce.', price: 620, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785076374921-Flaming_Wings_optimized_500.jpg' },
  { category: 'Starters', name: 'Oven Baked Wings', description: 'Fresh oven baked wings served with Dip Sauce.', price: 580, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785076351620-Oven_Baked_Wings_optimized_500.jpg' },
  { category: 'Starters', name: 'Cheezy Sticks', description: 'Freshly baked bread filled with the yummiest Cheese blend to satisfy your cravings.', price: 600, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785076398748-Cheezy_Sticks_optimized_500.jpg' },

  // Somewhat Local
  { category: 'Somewhat Local', name: 'Vegetable Pizza', description: 'Fresh seasonal vegetables with signature Pizza Sauce and melted Cheese.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807367856-Vegetable%20Pizza%20(1).jpg' },
  { category: 'Somewhat Local', name: 'Hot n Spicy', description: 'Hot and Spicy Chicken Onion with fiery Jalapeno and cheese.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807336850-Hot%20n%20Spicy%20(1).jpg' },
  { category: 'Somewhat Local', name: 'Chicken Tandoori', description: 'Our traditionally developed Tandoori Chicken with Onion, Olives, Jalapeno and Tomato.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807069412-Chicken%20Tandoori%20Pan.jpg' },
  { category: 'Somewhat Local', name: 'Chicken Lover', description: 'Extreme quantity of Chicken and Onion with rich Mozzarella Cheese.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807031821-Chicken%20Lover%20Pan.jpg' },
  { category: 'Somewhat Local', name: 'Chicken Fajita', description: 'An authentic taste of fajita marinated Chicken, Onion and Bell Peppers.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784809113937-Chicken%20Fajita%20Pan.jpg' },
  { category: 'Somewhat Local', name: 'Chicken Tikka', description: 'Topping of Chicken tikka chunks with savoury onion and mozzarella.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807115169-Chicken%20Tikka%20Pan.jpg' },

  // Somewhat Sooper
  { category: 'Somewhat Sooper', name: 'Chicken Mushroom', description: 'Tender Chunks of Marinated Grilled Chicken Tikka, Lots of Mushrooms, Onion and Tomato.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807757334-Chicken%20Mushroom%20Pan.jpg' },
  { category: 'Somewhat Sooper', name: 'Cheese Lover Pizza', description: 'Yummiest Blend of Mozzarella Cheese and Signature Pizza Sauce.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807730388-Cheese%20Lover%20Pan.jpg' },
  { category: 'Somewhat Sooper', name: 'Sausage Pizza', description: 'Chicken Sausages, Signature Pizza Sauce, and Melted Cheese.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807831317-Chicken%20Sausage%20Pan.jpg' },
  { category: 'Somewhat Sooper', name: 'Black Pepper Tikka', description: 'A Blend of Marinated Black Pepper Chicken, Onion and Bell Pepper.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784807580695-Black%20Pepper%20Pan.jpg' },
  { category: 'Somewhat Sooper', name: 'Chicken Supreme', description: 'A combination of 3 Flavors of Chicken, Black Olives, Mushrooms, Bell Pepper and Onion.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808086343-Chicken%20Supreme%20Pan.jpg' },
  { category: 'Somewhat Sooper', name: 'Euro', description: 'A delightful combination of specially Marinated Smoked Chicken with Bell Pepper and Olives.', price: 660, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808135823-Euro%20Pan.jpg' },

  // Cheezy Treats
  { category: 'Cheezy Treats', name: 'Chicken Extreme', description: 'Combination of 3 Flavors of Chicken with Onion, Bell Pepper, Green Olives, and Mushrooms.', price: 1480, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784805113081-Chicken%20Extreme%20Pan.jpg' },
  { category: 'Cheezy Treats', name: 'Behari Kabab', description: 'Enjoy Special Chicken Behari Kabab, Grilled Chicken with Onion, Jalapenos and Ginger.', price: 1480, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784805087329-Behari%20Kebab%20Pan.jpg', featured: true },

  // Pizza Deals
  { category: 'Pizza Deals', name: 'Large Pizza Deal', description: 'Any Flavor from Somewhat Local or Sooper Category & 1 Liter Drink.', price: 1900, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787053542950-Large%20Pizza%20Deal.jpg' },
  { category: 'Pizza Deals', name: 'Regular Pizza Deal', description: '1 Regular Pizza and 2 Regular Drinks.', price: 1390, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787053510070-Medium%20Pizza%20Deal.jpg' },
  { category: 'Pizza Deals', name: 'Small Pizza Deal', description: 'Enjoy Any Flavor From Our Local Or Sooper Flavor Category Along with Regular Soft Drink.', price: 720, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787053483735-Small%20Pizza%20Deal.jpg' },

  // Sandwiches & Platters
  { category: 'Sandwiches & Platters', name: 'Special Roasted Platter', description: '4 pcs Behari Rolls, 6 pcs Wings Served with Fries & Sauce.', price: 1150, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1791302166598-ce1c9f28-9ac4-449f-97e5-053e5cc66e3a.jpg' },
  { category: 'Sandwiches & Platters', name: 'Classic Roll Platter', description: '4 pcs Behari Rolls, 4 pcs Arabic Rolls served with Fries & Sauce.', price: 1150, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074486765-Classic_Roll_Platter_optimized_500.jpg' },
  { category: 'Sandwiches & Platters', name: 'Euro Sandwich', description: 'Mozzarella dipped tikka chicken topped with garlic sauce and pineapple.', price: 880, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074409254-Euro_Sandwich_optimized_500.jpeg' },
  { category: 'Sandwiches & Platters', name: 'Pizza Stacker', description: 'A unique blend of delicious sauce, crispy chicken and baked bread.', price: 880, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074683964-Pizza_Stacker_optimized_500.jpeg' },
  { category: 'Sandwiches & Platters', name: 'Mexican Sandwich', description: 'Mozzarella dipped black pepper chicken topped with garlic sauce and tomatoes.', price: 880, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074632107-Mexican_Sandwich_optimized_500.jpeg' },

  // Special Pizza
  { category: 'Special Pizza', name: 'Crown Crust', description: 'Scrumptious Pizza with a yummy blend of Grilled Chicken, Olives, Onion, Capsicum and Crown Crust.', price: 1480, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808300617-Crown%20Crust%20Pan.jpg', featured: true },
  { category: 'Special Pizza', name: 'Stuff Crust Pizza', description: 'Special Chicken, Green Olives, Mushrooms, with the Crust filled with Cheese Or Kabab.', price: 1530, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1784808325206-Stuffed%20Crust%20%5BCheese%5D.jpg' },

  // Somewhat Amazing
  { category: 'Somewhat Amazing', name: 'Somewhat Amazing 4', description: '3 Bazinga Burgers, 3 pcs Crispy Chicken, 1 Liter Drink.', price: 2050, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787056441322-Somewhat%20Amazing%204.jpg' },
  { category: 'Somewhat Amazing', name: 'Somewhat Amazing 3', description: '3 Bazinga Burgers, Large Fries, 1 Liter Drink.', price: 1800, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787056340391-Somewhat%20Amazing%203.jpg' },
  { category: 'Somewhat Amazing', name: 'Somewhat Amazing 2', description: '2 Bazinga Burgers, 2 pcs Chicken, Large Fries, 2 Regular Drinks.', price: 1670, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785075989013-Somewhat_Amazing_2_optimized_500.jpg' },
  { category: 'Somewhat Amazing', name: 'Somewhat Amazing 1', description: '2 Bazinga Burgers, Regular Fries, 2 Regular Drinks.', price: 1190, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785076094635-Somewhat_Amazing_1_optimized_500.jpg' },

  // Pastas
  { category: 'Pastas', name: 'Crunchy Chicken Pasta', description: 'Yummiest Macaroni Pasta in White Sauce topped with Crispy Chicken and Cheese.', price: 910, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074925097-Crunchy_Chicken_Pasta_optimized_500.jpg' },
  { category: 'Pastas', name: 'Fettuccine Alfredo Pasta', description: 'Pasta made in the yummiest White Sauce With Chicken Chunks Topped with Cheese.', price: 1000, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785074728419-Fettuccine_Alfredo_optimized_500.jpg' },

  // Burgerz
  { category: 'Burgerz', name: 'Bazooka', description: 'Tender, spicy chicken strips paired with mayo, pickles, jalapenos, and signature wrap sauce.', price: 600, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1787056596229-Bazinga%20Wrap.jpg' },
  { category: 'Burgerz', name: 'Bazinga Burger', description: 'Crispy fried to perfection boneless thigh with mayo and lettuce held in a cornmeal dusted bun.', price: 540, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785073097896-Bazinga%20Burger%20(1).jpg', featured: true },
  { category: 'Burgerz', name: 'Reggy Burger', description: 'Perfectly fried chicken patty with fresh lettuce and sauce in a cornmeal dusted bun.', price: 380, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785073234670-Reggy%20Burger%20(1).jpg' },

  // Side Orders
  { category: 'Side Orders', name: 'Fried Chicken', description: 'Golden crispy fried chicken pieces seasoned with ServeStack spices.', price: 710, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785075266312-Fried_Chicken_optimized_500.jpg' },
  { category: 'Side Orders', name: 'Chicken Nuggets', description: '5 Pcs crispy tender chicken nuggets served with dip.', price: 430, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785075308192-Nuggets_1_optimized_500.jpg' },
  { category: 'Side Orders', name: 'Fries', description: 'Crispy golden salted French fries.', price: 210, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1785075336741-Fries_Large_optimized_500.jpg' },

  // Addons
  { category: 'Addons', name: 'Santa Fe Dip', description: 'Creamy zesty Santa Fe dipping sauce.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1790617718884-Santa%20Fe.png' },
  { category: 'Addons', name: 'Ranch Dip', description: 'Cool herb Ranch dipping sauce.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1790617594801-Ranch.png' },
  { category: 'Addons', name: 'Honey Mustard Dip', description: 'Sweet and tangy Honey Mustard sauce.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1790617461197-Honey%20Mustard.png' },
  { category: 'Addons', name: 'Chipotle Dip', description: 'Smoky spicy Chipotle dip.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1790615214005-Chipotle.png' },
  { category: 'Addons', name: 'Chilli Lime Dip', description: 'Zesty Chilli Lime dipping sauce.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1790615095381-Chilli%20Lime.png' },
  { category: 'Addons', name: 'Mayo Dip', description: 'Signature creamy garlic mayo dip.', price: 80, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1787056711885-Dip%20Sauce.jpg' },
  { category: 'Addons', name: 'Water Small', description: 'Chilled mineral water bottle.', price: 60, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1787056689425-Water%20Bottle.jpg' },
  { category: 'Addons', name: 'Juice', description: 'Refreshing chilled fruit juice.', price: 60, startingPrice: false, imageUrl: 'https://assets.cheezious.com/products/1785072400899-Juice%20(1).jpg' },

  // Soft Drinks
  { category: 'Soft Drinks', name: 'Soft Drink', description: 'Ice-cold carbonated soft drink.', price: 95, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1775118532012-Cold%20Drink.jpg' },
  { category: 'Soft Drinks', name: 'Diet Drink', description: 'Zero-sugar chilled diet soft drink.', price: 95, startingPrice: true, imageUrl: 'https://assets.cheezious.com/products/1790092350356-1775112086937-Cold%20Drink.jpg' },
];

export const DEMO_MENU_ITEMS: MenuItem[] = rawProducts.map((p, idx) => {
  const cat = catByName(p.category);
  return {
    id: idx + 1,
    categoryId: cat.id,
    category: cat,
    name: p.name,
    description: p.description,
    price: p.price,
    imageUrl: p.imageUrl,
    isAvailable: true,
    isFeatured: Boolean(p.featured),
    tag: p.startingPrice ? 'Starting Price' : undefined,
    rating: Number((4.6 + (idx % 4) * 0.1).toFixed(1)),
    sentimentPercent: 92 + (idx % 7),
  };
});

export const DEMO_PROMOTIONS: Promotion[] = [
  {
    id: 1,
    title: 'Flat 20% Off All Pizzas & Deals',
    code: 'PIZZA20',
    description: 'Enjoy 20% off on orders above Rs. 500!',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minOrderAmount: 500,
    startsAt: '2026-01-01T00:00:00Z',
    endsAt: '2027-01-01T23:59:59Z',
    isActive: true,
  },
  {
    id: 2,
    title: 'Save Rs. 150 Instant Discount',
    code: 'SAVE150',
    description: 'Flat Rs. 150 off on orders above Rs. 1,000.',
    discountType: 'FIXED',
    discountValue: 150,
    minOrderAmount: 1000,
    startsAt: '2026-01-01T00:00:00Z',
    endsAt: '2027-01-01T23:59:59Z',
    isActive: true,
  },
];

export const DEMO_RIDERS: RiderProfile[] = [
  {
    id: 1,
    userId: 3,
    user: { id: 3, name: 'Muhammad Zunoorain Haider', email: 'rider@servestack.pk', role: 'RIDER', phone: '+92-300-1110003' },
    vehicleType: 'Honda CD-70 Motorcycle',
    vehicleNumber: 'RWP-2026',
    isAvailable: true,
    currentLat: 33.6382,
    currentLng: 73.0738,
    totalDeliveries: 42,
  },
  {
    id: 2,
    userId: 5,
    user: { id: 5, name: 'Kamran Malik', email: 'kamran.rider@servestack.pk', role: 'RIDER', phone: '+92-315-8821901' },
    vehicleType: 'Suzuki 110 Motorcycle',
    vehicleNumber: 'ISB-9142',
    isAvailable: true,
    currentLat: 33.6349,
    currentLng: 73.0695,
    totalDeliveries: 29,
  },
];

export const DEMO_SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Karachi Foods', phone: '+92-300-5550101', email: 'sales@karachifoods.pk', address: 'I-9 Industrial Area, Islamabad', isActive: true },
  { id: 2, name: 'Fresh Farms', phone: '+92-300-5550102', email: 'orders@freshfarms.pk', address: 'Sabzi Mandi, Islamabad', isActive: true },
  { id: 3, name: 'United Dairy', phone: '+92-300-5550103', email: 'supply@uniteddairy.pk', address: 'Chaklala Scheme 3, Rawalpindi', isActive: true },
  { id: 4, name: 'Punjab Traders', phone: '+92-300-5550104', email: 'dispatch@punjabtraders.pk', address: 'Raja Bazaar, Rawalpindi', isActive: true },
];

export const DEMO_INVENTORY: InventoryItem[] = [
  { id: 1, name: 'Chicken Breast', category: 'Meat', quantityOnHand: 2, unit: 'kg', reorderLevel: 5, autoReorderQty: 15, unitCost: 680, isLowStock: true, preferredSupplier: { id: 1, name: 'Karachi Foods' } },
  { id: 2, name: 'Mozzarella Cheese', category: 'Dairy', quantityOnHand: 1, unit: 'kg', reorderLevel: 5, autoReorderQty: 10, unitCost: 1450, isLowStock: true, preferredSupplier: { id: 3, name: 'United Dairy' } },
  { id: 3, name: 'Lettuce', category: 'Vegetables', quantityOnHand: 3, unit: 'kg', reorderLevel: 5, autoReorderQty: 10, unitCost: 220, isLowStock: true, preferredSupplier: { id: 2, name: 'Fresh Farms' } },
  { id: 4, name: 'Tomatoes', category: 'Vegetables', quantityOnHand: 8, unit: 'kg', reorderLevel: 5, autoReorderQty: 15, unitCost: 160, isLowStock: false, preferredSupplier: { id: 2, name: 'Fresh Farms' } },
  { id: 5, name: 'Cornmeal Burger Buns', category: 'Bakery', quantityOnHand: 28, unit: 'pcs', reorderLevel: 5, autoReorderQty: 50, unitCost: 45, isLowStock: false, preferredSupplier: { id: 4, name: 'Punjab Traders' } },
  { id: 6, name: 'French Fries (Frozen)', category: 'Frozen', quantityOnHand: 12, unit: 'kg', reorderLevel: 5, autoReorderQty: 20, unitCost: 390, isLowStock: false, preferredSupplier: { id: 1, name: 'Karachi Foods' } },
  { id: 7, name: 'Soft Drinks (Assorted)', category: 'Beverages', quantityOnHand: 24, unit: 'pcs', reorderLevel: 5, autoReorderQty: 48, unitCost: 70, isLowStock: false, preferredSupplier: { id: 4, name: 'Punjab Traders' } },
];

export const DEMO_PURCHASES: Purchase[] = [
  {
    id: 1,
    supplierId: 1,
    supplier: DEMO_SUPPLIERS[0],
    purchaseDate: new Date().toISOString(),
    totalCost: 10200,
    status: 'AUTO_ORDERED',
    isAutoGenerated: true,
    notes: 'Auto-reorder triggered: Chicken Breast stock (2 kg) fell below threshold (5 kg).',
    items: [{ id: 1, inventoryItem: DEMO_INVENTORY[0], quantity: 15, unitCost: 680, lineTotal: 10200 }],
  },
  {
    id: 2,
    supplierId: 3,
    supplier: DEMO_SUPPLIERS[2],
    purchaseDate: new Date().toISOString(),
    totalCost: 14500,
    status: 'AUTO_ORDERED',
    isAutoGenerated: true,
    notes: 'Auto-reorder triggered: Mozzarella Cheese stock (1 kg) fell below threshold (5 kg).',
    items: [{ id: 2, inventoryItem: DEMO_INVENTORY[1], quantity: 10, unitCost: 1450, lineTotal: 14500 }],
  },
];

export const DEMO_EXPENSES: Expense[] = [
  { id: 1, category: 'Utilities', amount: 2400, description: 'Commercial gas cylinder refill for pizza oven', expenseDate: new Date().toISOString() },
  { id: 2, category: 'Packaging', amount: 1800, description: 'Branded ServeStack pizza cartons & burger boxes', expenseDate: new Date().toISOString() },
  { id: 3, category: 'Staff & Fuel', amount: 1500, description: 'Rider fuel allowance (Satellite Town route)', expenseDate: new Date().toISOString() },
];

const crownCrust = DEMO_MENU_ITEMS.find((m) => m.name === 'Crown Crust') || DEMO_MENU_ITEMS[0];
const bazinga = DEMO_MENU_ITEMS.find((m) => m.name === 'Bazinga Burger') || DEMO_MENU_ITEMS[1];
const behari = DEMO_MENU_ITEMS.find((m) => m.name === 'Behari Kabab') || DEMO_MENU_ITEMS[2];
const largeDeal = DEMO_MENU_ITEMS.find((m) => m.name === 'Large Pizza Deal') || DEMO_MENU_ITEMS[3];

export const DEMO_ORDERS: Order[] = [
  {
    id: 1001,
    orderNumber: 'ORD-1001',
    customerName: 'Ali Raza',
    customerPhone: '+92-312-9876543',
    source: 'ONLINE',
    status: 'OUT_FOR_DELIVERY',
    subtotal: crownCrust.price + bazinga.price,
    discount: 0,
    tax: 0,
    total: crownCrust.price + bazinga.price,
    paymentMethod: 'STRIPE',
    paymentStatus: 'PAID',
    deliveryAddress: 'House 12, Street 4, Satellite Town, Rawalpindi',
    deliveryLat: 33.6401,
    deliveryLng: 73.0761,
    riderId: 1,
    rider: DEMO_RIDERS[0],
    deliveryStatus: 'OUT_FOR_DELIVERY',
    items: [
      { id: 1, menuItemId: crownCrust.id, menuItem: crownCrust, quantity: 1, unitPrice: crownCrust.price, lineTotal: crownCrust.price },
      { id: 2, menuItemId: bazinga.id, menuItem: bazinga, quantity: 1, unitPrice: bazinga.price, lineTotal: bazinga.price },
    ],
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: 1002,
    orderNumber: 'ORD-1002',
    customerName: 'Ayesha Khan',
    customerPhone: '+92-333-4421009',
    source: 'ONLINE',
    status: 'PENDING',
    subtotal: behari.price,
    discount: 150,
    tax: 0,
    total: behari.price - 150,
    paymentMethod: 'CASH',
    paymentStatus: 'PENDING',
    deliveryAddress: 'Block C, Commercial Market, Rawalpindi',
    deliveryLat: 33.6335,
    deliveryLng: 73.0682,
    deliveryStatus: 'UNASSIGNED',
    items: [
      { id: 3, menuItemId: behari.id, menuItem: behari, quantity: 1, unitPrice: behari.price, lineTotal: behari.price },
    ],
    createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
  },
  {
    id: 1003,
    orderNumber: 'ORD-1003',
    customerName: 'Walk-in POS #14',
    source: 'POS',
    status: 'PREPARING',
    subtotal: bazinga.price * 2,
    discount: 0,
    tax: 0,
    total: bazinga.price * 2,
    paymentMethod: 'CARD',
    paymentStatus: 'PAID',
    deliveryStatus: 'UNASSIGNED',
    items: [
      { id: 4, menuItemId: bazinga.id, menuItem: bazinga, quantity: 2, unitPrice: bazinga.price, lineTotal: bazinga.price * 2 },
    ],
    createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
  },
  {
    id: 1004,
    orderNumber: 'ORD-1004',
    customerName: 'Usman Tariq',
    customerPhone: '+92-301-9981234',
    source: 'ONLINE',
    status: 'COMPLETED',
    subtotal: largeDeal.price,
    discount: 0,
    tax: 0,
    total: largeDeal.price,
    paymentMethod: 'STRIPE',
    paymentStatus: 'PAID',
    deliveryAddress: 'Chaklala Scheme 3, Rawalpindi',
    riderId: 1,
    rider: DEMO_RIDERS[0],
    deliveryStatus: 'DELIVERED',
    items: [
      { id: 5, menuItemId: largeDeal.id, menuItem: largeDeal, quantity: 1, unitPrice: largeDeal.price, lineTotal: largeDeal.price },
    ],
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
  },
];

export const DEMO_REVIEWS: Review[] = [
  {
    id: 1,
    menuItemId: crownCrust.id,
    reviewerName: 'Ali Raza',
    rating: 5,
    comment: 'Best Crown Crust pizza in Rawalpindi! Loaded with melted cheese and arrived piping hot.',
    sentimentLabel: 'POSITIVE',
    sentimentScore: 0.97,
    sentimentModel: 'nlptown/bert-base-multilingual-uncased-sentiment',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 2,
    menuItemId: bazinga.id,
    reviewerName: 'Sara Ahmed',
    rating: 5,
    comment: 'Bazinga Burger is super crispy, juicy, and better than anywhere else. Fast delivery!',
    sentimentLabel: 'POSITIVE',
    sentimentScore: 0.96,
    sentimentModel: 'nlptown/bert-base-multilingual-uncased-sentiment',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 3,
    menuItemId: behari.id,
    reviewerName: 'Bilal Tariq',
    rating: 5,
    comment: 'Authentic smoky Behari Kabab flavor with amazing melted mozzarella cheese!',
    sentimentLabel: 'POSITIVE',
    sentimentScore: 0.94,
    sentimentModel: 'nlptown/bert-base-multilingual-uncased-sentiment',
    createdAt: new Date(Date.now() - 21600000).toISOString(),
  },
];
