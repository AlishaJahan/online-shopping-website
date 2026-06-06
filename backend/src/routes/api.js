import express from 'express';
import { getCategories, getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { createOrder, getOrderById, getUserOrders, getAllOrders, updateOrderStatus, getAdminDashboardStats } from '../controllers/orderController.js';
import { register, login, sendOTP } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/adminAuth.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Product routes
router.get('/categories', getCategories);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

// Order routes
router.post('/orders', requireAuth, createOrder);
router.get('/orders/:id', requireAuth, getOrderById);
router.get('/orders/user/:userId', requireAuth, getUserOrders);

// Auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/send-otp', sendOTP);

// Admin dashboard routes
router.get('/admin/stats', requireAdmin, getAdminDashboardStats);
router.get('/admin/orders', requireAdmin, getAllOrders);
router.put('/admin/orders/:id/status', requireAdmin, updateOrderStatus);

// Admin product management routes
router.post('/products', requireAdmin, createProduct);
router.put('/products/:id', requireAdmin, updateProduct);
router.delete('/products/:id', requireAdmin, deleteProduct);

export default router;
