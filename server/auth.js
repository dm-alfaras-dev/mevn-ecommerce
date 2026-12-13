const jwt = require("jsonwebtoken");

// Generate a signed JWT access token containing basic user details
module.exports.createAccessToken = (user) => {
  const data = {
    id: user._id,
    email: user.email,
    isAdmin: user.isAdmin,
  };
  return jwt.sign(data, process.env.JWT_SECRET_KEY, {});
};

// Middleware to verify the Bearer token from the Authorization header
module.exports.verify = (req, res, next) => {
  let token = req.headers.authorization;

  // Reject request if no Authorization header is provided
  if (typeof token === "undefined") {
    return res.send({
      auth: "Failed. No Token",
    });
  } else {
    // Remove the "Bearer " prefix (first 7 characters) to extract the raw token
    token = token.slice(7, token.length);

    // Verify token signature and expiration using the secret key
    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decodedToken) => {
      if (err) {
        return res.status(403).send({
          auth: "Failed",
          message: err.message,
        });
      } else {
        // Attach decoded user payload to request and proceed to next middleware/route
        req.user = decodedToken;
        next();
      }
    });
  }
};

// Middleware to restrict access to admin users (must run after verify)
module.exports.verifyAdmin = (req, res, next) => {
  if (req.user.isAdmin) {
    next();
  } else {
    return res.status(401).send({
      auth: "Failed",
      message: "Action Forbidden",
    });
  }
};

// Global Express error-handling middleware
module.exports.errorHandler = (err, req, res, next) => {
  const statusCode = err.status || 500;
  const errorMessage = err.message || "Internal Server Error";
  res.status(statusCode).json({
    error: {
      message: errorMessage,
      errorCode: err.code || "SERVER_ERROR",
      details: err || null,
    },
  });
};
