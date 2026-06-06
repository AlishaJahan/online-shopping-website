"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import styles from './page.module.css';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  rating: number;
  review_count: number;
  category_id: number;
  image: string;
  stock: number;
  is_featured: number;
  category_name?: string;
}

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  product_name: string;
  product_image: string;
}

interface Order {
  id: number;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  payment_method: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, token, isAuthenticated } = useAuth();

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders'>('overview');

  // Backend States
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, totalProducts: 0 });
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // UI States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Inputs
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formStock, setFormStock] = useState('10');
  const [formFeatured, setFormFeatured] = useState(false);

  // Route protection
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('shopkart_user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.is_admin !== 1) {
          router.replace('/');
        }
      } else {
        router.replace('/login');
      }
    };

    if (user && user.is_admin !== 1) {
      router.replace('/');
    } else if (!user) {
      const timer = setTimeout(checkAuth, 600);
      return () => clearTimeout(timer);
    }
  }, [user, router]);

  // Load backend data
  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const headers = { 'Authorization': `Bearer ${token}` };

        // Fetch categories (needed for product creation dropdown)
        const catRes = await fetch('http://localhost:5000/api/categories');
        const catData = await catRes.json();
        if (catRes.ok) setCategories(catData);

        // Fetch Overview stats
        const statsRes = await fetch('http://localhost:5000/api/admin/stats', { headers });
        const statsData = await statsRes.json();
        if (statsRes.ok) {
          setStats(statsData.stats);
          setLowStockProducts(statsData.lowStockProducts);
        }

        // Fetch all Products
        const prodRes = await fetch('http://localhost:5000/api/products');
        const prodData = await prodRes.json();
        if (prodRes.ok) setProducts(prodData);

        // Fetch all Orders
        const ordRes = await fetch('http://localhost:5000/api/admin/orders', { headers });
        const ordData = await ordRes.json();
        if (ordRes.ok) setOrders(ordData);

      } catch (err) {
        console.error(err);
        setError('Failed to fetch admin dashboard details from backend.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token, activeTab]);

  // Display toast alerts temporarily
  const showToast = (message: string, isError = false) => {
    if (isError) {
      setError(message);
      setTimeout(() => setError(''), 4000);
    } else {
      setSuccess(message);
      setTimeout(() => setSuccess(''), 4000);
    }
  };

  // Helper to sync local database updates across states
  const refreshStats = async () => {
    if (!token) return;
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const statsRes = await fetch('http://localhost:5000/api/admin/stats', { headers });
      const statsData = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsData.stats);
        setLowStockProducts(statsData.lowStockProducts);
      }
    } catch (err) {
      console.error("Refresh Stats Error:", err);
    }
  };

  // Product actions handler
  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormCategoryId('');
    setFormImage('');
    setFormStock('10');
    setFormFeatured(false);
  };

  const handleOpenAddModal = () => {
    resetForm();
    if (categories.length > 0) setFormCategoryId(categories[0].id.toString());
    setShowAddModal(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormDescription(p.description || '');
    setFormPrice(p.price.toString());
    setFormCategoryId(p.category_id.toString());
    setFormImage(p.image || '');
    setFormStock(p.stock.toString());
    setFormFeatured(p.is_featured === 1);
    setShowEditModal(true);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice.trim() || !formCategoryId) {
      showToast('Please fill in Name, Price and Category', true);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
          category_id: parseInt(formCategoryId),
          image: formImage,
          stock: parseInt(formStock),
          is_featured: formFeatured ? 1 : 0
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.error || 'Failed to create product', true);
        return;
      }

      // Add to local state
      setProducts([data.product, ...products]);
      setShowAddModal(false);
      resetForm();
      showToast('Product added successfully!');
      refreshStats();

    } catch (err) {
      console.error(err);
      showToast('Something went wrong. Could not add product.', true);
    }
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (!formName.trim() || !formPrice.trim() || !formCategoryId) {
      showToast('Please fill in Name, Price and Category', true);
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
          category_id: parseInt(formCategoryId),
          image: formImage,
          stock: parseInt(formStock),
          is_featured: formFeatured ? 1 : 0
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.error || 'Failed to update product', true);
        return;
      }

      // Update in local state
      setProducts(products.map(p => p.id === editingProduct.id ? { ...p, ...data.product } : p));
      setShowEditModal(false);
      setEditingProduct(null);
      resetForm();
      showToast('Product details updated successfully!');
      refreshStats();

    } catch (err) {
      console.error(err);
      showToast('Something went wrong. Could not update product.', true);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.error || 'Failed to delete product', true);
        return;
      }

      // Remove from state
      setProducts(products.filter(p => p.id !== id));
      showToast('Product deleted successfully');
      refreshStats();

    } catch (err) {
      console.error(err);
      showToast('Something went wrong. Could not delete product.', true);
    }
  };

  // Order status update handler
  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.error || 'Failed to update order status', true);
        return;
      }

      // Update in local state
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      showToast(`Order status updated to "${newStatus}"`);
      refreshStats();

    } catch (err) {
      console.error(err);
      showToast('Something went wrong. Could not change order status.', true);
    }
  };

  // Filtering products list
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.category_name && p.category_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (!isAuthenticated || (user && user.is_admin !== 1)) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: 'var(--text-muted)' }}>Checking admin verification...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      
      <main className={styles.main}>
        <div className="container">
          
          {/* Header Dashboard section */}
          <div className={styles.adminHeader}>
            <div>
              <h1 className={styles.adminTitle}>Admin Control Center</h1>
              <p className={styles.adminSubtitle}>Manage products, monitor inventory levels, and process orders.</p>
            </div>
            <div className={styles.adminProfileTag}>
              💼 Logged in as: <strong>{user?.name}</strong>
            </div>
          </div>

          {/* Feedback alerts */}
          {error && <div className={styles.alertError}>{error}</div>}
          {success && <div className={styles.alertSuccess}>{success}</div>}

          {/* Tabs navigation */}
          <div className={styles.tabsContainer}>
            <button 
              className={`${styles.tabLink} ${activeTab === 'overview' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview Stats
            </button>
            <button 
              className={`${styles.tabLink} ${activeTab === 'products' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('products')}
            >
              🛍️ Manage Catalog
            </button>
            <button 
              className={`${styles.tabLink} ${activeTab === 'orders' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              📦 Order Shipments
            </button>
          </div>

          {loading ? (
            <div className={styles.loadingSpinner}>
              <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: 'auto' }}></div>
              <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Fetching live metrics...</p>
            </div>
          ) : (
            <>
              {/* 1. Overview Tab view */}
              {activeTab === 'overview' && (
                <div className={styles.tabContent}>
                  
                  {/* Grid cards */}
                  <div className={styles.metricsGrid}>
                    <div className={styles.metricCard}>
                      <span className={styles.metricIcon}>💵</span>
                      <div>
                        <div className={styles.metricLabel}>Total Revenue</div>
                        <div className={styles.metricValue}>${stats.totalRevenue.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className={styles.metricCard}>
                      <span className={styles.metricIcon}>📦</span>
                      <div>
                        <div className={styles.metricLabel}>Total Orders</div>
                        <div className={styles.metricValue}>{stats.totalOrders}</div>
                      </div>
                    </div>
                    <div className={styles.metricCard}>
                      <span className={styles.metricIcon}>🛍️</span>
                      <div>
                        <div className={styles.metricLabel}>Products Listed</div>
                        <div className={styles.metricValue}>{stats.totalProducts}</div>
                      </div>
                    </div>
                    <div className={styles.metricCard}>
                      <span className={styles.metricIcon}>👥</span>
                      <div>
                        <div className={styles.metricLabel}>Active Customers</div>
                        <div className={styles.metricValue}>{stats.totalCustomers}</div>
                      </div>
                    </div>
                  </div>

                  {/* Low stock table section */}
                  <div className={styles.tablePanel}>
                    <h2 className={styles.panelTitle}>⚠️ Low Stock Warnings (Inventory Threshold &lt; 5)</h2>
                    {lowStockProducts.length === 0 ? (
                      <div className={styles.emptyNotice}>
                        🎉 Awesome! All product inventory stock levels are healthy.
                      </div>
                    ) : (
                      <div className={styles.tableResponsive}>
                        <table className={styles.table}>
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Category</th>
                              <th>Current Stock</th>
                              <th>Price</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {lowStockProducts.map(p => (
                              <tr key={p.id} className={styles.lowStockRow}>
                                <td className={styles.productCell}>
                                  <img src={p.image} alt={p.name} className={styles.thumbnail} />
                                  <span>{p.name}</span>
                                </td>
                                <td>{p.category_name || 'Category'}</td>
                                <td>
                                  <span className={styles.stockAlertBadge}>{p.stock} units left</span>
                                </td>
                                <td>${p.price.toFixed(2)}</td>
                                <td>
                                  <button onClick={() => { setActiveTab('products'); handleOpenEditModal(p); }} className={styles.btnSmall}>
                                    Restock
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. Products Tab view */}
              {activeTab === 'products' && (
                <div className={styles.tabContent}>
                  
                  <div className={styles.tableHeaderControls}>
                    <div className={styles.searchBox}>
                      🔍
                      <input 
                        type="text" 
                        placeholder="Search product name or category..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <button onClick={handleOpenAddModal} className="btn btn-primary">
                      ➕ Add New Product
                    </button>
                  </div>

                  <div className={styles.tablePanel}>
                    <div className={styles.tableResponsive}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Product ID</th>
                            <th>Item Details</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Featured</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                                No products matched your query.
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map(p => (
                              <tr key={p.id}>
                                <td>#{p.id}</td>
                                <td className={styles.productCell}>
                                  <img src={p.image} alt={p.name} className={styles.thumbnail} />
                                  <div className={styles.productNameGroup}>
                                    <strong>{p.name}</strong>
                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.slug}</span>
                                  </div>
                                </td>
                                <td>{p.category_name || 'Category'}</td>
                                <td>${p.price.toFixed(2)}</td>
                                <td>
                                  <span className={p.stock < 5 ? styles.stockWarningText : ''}>
                                    {p.stock} units
                                  </span>
                                </td>
                                <td>{p.is_featured === 1 ? '🌟 Yes' : 'No'}</td>
                                <td>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => handleOpenEditModal(p)} className={`${styles.btnSmall} ${styles.btnEdit}`}>
                                      Edit
                                    </button>
                                    <button onClick={() => handleDeleteProduct(p.id)} className={`${styles.btnSmall} ${styles.btnDelete}`}>
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Orders Tab view */}
              {activeTab === 'orders' && (
                <div className={styles.tabContent}>
                  <div className={styles.tablePanel}>
                    <h2 className={styles.panelTitle}>📦 Customer Orders History</h2>
                    {orders.length === 0 ? (
                      <div className={styles.emptyNotice}>
                        No orders have been submitted yet.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {orders.map(order => (
                          <div key={order.id} className={styles.orderCard}>
                            
                            {/* Card header */}
                            <div className={styles.orderCardHeader}>
                              <div>
                                <span>Order <strong>#{order.id}</strong></span>
                                <span className={styles.orderCardDate}>
                                  🕒 {new Date(order.created_at).toLocaleDateString()} {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              
                              {/* Status update controller */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className={styles.statusLabel}>Shipment Status:</span>
                                <select 
                                  value={order.status} 
                                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                  className={`${styles.statusSelect} ${
                                    order.status === 'Delivered' ? styles.statusSelectDelivered :
                                    order.status === 'Shipped' ? styles.statusSelectShipped :
                                    order.status === 'Cancelled' ? styles.statusSelectCancelled : styles.statusSelectPending
                                  }`}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </div>
                            </div>

                            {/* Card content */}
                            <div className={styles.orderCardBody}>
                              
                              {/* Delivery Details */}
                              <div className={styles.orderDeliveryBlock}>
                                <strong>Customer Details:</strong>
                                <div>Name: {order.customer_name}</div>
                                <div>Email: <span style={{ textDecoration: 'underline' }}>{order.customer_email}</span></div>
                                <div style={{ marginTop: '8px' }}><strong>Shipping Address:</strong></div>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                                  {order.shipping_address}
                                </div>
                                <div style={{ marginTop: '8px' }}>Payment Method: <strong>{order.payment_method.toUpperCase()}</strong></div>
                              </div>

                              {/* Items list */}
                              <div className={styles.orderItemsBlock}>
                                <strong>Order Items:</strong>
                                <div className={styles.orderItemsGrid}>
                                  {order.items.map(item => (
                                    <div key={item.id} className={styles.orderItemRow}>
                                      <img src={item.product_image} alt={item.product_name} className={styles.orderItemThumbnail} />
                                      <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '13px', fontWeight: '600' }}>{item.product_name}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                          Qty: {item.quantity} x ${item.price.toFixed(2)}
                                        </div>
                                      </div>
                                      <div style={{ fontWeight: '600', fontSize: '13px' }}>
                                        ${(item.quantity * item.price).toFixed(2)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <div className={styles.orderTotalRow}>
                                  <span>Grand Total:</span>
                                  <span className={styles.orderTotalValue}>${order.total_amount.toFixed(2)}</span>
                                </div>
                              </div>

                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Form Modal: Add Product */}
          {showAddModal && (
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <h2>➕ Add New Catalog Product</h2>
                  <button onClick={() => setShowAddModal(false)} className={styles.modalCloseBtn}>&times;</button>
                </div>
                <form onSubmit={handleAddProduct} className={styles.modalForm}>
                  
                  <div className={styles.formGroup}>
                    <label>Product Name</label>
                    <input 
                      type="text" 
                      value={formName} 
                      onChange={(e) => setFormName(e.target.value)} 
                      placeholder="e.g. Apex Wireless Pro Mouse"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Description</label>
                    <textarea 
                      value={formDescription} 
                      onChange={(e) => setFormDescription(e.target.value)} 
                      placeholder="Enter detailed product description details..."
                      rows={3}
                    />
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Price ($ USD)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={formPrice} 
                        onChange={(e) => setFormPrice(e.target.value)} 
                        placeholder="89.99"
                        required
                      />
                    </div>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Inventory Stock (Units)</label>
                      <input 
                        type="number" 
                        value={formStock} 
                        onChange={(e) => setFormStock(e.target.value)} 
                        placeholder="10"
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Category</label>
                      <select value={formCategoryId} onChange={(e) => setFormCategoryId(e.target.value)} required>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup} style={{ flex: 1, display: 'flex', alignItems: 'center', marginTop: '20px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                        <input 
                          type="checkbox" 
                          checked={formFeatured} 
                          onChange={(e) => setFormFeatured(e.target.checked)} 
                        />
                        <span>Feature on Homepage grid</span>
                      </label>
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Image URL</label>
                    <input 
                      type="text" 
                      value={formImage} 
                      onChange={(e) => setFormImage(e.target.value)} 
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>

                  <div className={styles.modalActions}>
                    <button type="button" onClick={() => setShowAddModal(false)} className={styles.btnCancel}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Create Product</button>
                  </div>

                </form>
              </div>
            </div>
          )}

          {/* Form Modal: Edit Product */}
          {showEditModal && editingProduct && (
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <h2>✏️ Edit Product Details</h2>
                  <button onClick={() => { setShowEditModal(false); setEditingProduct(null); }} className={styles.modalCloseBtn}>&times;</button>
                </div>
                <form onSubmit={handleEditProduct} className={styles.modalForm}>
                  
                  <div className={styles.formGroup}>
                    <label>Product Name</label>
                    <input 
                      type="text" 
                      value={formName} 
                      onChange={(e) => setFormName(e.target.value)} 
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Description</label>
                    <textarea 
                      value={formDescription} 
                      onChange={(e) => setFormDescription(e.target.value)} 
                      rows={3}
                    />
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Price ($ USD)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={formPrice} 
                        onChange={(e) => setFormPrice(e.target.value)} 
                        required
                      />
                    </div>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Inventory Stock (Units)</label>
                      <input 
                        type="number" 
                        value={formStock} 
                        onChange={(e) => setFormStock(e.target.value)} 
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formGroup} style={{ flex: 1 }}>
                      <label>Category</label>
                      <select value={formCategoryId} onChange={(e) => setFormCategoryId(e.target.value)} required>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup} style={{ flex: 1, display: 'flex', alignItems: 'center', marginTop: '20px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                        <input 
                          type="checkbox" 
                          checked={formFeatured} 
                          onChange={(e) => setFormFeatured(e.target.checked)} 
                        />
                        <span>Feature on Homepage grid</span>
                      </label>
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Image URL</label>
                    <input 
                      type="text" 
                      value={formImage} 
                      onChange={(e) => setFormImage(e.target.value)} 
                    />
                  </div>

                  <div className={styles.modalActions}>
                    <button type="button" onClick={() => { setShowEditModal(false); setEditingProduct(null); }} className={styles.btnCancel}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Save Changes</button>
                  </div>

                </form>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}
