const { app, connectDatabase } = require("./app");
const port = process.env.PORT || 3000;
connectDatabase()
  .then(() => app.listen(port, () => console.log(`Task Management App running at http://localhost:${port}`)))
  .catch(err => { console.error("Database connection failed:", err.message); process.exit(1); });
