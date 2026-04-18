import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingBag, Minus, Plus, Leaf, Truck, ShieldCheck, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProduct, getProducts } from '../api';
import staticProducts from '../data/products';
import './ProductDetail.css';

function ProductDetail({ onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setQuantity(1);
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const data = await getProduct(id);
      setProduct(data);
      // Load related products
      const all = await getProducts({ category: data.category });
      setRelatedProducts(all.filter((p) => p._id !== data._id).slice(0, 4));
    } catch {
      // Fallback to static data
      const staticProduct = staticProducts.find((p) => String(p.id) === String(id));
      if (staticProduct) {
        setProduct(staticProduct);
        setRelatedProducts(
          staticProducts.filter((p) => p.category === staticProduct.category && p.id !== staticProduct.id).slice(0, 4)
        );
      } else {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="product-not-found">
        <div className="container"><p>Loading...</p></div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="product-not-found">
        <div className="container">
          <h2>Product not found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <Link to="/products" className="btn btn--primary">Back to Products</Link>
        </div>
      </div>
    );
  }

  const productId = product._id || product.id;
  const reviewCount = product.reviewCount ?? product.reviews ?? 0;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleOrder = () => {
    const orderItem = { ...product, quantity };
    onAddToCart?.(orderItem);
    navigate('/checkout', { state: { product: orderItem } });
  };

  return (
    <div className="product-detail">
      {/* Breadcrumb */}
      <div className="product-detail__breadcrumb">
        <div className="container">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/products">Products</Link>
          <ChevronRight size={14} />
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </div>
      </div>

      <div className="container">
        <button className="product-detail__back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="product-detail__main">
          {/* Image */}
          <div className="product-detail__image-section">
            {product.image ? (
              <img src={product.image} alt={product.name} className="product-detail__image" />
            ) : (
              <div className="product-detail__image-placeholder">
                <span className="product-detail__image-emoji">
                  {getCategoryEmoji(product.category)}
                </span>
                <span className="product-detail__image-text">Product Image</span>
                <span className="product-detail__image-name">{product.name}</span>
              </div>
            )}
            {product.badge && (
              <span className={`product-card__badge product-card__badge--${product.badge.toLowerCase()}`}>
                {product.badge}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="product-detail__info">
            <span className="product-detail__category">{product.category}</span>
            <h1 className="product-detail__name">{product.name}</h1>

            <div className="product-detail__rating">
              <div className="product-detail__stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill={i < Math.round(product.rating) ? 'var(--orange-400)' : 'none'}
                    stroke={i < Math.round(product.rating) ? 'var(--orange-400)' : 'var(--stone-200)'}
                  />
                ))}
              </div>
              <span className="product-detail__rating-text">
                {product.rating} ({reviewCount} reviews)
              </span>
            </div>

            <div className="product-detail__price-section">
              <span className="product-detail__price">&#8377;{product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="product-detail__original-price">&#8377;{product.originalPrice}</span>
                  <span className="product-detail__savings">Save {discount}%</span>
                </>
              )}
            </div>

            <p className="product-detail__weight">{product.weight}</p>

            <p className="product-detail__description">{product.description}</p>

            {/* Benefits */}
            {product.benefits?.length > 0 && (
              <div className="product-detail__benefits">
                <h3>Key Benefits</h3>
                <ul>
                  {product.benefits.map((b, i) => (
                    <li key={i}>
                      <Leaf size={14} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && (
              <div className="product-detail__ingredients">
                <h3>Ingredients</h3>
                <p>{product.ingredients}</p>
              </div>
            )}

            {/* Quantity & Cart */}
            <div className="product-detail__actions">
              <div className="product-detail__quantity">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)}>
                  <Plus size={16} />
                </button>
              </div>

              <button className="btn btn--primary btn--lg product-detail__add-btn" onClick={() => onAddToCart?.({ ...product, quantity })}>
                <ShoppingBag size={18} />
                Add to Cart — &#8377;{product.price * quantity}
              </button>
            </div>

            <button className="btn btn--order btn--lg" onClick={handleOrder}>
              Order Now
            </button>

            {/* Trust */}
            <div className="product-detail__trust">
              <div className="product-detail__trust-item">
                <Leaf size={16} />
                <span>100% Organic</span>
              </div>
              <div className="product-detail__trust-item">
                <Truck size={16} />
                <span>Free shipping above &#8377;499</span>
              </div>
              <div className="product-detail__trust-item">
                <ShieldCheck size={16} />
                <span>Lab tested purity</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section className="product-detail__related">
            <h2>You May Also Like</h2>
            <div className="product-detail__related-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id || p.id} product={p} onAddToCart={onAddToCart} />
              ))}
            </div>
          </section>
        )}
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

export default ProductDetail;
