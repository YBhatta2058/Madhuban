import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link to="/" className="footer__logo-link">
              <img src="/logo.jpg" alt="Madhuban" className="footer__logo" />
              <span className="footer__name">Madhuban</span>
            </Link>
            <p className="footer__tagline">
              Bringing nature's finest to your doorstep. Pure, organic, and crafted with care.
            </p>
            <div className="footer__badge">
              <Leaf size={14} />
              <span>100% Natural & Organic</span>
            </div>
          </div>

          <div className="footer__col">
            <h4 className="footer__heading">Quick Links</h4>
            <ul className="footer__list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/#about">About Us</Link></li>
              <li><Link to="/#contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__heading">Categories</h4>
            <ul className="footer__list">
              <li><Link to="/products?category=Organic+Teas">Organic Teas</Link></li>
              <li><Link to="/products?category=Superfoods">Superfoods</Link></li>
              <li><Link to="/products?category=Natural+Juices">Natural Juices</Link></li>
              <li><Link to="/products?category=Seeds+%26+Grains">Seeds & Grains</Link></li>
              <li><Link to="/products?category=Honey+%26+Sweeteners">Honey & Sweeteners</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__heading">Contact Us</h4>
            <ul className="footer__list footer__contact-list">
              <li>
                <Mail size={15} />
                <span>hello@madhuban-store.com</span>
              </li>
              <li>
                <Phone size={15} />
                <span>+977 9802015886</span>
              </li>
              <li>
                <MapPin size={15} />
                <span>Kathmandu, Nepal</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Madhuban. All rights reserved.</p>
          <p className="footer__sub">Natural and Organic</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
