require("dotenv").config();

module.exports = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "vamsavruksham",
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  dialect: "mysql",
  logging: process.env.DB_LOGGING === "true" ? console.log : false,
};
