import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Heart, Truck, ShieldCheck, ArrowRight, Star, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProducts } from '../api';
import staticProducts from '../data/products';
import './Home.css';

function Home({ onAddToCart }) {
  const [featuredProducts, setFeaturedProducts] = useState(
    staticProducts.filter((p) => p.badge).slice(0, 4)
  );

  useEffect(() => {
    getProducts()
      .then((data) => {
        const featured = data.filter((p) => p.badge).slice(0, 4);
        if (featured.length > 0) setFeaturedProducts(featured);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg-pattern" />
        <div className="container hero__container">
          <div className="hero__content">
            <div className="hero__label">
              <Leaf size={14} />
              <span>100% Natural & Organic</span>
            </div>
            <h1 className="hero__title">
              Nature's Finest,<br />
              <span className="hero__title-accent">Delivered Pure</span>
            </h1>
            <p className="hero__description">
              Welcome to Madhuban — your trusted source for premium organic teas,
              superfoods, natural juices, and wellness essentials. Sourced directly
              from nature, crafted with care.
            </p>
            <div className="hero__actions">
              <Link to="/products" className="btn btn--primary btn--lg">
                Explore Products
                <ArrowRight size={18} />
              </Link>
              <a href="#about" className="btn btn--ghost btn--lg">
                Our Story
              </a>
            </div>
            <div className="hero__stats">
              <div className="hero__stat">
                <strong>500+</strong>
                <span>Happy Customers</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <strong>24+</strong>
                <span>Premium Products</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <strong>100%</strong>
                <span>Organic Certified</span>
              </div>
            </div>
          </div>
          <div className="hero__visual">
            <div className="hero__visual-card">
              <div className="hero__visual-accent" />
              <div className="hero__visual-content">
                <span className="hero__visual-emoji">🌿</span>
                <h3>Pure Himalayan<br />Goodness</h3>
                <p>From the pristine valleys to your home</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="trust-bar">
        <div className="container">
          <div className="trust-bar__grid">
            <div className="trust-bar__item">
              <div className="trust-bar__icon">
                <Leaf size={22} />
              </div>
              <div>
                <strong>100% Organic</strong>
                <span>Certified natural products</span>
              </div>
            </div>
            <div className="trust-bar__item">
              <div className="trust-bar__icon">
                <Truck size={22} />
              </div>
              <div>
                <strong>Free Delivery</strong>
                <span>On orders above &#8377;499</span>
              </div>
            </div>
            <div className="trust-bar__item">
              <div className="trust-bar__icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>Quality Assured</strong>
                <span>Lab tested purity</span>
              </div>
            </div>
            <div className="trust-bar__item">
              <div className="trust-bar__icon">
                <Heart size={22} />
              </div>
              <div>
                <strong>Made With Love</strong>
                <span>Handcrafted wellness</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured">
        <div className="container">
          <div className="featured__header">
            <div>
              <span className="section-label">Curated for You</span>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Handpicked bestsellers and new arrivals from our organic collection.
              </p>
            </div>
            <Link to="/products" className="btn btn--outline">
              View All
              <ChevronRight size={16} />
            </Link>
          </div>
          <div className="featured__grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="about">
        <div className="container">
          <div className="about__grid">
            <div className="about__visual">
              <div className="about__image-card about__image-card--1">
                <span>🏔️</span>
                <p>Sourced from the Himalayas</p>
              </div>
              <div className="about__image-card about__image-card--2">
                <span>🌱</span>
                <p>Grown organically</p>
              </div>
              <div className="about__image-card about__image-card--3">
                <span>🤲</span>
                <p>Handcrafted with care</p>
              </div>
            </div>
            <div className="about__content">
              <span className="section-label">Our Story</span>
              <h2 className="section-title">Rooted in Nature,<br />Crafted with Purpose</h2>
              <p className="about__text">
                Madhuban was born from a simple belief: that nature provides the best
                medicine. We partner directly with organic farmers across India's most
                pristine regions — from the Himalayan foothills to the Western Ghats —
                to bring you products that are pure, potent, and truly natural.
              </p>
              <p className="about__text">
                Every product in our collection undergoes rigorous quality testing.
                No chemicals, no preservatives, no compromises. Just nature's goodness,
                the way it was meant to be.
              </p>
              <div className="about__values">
                <div className="about__value">
                  <div className="about__value-icon">🌿</div>
                  <div>
                    <strong>Sustainably Sourced</strong>
                    <span>Ethical partnerships with local farmers</span>
                  </div>
                </div>
                <div className="about__value">
                  <div className="about__value-icon">🔬</div>
                  <div>
                    <strong>Lab Tested</strong>
                    <span>Every batch verified for purity</span>
                  </div>
                </div>
                <div className="about__value">
                  <div className="about__value-icon">💚</div>
                  <div>
                    <strong>Eco Packaging</strong>
                    <span>Biodegradable & recyclable materials</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials">
        <div className="container">
          <div className="testimonials__header">
            <span className="section-label">What People Say</span>
            <h2 className="section-title">Loved by Our Community</h2>
          </div>
          <div className="testimonials__grid">
            {[
              {
                name: 'Yogesh Bhatta',
                text: 'The Himalayan Green Tea from Madhuban is the best I\'ve ever tasted. You can feel the purity in every sip. Will never go back to commercial brands!',
                rating: 4,
                location: 'Kathmandu',
              },
              {
                name: 'Suprit Gautam',
                text: 'Their Shilajit is the real deal. After 3 weeks of use, my energy levels have noticeably improved. Premium quality at a fair price.',
                rating: 5,
                location: 'Kathmandu',
              },
              {
                name: 'Bikit Dawadi',
                text: 'I love the chia seeds and the raw honey — both are staples in my kitchen now. The packaging is eco-friendly too. Madhuban truly cares!',
                rating: 5,
                location: 'Bhutan',
              },
            ].map((t, i) => (
              <div className="testimonial-card" key={i}>
                <div className="testimonial-card__stars">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={14} fill="var(--orange-400)" stroke="var(--orange-400)" />
                  ))}
                </div>
                <p className="testimonial-card__text">"{t.text}"</p>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__avatar">
                    {t.name[0]}
                  </div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Contact */}
      <section className="cta" id="contact">
        <div className="container">
          <div className="cta__card">
            <div className="cta__content">
              <span className="section-label" style={{ color: 'var(--orange-400)' }}>Stay Connected</span>
              <h2 className="cta__title">Get 10% Off Your First Order</h2>
              <p className="cta__text">
                Subscribe to our newsletter for exclusive offers, wellness tips,
                and early access to new products.
              </p>
              <form className="cta__form" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="cta__input"
                />
                <button type="submit" className="btn btn--primary">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
