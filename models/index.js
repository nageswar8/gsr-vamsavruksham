const { Sequelize } = require("sequelize");
const dbConfig = require("../config/database");

const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  logging: dbConfig.logging,
  define: {
    underscored: true,
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
});

const Application = require("./application")(sequelize);
const FamilyMember = require("./familyMember")(sequelize);
const Payment = require("./payment")(sequelize);

Application.hasMany(FamilyMember, {
  foreignKey: "application_id",
  as: "familyMembers",
  onDelete: "CASCADE",
});
FamilyMember.belongsTo(Application, {
  foreignKey: "application_id",
  as: "application",
});

Application.hasMany(Payment, {
  foreignKey: "application_id",
  as: "payments",
  onDelete: "CASCADE",
});
Payment.belongsTo(Application, {
  foreignKey: "application_id",
  as: "application",
});

module.exports = {
  sequelize,
  Sequelize,
  Application,
  FamilyMember,
  Payment,
};
