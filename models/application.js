const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Application", {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  application_no: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  mobile_no: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("PENDING_PAYMENT", "PAID", "FAILED"),
    allowNull: false,
    defaultValue: "PENDING_PAYMENT",
  },
}, {
  tableName: "applications",
  indexes: [
    { fields: ["mobile_no"] },
    { unique: true, fields: ["application_no"] },
  ],
});
