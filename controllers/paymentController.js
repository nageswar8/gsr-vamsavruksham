const paymentService = require("../services/paymentService");

async function createOrder(req, res) {
  const result = await paymentService.createOrder(req.body.applicationId);
  res.status(201).json(result);
}

async function verifyPayment(req, res) {
  const result = await paymentService.verifyPayment(req.body);
  res.json(result);
}

async function paymentCallback(req, res) {
  try {
    const result = await paymentService.verifyPayment(req.body);
    const applicationNo = encodeURIComponent(result.applicationNo || "");
    res.redirect(`/view/${applicationNo}?print=1`);
  } catch (error) {
    const applicationNo = req.body?.applicationNo || "";
    const query = new URLSearchParams({
      error: error.message || "Payment verification failed",
    });
    res.redirect(`/payment.html${applicationNo ? `?applicationNo=${encodeURIComponent(applicationNo)}&${query}` : `?${query}`}`);
  }
}

module.exports = {
  createOrder,
  paymentCallback,
  verifyPayment,
};
