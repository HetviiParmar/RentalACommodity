require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/error');

const authRoutes = require('./routes/authRoutes');
const listingRoutes = require('./routes/listingRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');

const app = express();

// ------------------- DATABASE CONNECTION -------------------
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI is missing in .env file");
  process.exit(1);
}

connectDB();  // Connect to MongoDB

// ------------------- MIDDLEWARE -------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS FIXED
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

app.use(helmet());

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests. Try again later.'
}));

// Serve uploaded files
app.use("/uploads", express.static("uploads"));

// Serve generated invoices (PDFs)
app.use(
  "/invoices",
  express.static(path.join(__dirname, "invoices"))
);

// ------------------- HEALTH CHECK -------------------
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RentalCommodity API is running",
    timestamp: new Date()
  });
});

// ------------------- ROUTES -------------------
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);

// Custom error middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ------------------- START SERVER -------------------
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`
============================================================
    🚀 RentalCommodity API Server Started
    🌍 Environment: ${process.env.NODE_ENV}
    🔌 Port: ${PORT}
    📦 DB: Connected to MongoDB
============================================================
  `);
});

// ------------------- GLOBAL ERROR HANDLER -------------------
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED ERROR:", err.message);
  server.close(() => process.exit(1));
});
