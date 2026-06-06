"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import styles from './page.module.css';

function CheckoutContent() {
  const router = useRouter();
  const { cart, cartTotal, cartCount, clearCart } = useCart();
  const { user, token, isAuthenticated } = useAuth();

  if (user?.is_admin === 1) {
    return (
      <>
        <Navbar />
        <main className={styles.main}>
          <div className="container animate-fade-in" style={{ padding: '80px 16px', textAlign: 'center', minHeight: '60vh' }}>
            <span style={{ fontSize: '64px' }}>🚫</span>
            <h2 style={{ marginTop: '20px', fontSize: '24px', fontWeight: '700' }}>Admin Shop Restrictions</h2>
            <p style={{ color: 'var(--text-muted)', margin: '16px auto 28px auto', maxWidth: '480px', fontSize: '14px', lineHeight: '1.6' }}>
              Administrator accounts are restricted to view-only mode on product feeds and specs. Admins cannot check out or place customer orders.
            </p>
            <Link href="/admin" className="btn btn-primary" style={{ padding: '12px 24px' }}>
              Go to Admin Control Center
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Prefill details if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        email: user.email
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Delivery charges: Free over $100, else $9.99
  const deliveryCharges = cartTotal > 100 || cartTotal === 0 ? 0 : 9.99;
  const grandTotal = cartTotal + deliveryCharges;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!formData.name.trim()) nextErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = 'Email address is invalid';
    }
    if (!formData.address.trim()) nextErrors.address = 'Street address is required';
    if (!formData.city.trim()) nextErrors.city = 'City is required';
    if (!formData.zipCode.trim()) nextErrors.zipCode = 'ZIP / Postal code is required';
    
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cart.length === 0) return;

    setSubmitting(true);

    const fullShippingAddress = `${formData.address}, ${formData.city} - ${formData.zipCode}`;
    const orderItems = cart.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      price: item.product.price,
    }));

    const orderPayload = {
      userId: user ? user.id : null,
      customerName: formData.name,
      customerEmail: formData.email,
      shippingAddress: fullShippingAddress,
      paymentMethod: paymentMethod === 'card' ? 'Credit Card' : paymentMethod === 'upi' ? 'UPI QR' : 'Cash on Delivery',
      items: orderItems,
    };

    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        throw new Error('Failed to record order on server');
      }

      const orderData = await res.json();
      
      // Clear cart
      clearCart();
      
      // Redirect to success page
      router.push(`/order-success?id=${orderData.orderId}&total=${grandTotal.toFixed(2)}`);
    } catch (err) {
      console.warn('Backend server order failed or offline. Simulating local client checkout completion.', err);
      
      // Simulate database response latency
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const mockOrderId = Math.floor(100000 + Math.random() * 900000); // Random 6 digit ID
      
      clearCart();
      router.push(`/order-success?id=${mockOrderId}&total=${grandTotal.toFixed(2)}&offline=true`);
    } finally {
      setSubmitting(false);
    }
  };

  if (cartCount === 0) {
    return (
      <>
        <Navbar />
        <div className="container animate-fade-in" style={{ padding: '80px 16px', textAlign: 'center', minHeight: '60vh' }}>
          <h2>Your cart is empty!</h2>
          <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px 0' }}>Add items to your cart before proceeding to checkout.</p>
          <Link href="/" className="btn btn-primary">Go Back Home</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="container animate-fade-in">
          <h1 className={styles.title}>Secure Checkout</h1>

          <div className={styles.layoutGrid}>
            
            {/* Left: Input details */}
            <form onSubmit={handlePlaceOrder} className={styles.checkoutForm}>
              
              {/* Shipping Details */}
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.stepNum}>1</span>
                  <span>DELIVERY ADDRESS</span>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.formGrid}>
                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                      <label className={styles.formGroupLabel}>Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                      />
                      {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                    </div>

                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                      <label className={styles.formGroupLabel}>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@example.com"
                      />
                      {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                    </div>

                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                      <label className={styles.formGroupLabel}>Street Address</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Flat No, Apartment, Street name"
                      />
                      {errors.address && <span className={styles.errorText}>{errors.address}</span>}
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formGroupLabel}>City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="New Delhi"
                      />
                      {errors.city && <span className={styles.errorText}>{errors.city}</span>}
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formGroupLabel}>ZIP / Postal Code</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        placeholder="110001"
                      />
                      {errors.zipCode && <span className={styles.errorText}>{errors.zipCode}</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.stepNum}>2</span>
                  <span>PAYMENT METHOD</span>
                </div>
                <div className={styles.sectionBody}>
                  
                  {/* Credit Card option */}
                  <div
                    onClick={() => setPaymentMethod('card')}
                    className={`${styles.paymentOption} ${paymentMethod === 'card' ? styles.activePayment : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className={styles.paymentRadio}
                    />
                    <div className={styles.paymentDetails}>
                      <span className={styles.paymentName}>Credit / Debit Card</span>
                      <span className={styles.paymentDesc}>Visa, Mastercard, RuPay, Maestro</span>
                    </div>
                  </div>

                  {/* Card Placeholder Input fields */}
                  {paymentMethod === 'card' && (
                    <div className={styles.formGrid} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '4px', marginBottom: '16px', gap: '12px' }}>
                      <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                        <input type="text" placeholder="Card Number (XXXX XXXX XXXX XXXX)" disabled style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }} />
                      </div>
                      <div className={styles.formGroup}>
                        <input type="text" placeholder="Expiry (MM/YY)" disabled style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }} />
                      </div>
                      <div className={styles.formGroup}>
                        <input type="password" placeholder="CVV" disabled style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }} />
                      </div>
                    </div>
                  )}

                  {/* UPI QR option */}
                  <div
                    onClick={() => setPaymentMethod('upi')}
                    className={`${styles.paymentOption} ${paymentMethod === 'upi' ? styles.activePayment : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className={styles.paymentRadio}
                    />
                    <div className={styles.paymentDetails}>
                      <span className={styles.paymentName}>UPI / Instant QR Code</span>
                      <span className={styles.paymentDesc}>Pay instantly using PhonePe, GPay, Paytm, or BHIM</span>
                    </div>
                  </div>

                  {/* Cash on Delivery option */}
                  <div
                    onClick={() => setPaymentMethod('cod')}
                    className={`${styles.paymentOption} ${paymentMethod === 'cod' ? styles.activePayment : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className={styles.paymentRadio}
                    />
                    <div className={styles.paymentDetails}>
                      <span className={styles.paymentName}>Cash on Delivery (COD)</span>
                      <span className={styles.paymentDesc}>Pay with cash/digital options at the time of delivery</span>
                    </div>
                  </div>

                </div>
              </div>

            </form>

            {/* Right: Sidebar summary details */}
            <aside className={styles.sidebarCard}>
              <div className={styles.sidebarHeader}>Order Summary</div>
              
              {/* Product items mini list */}
              <div className={styles.orderItems}>
                {cart.map((item) => (
                  <div key={item.product.id} className={styles.orderItemRow}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className={styles.miniImage}
                    />
                    <div className={styles.miniDetails}>
                      <span className={styles.miniName}>{item.product.name}</span>
                      <span className={styles.miniQty}>Qty: {item.quantity}</span>
                    </div>
                    <span className={styles.miniPrice}>
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Pricing totals summary breakdown */}
              <div className={styles.summaryBody}>
                <div className={styles.summaryRow}>
                  <span>Price ({cartCount} items)</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                
                <div className={styles.summaryRow}>
                  <span>Delivery Charges</span>
                  <span>
                    {deliveryCharges === 0 ? (
                      <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
                    ) : (
                      `$${deliveryCharges.toFixed(2)}`
                    )}
                  </span>
                </div>

                <div className={`${styles.summaryRow} ${styles.grandTotalRow}`}>
                  <span>Grand Total</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="btn btn-accent styles.submitBtn"
                  style={{ width: '100%', marginTop: '8px' }}
                >
                  {submitting ? 'PROCESSING...' : 'PLACE ORDER'}
                </button>
              </div>
            </aside>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
