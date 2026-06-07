const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("FamilyMember", {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  application_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  member_uuid: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  member_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  age: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
  },
  gender: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  relation_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  generation_no: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  linked_member_uuid: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
}, {
  tableName: "family_members",
  indexes: [
    { fields: ["application_id"] },
    { unique: true, fields: ["application_id", "member_uuid"] },
  ],
});
