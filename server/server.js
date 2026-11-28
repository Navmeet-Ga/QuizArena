import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Server } from "socket.io";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/auth.js";
import quizRoutes from "./src/routes/quizzes.js";
import sessionRoutes from "./src/routes/sessions.js";
import { attachQuizSocket } from "./src/socket/quizSocket.js";

dotenv.config();
await connectDB();

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (health checks, server-to-server) and configured frontends.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
};
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ 
  status: "ok", 
  app: "QuizArena",
  database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
}));

// Gracefully handle requests when DB is not yet connected
app.use((req, res, next) => {
  if (req.path === "/api/health") return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is not connected. Please configure MONGO_URI in Render dashboard."
    });
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/sessions", sessionRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});
attachQuizSocket(io);

const port = process.env.PORT || 5000;
server.listen(port, () => console.log(`QuizArena API running on http://localhost:${port}`));
