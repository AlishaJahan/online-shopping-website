import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'flipkart',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database tables and seed data
async function initDb() {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('Connected to MySQL Database connection pool.');

    // 1. Create categories table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        slug VARCHAR(255) NOT NULL UNIQUE,
        image VARCHAR(255)
      )
    `);

    // 2. Create products table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        rating DECIMAL(3, 1) DEFAULT 0.0,
        review_count INT DEFAULT 0,
        category_id INT,
        image VARCHAR(255),
        stock INT DEFAULT 10,
        is_featured TINYINT DEFAULT 0,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
      )
    `);

    // 3. Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        is_admin TINYINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Add is_admin column if users table exists but does not have it yet
    try {
      await connection.query("ALTER TABLE users ADD COLUMN is_admin TINYINT DEFAULT 0");
      console.log("MySQL: Verified is_admin column in users table.");
    } catch (err) {
      if (err.errno !== 1060) { // 1060 is duplicate column in MySQL
        console.error("MySQL: Error adding is_admin column:", err.message);
      }
    }

    // 4. Create orders table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        shipping_address TEXT NOT NULL,
        payment_method VARCHAR(255) NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // 5. Create order_items table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT,
        product_id INT,
        quantity INT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
      )
    `);

    // 6. Create otp_verifications table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS otp_verifications (
        email VARCHAR(255) PRIMARY KEY,
        otp VARCHAR(6) NOT NULL,
        expires_at TIMESTAMP NOT NULL
      )
    `);

    // Seed data if empty
    await checkAndSeedData(connection);
    await seedAdminUser(connection);

  } catch (error) {
    console.error('MySQL Database initialization failed:', error.message);
  } finally {
    if (connection) connection.release();
  }
}

async function seedAdminUser(connection) {
  try {
    const [adminCheck] = await connection.query("SELECT id FROM users WHERE email = 'admin@flipkart.com'");
    if (adminCheck.length === 0) {
      const hashedPassword = hashPassword('admin123');
      await connection.query(
        "INSERT INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)",
        ['Flipkart Admin', 'admin@flipkart.com', hashedPassword, 1]
      );
      console.log("MySQL: Default admin user seeded successfully.");
    }
  } catch (err) {
    console.error("MySQL: Error seeding default admin user:", err.message);
  }
}

async function checkAndSeedData(connection) {
  try {
    const [rows] = await connection.query("SELECT COUNT(*) as count FROM categories");
    if (rows[0].count === 0) {
      console.log('MySQL Database categories empty. Seeding initial categories and products...');
      await seedCategoriesAndProducts(connection);
    } else {
      console.log('MySQL Database already initialized with data.');
    }
  } catch (err) {
    console.error('Error checking category count:', err.message);
  }
}

async function seedCategoriesAndProducts(connection) {
  const categories = [
    { name: 'Electronics', slug: 'electronics', image: '/images/cat-electronics.jpg' },
    { name: 'Fashion', slug: 'fashion', image: '/images/cat-fashion.jpg' },
    { name: 'Home & Living', slug: 'home-living', image: '/images/cat-home.jpg' },
    { name: 'Books', slug: 'books', image: '/images/cat-books.jpg' },
    { name: 'Sports & Fitness', slug: 'sports-fitness', image: '/images/cat-sports.jpg' }
  ];

  for (const cat of categories) {
    try {
      const [res] = await connection.query(
        "INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)",
        [cat.name, cat.slug, cat.image]
      );
      const categoryId = res.insertId;
      await seedProductsForCategory(connection, categoryId, cat.slug);
    } catch (err) {
      console.error(`Error inserting category ${cat.name}:`, err.message);
    }
  }
}

