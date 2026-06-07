require("dotenv").config();

module.exports = {
  keyId: process.env.RAZORPAY_KEY_ID || "",
  keySecret: process.env.RAZORPAY_KEY_SECRET || "",
  amount: Number(process.env.PAYMENT_AMOUNT || 9900),
  currency: process.env.PAYMENT_CURRENCY || "INR",
};
