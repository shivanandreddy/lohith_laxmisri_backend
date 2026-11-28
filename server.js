import dotenv from "dotenv";
dotenv.config();
import express from "express";

import cors from "cors";
import morgan from "morgan";

import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import settingsRoutes from "./routes/setting.routes.js";
import productRoutes from "./routes/product.routes.js";

const app = express();

// Middleware
const allowedOrigins = [
  "https://laxmisri.com",
  "https://www.laxmisri.com",
  "https://lohith-laxmisri-backend.onrender.com",
  "https://lohith-laxmisri-frontend.vercel.app",
  "http://localhost:3000",
  "http://localhost:5173"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/products", productRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "API server is running",
  });
});

// Error handler for unexpected errors
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;
const RENDER_URL = process.env.RENDER_EXTERNAL_URL || "https://lohith-laxmisri-backend.onrender.com";
const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000; // 14 minutes

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      // Self-ping every 14 minutes to prevent Render free-tier sleep
      setInterval(async () => {
        try {
          const response = await fetch(RENDER_URL);
          console.log(`[Keep-Alive] Pinged ${RENDER_URL} - Status: ${response.status}`);
        } catch (err) {
          console.error("[Keep-Alive] Ping failed:", err.message);
        }
      }, KEEP_ALIVE_INTERVAL);
    });
  } catch (error) {
    console.error("Failed to connect to database:", error.message);
    process.exit(1);
  }
}

startServer();