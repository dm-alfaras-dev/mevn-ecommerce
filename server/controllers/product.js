const Product = require("../models/Product");
const { errorHandler } = require("../auth");

// Create a new product
module.exports.createProduct = (req, res) => {
  // Validate required fields
  if (!req.body.name) {
    return res.status(400).send({ error: "Product name is required" });
  } else if (!req.body.description) {
    return res.status(400).send({ error: "Product description is required" });
  } else if (!req.body.price) {
    return res.status(400).send({ error: "Product price is required" });
  } else {
    // Check for duplicate product name
    return Product.findOne({ name: req.body.name })
      .then((existingProduct) => {
        if (existingProduct) {
          return res.status(409).send({ error: "Product already exists" });
        } else {
          // Create and save new product
          let newProduct = new Product({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
          });

          return newProduct
            .save()
            .then((result) => res.status(201).send({ message: "Product created successfully", product: result }))
            .catch((error) => errorHandler(error, req, res));
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Get all products
module.exports.getAllProducts = (req, res) => {
  return Product.find({})
    .then((result) => res.status(200).send({ products: result }))
    .catch((error) => errorHandler(error, req, res));
};

// Get all active products
module.exports.getAllActive = (req, res) => {
  // Filter for active products only
  return Product.find({ isActive: true })
    .then((result) => res.status(200).send({ active: result }))
    .catch((error) => errorHandler(error, req, res));
};

// Get a single product by ID
module.exports.getProduct = (req, res) => {
  return Product.findById(req.params.productId)
    .then((product) => {
      if (!product) {
        return res.status(404).send({ error: "Product not found" });
      }
      return res.status(200).send(product);
    })
    .catch((err) => errorHandler(err, req, res));
};

// Update a product by ID
module.exports.updateProduct = (req, res) => {
  let updatedProduct = {
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
  };

  // Update product fields in database
  return Product.findByIdAndUpdate(req.params.productId, updatedProduct)
    .then((product) => {
      if (product) {
        res.status(200).send({ message: "Product updated successfully" });
      } else {
        res.status(404).send({ error: "Product not found" });
      }
    })
    .catch((error) => errorHandler(error, req, res));
};

// Archive (deactivate) a product by ID
module.exports.archiveProduct = (req, res) => {
  // Set isActive to false
  return Product.findByIdAndUpdate(req.params.productId, { isActive: false })
    .then((product) => {
      if (product) {
        // Check if already inactive
        if (!product.isActive) {
          return res.status(200).send({
            message: "Product already archived",
            archivedProduct: product,
          });
        } else {
          return res.status(200).send({ message: "Product archived successfully" });
        }
      } else {
        res.status(404).send({ error: "Product not found" });
      }
    })
    .catch((error) => errorHandler(error, req, res));
};

// Activate a product by ID
module.exports.activateProduct = (req, res) => {
  // Set isActive to true
  return Product.findByIdAndUpdate(req.params.productId, { isActive: true })
    .then((product) => {
      if (product) {
        // Check if already active
        if (product.isActive) {
          return res.status(200).send({
            message: "Product already activated",
            archivedProduct: product,
          });
        } else {
          return res.status(200).send({ message: "Product activated successfully" });
        }
      } else {
        res.status(404).send({ error: "Product not found" });
      }
    })
    .catch((error) => errorHandler(error, req, res));
};

// Search products by exact name
module.exports.searchByName = (req, res) => {
  return Product.find({ name: req.body.name })
    .then((product) => res.status(200).send(product))
    .catch((error) => errorHandler(error, req, res));
};

// Search products by price range
module.exports.searchByPrice = (req, res) => {
  // Build price filter with optional min and max bounds
  const query = { price: {} };

  if (req.body.minPrice) query.price.$gte = req.body.minPrice;
  if (req.body.maxPrice) query.price.$lte = req.body.maxPrice;

  return Product.find(query)
    .then((product) => res.status(200).send(product))
    .catch((error) => errorHandler(error, req, res));
};
