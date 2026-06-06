"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart, Product } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, addToCart, updateQuantity } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const cartItem = cart.find((item) => Number(item.product.id) === Number(product.id));
  const isInCart = !!cartItem;
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  // Mock original price and discount calculations
  const originalPrice = (product.price * 1.25).toFixed(2);
  const discountPercent = 20;

  const handleCartAction = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the product page
    e.stopPropagation();
    if (isInCart) {
      router.push('/cart');
    } else {
      addToCart(product);
    }
  };

  return (
    <div className={styles.card}>
      {product.is_featured === 1 && (
        <span className={styles.badge}>Featured</span>
      )}
      
      <Link href={`/product/${product.slug}`} className={styles.imageWrapper}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className={styles.productImage}
          loading="lazy"
        />
      </Link>

      <div className={styles.content}>
        <Link href={`/product/${product.slug}`}>
          <h3 className={styles.title} title={product.name}>
            {product.name}
          </h3>
        </Link>

        <div className={styles.ratingRow}>
          <span className="rating-badge">
            {product.rating} ★
          </span>
          <span className={styles.reviewsCount}>
            ({product.review_count})
          </span>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.currentPrice}>
            ${Number(product.price).toFixed(2)}
          </span>
          <span className={styles.originalPrice}>
            ${originalPrice}
          </span>
          <span className={styles.discount}>
            {discountPercent}% OFF
          </span>
        </div>

        <div className={styles.actionRow}>
          {user?.is_admin === 1 ? (
            <button className={styles.adminViewBtn} disabled>
              Admin View Only
            </button>
          ) : isInCart ? (
            <div className={styles.cartQtySelector}>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  updateQuantity(product.id, quantityInCart - 1);
                }} 
                className={styles.qtyBtn}
              >
                -
              </button>
              <span className={styles.qtyVal}>{quantityInCart}</span>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  updateQuantity(product.id, quantityInCart + 1);
                }} 
                className={styles.qtyBtn}
                disabled={quantityInCart >= product.stock}
              >
                +
              </button>
            </div>
          ) : (
            <button 
              onClick={handleCartAction} 
              className={styles.addToCartBtn}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default ProductCard;
