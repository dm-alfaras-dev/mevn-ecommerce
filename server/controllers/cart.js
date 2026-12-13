const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { errorHandler } = require("../auth");

// Get the logged-in user's shopping cart
module.exports.getCart = (req, res) => {
  // Restrict cart access to non-admin users
  if (req.user.isAdmin) {
    return res.status(403).send({ error: "Admin is forbidden" });
  } else {
    return Cart.findOne({ userId: req.user.id })
      .then((cart) => res.status(200).send(cart))
      .catch((err) => errorHandler(err, req, res));
  }
};

// Add an item to the user's cart or update quantity if already present
module.exports.addToCart = (req, res) => {
  // Block admins and validate required payload fields
  if (req.user.isAdmin) {
    return res.status(403).send({ error: "Admin users are not allowed to add items to cart" });
  } else if (!req.body.productId) {
    return res.status(400).send({ error: "Product ID is required" });
  } else if (!req.body.quantity) {
    return res.status(400).send({ error: "Quantity is required" });
  } else if (!req.body.subtotal) {
    return res.status(400).send({ error: "Subtotal is required" });
  } else {
    const { productId, quantity, subtotal } = req.body;
    const userId = req.user.id;

    // Ensure the product exists before adding it to the cart
    return Product.findById(productId)
      .then((product) => {
        if (!product) {
          return res.status(404).send({ error: "Product not found" });
        }

        return Cart.findOne({ userId: userId }).then((cart) => {
          if (!cart) {
            // Create a new cart if the user does not have one yet
            let newCart = new Cart({
              userId: userId,
              cartItems: [{ productId, quantity, subtotal }],
              totalPrice: subtotal,
            });
            return newCart
              .save()
              .then((savedCart) =>
                res.status(201).send({
                  message: "Item added to cart successfully",
                  cart: savedCart,
                }),
              )
              .catch((error) => errorHandler(error, req, res));
          } else {
            // Merge with existing item if product is already in the cart
            const productIndex = cart.cartItems.findIndex((item) => item.productId.toString() === productId);
            if (productIndex > -1) {
              cart.cartItems[productIndex].quantity += quantity;
              cart.cartItems[productIndex].subtotal += subtotal;
            } else {
              cart.cartItems.push({ productId, quantity, subtotal });
            }

            // Recalculate cart total price
            cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.subtotal, 0);
            return cart
              .save()
              .then((updatedCart) =>
                res.status(200).send({
                  message: "Item added to cart successfully",
                  cart: updatedCart,
                }),
              )
              .catch((error) => errorHandler(error, req, res));
          }
        });
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Update the quantity and subtotal of an existing item in the cart
module.exports.updateCartQuantity = (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.id;

  // Validate required request body fields
  if (!productId) {
    return res.status(400).send({ error: "Product ID is required" });
  } else if (!quantity) {
    return res.status(400).send({ error: "Quantity is required" });
  } else {
    // Fetch product to get current unit price
    return Product.findById(productId)
      .then((product) => {
        if (!product) {
          return res.status(404).send({ error: "Product not found" });
        } else {
          return Cart.findOne({ userId: userId })
            .then((cart) => {
              if (!cart) {
                return res.status(404).send({ error: "Cart not found" });
              } else {
                const productIndex = cart.cartItems.findIndex((item) => item.productId.toString() === productId);
                if (productIndex > -1) {
                  // Update item quantity, recalculate item subtotal, and refresh cart total
                  cart.cartItems[productIndex].quantity = quantity;
                  cart.cartItems[productIndex].subtotal = product.price * quantity;
                  cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.subtotal, 0);
                  return cart
                    .save()
                    .then((updatedCart) =>
                      res.status(200).send({
                        message: "Item quantity updated successfully",
                        updatedCart: updatedCart,
                      }),
                    )
                    .catch((error) => errorHandler(error, req, res));
                } else {
                  return res.status(404).send({ error: "Item not found in cart" });
                }
              }
            })
            .catch((error) => errorHandler(error, req, res));
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Remove a single product from the user's cart by product ID
module.exports.removeFromCart = (req, res) => {
  const productId = req.params.productId;
  const userId = req.user.id;

  if (req.user.isAdmin) {
    return res.status(403).send({ error: "Admin users are not allowed to modify cart" });
  } else {
    return Cart.findOne({ userId: userId })
      .then((cart) => {
        if (!cart) {
          return res.status(404).send({ error: "Cart not found" });
        } else {
          const productIndex = cart.cartItems.findIndex((item) => item.productId.toString() === productId);
          if (productIndex > -1) {
            // Remove item from array and recalculate cart total
            cart.cartItems.splice(productIndex, 1);
            cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.subtotal, 0);
            return cart
              .save()
              .then((updatedCart) => {
                return res.status(200).send({
                  message: "Item removed from cart successfully",
                  updatedCart: updatedCart,
                });
              })
              .catch((error) => errorHandler(error, req, res));
          } else {
            return res.status(404).send({ error: "Item not found in cart" });
          }
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Remove all items from the user's cart and reset total price to zero
module.exports.clearCart = (req, res) => {
  const userId = req.user.id;

  if (req.user.isAdmin) {
    return res.status(403).send({ error: "Admin users are not allowed to modify cart" });
  } else {
    return Cart.findOne({ userId: userId })
      .then((cart) => {
        if (!cart) {
          return res.status(404).send({ error: "Cart not found" });
        } else {
          if (cart.cartItems.length > 0) {
            // Clear cart items and reset total
            cart.cartItems = [];
            cart.totalPrice = 0;
            return cart
              .save()
              .then((updatedCart) => {
                return res.status(200).send({
                  message: "Cart cleared successfully",
                  updatedCart: updatedCart,
                });
              })
              .catch((error) => errorHandler(error, req, res));
          } else {
            return res.status(400).send({ error: "Cart is already empty" });
          }
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};
