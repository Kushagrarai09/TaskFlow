import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(port, "0.0.0.0", () => console.log(`TaskFlow API listening on ${port}`));
} catch (error) {
  console.error("Failed to start TaskFlow API:", error.message);
  process.exit(1);
}
