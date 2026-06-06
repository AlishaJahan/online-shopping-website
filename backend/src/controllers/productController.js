import pool from '../db/database.js';
import crypto from 'crypto';

// Get all categories
export const getCategories = async (req, res) => {
  const sql = "SELECT * FROM categories ORDER BY name ASC";
  try {
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get products with filters
export const getProducts = async (req, res) => {
  const { category, search, minPrice, maxPrice, sort, featured } = req.query;
  
  let sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug 
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    sql += " AND c.slug = ?";
    params.push(category);
  }

  if (search) {
    sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }

  if (minPrice) {
    sql += " AND p.price >= ?";
    params.push(parseFloat(minPrice));
  }

  if (maxPrice) {
    sql += " AND p.price <= ?";
    params.push(parseFloat(maxPrice));
  }

  if (featured === 'true' || featured === '1') {
    sql += " AND p.is_featured = 1";
  }

  // Sorting logic
  if (sort) {
    if (sort === 'price_asc') {
      sql += " ORDER BY p.price ASC";
    } else if (sort === 'price_desc') {
      sql += " ORDER BY p.price DESC";
    } else if (sort === 'rating') {
      sql += " ORDER BY p.rating DESC";
    } else {
      sql += " ORDER BY p.id DESC";
    }
  } else {
    sql += " ORDER BY p.id DESC";
  }

  try {
    const [rows] = await pool.query(sql, params);
    const formatted = rows.map(r => ({
      ...r,
      price: parseFloat(r.price),
      rating: parseFloat(r.rating)
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single product by ID or Slug
export const getProductById = async (req, res) => {
  const { id } = req.params;
  
  // Check if id is actually a number or slug
  const isNumber = /^\d+$/.test(id);
  const sql = isNumber 
    ? "SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?"
    : "SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p JOIN categories c ON p.category_id = c.id WHERE p.slug = ?";

  try {
    const [rows] = await pool.query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    const product = {
      ...rows[0],
      price: parseFloat(rows[0].price),
      rating: parseFloat(rows[0].rating)
    };
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new product (Admin Only)
export const createProduct = async (req, res) => {
  const { name, description, price, category_id, image, stock, is_featured } = req.body;

  if (!name || !price || !category_id) {
    return res.status(400).json({ error: "Name, price, and category_id are required fields." });
  }

  // Generate unique slug
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  const slug = `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`;

  const sql = `
    INSERT INTO products (name, slug, description, price, rating, review_count, category_id, image, stock, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const rating = 0.0;
  const review_count = 0;
  const productStock = stock !== undefined ? parseInt(stock) : 10;
  const featuredFlag = is_featured ? 1 : 0;
  const imgUrl = image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';

  try {
    const [result] = await pool.query(sql, [
      name,
      slug,
      description || '',
      parseFloat(price),
      rating,
      review_count,
      parseInt(category_id),
      imgUrl,
      productStock,
      featuredFlag
    ]);

    const newProductId = result.insertId;
    res.status(201).json({
      message: "Product created successfully",
      product: {
        id: newProductId,
        name,
        slug,
        description,
        price: parseFloat(price),
        rating,
        review_count,
        category_id: parseInt(category_id),
        image: imgUrl,
        stock: productStock,
        is_featured: featuredFlag
      }
    });
  } catch (err) {
    console.error("Create Product Error:", err);
    res.status(500).json({ error: "Internal server error: " + err.message });
  }
};

// Update an existing product (Admin Only)
export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, category_id, image, stock, is_featured } = req.body;

  if (!name || !price || !category_id) {
    return res.status(400).json({ error: "Name, price, and category_id are required fields." });
  }

  const sql = `
    UPDATE products 
    SET name = ?, description = ?, price = ?, category_id = ?, image = ?, stock = ?, is_featured = ?
    WHERE id = ?
  `;

  const productStock = stock !== undefined ? parseInt(stock) : 10;
  const featuredFlag = is_featured ? 1 : 0;

  try {
    const [result] = await pool.query(sql, [
      name,
      description || '',
      parseFloat(price),
      parseInt(category_id),
      image,
      productStock,
      featuredFlag,
      parseInt(id)
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json({
      message: "Product updated successfully",
      product: {
        id: parseInt(id),
        name,
        description,
        price: parseFloat(price),
        category_id: parseInt(category_id),
        image,
        stock: productStock,
        is_featured: featuredFlag
      }
    });
  } catch (err) {
    console.error("Update Product Error:", err);
    res.status(500).json({ error: "Internal server error: " + err.message });
  }
};

// Delete a product (Admin Only)
export const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [parseInt(id)]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json({ message: "Product deleted successfully", id: parseInt(id) });
  } catch (err) {
    console.error("Delete Product Error:", err);
    res.status(500).json({ error: "Internal server error: " + err.message });
  }
};
