const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Payment", {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  application_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  razorpay_order_id: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  razorpay_payment_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  razorpay_signature: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  amount: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  payment_status: {
    type: DataTypes.ENUM("CREATED", "SUCCESS", "FAILED"),
    allowNull: false,
    defaultValue: "CREATED",
  },
}, {
  tableName: "payments",
  indexes: [
    { fields: ["application_id"] },
    { unique: true, fields: ["razorpay_order_id"] },
  ],
});
