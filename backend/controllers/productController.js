const Product = require('../models/Product');

/**
 * @desc    Fetch products with optional search, category filter, and sorting
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res, next) => {
  try {
    const { search, category, sort, featured, trending, limit } = req.query;
    const query = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ name: regex }, { description: regex }, { category: regex }, { brand: regex }];
    }

    if (category && category !== 'All' && category.trim()) {
      query.category = category.trim();
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    if (trending === 'true') {
      query.isTrending = true;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, numReviews: -1 };
    else if (sort === 'discount') sortOption = { discount: -1 };

    let mongooseQuery = Product.find(query).sort(sortOption);

    const parsedLimit = parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      mongooseQuery = mongooseQuery.limit(parsedLimit);
    }

    const [products, categories] = await Promise.all([
      mongooseQuery,
      Product.distinct('category')
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      categories: categories.sort(),
      products
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch single product details and related products
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    })
      .sort({ rating: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      product,
      relatedProducts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discount,
      category,
      image,
      stock,
      rating,
      brand,
      isFeatured,
      isTrending
    } = req.body;

    if (!name || !description || price === undefined || !category || !image || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price, category, image, and stock are required.'
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedDiscount = discount !== undefined ? Number(discount) : 0;
    const parsedRating = rating !== undefined ? Number(rating) : 4.5;

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ success: false, message: 'Price must be a valid non-negative number.' });
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ success: false, message: 'Stock must be a valid non-negative integer.' });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      discount: Math.min(90, Math.max(0, parsedDiscount || 0)),
      category: category.trim(),
      image: image.trim(),
      stock: Math.floor(parsedStock),
      rating: Math.min(5, Math.max(0, parsedRating || 4.5)),
      brand: brand ? brand.trim() : 'ShopEase Select',
      isFeatured: Boolean(isFeatured),
      isTrending: Boolean(isTrending)
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const updatableFields = [
      'name',
      'description',
      'price',
      'discount',
      'category',
      'image',
      'stock',
      'rating',
      'brand',
      'isFeatured',
      'isTrending'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
