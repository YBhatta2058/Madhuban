import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import './Cart.css';

function Cart({ cart, onUpdateQuantity, onRemove }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="cart-empty">
        <div className="container">
          <ShoppingBag size={56} className="cart-empty__icon" />
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet. Explore our products!</p>
          <Link to="/products" className="btn btn--primary">
            Browse Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-page__title">Shopping Cart</h1>
        <p className="cart-page__count">{cart.length} {cart.length === 1 ? 'item' : 'items'}</p>

        <div className="cart-page__body">
          <div className="cart-page__items">
            {cart.map((item) => {
              const itemId = item._id || item.id;
              return (
              <div key={itemId} className="cart-item">
                <Link to={`/product/${itemId}`} className="cart-item__img">
                  {item.image ? <img src={item.image} alt={item.name} /> : getCategoryEmoji(item.category)}
                </Link>
                <div className="cart-item__info">
                  <Link to={`/product/${itemId}`}>
                    <h3>{item.name}</h3>
                  </Link>
                  <span className="cart-item__meta">{item.category} &bull; {item.weight}</span>
                </div>
                <div className="cart-item__quantity">
                  <button onClick={() => onUpdateQuantity(itemId, item.quantity - 1)} disabled={item.quantity <= 1}>
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => onUpdateQuantity(itemId, item.quantity + 1)}>
                    <Plus size={14} />
                  </button>
                </div>
                <span className="cart-item__price">&#8377;{item.price * item.quantity}</span>
                <button className="cart-item__remove" onClick={() => onRemove(itemId)} aria-label="Remove item">
                  <Trash2 size={16} />
                </button>
              </div>
              );
            })}
          </div>

          <div className="cart-page__summary">
            <div className="cart-page__summary-card">
              <h3>Order Summary</h3>
              <div className="cart-page__summary-row">
                <span>Subtotal</span>
                <span>&#8377;{subtotal}</span>
              </div>
              <div className="cart-page__summary-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
              </div>
              {shipping > 0 && (
                <p className="cart-page__shipping-note">Free shipping on orders above &#8377;499</p>
              )}
              <div className="cart-page__summary-divider" />
              <div className="cart-page__summary-row cart-page__summary-row--total">
                <span>Total</span>
                <span>&#8377;{total}</span>
              </div>
              <Link to="/checkout" className="btn btn--primary btn--lg cart-page__checkout-btn">
                Proceed to Checkout
              </Link>
            </div>
          </div>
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

export default Cart;
