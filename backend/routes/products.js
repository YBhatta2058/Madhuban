const express = require('express');
const Product = require('../models/Product');
const Brand = require('../models/Brand');
const router = express.Router();

// GET /api/products - List all products (with filters)
router.get('/', async (req, res) => {
  try {
    const { category, brand, search, sort, active } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (brand && brand !== 'All') {
      filter.brand = brand;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    // By default, only show active products on storefront
    if (active !== 'all') {
      filter.isActive = true;
    }

    let query = Product.find(filter);

    // Sorting
    switch (sort) {
      case 'price-low':
        query = query.sort({ price: 1 });
        break;
      case 'price-high':
        query = query.sort({ price: -1 });
        break;
      case 'rating':
        query = query.sort({ rating: -1 });
        break;
      case 'name':
        query = query.sort({ name: 1 });
        break;
      case 'newest':
        query = query.sort({ createdAt: -1 });
        break;
      default:
        query = query.sort({ createdAt: -1 });
    }

    const products = await query;
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products/categories - Get unique categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(['All', ...categories.sort()]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products/brands - Get unique brands in use, with their logos
router.get('/brands', async (req, res) => {
  try {
    const brandNames = await Product.distinct('brand');
    const brandDocs = await Brand.find({ name: { $in: brandNames } });
    const logoByName = new Map(brandDocs.map((b) => [b.name, b.logo]));

    const brands = brandNames.sort().map((name) => ({
      name,
      logo: logoByName.get(name) || null,
    }));

    res.json([{ name: 'All', logo: null }, ...brands]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/products - Create product
router.post('/', async (req, res) => {
  try {
    const product = new Product(req.body);
    const saved = await product.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
