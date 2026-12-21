require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const errorHandler = require("./src/middleware/errorhandler");
const notFound = require("./src/middleware/notFound")
const pharmacyRoutes = require("./src/routes/pharmacyRoutes");
const { getMailerStatus, verifyMailer } = require("./src/config/mailer");
const { EMAIL_VERIFICATION_REQUIRED } = require("./src/config/authPolicy");

const app = express();

// Render terminates TLS at its proxy. Trust exactly that first hop so request
// IPs and rate-limit keys represent the browser rather than the shared proxy.
app.set("trust proxy", 1);

const configuredOrigins = [process.env.CLIENT_URL, process.env.CLIENT_URLS]
  .filter(Boolean)
  .join(",");
const allowedOrigins = configuredOrigins
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
allowedOrigins.push(
  "http://localhost:5173",
  "https://soft-nation-dev.github.io",
);
const allowedOriginSet = new Set(allowedOrigins);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOriginSet.has(origin)) return callback(null, true);
    return callback(new Error(`CORS origin not allowed: ${origin}`));
  },
}));
app.use(express.json({ limit: "10kb"}));
app.use("/api/pharmacies", pharmacyRoutes);


app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PharmCare API is running",
    policies: {
      emailVerificationRequired: EMAIL_VERIFICATION_REQUIRED,
    },
    services: {
      email: getMailerStatus(),
    },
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
      void verifyMailer();
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
