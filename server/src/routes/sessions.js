import { Router } from "express";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Session from "../models/Session.js";
import Result from "../models/Result.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { makeJoinCode } from "../utils/joinCode.js";

const router = Router();
router.use(protect);

router.post("/", allowRoles("host"), async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.body.quizId, host: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  if (!(await Question.exists({ quiz: quiz._id }))) return res.status(400).json({ message: "Add at least one question first" });
  let code;
  do { code = makeJoinCode(); } while (await Session.exists({ code, status: { $ne: "finished" } }));
  const session = await Session.create({ quiz: quiz._id, host: req.user._id, code });
  res.status(201).json({ sessionId: session._id, code: session.code });
});

router.post("/join", allowRoles("player"), async (req, res) => {
  const code = String(req.body.code || "").toUpperCase().trim();
  const session = await Session.findOne({ code, status: "waiting" });
  if (!session) return res.status(404).json({ message: "Room not found or already started" });
  const existing = session.players.find(p => String(p.user) === String(req.user._id));
  if (!existing) {
    session.players.push({ user: req.user._id, name: req.user.name, score: 0 });
    await session.save();
  }
  res.json({ sessionId: session._id, code: session.code, status: session.status });
});

router.get("/:id/analytics", allowRoles("host"), async (req, res) => {
  const session = await Session.findOne({ _id: req.params.id, host: req.user._id }).populate("quiz");
  if (!session) return res.status(404).json({ message: "Session not found" });
  const questions = await Question.find({ quiz: session.quiz._id }).sort({ order: 1 });
  const stats = await Result.aggregate([
    { $match: { session: session._id } },
    { $group: { _id: "$question", total: { $sum: 1 }, correct: { $sum: { $cond: ["$isCorrect", 1, 0] } } } }
  ]);
  const topScorers = [...session.players].sort((a,b) => b.score-a.score).slice(0, 10);
  res.json({
    questionStats: questions.map(q => {
      const s = stats.find(x => String(x._id) === String(q._id));
      return { question: q.text, totalAnswers: s?.total || 0, correctPercentage: s?.total ? Math.round(s.correct / s.total * 100) : 0 };
    }),
    topScorers
  });
});

export default router;
