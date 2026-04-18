import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { getProducts, deleteProduct, updateProduct } from '../../api';
import './Admin.css';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts({ active: 'all' });
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert('Error deleting product: ' + err.message);
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const updated = await updateProduct(product._id, { isActive: !product.isActive });
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="admin-page"><div className="admin-loading">Loading products...</div></div>;
  if (error) return <div className="admin-page"><div className="admin-error">Error: {error}</div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Products</h1>
          <p>{products.length} total products</p>
        </div>
        <Link to="/admin/products/new" className="btn btn--primary">
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      <div className="admin-toolbar">
        <div className="admin-toolbar__search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product._id} className={!product.isActive ? 'admin-table__row--inactive' : ''}>
                <td>
                  <div className="admin-table__product">
                    <div className="admin-table__product-img">
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <span>{getCategoryEmoji(product.category)}</span>
                      )}
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <span className="admin-table__sub">{product.brand}</span>
                    </div>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>
                  <span>&#8377;{product.price}</span>
                  {product.originalPrice && (
                    <span className="admin-table__sub"> / &#8377;{product.originalPrice}</span>
                  )}
                </td>
                <td>
                  <span className={
                    product.stock === 0 ? 'text-red' :
                    product.stock <= 10 ? 'text-orange' : 'text-green'
                  }>
                    {product.stock}
                  </span>
                </td>
                <td>
                  <span className={`status-badge status-badge--${product.isActive ? 'active' : 'inactive'}`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="admin-table__actions">
                    <Link to={`/admin/products/${product._id}/edit`} className="admin-action-btn" title="Edit">
                      <Edit2 size={15} />
                    </Link>
                    <button
                      className="admin-action-btn"
                      onClick={() => handleToggleActive(product)}
                      title={product.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {product.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => handleDelete(product._id, product.name)}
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
        {filtered.length === 0 && (
          <p className="admin-empty-text">No products found</p>
        )}
      </div>
    </div>
  );
}

function getCategoryEmoji(category) {
  const map = {
    'Organic Teas': '🍵', 'Superfoods': '✨', 'Natural Juices': '🥤',
    'Seeds & Grains': '🌱', 'Honey & Sweeteners': '🍯', 'Oils & Wellness': '🫒',
  };
  return map[category] || '🌿';
}

export default AdminProducts;
