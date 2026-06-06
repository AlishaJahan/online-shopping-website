"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import PromoCarousel from '../components/PromoCarousel';
import { Product } from '../context/CartContext';
import styles from './page.module.css';

// Rich fallback products in case backend is offline
const FALLBACK_CATEGORIES = [
  { name: 'All', slug: '', icon: '🛍️' },
  { name: 'Electronics', slug: 'electronics', icon: '💻' },
  { name: 'Fashion', slug: 'fashion', icon: '👕' },
  { name: 'Home & Living', slug: 'home-living', icon: '🏠' },
  { name: 'Books', slug: 'books', icon: '📚' },
  { name: 'Sports & Fitness', slug: 'sports-fitness', icon: '🏃‍♂️' }
];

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
    description: 'Immerse yourself in pure audio bliss. Active Noise Cancellation blocks out the world, while 40mm dynamic drivers deliver punchy bass and crystal-clear highs.',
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
    description: 'Ultra-thin, ultra-powerful. Packed with the latest Intel i7 processor, 16GB RAM, and a ultra-bright 4K resolution screen. Weighs only 1.1kg.',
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
    description: 'Your ultimate health companion. Monitors real-time heart rate, blood oxygen (SpO2), sleep metrics, and has 20+ sports tracking modes.',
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
    description: 'Stay dry and stylish in any weather. Built with triple-layer windproof and waterproof fabric, features a removable insulated hood and deep utility pockets.',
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
    description: 'A classic silhouette reimagined. Premium full-grain leather outer with a cushioned foam midsole for all-day comfort. Retro aesthetic that goes perfectly with jeans.',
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
    description: 'Bring the cafe experience home. Features a built-in conical burr grinder, digital temperature control (PID) for precise extraction, and a powerful steam wand.',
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
    description: 'Learn how to unlock peak performance, beat chronic procrastination, and build habits that stick using neuroscience and behavioral psychology.',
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
    description: 'Durable hex-shaped cast iron dumbbells that won\'t roll. Features contoured, chrome-plated knurled handles for a secure grip. A total weight of 20kg (10kg x 2).',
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

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const searchVal = searchParams.get('search') || '';
  const categoryVal = searchParams.get('category') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ name: string; slug: string; icon: string }[]>(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  // Filters State
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  // Fetch products and categories
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Construct query parameters
        const queryParams = new URLSearchParams();
        if (categoryVal) queryParams.append('category', categoryVal);
        if (searchVal) queryParams.append('search', searchVal);
        if (minPrice) queryParams.append('minPrice', minPrice);
        if (maxPrice) queryParams.append('maxPrice', maxPrice);
        if (sortBy) queryParams.append('sort', sortBy);

        // Fetch products
        const prodRes = await fetch(`http://localhost:5000/api/products?${queryParams.toString()}`);
        if (!prodRes.ok) throw new Error('Failed to fetch products');
        const prodData = await prodRes.json();
        setProducts(prodData);

        // Fetch categories
        const catRes = await fetch('http://localhost:5000/api/categories');
        if (catRes.ok) {
          const catData = await catRes.json();
          // Map DB categories and prepend 'All'
          const formattedCats = [
            { name: 'All', slug: '', icon: '🛍️' },
            ...catData.map((c: { name: string; slug: string }) => {
              const iconMap: Record<string, string> = {
                'electronics': '💻',
                'fashion': '👕',
                'home-living': '🏠',
                'books': '📚',
                'sports-fitness': '🏃‍♂️'
              };
              return {
                name: c.name,
                slug: c.slug,
                icon: iconMap[c.slug] || '📦'
              };
            })
          ];
          setCategories(formattedCats);
        }
        setIsFallbackMode(false);
      } catch (err) {
        console.warn('Backend server seems offline. Switching to high-fidelity frontend fallback mode.', err);
        setIsFallbackMode(true);
        
        // Handle filter processing locally on fallback products
        let filtered = [...FALLBACK_PRODUCTS];

        if (categoryVal) {
          filtered = filtered.filter(p => p.category_slug === categoryVal);
        }

        if (searchVal) {
          const searchLower = searchVal.toLowerCase();
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchLower) || 
            p.description.toLowerCase().includes(searchLower)
          );
        }

        if (minPrice) {
          filtered = filtered.filter(p => p.price >= parseFloat(minPrice));
        }

        if (maxPrice) {
          filtered = filtered.filter(p => p.price <= parseFloat(maxPrice));
        }

        if (sortBy === 'price_asc') {
          filtered.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price_desc') {
          filtered.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'rating') {
          filtered.sort((a, b) => b.rating - a.rating);
        }

        setProducts(filtered);
        setCategories(FALLBACK_CATEGORIES);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [searchVal, categoryVal, minPrice, maxPrice, sortBy]);

  const handleCategorySelect = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set('category', slug);
    } else {
      params.delete('category');
    }
    router.push(`/?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
    router.push('/');
  };

  return (
    <div className={styles.main}>
      <div className="container">
        
        {/* Offline Fallback Alert */}
        {isFallbackMode && (
          <div className={styles.fallbackNotice}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span><strong>Backend Server is Offline:</strong> Showing local demonstration products. Turn on the backend server to link the live database!</span>
          </div>
        )}

        {/* Category Horizontal Quick Bar */}
        <div className={styles.categoryBar}>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => handleCategorySelect(cat.slug)}
              className={`${styles.catItem} ${categoryVal === cat.slug ? styles.activeCat : ''}`}
            >
              <span className={styles.catIcon}>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Carousel Banner */}
        {!searchVal && !categoryVal && <PromoCarousel />}

        {/* Filters and Products Layout */}
        <div className={styles.layoutGrid}>
          
          {/* Side Filters Panel */}
          <aside className={styles.filterPanel}>
            <div>
              <h3 className={styles.filterTitle}>Filters</h3>
            </div>
            
            {/* Price Range Filter */}
            <div className={styles.filterGroup}>
              <span style={{ fontWeight: 600, fontSize: '13px' }}>Price Range ($)</span>
              <div className={styles.priceRangeInputs}>
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  style={{ padding: '8px' }}
                />
                <span className={styles.priceDivider}>to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  style={{ padding: '8px' }}
                />
              </div>
            </div>

            {/* Sort by Option */}
            <div className={styles.filterGroup}>
              <span style={{ fontWeight: 600, fontSize: '13px' }}>Sort By</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                style={{ padding: '8px' }}
              >
                <option value="featured">Featured / Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>

            <button onClick={handleResetFilters} className="btn btn-outline" style={{ marginTop: '10px', width: '100%' }}>
              Clear All Filters
            </button>
          </aside>

          {/* Product Listing Area */}
          <section className={styles.contentArea}>
            <div className={styles.resultsHeader}>
              <h1 className={styles.resultsTitle}>
                {searchVal 
                  ? `Search results for "${searchVal}"` 
                  : categoryVal 
                    ? categories.find(c => c.slug === categoryVal)?.name 
                    : 'All Products'}
                <span className={styles.resultsCount}> ({products.length} items)</span>
              </h1>
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <style jsx>{`
                  @keyframes spin {
                    to { transform: rotate(360deg); }
                  }
                `}</style>
              </div>
            ) : products.length > 0 ? (
              <div className={styles.productsGrid}>
                {products.map((product) => (
                  <div key={product.id} className="animate-fade-in">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>🔍</span>
                <h2 className={styles.emptyTitle}>No products found</h2>
                <p className={styles.emptyDesc}>We couldn&apos;t find any items matching your selected filters or search query. Try clearing filters or altering search terms.</p>
                <button onClick={handleResetFilters} className="btn btn-primary">
                  Go Back Home
                </button>
              </div>
            )}
          </section>
        </div>

      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <Navbar />
      <HomeContent />
      <Footer />
    </Suspense>
  );
}
