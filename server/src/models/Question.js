import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  text: { type: String, required: true },
  options: { type: [String], validate: v => v.length >= 2 },
  correctIndex: { type: Number, required: true, min: 0 },
  points: { type: Number, default: 100, min: 0 },
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Question", questionSchema);
