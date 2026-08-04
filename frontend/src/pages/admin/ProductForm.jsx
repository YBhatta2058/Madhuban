import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Upload, X, Save } from 'lucide-react';
import { getProduct, createProduct, updateProduct, uploadImage, getAllBrands } from '../../api';
import './Admin.css';

const CATEGORIES = [
  'Organic Teas',
  'Superfoods',
  'Natural Juices',
  'Seeds & Grains',
  'Honey & Sweeteners',
  'Oils & Wellness',
];

const BADGES = [null, 'Bestseller', 'New', 'Premium', 'Popular'];

const emptyForm = {
  name: '',
  brand: 'Madhuban',
  category: 'Organic Teas',
  price: '',
  originalPrice: '',
  description: '',
  benefits: [''],
  ingredients: '',
  weight: '',
  image: '',
  badge: null,
  rating: 0,
  reviewCount: 0,
  stock: 0,
  isActive: true,
  tags: [],
};

function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    if (isEdit) {
      loadProduct();
    }
    getAllBrands().then(setBrands).catch(() => {});
  }, [id]);

  const loadProduct = async () => {
    try {
      const product = await getProduct(id);
      setForm({
        name: product.name || '',
        brand: product.brand || 'Madhuban',
        category: product.category || 'Organic Teas',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        description: product.description || '',
        benefits: product.benefits?.length > 0 ? product.benefits : [''],
        ingredients: product.ingredients || '',
        weight: product.weight || '',
        image: product.image || '',
        badge: product.badge || null,
        rating: product.rating || 0,
        reviewCount: product.reviewCount || 0,
        stock: product.stock || 0,
        isActive: product.isActive ?? true,
        tags: product.tags || [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBenefitChange = (index, value) => {
    const updated = [...form.benefits];
    updated[index] = value;
    setForm((prev) => ({ ...prev, benefits: updated }));
  };

  const addBenefit = () => {
    setForm((prev) => ({ ...prev, benefits: [...prev.benefits, ''] }));
  };

  const removeBenefit = (index) => {
    setForm((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadImage(file);
      setForm((prev) => ({ ...prev, image: result.url }));
    } catch (err) {
      alert('Image upload failed: ' + err.message + '\nYou can paste an image URL instead.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const data = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        stock: Number(form.stock),
        rating: Number(form.rating),
        reviewCount: Number(form.reviewCount),
        benefits: form.benefits.filter((b) => b.trim() !== ''),
        badge: form.badge || null,
      };

      if (isEdit) {
        await updateProduct(id, data);
      } else {
        await createProduct(data);
      }

      navigate('/admin/products');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-page"><div className="admin-loading">Loading product...</div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <button className="admin-back-btn" onClick={() => navigate('/admin/products')}>
            <ArrowLeft size={18} />
            Back to Products
          </button>
          <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="product-form__grid">
          {/* Left column - Main info */}
          <div className="product-form__section">
            <h2 className="product-form__section-title">Basic Information</h2>

            <div className="form-field">
              <label>Product Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Himalayan Green Tea" />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="Brand name"
                  list="brand-options"
                />
                <datalist id="brand-options">
                  {brands.map((b) => (
                    <option key={b._id} value={b.name} />
                  ))}
                </datalist>
                <span className="form-field__hint">
                  Pick an existing brand or type a new one. <Link to="/admin/brands">Manage brand logos</Link>
                </span>
              </div>
              <div className="form-field">
                <label>Category *</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row form-row--3">
              <div className="form-field">
                <label>Selling Price (Rs.) *</label>
                <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" placeholder="349" />
              </div>
              <div className="form-field">
                <label>Original Price (Rs.)</label>
                <input type="number" name="originalPrice" value={form.originalPrice} onChange={handleChange} min="0" placeholder="449 (optional)" />
              </div>
              <div className="form-field">
                <label>Weight / Size</label>
                <input type="text" name="weight" value={form.weight} onChange={handleChange} placeholder="100g, 500ml" />
              </div>
            </div>

            <div className="form-field">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Detailed product description..." />
            </div>

            <div className="form-field">
              <label>Benefits</label>
              {form.benefits.map((b, i) => (
                <div className="form-benefit-row" key={i}>
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => handleBenefitChange(i, e.target.value)}
                    placeholder={`Benefit ${i + 1}`}
                  />
                  {form.benefits.length > 1 && (
                    <button type="button" className="form-benefit-remove" onClick={() => removeBenefit(i)}>
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="form-add-btn" onClick={addBenefit}>+ Add Benefit</button>
            </div>

            <div className="form-field">
              <label>Ingredients</label>
              <textarea name="ingredients" value={form.ingredients} onChange={handleChange} rows={2} placeholder="Product ingredients..." />
            </div>
          </div>

          {/* Right column - Image, stock, status */}
          <div className="product-form__section">
            <h2 className="product-form__section-title">Image</h2>

            <div className="form-field">
              <div className="form-image-preview">
                {form.image ? (
                  <div className="form-image-preview__img">
                    <img src={form.image} alt="Preview" />
                    <button type="button" className="form-image-preview__remove" onClick={() => setForm((p) => ({ ...p, image: '' }))}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="form-image-preview__empty">
                    <Upload size={32} />
                    <span>No image selected</span>
                  </div>
                )}
              </div>
              <label className="form-upload-btn">
                <Upload size={16} />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} hidden disabled={uploading} />
              </label>
              <span className="form-field__hint">Or paste image URL below:</span>
              <input type="url" name="image" value={form.image} onChange={handleChange} placeholder="https://example.com/image.jpg" />
            </div>

            <h2 className="product-form__section-title">Stock & Status</h2>

            <div className="form-row">
              <div className="form-field">
                <label>Stock Quantity *</label>
                <input type="number" name="stock" value={form.stock} onChange={handleChange} required min="0" placeholder="50" />
              </div>
              <div className="form-field">
                <label>Badge</label>
                <select name="badge" value={form.badge || ''} onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value || null }))}>
                  <option value="">None</option>
                  {BADGES.filter(Boolean).map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Rating (0-5)</label>
                <input type="number" name="rating" value={form.rating} onChange={handleChange} min="0" max="5" step="0.1" />
              </div>
              <div className="form-field">
                <label>Review Count</label>
                <input type="number" name="reviewCount" value={form.reviewCount} onChange={handleChange} min="0" />
              </div>
            </div>

            <div className="form-field form-field--checkbox">
              <label>
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
                Product is active (visible on store)
              </label>
            </div>
          </div>
        </div>

        <div className="product-form__footer">
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/admin/products')}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
