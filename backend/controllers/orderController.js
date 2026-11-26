const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const VALID_ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SHP-${datePart}-${randomPart}`;
};

/**
 * @desc    Create a new customer order and decrement product stock safely
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res, next) => {
  const decrementedItems = [];

  try {
    const { products, customerDetails, deliveryAddress, paymentMethod } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add at least one product to place an order.'
      });
    }

    if (
      !customerDetails ||
      !customerDetails.fullName ||
      !customerDetails.phone ||
      !deliveryAddress ||
      !deliveryAddress.street ||
      !deliveryAddress.city ||
      !deliveryAddress.state ||
      !deliveryAddress.postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all customer contact and delivery address fields.'
      });
    }

    // Aggregate quantities in case duplicate productIds were sent
    const quantityById = new Map();
    for (const item of products) {
      const id = String(item.productId || item._id || '');
      const qty = Math.floor(Number(item.quantity));
      if (!id || Number.isNaN(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          message: 'Each cart item must include a valid productId and quantity >= 1.'
        });
      }
      quantityById.set(id, (quantityById.get(id) || 0) + qty);
    }

    const orderItems = [];
    let subtotal = 0;

    // Verify stock and decrement atomically per product
    for (const [productId, quantity] of quantityById.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const existing = await Product.findById(productId);
        // Roll back any stock decrements already applied for earlier items in this order
        for (const prev of decrementedItems) {
          await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
        }

        if (!existing) {
          return res.status(404).json({
            success: false,
            message: 'One or more products in your cart are no longer available.'
          });
        }
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${existing.name}". Available: ${existing.stock}.`
        });
      }

      decrementedItems.push({ productId, quantity });
      subtotal += updatedProduct.price * quantity;
      orderItems.push({
        productId: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: updatedProduct.price,
        quantity
      });
    }

    const roundedSubtotal = Number(subtotal.toFixed(2));
    const shippingFee = roundedSubtotal >= 100 ? 0 : 9.99;
    const totalAmount = Number((roundedSubtotal + shippingFee).toFixed(2));

    const chosenMethod = paymentMethod || 'Credit / Debit Card (Simulated)';
    const paymentStatus =
      chosenMethod === 'Cash on Delivery' ? 'Pending (Cash on Delivery)' : 'Paid (Simulated)';

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: req.user._id,
      products: orderItems,
      customerDetails: {
        fullName: customerDetails.fullName.trim(),
        email: (customerDetails.email || req.user.email).trim(),
        phone: customerDetails.phone.trim()
      },
      deliveryAddress: {
        street: deliveryAddress.street.trim(),
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state.trim(),
        postalCode: deliveryAddress.postalCode.trim(),
        country: (deliveryAddress.country || 'India').trim()
      },
      subtotal: roundedSubtotal,
      shippingFee,
      totalAmount,
      paymentMethod: chosenMethod,
      paymentStatus,
      orderStatus: 'Confirmed'
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order
    });
  } catch (error) {
    // Restore stock if order creation fails after stock decrement
    for (const prev of decrementedItems) {
      await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } }).catch(() => {});
    }
    next(error);
  }
};

/**
 * @desc    Get order history for the authenticated user
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer orders + store analytics (Admin Dashboard)
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = async (req, res, next) => {
  try {
    const [orders, totalProducts, totalUsers] = await Promise.all([
      Order.find().populate('userId', 'name email').sort({ createdAt: -1 }),
      Product.countDocuments(),
      User.countDocuments({ role: 'user' })
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalSales = Number(
      activeOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0).toFixed(2)
    );
    const pendingOrders = orders.filter((o) =>
      ['Pending', 'Confirmed', 'Shipped', 'Out for Delivery'].includes(o.orderStatus)
    ).length;
    const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

    res.status(200).json({
      success: true,
      count: orders.length,
      stats: {
        totalSales,
        totalOrders: orders.length,
        pendingOrders,
        deliveredOrders,
        totalProducts,
        totalUsers
      },
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an order's fulfillment status (Admin Dashboard)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;

    if (!orderStatus || !VALID_ORDER_STATUSES.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status. Allowed values: ${VALID_ORDER_STATUSES.join(', ')}`
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${order.orderNumber} status updated to ${orderStatus}.`,
      order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus
};
