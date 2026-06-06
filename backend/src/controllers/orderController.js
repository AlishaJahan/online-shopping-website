import pool from '../db/database.js';

// Create a new order (with optional user_id link)
export const createOrder = async (req, res) => {
  const { customerName, customerEmail, shippingAddress, paymentMethod, items } = req.body;
  const userId = req.userId;

  if (!customerName || !customerEmail || !shippingAddress || !paymentMethod || !items || !items.length) {
    return res.status(400).json({ error: "Missing required order details" });
  }

  // Calculate total amount
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  let connection;
  try {
    connection = await pool.getConnection();
    
    // Start MySQL Transaction
    await connection.beginTransaction();

    const orderSql = `
      INSERT INTO orders (user_id, customer_name, customer_email, shipping_address, payment_method, total_amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [orderResult] = await connection.query(orderSql, [
      userId,
      customerName,
      customerEmail,
      shippingAddress,
      paymentMethod,
      totalAmount
    ]);

    const orderId = orderResult.insertId;

    const itemSql = `
      INSERT INTO order_items (order_id, product_id, quantity, price)
      VALUES (?, ?, ?, ?)
    `;
    const updateStockSql = `
      UPDATE products SET stock = stock - ? WHERE id = ?
    `;

    // Process all order items
    for (const item of items) {
      // Record order item
      await connection.query(itemSql, [orderId, item.productId, item.quantity, item.price]);
      
      // Update inventory stock
      await connection.query(updateStockSql, [item.quantity, item.productId]);
    }

    // Commit Transaction
    await connection.commit();

    res.status(201).json({
      message: "Order placed successfully",
      orderId: orderId,
      totalAmount: totalAmount
    });

  } catch (error) {
    console.error("Order processing failed:", error);
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error("Rollback failed:", rollbackErr);
      }
    }
    res.status(500).json({ error: "Failed to place order: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Get order details by ID
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  const isAdmin = req.isAdmin;

  const orderSql = "SELECT * FROM orders WHERE id = ?";
  const itemsSql = `
    SELECT oi.*, p.name as product_name, p.image as product_image
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `;

  try {
    const [orders] = await pool.query(orderSql, [id]);
    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orders[0];
    if (!isAdmin && Number(order.user_id) !== Number(userId)) {
      return res.status(403).json({ error: "Access denied. You are not authorized to view this order." });
    }

    const [items] = await pool.query(itemsSql, [id]);
    const formattedItems = items.map(item => ({
      ...item,
      price: parseFloat(item.price)
    }));

    res.json({
      ...order,
      total_amount: parseFloat(order.total_amount),
      items: formattedItems
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all orders for a specific User (for Profile dashboard)
export const getUserOrders = async (req, res) => {
  const { userId } = req.params;
  const authUserId = req.userId;
  const isAdmin = req.isAdmin;

  if (!isAdmin && Number(userId) !== Number(authUserId)) {
    return res.status(403).json({ error: "Access denied. You are not authorized to view these orders." });
  }

  const ordersSql = "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC";
  const itemsSql = `
    SELECT oi.*, p.name as product_name, p.image as product_image, p.slug as product_slug
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `;

  try {
    const [orders] = await pool.query(ordersSql, [userId]);
    
    // Fetch items for each order
    const ordersWithItems = [];
    for (const order of orders) {
      const [items] = await pool.query(itemsSql, [order.id]);
      const formattedItems = items.map(item => ({
        ...item,
        price: parseFloat(item.price)
      }));
      ordersWithItems.push({
        ...order,
        total_amount: parseFloat(order.total_amount),
        items: formattedItems
      });
    }

    res.json(ordersWithItems);
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ error: err.message });
  }
};

// Retrieve all customer orders (Admin Only)
export const getAllOrders = async (req, res) => {
  const ordersSql = "SELECT * FROM orders ORDER BY id DESC";
  const itemsSql = `
    SELECT oi.*, p.name as product_name, p.image as product_image, p.slug as product_slug
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `;

  try {
    const [orders] = await pool.query(ordersSql);
    const ordersWithItems = [];

    for (const order of orders) {
      const [items] = await pool.query(itemsSql, [order.id]);
      const formattedItems = items.map(item => ({
        ...item,
        price: parseFloat(item.price)
      }));

      ordersWithItems.push({
        ...order,
        total_amount: parseFloat(order.total_amount),
        items: formattedItems
      });
    }

    res.json(ordersWithItems);
  } catch (err) {
    console.error("Error fetching all orders for admin:", err);
    res.status(500).json({ error: err.message });
  }
};

// Update order status (Admin Only)
export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status field is required" });
  }

  try {
    const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, parseInt(id)]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order status updated successfully", id: parseInt(id), status });
  } catch (err) {
    console.error("Error updating order status:", err);
    res.status(500).json({ error: err.message });
  }
};

// Retrieve dashboard statistics metrics (Admin Only)
export const getAdminDashboardStats = async (req, res) => {
  try {
    // Total Revenue (excludes Cancelled orders)
    const [revenueRows] = await pool.query("SELECT SUM(total_amount) as total FROM orders WHERE status != 'Cancelled'");
    const totalRevenue = revenueRows[0].total ? parseFloat(revenueRows[0].total) : 0.0;

    // Total Orders count
    const [orderRows] = await pool.query("SELECT COUNT(*) as count FROM orders");
    const totalOrders = orderRows[0].count;

    // Total Customers (excluding admins)
    const [userRows] = await pool.query("SELECT COUNT(*) as count FROM users WHERE is_admin != 1");
    const totalCustomers = userRows[0].count;

    // Total Products count
    const [productRows] = await pool.query("SELECT COUNT(*) as count FROM products");
    const totalProducts = productRows[0].count;

    // Low stock warning list (stock < 5)
    const [lowStockProducts] = await pool.query(
      "SELECT id, name, stock, price, image FROM products WHERE stock < 5 ORDER BY stock ASC"
    );
    
    const formattedLowStock = lowStockProducts.map(p => ({
      ...p,
      price: parseFloat(p.price)
    }));

    res.json({
      stats: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts
      },
      lowStockProducts: formattedLowStock
    });
  } catch (err) {
    console.error("Error compiling dashboard statistics:", err);
    res.status(500).json({ error: err.message });
  }
};
