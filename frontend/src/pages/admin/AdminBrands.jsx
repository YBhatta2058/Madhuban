import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Upload, X, Save, Tag } from 'lucide-react';
import { getAllBrands, createBrand, updateBrand, deleteBrand, uploadImage } from '../../api';
import './Admin.css';

const emptyForm = { name: '', logo: '' };

function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      const data = await getAllBrands();
      setBrands(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (brand) => {
    setEditingId(brand._id);
    setForm({ name: brand.name, logo: brand.logo || '' });
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadImage(file, 'brands');
      setForm((prev) => ({ ...prev, logo: result.url }));
    } catch (err) {
      alert('Logo upload failed: ' + err.message + '\nYou can paste an image URL instead.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateBrand(editingId, form);
        setBrands((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
      } else {
        const created = await createBrand(form);
        setBrands((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      }
      setShowForm(false);
    } catch (err) {
      alert('Error saving brand: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete brand "${name}"? Existing products will keep the brand name as plain text.`)) return;
    try {
      await deleteBrand(id);
      setBrands((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      alert('Error deleting brand: ' + err.message);
    }
  };

  if (loading) return <div className="admin-page"><div className="admin-loading">Loading brands...</div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Brands</h1>
          <p>{brands.length} total brands</p>
        </div>
        <button className="btn btn--primary" onClick={openNewForm}>
          <Plus size={18} />
          Add Brand
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {showForm && (
        <form className="product-form" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <div className="product-form__grid">
            <div className="product-form__section">
              <h2 className="product-form__section-title">{editingId ? 'Edit Brand' : 'New Brand'}</h2>
              <div className="form-field">
                <label>Brand Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  placeholder="e.g. Madhuban"
                />
              </div>
            </div>

            <div className="product-form__section">
              <h2 className="product-form__section-title">Logo</h2>
              <div className="form-field">
                <div className="form-image-preview">
                  {form.logo ? (
                    <div className="form-image-preview__img">
                      <img src={form.logo} alt="Preview" />
                      <button type="button" className="form-image-preview__remove" onClick={() => setForm((p) => ({ ...p, logo: '' }))}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="form-image-preview__empty">
                      <Upload size={32} />
                      <span>No logo selected</span>
                    </div>
                  )}
                </div>
                <label className="form-upload-btn">
                  <Upload size={16} />
                  {uploading ? 'Uploading...' : 'Upload Logo'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} hidden disabled={uploading} />
                </label>
                <span className="form-field__hint">Or paste image URL below:</span>
                <input
                  type="url"
                  value={form.logo}
                  onChange={(e) => setForm((p) => ({ ...p, logo: e.target.value }))}
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
          </div>

          <div className="product-form__footer">
            <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              <Save size={18} />
              {saving ? 'Saving...' : editingId ? 'Update Brand' : 'Create Brand'}
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Brand</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => (
              <tr key={brand._id}>
                <td>
                  <div className="admin-table__product">
                    <div className="admin-table__product-img">
                      {brand.logo ? (
                        <img src={brand.logo} alt={brand.name} />
                      ) : (
                        <span><Tag size={18} /></span>
                      )}
                    </div>
                    <div>
                      <strong>{brand.name}</strong>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="admin-table__actions">
                    <button className="admin-action-btn" onClick={() => openEditForm(brand)} title="Edit">
                      <Edit2 size={15} />
                    </button>
                    <button
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => handleDelete(brand._id, brand.name)}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {brands.length === 0 && (
          <p className="admin-empty-text">No brands yet. Add one to get started.</p>
        )}
      </div>
    </div>
  );
}

export default AdminBrands;
