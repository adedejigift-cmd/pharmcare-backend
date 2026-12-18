require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const errorHandler = require("./src/middleware/errorhandler");
const notFound = require("./src/middleware/notFound")
const pharmacyRoutes = require("./src/routes/pharmacyRoutes");

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : true,
}));
app.use(express.json({ limit: "10kb"}));
app.use("/api/pharmacies", pharmacyRoutes);


app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PharmCare API is running",
  });
});

app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/users", require("./src/routes/userRoutes"));
app.use("/api/products", require("./src/routes/productRoutes"));
app.use("/api/inventory", require("./src/routes/inventoryRoutes"));
app.use("/api/discovery", require("./src/routes/discoveryRoutes"));
app.use("/api/intelligence", require("./src/routes/intelligenceRoutes"));

app.use(notFound);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;


const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`PharmCare server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
