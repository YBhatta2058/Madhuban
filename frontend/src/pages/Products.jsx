import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategories, getBrands } from '../api';
import staticProducts, { categories as staticCategories, brands as staticBrands } from '../data/products';
import './Products.css';

function Products({ onAddToCart }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialBrand = searchParams.get('brand') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(staticCategories);
  const [brands, setBrands] = useState(staticBrands);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeBrand, setActiveBrand] = useState(initialBrand);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, categoriesData, brandsData] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setBrands(brandsData);
    } catch {
      // Fallback to static data if API is unavailable
      setProducts(staticProducts);
      setCategories(staticCategories);
      setBrands(staticBrands);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const handleBrandChange = (brand) => {
    setActiveBrand(brand);
    if (brand === 'All') {
      searchParams.delete('brand');
    } else {
      searchParams.set('brand', brand);
    }
    setSearchParams(searchParams);
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== 'All') {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (activeBrand !== 'All') {
      result = result.filter((p) => p.brand === activeBrand);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return result;
  }, [products, activeCategory, activeBrand, searchQuery, sortBy]);

  return (
    <div className="products-page">
      {/* Header */}
      <div className="products-page__header">
        <div className="container">
          <h1 className="products-page__title">Our Products</h1>
          <p className="products-page__subtitle">
            Explore our curated collection of premium natural and organic products
          </p>
        </div>
      </div>

      <div className="container products-page__body">
        {/* Toolbar */}
        <div className="products-toolbar">
          <div className="products-toolbar__search">
            <Search size={18} className="products-toolbar__search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="products-toolbar__input"
            />
            {searchQuery && (
              <button
                className="products-toolbar__clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="products-toolbar__actions">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="products-toolbar__select"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name A-Z</option>
            </select>

            <button
              className="products-toolbar__filter-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className={`products-categories ${showFilters ? 'products-categories--visible' : ''}`}>
          <div className="products-categories__list">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`products-categories__btn ${activeCategory === cat ? 'products-categories__btn--active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
                {cat !== 'All' && (
                  <span className="products-categories__count">
                    {products.filter((p) => p.category === cat).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {brands.length > 2 && (
            <div className="products-categories__list products-categories__list--brands">
              {brands.map((brand) => (
                <button
                  key={brand.name}
                  className={`products-categories__btn ${activeBrand === brand.name ? 'products-categories__btn--active' : ''}`}
                  onClick={() => handleBrandChange(brand.name)}
                >
                  {brand.logo && (
                    <img src={brand.logo} alt="" className="products-categories__brand-logo" />
                  )}
                  {brand.name}
                  {brand.name !== 'All' && (
                    <span className="products-categories__count">
                      {products.filter((p) => p.brand === brand.name).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results info */}
        <div className="products-info">
          <span>
            {loading ? 'Loading...' : (
              <>
                Showing <strong>{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'product' : 'products'}
                {activeCategory !== 'All' && (
                  <> in <strong>{activeCategory}</strong></>
                )}
                {activeBrand !== 'All' && (
                  <> by <strong>{activeBrand}</strong></>
                )}
              </>
            )}
          </span>
          {(activeCategory !== 'All' || activeBrand !== 'All') && (
            <button
              className="products-info__clear"
              onClick={() => {
                handleCategoryChange('All');
                handleBrandChange('All');
              }}
            >
              Clear filter
              <X size={14} />
            </button>
          )}
        </div>

        {/* Grid */}
        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id || product.id} product={product} onAddToCart={onAddToCart} />
            ))}
          </div>
        ) : !loading ? (
          <div className="products-empty">
            <span className="products-empty__emoji">🔍</span>
            <h3>No products found</h3>
            <p>Try adjusting your search or filter to find what you're looking for.</p>
            <button
              className="btn btn--outline"
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('All');
                handleBrandChange('All');
              }}
            >
              Clear all filters
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default Products;
