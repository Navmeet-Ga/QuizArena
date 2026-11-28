import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  code: { type: String, required: true, unique: true, index: true },
  status: { type: String, enum: ["waiting", "active", "finished"], default: "waiting" },
  currentQuestion: { type: Number, default: -1 },
  questionEndsAt: { type: Date, default: null },
  players: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, name: String, score: { type: Number, default: 0 } }]
}, { timestamps: true });

export default mongoose.model("Session", sessionSchema);
