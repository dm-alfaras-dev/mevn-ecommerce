// Core dependencies and environment setup
const express = require("express");
const dotenv = require("dotenv").config();
const mongoose = require("mongoose");
const cors = require("cors");

// Route modules
const userRoutes = require("./routes/user.js");
const productRoutes = require("./routes/product.js");
const cartRoutes = require("./routes/cart.js");
const orderRoutes = require("./routes/order.js");

// Initialize Express app and default port
const app = express();
const port = 3000;

// Connect to MongoDB and listen for connection events
mongoose.connect(process.env.MONGODB_STRING);
let db = mongoose.connection;
db.on("error", console.error.bind(console, "Connection Error!"));
db.once("open", () => console.log("We're connected to the cloud database!"));

// Middleware configuration
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse incoming JSON payloads
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded form data

// Mount API route handlers
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);

// Start server only when this file is run directly (not imported for testing)
if (require.main === module) {
  app.listen(process.env.PORT || port, () => {
    console.log(`API is now online at port ${process.env.PORT || port}`);
  });
}

// Export app and mongoose instance for testing or external use
module.exports = { app, mongoose };
