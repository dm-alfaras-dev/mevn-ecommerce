const Cart = require("../models/Cart");
const Order = require("../models/Order");
const { errorHandler } = require("../auth");

const ALLOWED_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Create an order from the logged-in user's cart
module.exports.checkout = (req, res) => {
  // Block admins from placing customer orders
  if (req.user.isAdmin) {
    return res.status(403).send({ error: "Admin users are not allowed to checkout" });
  } else {
    // Look up the user's shopping cart
    return Cart.findOne({ userId: req.user.id })
      .then((cart) => {
        if (!cart || cart.cartItems.length === 0) {
          return res.status(404).send({ error: "No Items to Checkout" });
        } else {
          // Build and save the new order
          let newOrder = new Order({
            userId: req.user.id,
            productsOrdered: cart.cartItems,
            totalPrice: cart.totalPrice,
          });

          return newOrder
            .save()
            .then(() =>
              res.status(201).send({
                message: "Ordered Successfully",
              }),
            )
            .catch((error) => errorHandler(error, req, res));
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Get orders belonging to the logged-in user
module.exports.getUserOrders = (req, res) => {
  return Order.find({ userId: req.user.id })
    .then((orders) => res.status(200).send(orders))
    .catch((error) => errorHandler(error, req, res));
};

// Get all orders across all users
module.exports.getAllOrders = (req, res) => {
  return Order.find({})
    .then((orders) => res.status(200).send(orders))
    .catch((error) => errorHandler(error, req, res));
};

// Update an order's status (Admin only)
module.exports.updateOrderStatus = (req, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).send({ error: "Admin access required" });
  }

  const { orderId } = req.params;
  const { status } = req.body;

  if (!status || !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).send({
      error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`,
    });
  }

  return Order.findByIdAndUpdate(orderId, { status }, { new: true, runValidators: true })
    .then((updatedOrder) => {
      if (!updatedOrder) {
        return res.status(404).send({ error: "Order not found" });
      }

      return res.status(200).send({
        message: "Order status updated successfully",
        order: updatedOrder,
      });
    })
    .catch((error) => errorHandler(error, req, res));
};
