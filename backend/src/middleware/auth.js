import pool from '../db/database.js';

export const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Access denied. No authentication token provided." });
  }

  const token = authHeader.split(' ')[1];
  
  // Support offline mock tokens during local/offline testing
  if (token.startsWith('mock_token_offline_usr_')) {
    const parts = token.split('_');
    const userId = parseInt(parts[4]);
    req.userId = isNaN(userId) ? 999 : userId;
    req.isAdmin = false;
    return next();
  }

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
      return res.status(401).json({ error: "Access denied. User session expired or user not found." });
    }

    // Pass authenticated user context down the line
    req.userId = userId;
    req.isAdmin = users[0].is_admin === 1;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(500).json({ error: "Internal server authorization error: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};
