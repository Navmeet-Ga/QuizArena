import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true },
  question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
  player: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  selectedIndex: { type: Number, required: true },
  isCorrect: { type: Boolean, required: true },
  pointsAwarded: { type: Number, default: 0 },
  responseMs: { type: Number, default: 0 }
}, { timestamps: true });

resultSchema.index({ session: 1, question: 1, player: 1 }, { unique: true });
export default mongoose.model("Result", resultSchema);
