import { Router } from "express";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("host"));

router.get("/", async (req, res) => {
  const quizzes = await Quiz.find({ host: req.user._id }).sort({ createdAt: -1 });
  res.json(quizzes);
});

router.post("/", async (req, res) => {
  if (!req.body.title?.trim()) return res.status(400).json({ message: "Quiz title is required" });
  const quiz = await Quiz.create({ title: req.body.title.trim(), description: req.body.description || "", host: req.user._id });
  res.status(201).json(quiz);
});

router.get("/:id", async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, host: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  const questions = await Question.find({ quiz: quiz._id }).sort({ order: 1 });
  res.json({ quiz, questions: questions.map(q => ({ ...q.toObject(), correctIndex: q.correctIndex })) });
});

router.post("/:id/questions", async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, host: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  const { text, options, correctIndex, points = 100 } = req.body;
  if (!text?.trim() || !Array.isArray(options) || options.length < 2 || options.some(x => !String(x).trim()) ||
      !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length)
    return res.status(400).json({ message: "Provide question text, at least 2 options and a valid correct option" });
  const count = await Question.countDocuments({ quiz: quiz._id });
  const question = await Question.create({ quiz: quiz._id, text, options, correctIndex, points, order: count });
  res.status(201).json(question);
});

router.delete("/:id/questions/:questionId", async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, host: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  await Question.deleteOne({ _id: req.params.questionId, quiz: quiz._id });
  res.json({ message: "Question deleted" });
});

router.delete("/:id", async (req, res) => {
  const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, host: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  await Question.deleteMany({ quiz: quiz._id });
  res.json({ message: "Quiz deleted" });
});

export default router;
