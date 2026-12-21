
// import "dotenv/config";

// import express from "express";
// import cors from "cors";
// import morgan from "morgan";
// import mongoose from "mongoose";

// import connectDB from "./config/db.js";

// import chatRoutes from "./routes/chatRoutes.js";
// import memoryRoutes from "./routes/memoryRoutes.js";
// import graphRoutes from "./routes/graphRoutes.js";
// import exportRoutes from "./routes/exportRoutes.js";

// import notFound from "./middleware/notFound.js";
// import errorHandler from "./middleware/errorHandler.js";

// const app = express();

// // ================================
// // Middleware
// // ================================

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL || "http://localhost:5173"
//   })
// );

// app.use(express.json({ limit: "10mb" }));

// app.use(
//   express.urlencoded({
//     extended: true,
//     limit: "10mb"
//   })
// );

// if (process.env.NODE_ENV !== "production") {
//   app.use(morgan("dev"));
// }

// // ================================
// // Health Check
// // ================================

// app.get("/", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Welcome to MemoryVault API"
//   });
// });

// app.get("/api/health", (req, res) => {
//   const dbStatus =
//     mongoose.connection.readyState === 1
//       ? "Connected"
//       : mongoose.connection.readyState === 2
//       ? "Connecting"
//       : "Disconnected";

//   res.status(200).json({
//     success: true,
//     message: "MemoryVault API is running",
//     database: dbStatus,
//     timestamp: new Date().toISOString()
//   });
// });

// // ================================
// // API Routes
// // ================================

// app.use("/api/chats", chatRoutes);
// app.use("/api/memories", memoryRoutes);
// app.use("/api/graphs", graphRoutes);
// app.use("/api/export", exportRoutes);

// // ================================
// // Error Handling
// // ================================

// app.use(notFound);
// app.use(errorHandler);

// // ================================
// // Start Server
// // ================================

// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
//     await connectDB();

//     const server = app.listen(PORT, () => {
//       console.log("--------------------------------");
//       console.log("MemoryVault Backend Started");
//       console.log(`Server: http://localhost:${PORT}`);
//       console.log(
//         `Health: http://localhost:${PORT}/api/health`
//       );
//       console.log("MongoDB: Connected");
//       console.log("--------------------------------");
//     });

//     server.on("error", (error) => {
//       if (error.code === "EADDRINUSE") {
//         console.error("--------------------------------");
//         console.error(`MemoryVault Startup Failed: port ${PORT} is already in use`);
//         console.error(`Stop the existing server or set PORT in server/.env to another port.`);
//         console.error("--------------------------------");
//       } else {
//         console.error("MemoryVault Server Error:", error.message);
//       }

//       process.exit(1);
//     });

//   } catch (error) {
//     console.error("--------------------------------");
//     console.error("MemoryVault Startup Failed");
//     console.error(error.message);
//     console.error("--------------------------------");

//     process.exit(1);
//   }
// };

// startServer();

import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import mongoose from "mongoose";

import connectDB from "./config/db.js";

import chatRoutes from "./routes/chatRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";
import graphRoutes from "./routes/graphRoutes.js";
import exportRoutes from "./routes/exportRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to MemoryVault API"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1
      ? "Connected"
      : mongoose.connection.readyState === 2
      ? "Connecting"
      : "Disconnected";

  res.status(200).json({
    success: true,
    message: "MemoryVault API is running",
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/memories", memoryRoutes);
app.use("/api/graphs", graphRoutes);
app.use("/api/export", exportRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`MemoryVault API running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is already in use.`);
      } else {
        console.error("Server error:", error);
      }
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
