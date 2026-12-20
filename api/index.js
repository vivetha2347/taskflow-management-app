const { app, connectDatabase } = require("../app");
module.exports = async (req, res) => {
  try {
    await connectDatabase();
    return app(req, res);
  } catch (error) {
    console.error("Database connection failed:", error.message);
    return res.status(503).json({ message: "Database is unavailable. Check the MONGODB_URI environment variable." });
  }
};
