const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order");
const { verify, verifyAdmin } = require("../auth");

router.post("/checkout", verify, orderController.checkout);
router.get("/my-orders", verify, orderController.getUserOrders);
router.get("/all-orders", verify, verifyAdmin, orderController.getAllOrders);
router.patch("/:orderId/status", verify, verifyAdmin, orderController.updateOrderStatus);

module.exports = router;
