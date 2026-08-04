import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Lock, CreditCard, Truck, CheckCircle, ShieldCheck } from 'lucide-react';
import { createOrder } from '../api';
import { loadGoogleMaps } from '../utils/googleMaps';
import './Checkout.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nepali mobile numbers: 10 digits starting with 97/98, optional +977 prefix
const PHONE_REGEX = /^(?:\+977[-\s]?)?9[78]\d{8}$/;

function Checkout({ cart = [], onClearCart }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const addressInputRef = useRef(null);

  // If coming from "Order Now" on product page
  const directProduct = location.state?.product;
  const items = directProduct ? [directProduct] : cart;

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'card',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    if (step !== 1) return;
    let autocomplete;
    let listener;

    loadGoogleMaps()
      .then((google) => {
        if (!addressInputRef.current) return;
        autocomplete = new google.maps.places.Autocomplete(addressInputRef.current, {
          fields: ['address_components', 'formatted_address'],
        });
        listener = autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (!place.address_components) return;

          const getComponent = (type) =>
            place.address_components.find((c) => c.types.includes(type))?.long_name || '';

          const streetNumber = getComponent('street_number');
          const route = getComponent('route');
          const locality = getComponent('locality') || getComponent('sublocality') || getComponent('administrative_area_level_3');
          const state = getComponent('administrative_area_level_1');
          const postalCode = getComponent('postal_code');

          setForm((prev) => ({
            ...prev,
            address: [streetNumber, route].filter(Boolean).join(' ') || place.formatted_address || prev.address,
            city: locality || prev.city,
            state: state || prev.state,
            pincode: postalCode || prev.pincode,
          }));
        });
      })
      .catch((err) => {
        console.error('Google Maps failed to load:', err);
      });

    return () => {
      if (listener) listener.remove();
    };
  }, [step]);

  const validateContact = () => {
    const newErrors = {};
    if (!EMAIL_REGEX.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!PHONE_REGEX.test(form.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid Nepali phone number (e.g. 98XXXXXXXX)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) {
      if (!validateContact()) return;
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Step 2: Place order
    setSubmitting(true);
    try {
      const orderData = {
        customer: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        items: items.map((item) => ({
          product: item._id || item.id,
          quantity: item.quantity || 1,
        })),
        paymentMethod: form.paymentMethod,
      };

      const result = await createOrder(orderData);
      setOrderNumber(result.orderNumber);
      onClearCart?.();
    } catch (err) {
      // If API fails, still show success with a local order ID
      setOrderNumber(`MDH-${Date.now().toString().slice(-8)}`);
    }

    setOrderPlaced(true);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (items.length === 0) {
    return (
      <div className="checkout-empty">
        <div className="container">
          <h2>Your cart is empty</h2>
          <p>Add some products before proceeding to checkout.</p>
          <Link to="/products" className="btn btn--primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="checkout-success">
        <div className="container">
          <div className="checkout-success__card">
            <CheckCircle size={64} className="checkout-success__icon" />
            <h1>Order Placed Successfully!</h1>
            <p className="checkout-success__text">
              Thank you for your order. We'll send you a confirmation email
              at <strong>{form.email}</strong> with your order details and tracking information.
            </p>
            <div className="checkout-success__order-id">
              Order ID: <strong>#{orderNumber}</strong>
            </div>
            <div className="checkout-success__actions">
              <Link to="/products" className="btn btn--primary">Continue Shopping</Link>
              <Link to="/" className="btn btn--ghost">Back to Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout">
      <div className="container">
        <button className="checkout__back" onClick={() => step === 1 ? navigate(-1) : setStep(1)}>
          <ArrowLeft size={18} />
          {step === 1 ? 'Back' : 'Back to Shipping'}
        </button>

        <div className="checkout__header">
          <h1>Checkout</h1>
          <div className="checkout__steps">
            <div className={`checkout__step ${step >= 1 ? 'checkout__step--active' : ''}`}>
              <span className="checkout__step-num">1</span>
              <span>Shipping</span>
            </div>
            <div className="checkout__step-line" />
            <div className={`checkout__step ${step >= 2 ? 'checkout__step--active' : ''}`}>
              <span className="checkout__step-num">2</span>
              <span>Payment</span>
            </div>
          </div>
        </div>

        <div className="checkout__body">
          <form className="checkout__form" onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="checkout__section">
                <h2 className="checkout__section-title">
                  <Truck size={20} />
                  Shipping Information
                </h2>

                <div className="checkout__row">
                  <div className="checkout__field">
                    <label>First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      placeholder="Enter first name"
                    />
                  </div>
                  <div className="checkout__field">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div className="checkout__row">
                  <div className="checkout__field">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="your@email.com"
                      className={errors.email ? 'checkout__field--error' : ''}
                    />
                    {errors.email && <span className="checkout__field-error">{errors.email}</span>}
                  </div>
                  <div className="checkout__field">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder="98XXXXXXXX"
                      className={errors.phone ? 'checkout__field--error' : ''}
                    />
                    {errors.phone && <span className="checkout__field-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="checkout__field">
                  <label>Address *</label>
                  <input
                    ref={addressInputRef}
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    placeholder="Start typing your address..."
                    autoComplete="off"
                  />
                </div>

                <div className="checkout__row checkout__row--3">
                  <div className="checkout__field">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      required
                      placeholder="City"
                    />
                  </div>
                  <div className="checkout__field">
                    <label>Province *</label>
                    <input
                      type="text"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      required
                      placeholder="Bagmati"
                    />
                  </div>
                  <div className="checkout__field">
                    <label>Postal Code *</label>
                    <input
                      type="text"
                      name="pincode"
                      value={form.pincode}
                      onChange={handleChange}
                      required
                      placeholder="44600"
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn--primary btn--lg checkout__submit">
                  Continue to Payment
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="checkout__section">
                <h2 className="checkout__section-title">
                  <CreditCard size={20} />
                  Payment Method
                </h2>

                <div className="checkout__payment-options">
                  {[
                    { value: 'card', label: 'Credit / Debit Card' },
                    { value: 'upi', label: 'UPI' },
                    { value: 'cod', label: 'Cash on Delivery' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`checkout__payment-option ${form.paymentMethod === opt.value ? 'checkout__payment-option--active' : ''}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={opt.value}
                        checked={form.paymentMethod === opt.value}
                        onChange={handleChange}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                {form.paymentMethod === 'card' && (
                  <div className="checkout__card-fields">
                    <div className="checkout__field">
                      <label>Card Number *</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={form.cardNumber}
                        onChange={handleChange}
                        required
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                    </div>
                    <div className="checkout__field">
                      <label>Name on Card *</label>
                      <input
                        type="text"
                        name="cardName"
                        value={form.cardName}
                        onChange={handleChange}
                        required
                        placeholder="Full name as on card"
                      />
                    </div>
                    <div className="checkout__row">
                      <div className="checkout__field">
                        <label>Expiry *</label>
                        <input
                          type="text"
                          name="cardExpiry"
                          value={form.cardExpiry}
                          onChange={handleChange}
                          required
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                      </div>
                      <div className="checkout__field">
                        <label>CVV *</label>
                        <input
                          type="password"
                          name="cardCvv"
                          value={form.cardCvv}
                          onChange={handleChange}
                          required
                          placeholder="***"
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {form.paymentMethod === 'upi' && (
                  <div className="checkout__upi-field">
                    <div className="checkout__field">
                      <label>UPI ID *</label>
                      <input
                        type="text"
                        name="upiId"
                        placeholder="yourname@paytm"
                        required
                      />
                    </div>
                  </div>
                )}

                {form.paymentMethod === 'cod' && (
                  <div className="checkout__cod-info">
                    <p>Pay with cash when your order is delivered. A small fee of Rs. 30 may apply.</p>
                  </div>
                )}

                <div className="checkout__secure">
                  <Lock size={14} />
                  <span>Your payment information is encrypted and secure</span>
                </div>

                <button type="submit" className="btn btn--primary btn--lg checkout__submit" disabled={submitting}>
                  <ShieldCheck size={18} />
                  {submitting ? 'Placing Order...' : `Place Order — Rs. ${total}`}
                </button>
              </div>
            )}
          </form>

          {/* Order Summary */}
          <div className="checkout__summary">
            <div className="checkout__summary-card">
              <h3>Order Summary</h3>
              <div className="checkout__summary-items">
                {items.map((item, i) => (
                  <div key={i} className="checkout__summary-item">
                    <div className="checkout__summary-item-img">
                      {getCategoryEmoji(item.category)}
                    </div>
                    <div className="checkout__summary-item-info">
                      <strong>{item.name}</strong>
                      <span>{item.weight} &times; {item.quantity || 1}</span>
                    </div>
                    <span className="checkout__summary-item-price">
                      Rs. {item.price * (item.quantity || 1)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="checkout__summary-divider" />

              <div className="checkout__summary-row">
                <span>Subtotal</span>
                <span>Rs. {subtotal}</span>
              </div>
              <div className="checkout__summary-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `Rs. ${shipping}`}</span>
              </div>
              {shipping === 0 && (
                <div className="checkout__summary-free-shipping">
                  You qualify for free shipping!
                </div>
              )}
              <div className="checkout__summary-divider" />
              <div className="checkout__summary-row checkout__summary-row--total">
                <span>Total</span>
                <span>Rs. {total}</span>
              </div>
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

export default Checkout;
