const express = require("express");
const paymentController = require("../controllers/paymentController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/create-order", asyncHandler(paymentController.createOrder));
router.post("/verify", asyncHandler(paymentController.verifyPayment));
router.post("/callback", asyncHandler(paymentController.paymentCallback));

module.exports = router;
