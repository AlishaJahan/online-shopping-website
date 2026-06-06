"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import styles from './PromoCarousel.module.css';

interface CarouselSlide {
  id: number;
  tagline: string;
  title: string;
  description: string;
  image: string;
  bgImage: string;
  link: string;
  buttonText: string;
}

const slides: CarouselSlide[] = [
  {
    id: 1,
    tagline: "Big Billion Deals",
    title: "Quantum X Pro Smartphone",
    description: "Futuristic speeds, 108MP camera, and 12GB RAM. Grab yours today at 20% off!",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
    bgImage: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&auto=format&fit=crop&q=80",
    link: "/product/quantum-x-pro-smartphone",
    buttonText: "Shop Now"
  },
  {
    id: 2,
    tagline: "Fashion Fiesta",
    title: "Retro Leather Street Sneakers",
    description: "Premium full-grain leather meets vintage styling. Redefine your style on the streets.",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80",
    bgImage: "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=1200&auto=format&fit=crop&q=80",
    link: "/product/retro-leather-street-sneakers",
    buttonText: "Explore Now"
  },
  {
    id: 3,
    tagline: "Smart Home Revolution",
    title: "Barista Grind Espresso Machine",
    description: "Bring the cafe home. PID digital temperature controls with active burr grinding.",
    image: "https://images.unsplash.com/photo-1518057111178-44a106bad636?w=600&auto=format&fit=crop&q=80",
    bgImage: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&auto=format&fit=crop&q=80",
    link: "/product/barista-grind-espresso-machine",
    buttonText: "Buy Now"
  }
];

export const PromoCarousel: React.FC = () => {
  const [current, setCurrent] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <div className={styles.carousel}>
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`${styles.slide} ${idx === current ? styles.activeSlide : ''}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slide.bgImage} alt="" className={styles.bgImage} />
          
          <div className={styles.content}>
            <span className={styles.tagline}>{slide.tagline}</span>
            <h2 className={styles.title}>{slide.title}</h2>
            <p className={styles.description}>{slide.description}</p>
            <Link href={slide.link} className="btn btn-secondary styles.button">
              {slide.buttonText}
            </Link>
          </div>

          <div className={styles.productPreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slide.image} alt={slide.title} className={styles.previewImg} />
          </div>
        </div>
      ))}

      <button onClick={prevSlide} className={styles.prevButton} aria-label="Previous Offer">
        ❮
      </button>
      <button onClick={nextSlide} className={styles.nextButton} aria-label="Next Offer">
        ❯
      </button>

      <div className={styles.dots}>
        {slides.map((_, idx) => (
          <button
            key={idx}
            className={`${styles.dot} ${idx === current ? styles.activeDot : ''}`}
            onClick={() => setCurrent(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
export default PromoCarousel;
