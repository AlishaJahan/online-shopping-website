"use client";

import React, { Suspense } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import styles from './page.module.css';

function CartContent() {
  const { cart, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();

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

  // Price Breakdown Calculations
  const totalOriginalPrice = cart.reduce((sum, item) => sum + (item.product.price * 1.25 * item.quantity), 0);
  const totalDiscount = totalOriginalPrice - cartTotal;
  
  // Delivery charges: Free over $100, else $9.99
  const deliveryCharges = cartTotal > 100 || cartTotal === 0 ? 0 : 9.99;
  const grandTotal = cartTotal + deliveryCharges;

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="container animate-fade-in">
          
          <h1 className={styles.title}>Shopping Cart ({cartCount} Items)</h1>

          {cart.length > 0 ? (
            <div className={styles.layoutGrid}>
              
              {/* Left: Cart Items List */}
              <div className={styles.cartList}>
                <div className={styles.cartHeader}>
                  My Cart ({cart.length})
                </div>

                {cart.map((item) => {
                  const itemOrigPrice = (item.product.price * 1.25 * item.quantity).toFixed(2);
                  const itemDiscount = 20;

                  return (
                    <div key={item.product.id} className={styles.cartItem}>
                      
                      {/* Image */}
                      <Link href={`/product/${item.product.slug}`} className={styles.itemImageWrapper}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className={styles.itemImage}
                        />
                      </Link>

                      {/* Details */}
                      <div className={styles.itemDetails}>
                        <Link href={`/product/${item.product.slug}`}>
                          <h3 className={styles.itemName}>{item.product.name}</h3>
                        </Link>
                        
                        <span className={styles.itemMeta}>
                          Seller: ShopKart Retail
                        </span>

                        <div className={styles.priceRow}>
                          <span className={styles.itemPrice}>
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                          <span className={styles.originalPrice}>
                            ${itemOrigPrice}
                          </span>
                          <span className={styles.discount}>
                            {itemDiscount}% OFF
                          </span>
                        </div>

                        {/* Actions: Quantity & Delete */}
                        <div className={styles.itemActions}>
                          <div className={styles.qtyControls}>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className={styles.qtyBtn}
                            >
                              -
                            </button>
                            <input
                              type="text"
                              value={item.quantity}
                              readOnly
                              className={styles.qtyVal}
                            />
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className={styles.qtyBtn}
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className={styles.removeBtn}
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>

                      {/* Delivery estimation */}
                      <div style={{ fontSize: '13px', width: '180px', textAlign: 'right', flexShrink: 0 }} className={styles.itemMeta}>
                        Delivery by Mon, Jun 8 | <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Right: Price Details Sidebar */}
              <div className={styles.summaryCard}>
                <div className={styles.summaryHeader}>Price Details</div>
                
                <div className={styles.summaryBody}>
                  <div className={styles.summaryRow}>
                    <span>Price ({cartCount} items)</span>
                    <span>${totalOriginalPrice.toFixed(2)}</span>
                  </div>

                  <div className={styles.summaryRow}>
                    <span>Discount</span>
                    <span style={{ color: 'var(--success)' }}>-${totalDiscount.toFixed(2)}</span>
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

                  <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                    <span>Total Amount</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>

                  {totalDiscount > 0 && (
                    <div className={styles.savingsNotice}>
                      ✓ You will save ${totalDiscount.toFixed(2)} on this order
                    </div>
                  )}

                  <Link href="/checkout" className="btn btn-accent styles.checkoutBtn" style={{ textAlign: 'center', width: '100%' }}>
                    SECURE CHECKOUT
                  </Link>
                </div>
              </div>

            </div>
          ) : (
            /* Empty Cart View */
            <div className={styles.emptyCart}>
              <span className={styles.emptyIcon}>🛒</span>
              <h2 className={styles.emptyTitle}>Your cart is empty!</h2>
              <p className={styles.emptyDesc}>Add items to it now to explore exclusive deals and express home delivery.</p>
              <Link href="/" className="btn btn-primary">
                Shop Now
              </Link>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
}

export default function CartPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <CartContent />
    </Suspense>
  );
}
