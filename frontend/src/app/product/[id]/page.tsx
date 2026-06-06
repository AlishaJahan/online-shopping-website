"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import { useCart, Product } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import styles from './page.module.css';

// Client fallback products
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Quantum X Pro Smartphone',
    slug: 'quantum-x-pro-smartphone',
    description: 'Experience futuristic speed with the Quantum X Pro. Features a 6.7" OLED display, 12GB RAM, 256GB storage, and a revolutionary 108MP quad-camera system with NightSight AI.',
    price: 799.99,
    rating: 4.8,
    review_count: 342,
    category_id: 1,
    category_slug: 'electronics',
    category_name: 'Electronics',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
    stock: 15,
    is_featured: 1
  },
  {
    id: 2,
    name: 'Apex ANC Wireless Headphones',
    slug: 'apex-anc-wireless-headphones',
    description: 'Immerse yourself in pure audio bliss. Active Noise Cancellation blocks out the world, while 40mm dynamic drivers deliver punchy bass and crystal-clear highs. Up to 45 hours battery life.',
    price: 199.99,
    rating: 4.6,
    review_count: 189,
    category_id: 1,
    category_slug: 'electronics',
    category_name: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    stock: 25,
    is_featured: 1
  },
  {
    id: 3,
    name: 'AeroBook Ultra Thin Laptop',
    slug: 'aerobook-ultra-thin-laptop',
    description: 'Ultra-thin, ultra-powerful. Packed with the latest Intel i7 processor, 16GB RAM, and a ultra-bright 4K resolution screen. Made from aircraft-grade aluminum. Weighs only 1.1kg.',
    price: 1249.99,
    rating: 4.7,
    review_count: 98,
    category_id: 1,
    category_slug: 'electronics',
    category_name: 'Electronics',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80',
    stock: 8,
    is_featured: 0
  },
  {
    id: 4,
    name: 'Horizon Smart Fitness Watch',
    slug: 'horizon-smart-fitness-watch',
    description: 'Your ultimate health companion. Monitors real-time heart rate, blood oxygen (SpO2), sleep metrics, and has 20+ sports tracking modes. Waterproof with up to 10 days of battery life.',
    price: 89.99,
    rating: 4.3,
    review_count: 512,
    category_id: 1,
    category_slug: 'electronics',
    category_name: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    stock: 40,
    is_featured: 1
  },
  {
    id: 5,
    name: 'Urban Explorer Waterproof Parka',
    slug: 'urban-explorer-waterproof-parka',
    description: 'Stay dry and stylish in any weather. Built with triple-layer windproof and waterproof fabric, features a removable insulated hood and deep utility pockets for convenience.',
    price: 129.99,
    rating: 4.5,
    review_count: 64,
    category_id: 2,
    category_slug: 'fashion',
    category_name: 'Fashion',
    image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&auto=format&fit=crop&q=80',
    stock: 12,
    is_featured: 1
  },
  {
    id: 6,
    name: 'Retro Leather Street Sneakers',
    slug: 'retro-leather-street-sneakers',
    description: 'A classic silhouette reimagined. Premium full-grain leather outer with a cushioned foam midsole for all-day comfort. Retro aesthetic that goes perfectly with jeans or shorts.',
    price: 85.00,
    rating: 4.4,
    review_count: 128,
    category_id: 2,
    category_slug: 'fashion',
    category_name: 'Fashion',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
    stock: 30,
    is_featured: 1
  },
  {
    id: 9,
    name: 'Barista Grind Espresso Machine',
    slug: 'barista-grind-espresso-machine',
    description: 'Bring the cafe experience home. Features a built-in conical burr grinder, digital temperature control (PID) for precise extraction, and a powerful steam wand for microfoam latte art.',
    price: 549.99,
    rating: 4.9,
    review_count: 87,
    category_id: 3,
    category_slug: 'home-living',
    category_name: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1518057111178-44a106bad636?w=600&auto=format&fit=crop&q=80',
    stock: 5,
    is_featured: 1
  },
  {
    id: 13,
    name: 'Mind Over Matter: Productivity Redefined',
    slug: 'mind-over-matter-productivity',
    description: 'Learn how to unlock peak performance, beat chronic procrastination, and build habits that stick using neuroscience and behavioral psychology. Written by Dr. Sarah Hughes.',
    price: 18.95,
    rating: 4.8,
    review_count: 1205,
    category_id: 4,
    category_slug: 'books',
    category_name: 'Books',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80',
    stock: 75,
    is_featured: 1
  },
  {
    id: 15,
    name: 'Hex Cast-Iron Adjust Dumbbell Set',
    slug: 'hex-cast-iron-adjust-dumbbell-set',
    description: 'Durable hex-shaped cast iron dumbbells that won\'t roll. Features contoured, chrome-plated knurled handles for a secure grip. A total weight of 20kg (10kg x 2). Perfect for home workouts.',
    price: 74.99,
    rating: 4.7,
    review_count: 198,
    category_id: 5,
    category_slug: 'sports-fitness',
    category_name: 'Sports & Fitness',
    image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&auto=format&fit=crop&q=80',
    stock: 15,
    is_featured: 1
  }
];

function ProductDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const { cart, addToCart, updateQuantity } = useCart();
  const { user } = useAuth();
  
  const id = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const cartItem = product ? cart.find((item) => Number(item.product.id) === Number(product.id)) : null;
  const isInCart = !!cartItem;
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/products/${id}`);
        if (!res.ok) throw new Error('Product not found in DB');
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.warn('Could not fetch from backend. Searching fallback products list.', err);
        const localProduct = FALLBACK_PRODUCTS.find(
          p => p.id.toString() === id || p.slug === id
        );
        if (localProduct) {
          setProduct(localProduct);
        } else {
          setProduct(null);
        }
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleQtyChange = (val: number) => {
    if (!product) return;
    const newQty = Math.max(0, Math.min(val, product.stock));
    if (isInCart) {
      updateQuantity(product.id, newQty);
    } else {
      setQuantity(Math.max(1, newQty));
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (isInCart) {
      router.push('/cart');
    } else {
      addToCart(product, quantity);
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 3000);
    }
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!isInCart) {
      addToCart(product, quantity);
    }
    router.push('/checkout');
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', padding: '120px 0', minHeight: '60vh', alignItems: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <style jsx>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ padding: '80px 16px', textAlign: 'center', minHeight: '60vh' }}>
          <h2>Product Not Found</h2>
          <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px 0' }}>The product you are looking for does not exist or has been removed.</p>
          <Link href="/" className="btn btn-primary">Go Back Home</Link>
        </div>
        <Footer />
      </>
    );
  }

  // Calculate pricing values
  const originalPrice = (product.price * 1.25).toFixed(2);
  const discountPercent = 20;

  // Custom technical specs mock based on category
  const specifications = [
    { key: 'Model Name', val: product.name },
    { key: 'Category', val: product.category_name || 'General' },
    { key: 'Availability', val: product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock' },
    { key: 'Rating', val: `${product.rating} / 5` },
    { key: 'Warranty', val: '1 Year Domestic Brand Warranty' }
  ];

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="container animate-fade-in">
          
          {/* Breadcrumbs */}
          <div className={styles.breadcrumb}>
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href={`/?category=${product.category_slug || ''}`}>{product.category_name || 'Products'}</Link>
            <span>/</span>
            <span style={{ color: 'var(--text-main)' }}>{product.name}</span>
          </div>

          {/* Product Box Grid */}
          <div className={styles.grid}>
            
            {/* Image & Buttons (Left) */}
            <div className={styles.imageSection}>
              <div className={styles.mainImageWrapper}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  className={styles.mainImage}
                />
              </div>

              {product.stock > 0 ? (
                user?.is_admin === 1 ? (
                  <button className="btn" disabled style={{ width: '100%', height: '52px', border: '1px dashed var(--border-color)', backgroundColor: 'var(--card-bg)', color: 'var(--text-muted)', cursor: 'not-allowed', fontWeight: '700' }}>
                    ADMIN VIEW ONLY
                  </button>
                ) : (
                  <div className={styles.actionButtons}>
                    <button 
                      onClick={handleAddToCart} 
                      className="btn" 
                      style={isInCart ? {
                        backgroundColor: 'var(--secondary)', 
                        color: '#212121', 
                        height: '52px',
                        fontWeight: '700'
                      } : {
                        border: '2px solid var(--primary)', 
                        backgroundColor: 'transparent',
                        color: 'var(--primary)', 
                        height: '52px',
                        fontWeight: '700'
                      }}
                    >
                      {isInCart ? (
                        <>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '6px' }}>
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                          </svg>
                          GO TO CART
                        </>
                      ) : (
                        <>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '6px' }}>
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                          </svg>
                          ADD TO CART
                        </>
                      )}
                    </button>
                    <button onClick={handleBuyNow} className="btn btn-secondary" style={{ backgroundColor: 'var(--secondary)', color: '#212121', height: '52px' }}>
                      ⚡ BUY NOW
                    </button>
                  </div>
                )
              ) : (
                <button className="btn" disabled style={{ width: '100%', height: '52px', backgroundColor: '#e2e8f0', color: '#94a3b8', cursor: 'not-allowed' }}>
                  OUT OF STOCK
                </button>
              )}

              {/* Cart Notification Message */}
              {addedNotice && (
                <div style={{ backgroundColor: '#e8f5e9', border: '1px solid #c8e6c9', color: '#2e7d32', padding: '12px', borderRadius: '4px', fontSize: '13px', fontWeight: 600, textAlign: 'center' }}>
                  ✓ Product successfully added to shopping cart!
                </div>
              )}
            </div>

            {/* Content & Details (Right) */}
            <div className={styles.infoSection}>
              <h1 className={styles.title}>{product.name}</h1>
              
              <div className={styles.ratingRow}>
                <span className="rating-badge" style={{ fontSize: '14px', padding: '4px 8px' }}>
                  {product.rating} ★
                </span>
                <span className={styles.reviewsText}>
                  {product.review_count} Ratings & Reviews
                </span>
              </div>

              <div className={styles.priceRow}>
                <span className={styles.price}>
                  ${Number(product.price).toFixed(2)}
                </span>
                <span className={styles.originalPrice}>
                  ${originalPrice}
                </span>
                <span className={styles.discount}>
                  {discountPercent}% OFF
                </span>
              </div>

              {/* Stock Tag */}
              {product.stock > 5 ? (
                <span className={`${styles.stockStatus} ${styles.inStock}`}>In Stock</span>
              ) : product.stock > 0 ? (
                <span className={`${styles.stockStatus} ${styles.lowStock}`}>Only {product.stock} items left in stock</span>
              ) : (
                <span className={`${styles.stockStatus} ${styles.outOfStock}`}>Out of Stock</span>
              )}

              {/* Quantity Selector */}
              {product.stock > 0 && user?.is_admin !== 1 && isInCart && (
                <div className={styles.qtySelector}>
                  <span className={styles.qtyLabel}>Quantity:</span>
                  <div className={styles.qtyControls}>
                    <button onClick={() => handleQtyChange((isInCart ? quantityInCart : quantity) - 1)} className={styles.qtyBtn}>-</button>
                    <input
                      type="number"
                      value={isInCart ? quantityInCart : quantity}
                      onChange={(e) => handleQtyChange(parseInt(e.target.value) || (isInCart ? 0 : 1))}
                      className={styles.qtyInput}
                    />
                    <button onClick={() => handleQtyChange((isInCart ? quantityInCart : quantity) + 1)} className={styles.qtyBtn}>+</button>
                  </div>
                </div>
              )}

              {/* Description */}
              <div className={styles.descriptionBox}>
                <span className={styles.descriptionTitle}>Product Description</span>
                <p>{product.description}</p>
              </div>

              {/* Specifications Table */}
              <div style={{ marginTop: '16px' }}>
                <span className={styles.descriptionTitle}>Specifications</span>
                <table className={styles.specTable}>
                  <tbody>
                    {specifications.map((spec) => (
                      <tr key={spec.key} className={styles.specRow}>
                        <th className={styles.specKey}>{spec.key}</th>
                        <td className={styles.specVal}>{spec.val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Customer Reviews Section */}
          <div className={styles.reviewsSection}>
            <h2 className={styles.descriptionTitle} style={{ fontSize: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Customer Reviews ({product.review_count})
            </h2>
            
            <div className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <span className="rating-badge">5 ★</span>
                <span className={styles.reviewerName}>Aarav Sharma</span>
                <span className={styles.reviewDate}>2 days ago</span>
              </div>
              <p className={styles.reviewComment}>
                Absolutely amazing product! The build quality exceeds expectations, and it functions perfectly. Worth every single penny. Express shipping was also extremely fast!
              </p>
            </div>

            <div className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <span className="rating-badge">4 ★</span>
                <span className={styles.reviewerName}>Ananya Sen</span>
                <span className={styles.reviewDate}>1 week ago</span>
              </div>
              <p className={styles.reviewComment}>
                Very happy with this purchase. Design is premium and functions well. Docked one star because the packaging was a bit damaged, but the product inside was perfectly safe.
              </p>
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '120px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <ProductDetailsContent />
    </Suspense>
  );
}
