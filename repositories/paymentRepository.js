const { Payment } = require("../models");

async function createPayment(data, options = {}) {
  return Payment.create(data, options);
}

async function findByOrderId(orderId) {
  return Payment.findOne({ where: { razorpay_order_id: orderId } });
}

async function updatePayment(id, data, options = {}) {
  await Payment.update(data, {
    where: { id },
    ...options,
  });
  return Payment.findByPk(id, options);
}

module.exports = {
  createPayment,
  findByOrderId,
  updatePayment,
};
