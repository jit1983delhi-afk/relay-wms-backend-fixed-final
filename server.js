import dotenv from "dotenv";
import app from "./app.js"; // ✅ correct path
import { sequelize } from "./models/index.js"; // ✅ correct path

dotenv.config();

const PORT = process.env.PORT || 10000;

// ✅ Test database connection before starting server
(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully!");

    // ✅ Add health route before starting the server
    app.get("/", (req, res) => {
      res.send("✅ Relay WMS Backend is live and healthy");
    });

    // ✅ Start server
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log("🌐 Relay WMS Backend is running and connected to Render!");
    });
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1); // Stop the server if DB connection fails
  }
})();
