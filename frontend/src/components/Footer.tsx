import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.column}>
            <span className={styles.title}>ABOUT</span>
            <Link href="/" className={styles.link}>Contact Us</Link>
            <Link href="/" className={styles.link}>About Us</Link>
            <Link href="/" className={styles.link}>Careers</Link>
            <Link href="/" className={styles.link}>Press Releases</Link>
          </div>
          
          <div className={styles.column}>
            <span className={styles.title}>HELP</span>
            <Link href="/" className={styles.link}>Payments</Link>
            <Link href="/" className={styles.link}>Shipping</Link>
            <Link href="/" className={styles.link}>Cancellation & Returns</Link>
            <Link href="/" className={styles.link}>FAQ</Link>
          </div>
          
          <div className={styles.column}>
            <span className={styles.title}>CONSUMER POLICY</span>
            <Link href="/" className={styles.link}>Cancellation & Returns</Link>
            <Link href="/" className={styles.link}>Terms Of Use</Link>
            <Link href="/" className={styles.link}>Security</Link>
            <Link href="/" className={styles.link}>Privacy</Link>
            <Link href="/" className={styles.link}>Sitemap</Link>
          </div>
          
          <div className={styles.column}>
            <span className={styles.title}>SOCIAL</span>
            <Link href="/" className={styles.link}>Facebook</Link>
            <Link href="/" className={styles.link}>Twitter</Link>
            <Link href="/" className={styles.link}>YouTube</Link>
            <Link href="/" className={styles.link}>Instagram</Link>
          </div>
        </div>
        
        <div className={styles.divider}>
          <div className={styles.brand}>
            Shop<span>Kart</span> © {new Date().getFullYear()}
          </div>
          <div className={styles.copyright}>
            Designed for convenience. Built with Next.js & Express.
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
