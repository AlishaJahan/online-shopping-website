import pool from './src/db/database.js';

async function testImages() {
  const urls = [
    // Carousel Images
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=1200&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1517256064527-09c53b2d0bc6?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&auto=format&fit=crop&q=80"
  ];

  try {
    const [products] = await pool.query("SELECT name, image FROM products");
    for (const p of products) {
      if (p.image.startsWith('http')) {
        urls.push(p.image);
      }
    }
  } catch (err) {
    console.error("Database connection failed, testing hardcoded URLs only:", err.message);
  }

  const uniqueUrls = [...new Set(urls)];
  console.log(`Testing ${uniqueUrls.length} unique image URLs...`);

  for (const url of uniqueUrls) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      console.log(`[${res.status}] ${url.substring(0, 70)}...`);
      if (res.status >= 400) {
        console.error(`💥 BROKEN LINK: Status ${res.status} for ${url}`);
      }
    } catch (err) {
      console.error(`💥 FETCH FAILED: ${url} - Error: ${err.message}`);
    }
  }

  process.exit(0);
}

testImages();
