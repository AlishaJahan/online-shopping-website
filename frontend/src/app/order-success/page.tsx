"use client";

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import styles from './page.module.css';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || 'N/A';
  const totalAmount = searchParams.get('total') || '0.00';
  const isOffline = searchParams.get('offline') === 'true';

  return (
    <div className={styles.successCard}>
      
      {/* Checkmark Icon */}
      <div className={styles.checkmarkWrapper}>
        <span className={styles.checkmark}>✓</span>
      </div>

      <h1 className={styles.title}>Order Placed Successfully!</h1>
      
      <p className={styles.message}>
        Thank you for shopping with us! Your order has been placed and is being processed. 
        A confirmation email will be sent to your inbox shortly.
      </p>

      {/* Order Info Details */}
      <div className={styles.detailsBox}>
        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Order ID</span>
          <span className={styles.detailVal}>#{orderId}</span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Amount Paid</span>
          <span className={styles.detailVal} style={{ color: 'var(--primary)' }}>${totalAmount}</span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Payment Status</span>
          <span className={styles.detailVal} style={{ color: 'var(--success)' }}>
            {isOffline ? 'Authorized (Simulated)' : 'Paid / Confirmed'}
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Estimated Delivery</span>
          <span className={styles.detailVal}>Mon, Jun 8 (Express)</span>
        </div>
      </div>

      {isOffline && (
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', backgroundColor: 'var(--background)', padding: '8px', borderRadius: '4px', width: '100%', textAlign: 'center' }}>
          ℹ Demo Mode: This transaction was processed locally because the backend server is offline.
        </div>
      )}

      {/* Action CTA Buttons */}
      <div className={styles.actionRow}>
        <Link href="/" className="btn btn-primary" style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}>
          Continue Shopping
        </Link>
        <Link href="/" className="btn btn-outline" style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}>
          View Order History
        </Link>
      </div>

    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <Navbar />
      <main className={styles.main}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <SuccessContent />
        </div>
      </main>
      <Footer />
    </Suspense>
  );
}
