require("dotenv").config();

const app = require("./app");
const { sequelize } = require("./models");

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    await sequelize.authenticate();
    app.listen(PORT, () => {
      console.log(`Vamsavruksham server running at http://localhost:${PORT}/home.html`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();
