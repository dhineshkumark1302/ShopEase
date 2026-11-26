const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const connectDB = require('../config/db');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const sampleProducts = [
  {
    name: 'AeroPulse Wireless ANC Headphones',
    description:
      'Studio-grade active noise-canceling over-ear headphones with 40-hour battery life, plush memory-foam ear cushions, multipoint Bluetooth 5.3, and crystal-clear dual-mic voice calls.',
    price: 149.99,
    discount: 25,
    category: 'Electronics',
    image: '/assets/images/headphones.svg',
    stock: 32,
    rating: 4.8,
    numReviews: 214,
    brand: 'AeroPulse',
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'ChronoFit Pro AMOLED Smartwatch',
    description:
      '1.43-inch AMOLED always-on display, built-in dual-band GPS, 24/7 heart-rate & SpO2 monitoring, 100+ workout modes, and 10-day battery endurance in a sleek aluminum frame.',
    price: 189.0,
    discount: 20,
    category: 'Electronics',
    image: '/assets/images/smartwatch.svg',
    stock: 24,
    rating: 4.7,
    numReviews: 168,
    brand: 'ChronoFit',
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'KeyCraft Mechanical RGB Keyboard',
    description:
      'Hot-swappable 75% wireless mechanical keyboard with tactile switches, PBT double-shot keycaps, gasket-mounted acoustics, and customizable per-key RGB lighting.',
    price: 119.5,
    discount: 15,
    category: 'Electronics',
    image: '/assets/images/keyboard.svg',
    stock: 19,
    rating: 4.9,
    numReviews: 142,
    brand: 'KeyCraft',
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'Velocity Air Running Sneakers',
    description:
      'Lightweight breathable engineered mesh upper paired with responsive nitrogen-infused foam cushioning for effortless daily runs, gym sessions, and all-day street comfort.',
    price: 89.99,
    discount: 30,
    category: 'Fashion',
    image: '/assets/images/sneakers.svg',
    stock: 45,
    rating: 4.6,
    numReviews: 310,
    brand: 'StrideLab',
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'UrbanWeave Classic Denim Jacket',
    description:
      'Tailored organic cotton stretch denim jacket featuring brushed brass hardware, reinforced twin-needle stitching, and cozy fleece-lined handwarmer pockets.',
    price: 74.99,
    discount: 18,
    category: 'Fashion',
    image: '/assets/images/jacket.svg',
    stock: 28,
    rating: 4.5,
    numReviews: 95,
    brand: 'UrbanWeave',
    isFeatured: false,
    isTrending: false
  },
  {
    name: 'Nomad Leather Laptop Backpack',
    description:
      'Water-resistant full-grain vegan leather commuter backpack with padded 16-inch laptop sleeve, hidden anti-theft pocket, luggage pass-through strap, and USB charging port.',
    price: 94.0,
    discount: 22,
    category: 'Accessories',
    image: '/assets/images/backpack.svg',
    stock: 21,
    rating: 4.8,
    numReviews: 179,
    brand: 'NomadCraft',
    isFeatured: true,
    isTrending: false
  },
  {
    name: 'Solarix Polarized Aviator Sunglasses',
    description:
      'Ultra-light titanium frame with UV400 polarized anti-glare lenses, scratch-resistant oleophobic coating, and a collapsible hard-shell travel case.',
    price: 54.99,
    discount: 12,
    category: 'Accessories',
    image: '/assets/images/sunglasses.svg',
    stock: 50,
    rating: 4.6,
    numReviews: 88,
    brand: 'Solarix',
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'BaristaPro Pour-Over Coffee Maker',
    description:
      'Double-wall insulated borosilicate glass carafe with laser-etched stainless steel micro-filter for rich, aromatic café-quality pour-over coffee without paper waste.',
    price: 49.99,
    discount: 15,
    category: 'Home & Living',
    image: '/assets/images/coffeemaker.svg',
    stock: 36,
    rating: 4.7,
    numReviews: 134,
    brand: 'BaristaPro',
    isFeatured: true,
    isTrending: false
  },
  {
    name: 'Lumina Minimalist LED Desk Lamp',
    description:
      'Eye-care flicker-free architectural desk lamp with 5 color temperatures, stepless touch dimming, built-in 15W Qi wireless phone charger, and auto-off timer.',
    price: 64.5,
    discount: 20,
    category: 'Home & Living',
    image: '/assets/images/desklamp.svg',
    stock: 27,
    rating: 4.8,
    numReviews: 112,
    brand: 'LuminaHome',
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'PureGlow Vitamin C Radiance Serum',
    description:
      'Dermatologist-tested 15% stabilized Vitamin C, Hyaluronic Acid, and Ferulic Acid brightening serum that hydrates deeply and visibly boosts skin luminosity.',
    price: 34.99,
    discount: 10,
    category: 'Beauty & Health',
    image: '/assets/images/serum.svg',
    stock: 60,
    rating: 4.7,
    numReviews: 245,
    brand: 'PureGlow',
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'ZenGrip Eco-Cork Yoga Mat',
    description:
      '6mm high-density natural tree rubber base topped with antimicrobial Portuguese cork for superior wet-or-dry grip, joint support, and alignment guide lines.',
    price: 59.0,
    discount: 25,
    category: 'Sports & Fitness',
    image: '/assets/images/yogamat.svg',
    stock: 30,
    rating: 4.8,
    numReviews: 156,
    brand: 'ZenGrip',
    isFeatured: true,
    isTrending: false
  },
  {
    name: 'HydroPeak Insulated Steel Flask (1L)',
    description:
      'Triple-wall vacuum-insulated 18/8 food-grade stainless steel bottle that keeps beverages icy cold for 36 hours or piping hot for 18 hours with zero condensation.',
    price: 29.99,
    discount: 15,
    category: 'Sports & Fitness',
    image: '/assets/images/bottle.svg',
    stock: 75,
    rating: 4.9,
    numReviews: 402,
    brand: 'HydroPeak',
    isFeatured: false,
    isTrending: true
  }
];

/**
 * Seeds default admin, demo customer, and sample products if missing.
 */
async function seedDatabase({ reset = false, silentIfPresent = false } = {}) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopease.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const adminName = process.env.ADMIN_NAME || 'Sakrix Admin';

  if (reset) {
    await Product.deleteMany({});
  }

  // Ensure default Admin account exists
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else if (!silentIfPresent) {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  // Ensure demo Customer account exists
  const demoCustomerEmail = 'customer@shopease.com';
  const existingCustomer = await User.findOne({ email: demoCustomerEmail });
  if (!existingCustomer) {
    await User.create({
      name: 'Demo Shopper',
      email: demoCustomerEmail,
      password: 'Customer@123',
      role: 'user'
    });
    console.log(`Seeded demo customer account: ${demoCustomerEmail}`);
  }

  // Seed sample products only when collection is empty (or after reset)
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} sample products.`);
  } else if (!silentIfPresent) {
    console.log(`Products collection already has ${productCount} items.`);
  }
}

// Run directly from CLI: `npm run seed` or `node seed/seedData.js --reset`
if (require.main === module) {
  const shouldReset = process.argv.includes('--reset');
  connectDB()
    .then(() => seedDatabase({ reset: shouldReset }))
    .then(() => {
      console.log('Database seeding completed.');
      return mongoose.connection.close();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, sampleProducts };
