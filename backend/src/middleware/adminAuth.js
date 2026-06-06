import pool from '../db/database.js';

export const requireAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Access denied. No authentication token provided." });
  }

  const token = authHeader.split(' ')[1];
  
  // Custom token scheme: token_usr_${userId}_${random}
  const parts = token.split('_');
  if (parts.length < 3 || parts[0] !== 'token' || parts[1] !== 'usr') {
    return res.status(401).json({ error: "Access denied. Invalid authentication token format." });
  }

  const userId = parseInt(parts[2]);
  if (isNaN(userId)) {
    return res.status(401).json({ error: "Access denied. Invalid user ID in token." });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    const [users] = await connection.query("SELECT is_admin FROM users WHERE id = ?", [userId]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    if (users[0].is_admin !== 1) {
      return res.status(403).json({ error: "Access denied. Administrator privileges required." });
    }

    // Pass authenticated user context down the line
    req.userId = userId;
    next();
  } catch (error) {
    console.error("Admin Auth Middleware Error:", error);
    return res.status(500).json({ error: "Internal server authorization error: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};