async function seedProductsForCategory(connection, categoryId, slug) {
  const products = {
    electronics: [
      {
        name: 'Quantum X Pro Smartphone',
        slug: 'quantum-x-pro-smartphone',
        description: 'Experience futuristic speed with the Quantum X Pro. Features a 6.7" OLED display, 12GB RAM, 256GB storage, and a revolutionary 108MP quad-camera system with NightSight AI.',
        price: 799.99,
        rating: 4.8,
        review_count: 342,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
        stock: 15,
        is_featured: 1
      },
      {
        name: 'Apex ANC Wireless Headphones',
        slug: 'apex-anc-wireless-headphones',
        description: 'Immerse yourself in pure audio bliss. Active Noise Cancellation blocks out the world, while 40mm dynamic drivers deliver punchy bass and crystal-clear highs. Up to 45 hours battery life.',
        price: 199.99,
        rating: 4.6,
        review_count: 189,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        stock: 25,
        is_featured: 1
      },
      {
        name: 'AeroBook Ultra Thin Laptop',
        slug: 'aerobook-ultra-thin-laptop',
        description: 'Ultra-thin, ultra-powerful. Packed with the latest Intel i7 processor, 16GB RAM, and a ultra-bright 4K resolution screen. Made from aircraft-grade aluminum. Weighs only 1.1kg.',
        price: 1249.99,
        rating: 4.7,
        review_count: 98,
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80',
        stock: 8,
        is_featured: 0
      },
      {
        name: 'Horizon Smart Fitness Watch',
        slug: 'horizon-smart-fitness-watch',
        description: 'Your ultimate health companion. Monitors real-time heart rate, blood oxygen (SpO2), sleep metrics, and has 20+ sports tracking modes. Waterproof with up to 10 days of battery life.',
        price: 89.99,
        rating: 4.3,
        review_count: 512,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        stock: 40,
        is_featured: 1
      }
    ],
    fashion: [
      {
        name: 'Urban Explorer Waterproof Parka',
        slug: 'urban-explorer-waterproof-parka',
        description: 'Stay dry and stylish in any weather. Built with triple-layer windproof and waterproof fabric, features a removable insulated hood and deep utility pockets for convenience.',
        price: 129.99,
        rating: 4.5,
        review_count: 64,
        image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&auto=format&fit=crop&q=80',
        stock: 12,
        is_featured: 1
      },
      {
        name: 'Retro Leather Street Sneakers',
        slug: 'retro-leather-street-sneakers',
        description: 'A classic silhouette reimagined. Premium full-grain leather outer with a cushioned foam midsole for all-day comfort. Retro aesthetic that goes perfectly with jeans or shorts.',
        price: 85.00,
        rating: 4.4,
        review_count: 128,
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
        stock: 30,
        is_featured: 1
      },
      {
        name: 'Classic Organic Cotton Hoodie',
        slug: 'classic-organic-cotton-hoodie',
        description: 'Made from 100% certified organic cotton. Features a brushed interior for unparalleled softness, metal-tipped drawstrings, and a kangaroo front pocket. Pre-shrunk fit.',
        price: 49.99,
        rating: 4.7,
        review_count: 245,
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
        stock: 50,
        is_featured: 0
      },
      {
        name: 'Polarized Aviator Sunglasses',
        slug: 'polarized-aviator-sunglasses',
        description: 'Timeless style combined with modern lens technology. Polarized lenses eliminate glare and offer 100% UV400 protection. Ultra-lightweight gold-tone stainless steel frames.',
        price: 35.50,
        rating: 4.2,
        review_count: 76,
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
        stock: 20,
        is_featured: 0
      }
    ],
    'home-living': [
      {
        name: 'Barista Grind Espresso Machine',
        slug: 'barista-grind-espresso-machine',
        description: 'Bring the cafe experience home. Features a built-in conical burr grinder, digital temperature control (PID) for precise extraction, and a powerful steam wand for microfoam latte art.',
        price: 549.99,
        rating: 4.9,
        review_count: 87,
        image: 'https://images.unsplash.com/photo-1518057111178-44a106bad636?w=600&auto=format&fit=crop&q=80',
        stock: 5,
        is_featured: 1
      },
      {
        name: 'Nordic Smart Minimalist Desk Lamp',
        slug: 'nordic-smart-minimalist-desk-lamp',
        description: 'Sleek Scandinavian style meet home automation. Dimmable LED lamp with adjustable color temperature (warm to cool white). Includes an integrated Qi wireless charging pad in the base.',
        price: 64.99,
        rating: 4.5,
        review_count: 142,
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
        stock: 18,
        is_featured: 0
      },
      {
        name: 'AromaTherapy Cool Mist Humidifier',
        slug: 'aromatherapy-cool-mist-humidifier',
        description: 'Maintain optimal air humidity and spread pleasant fragrances. Features a 3L tank, quiet ultrasonic operation, automatic shutoff when dry, and a relaxing 7-color LED ambient light.',
        price: 29.99,
        rating: 4.4,
        review_count: 310,
        image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&auto=format&fit=crop&q=80',
        stock: 22,
        is_featured: 1
      }
    ],
    books: [
      {
        name: 'Echoes of the Cosmos (Sci-Fi Novel)',
        slug: 'echoes-of-the-cosmos',
        description: 'A gripping interstellar mystery about a crew that discovers a message from an ancient civilization at the edge of the known universe. Written by award-winning author Arthur C. Vane.',
        price: 14.99,
        rating: 4.6,
        review_count: 88,
        image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80',
        stock: 100,
        is_featured: 0
      },
      {
        name: 'Mind Over Matter: Productivity Redefined',
        slug: 'mind-over-matter-productivity',
        description: 'Learn how to unlock peak performance, beat chronic procrastination, and build habits that stick using neuroscience and behavioral psychology. Written by Dr. Sarah Hughes.',
        price: 18.95,
        rating: 4.8,
        review_count: 1205,
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80',
        stock: 75,
        is_featured: 1
      }
    ],
    'sports-fitness': [
      {
        name: 'Eco-Grip TPE Alignment Yoga Mat',
        slug: 'eco-grip-tpe-alignment-yoga-mat',
        description: 'Non-slip TPE yoga mat with alignment lines to help correct your poses. Eco-friendly, non-toxic, lightweight, and features extra thick 6mm cushioning to protect your joints.',
        price: 39.99,
        rating: 4.5,
        review_count: 277,
        image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600&auto=format&fit=crop&q=80',
        stock: 35,
        is_featured: 0
      },
      {
        name: 'Hex Cast-Iron Adjust Dumbbell Set',
        slug: 'hex-cast-iron-adjust-dumbbell-set',
        description: 'Durable hex-shaped cast iron dumbbells that won\'t roll. Features contoured, chrome-plated knurled handles for a secure grip. A total weight of 20kg (10kg x 2). Perfect for home workouts.',
        price: 74.99,
        rating: 4.7,
        review_count: 198,
        image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&auto=format&fit=crop&q=80',
        stock: 15,
        is_featured: 1
      }
    ]
  };

  const insertProductSql = `
    INSERT INTO products (name, slug, description, price, rating, review_count, category_id, image, stock, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  if (products[slug]) {
    for (const prod of products[slug]) {
      try {
        await connection.query(insertProductSql, [
          prod.name,
          prod.slug,
          prod.description,
          prod.price,
          prod.rating,
          prod.review_count,
          categoryId,
          prod.image,
          prod.stock,
          prod.is_featured
        ]);
      } catch (err) {
        console.error(`Error inserting product ${prod.name}:`, err.message);
      }
    }
  }
}

// Call database setup
initDb();

export default pool;
