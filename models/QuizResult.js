import mongoose from "mongoose";

const AnswerSchema = new mongoose.Schema({
  question: String,
  selected: String,
  correct: String,
  isCorrect: Boolean
});

const QuizResultSchema = new mongoose.Schema({
  username: { type: String, required: true },
  topic: { type: String, required: true },
  difficulty: { type: String, default: "medium" },
  numQuestions: { type: Number, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  answers: [AnswerSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("QuizResult", QuizResultSchema);
