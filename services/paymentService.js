const crypto = require("node:crypto");
const Razorpay = require("razorpay");
const razorpayConfig = require("../config/razorpay");
const { sequelize } = require("../models");
const applicationRepository = require("../repositories/applicationRepository");
const paymentRepository = require("../repositories/paymentRepository");

function getRazorpay() {
  if (!razorpayConfig.keyId || !razorpayConfig.keySecret) {
    const error = new Error("Razorpay keys are not configured");
    error.statusCode = 500;
    throw error;
  }

  return new Razorpay({
    key_id: razorpayConfig.keyId,
    key_secret: razorpayConfig.keySecret,
  });
}

async function createOrder(applicationId) {
  const application = await applicationRepository.findById(applicationId);
  if (!application) {
    const error = new Error("Application not found");
    error.statusCode = 404;
    throw error;
  }

  const razorpay = getRazorpay();
  const order = await razorpay.orders.create({
    amount: razorpayConfig.amount,
    currency: razorpayConfig.currency,
    receipt: application.application_no,
    notes: {
      application_no: application.application_no,
      mobile_no: application.mobile_no,
    },
  });

  await paymentRepository.createPayment({
    application_id: application.id,
    razorpay_order_id: order.id,
    amount: order.amount,
    payment_status: "CREATED",
  });

  return {
    key: razorpayConfig.keyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
  };
}

async function verifyPayment(payload) {
  if (!razorpayConfig.keySecret) {
    const error = new Error("Razorpay key secret is not configured");
    error.statusCode = 500;
    throw error;
  }

  const orderId = payload.orderId || payload.razorpay_order_id;
  const paymentId = payload.paymentId || payload.razorpay_payment_id;
  const signature = payload.signature || payload.razorpay_signature;

  if (!orderId || !paymentId || !signature) {
    const error = new Error("Order id, payment id and signature are required");
    error.statusCode = 400;
    throw error;
  }

  const payment = await paymentRepository.findByOrderId(orderId);
  if (!payment) {
    const error = new Error("Payment order not found");
    error.statusCode = 404;
    throw error;
  }

  const expected = crypto
    .createHmac("sha256", razorpayConfig.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (expected !== signature) {
    await paymentRepository.updatePayment(payment.id, {
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      payment_status: "FAILED",
    });
    await applicationRepository.updateApplication(payment.application_id, { status: "FAILED" });
    const error = new Error("Invalid payment signature");
    error.statusCode = 400;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    await paymentRepository.updatePayment(payment.id, {
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      payment_status: "SUCCESS",
    }, { transaction });
    await applicationRepository.updateApplication(payment.application_id, {
      status: "PAID",
    }, { transaction });
  });

  const application = await applicationRepository.findById(payment.application_id);

  return {
    verified: true,
    applicationId: payment.application_id,
    applicationNo: application?.application_no,
  };
}

module.exports = {
  createOrder,
  verifyPayment,
};
