import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";

const safeQuestion = q => ({ id: q._id, text: q.text, options: q.options, points: q.points });

async function leaderboard(sessionId) {
  const s = await Session.findById(sessionId);
  return (s?.players || []).map(p => ({ userId: String(p.user), name: p.name, score: p.score }))
    .sort((a,b) => b.score-a.score);
}

export function attachQuizSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await User.findById(decoded.id).select("-password");
      if (!socket.user) return next(new Error("User not found"));
      next();
    } catch { next(new Error("Unauthorized")); }
  });

  io.on("connection", socket => {
    socket.on("room:join", async ({ code } = {}, ack = () => {}) => {
      try {
        const session = await Session.findOne({ code: String(code || "").toUpperCase(), status: { $ne: "finished" } });
        if (!session) return ack({ error: "Room not found" });
        const isHost = String(session.host) === String(socket.user._id);
        const isPlayer = session.players.some(p => String(p.user) === String(socket.user._id));
        if (!isHost && !isPlayer) return ack({ error: "Join this room using the join form first" });
        socket.join(String(session._id));
        ack({ ok: true, status: session.status });
        io.to(String(session._id)).emit("room:players", { players: session.players.map(p => ({ name: p.name, score: p.score })) });
        if (session.status === "active") {
          const questions = await Question.find({ quiz: session.quiz }).sort({ order: 1 });
          const q = questions[session.currentQuestion];
          if (q) socket.emit("question:started", { question: safeQuestion(q), index: session.currentQuestion, total: questions.length, endsAt: session.questionEndsAt });
        }
      } catch (e) { ack({ error: e.message }); }
    });

    socket.on("host:start", async ({ sessionId } = {}, ack = () => {}) => {
      try {
        const session = await Session.findOne({ _id: sessionId, host: socket.user._id, status: "waiting" });
        if (!session) return ack({ error: "Waiting room not found or you are not its host" });
        const questions = await Question.find({ quiz: session.quiz }).sort({ order: 1 });
        if (!questions.length) return ack({ error: "No questions in this quiz" });
        session.status = "active";
        session.currentQuestion = 0;
        const seconds = Number(process.env.QUESTION_SECONDS || 20);
        session.questionEndsAt = new Date(Date.now() + seconds * 1000);
        await session.save();
        const q = questions[0];
        io.to(String(session._id)).emit("question:started", { question: safeQuestion(q), index: 0, total: questions.length, endsAt: session.questionEndsAt });
        ack({ ok: true });
        setTimeout(() => closeQuestion(io, String(session._id)), seconds * 1000);
      } catch (e) { ack({ error: e.message }); }
    });

    socket.on("answer:submit", async ({ sessionId, selectedIndex, responseMs } = {}, ack = () => {}) => {
      try {
        const session = await Session.findById(sessionId);
        if (!session || session.status !== "active") return ack({ error: "No active question" });
        if (!session.players.some(p => String(p.user) === String(socket.user._id))) return ack({ error: "You are not a player in this room" });
        if (Date.now() > new Date(session.questionEndsAt).getTime()) return ack({ error: "Time is up" });
        const questions = await Question.find({ quiz: session.quiz }).sort({ order: 1 });
        const q = questions[session.currentQuestion];
        if (!q || !Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= q.options.length)
          return ack({ error: "Invalid answer" });
        const already = await Result.exists({ session: session._id, question: q._id, player: socket.user._id });
        if (already) return ack({ error: "You already answered this question" });
        const isCorrect = selectedIndex === q.correctIndex;
        const remaining = Math.max(0, new Date(session.questionEndsAt).getTime() - Date.now());
        const pointsAwarded = isCorrect ? Math.round(q.points * (0.5 + 0.5 * remaining / (Number(process.env.QUESTION_SECONDS || 20) * 1000))) : 0;
        await Result.create({ session: session._id, question: q._id, player: socket.user._id, selectedIndex, isCorrect, pointsAwarded, responseMs: Math.max(0, Number(responseMs) || 0) });
        const player = session.players.find(p => String(p.user) === String(socket.user._id));
        player.score += pointsAwarded;
        await session.save();
        ack({ ok: true, isCorrect, pointsAwarded });
        io.to(String(session._id)).emit("leaderboard:update", { leaderboard: await leaderboard(session._id) });
      } catch (e) {
        if (e.code === 11000) return ack({ error: "You already answered this question" });
        ack({ error: e.message });
      }
    });

    socket.on("host:next", async ({ sessionId } = {}, ack = () => {}) => {
      try {
        const session = await Session.findOne({ _id: sessionId, host: socket.user._id, status: "active" });
        if (!session) return ack({ error: "Active session not found or not your session" });
        await closeQuestion(io, String(session._id), true);
        ack({ ok: true });
      } catch (e) { ack({ error: e.message }); }
    });
  });
}

async function closeQuestion(io, sessionId, manual = false) {
  const session = await Session.findById(sessionId);
  if (!session || session.status !== "active") return;
  if (!manual && Date.now() < new Date(session.questionEndsAt).getTime()) return;
  const questions = await Question.find({ quiz: session.quiz }).sort({ order: 1 });
  const next = session.currentQuestion + 1;
  io.to(sessionId).emit("question:ended", { leaderboard: await leaderboard(sessionId) });
  if (next >= questions.length) {
    session.status = "finished";
    session.questionEndsAt = null;
    await session.save();
    io.to(sessionId).emit("quiz:finished", { leaderboard: await leaderboard(sessionId) });
    return;
  }
  session.currentQuestion = next;
  const seconds = Number(process.env.QUESTION_SECONDS || 20);
  session.questionEndsAt = new Date(Date.now() + seconds * 1000);
  await session.save();
  io.to(sessionId).emit("question:started", { question: safeQuestion(questions[next]), index: next, total: questions.length, endsAt: session.questionEndsAt });
  setTimeout(() => closeQuestion(io, sessionId), seconds * 1000);
}
