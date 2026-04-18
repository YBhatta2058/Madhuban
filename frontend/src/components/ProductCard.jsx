import { Link } from 'react-router-dom';
import { Star, ShoppingBag } from 'lucide-react';
import './ProductCard.css';

function ProductCard({ product, onAddToCart }) {
  const productId = product._id || product.id;
  const reviewCount = product.reviewCount ?? product.reviews ?? 0;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="product-card">
      <Link to={`/product/${productId}`} className="product-card__image-wrapper">
        {product.image ? (
          <img src={product.image} alt={product.name} className="product-card__image" />
        ) : (
          <div className="product-card__image-placeholder">
            <span className="product-card__image-emoji">
              {getCategoryEmoji(product.category)}
            </span>
            <span className="product-card__image-label">{product.name}</span>
          </div>
        )}
        {product.badge && (
          <span className={`product-card__badge product-card__badge--${product.badge.toLowerCase()}`}>
            {product.badge}
          </span>
        )}
        {discount && (
          <span className="product-card__discount">-{discount}%</span>
        )}
      </Link>

      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>
        <Link to={`/product/${productId}`}>
          <h3 className="product-card__title">{product.name}</h3>
        </Link>

        <div className="product-card__rating">
          <Star size={14} fill="var(--orange-400)" stroke="var(--orange-400)" />
          <span className="product-card__rating-value">{product.rating}</span>
          <span className="product-card__rating-count">({reviewCount})</span>
        </div>

        <div className="product-card__footer">
          <div className="product-card__price-group">
            <span className="product-card__price">&#8377;{product.price}</span>
            {product.originalPrice && (
              <span className="product-card__original-price">&#8377;{product.originalPrice}</span>
            )}
          </div>
          <button
            className="product-card__add-btn"
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.(product);
            }}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

function getCategoryEmoji(category) {
  const map = {
    'Organic Teas': '🍵',
    'Superfoods': '✨',
    'Natural Juices': '🥤',
    'Seeds & Grains': '🌱',
    'Honey & Sweeteners': '🍯',
    'Oils & Wellness': '🫒',
  };
  return map[category] || '🌿';
}

export default ProductCard;
