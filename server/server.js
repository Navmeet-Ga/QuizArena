import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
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
app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "QuizArena" }));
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
