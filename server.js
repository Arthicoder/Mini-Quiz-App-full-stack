import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import mongoose from "mongoose";
import QuizResult from "./models/QuizResult.js";

dotenv.config();
const app = express();
const PORT = 3000;

// ✅ Connect MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB Error:", err));

app.use(express.json());
app.use(express.static("public")); // serve frontend files

const GROQ_API_KEY = process.env.GROQ_API_KEY;

// === Generate Quiz ===
app.post("/generate-quiz", async (req, res) => {
  const { topic, difficulty, numQuestions } = req.body;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a quiz generator. Respond ONLY in JSON with MCQs including options, answer, and explanation."
          },
          {
            role: "user",
            content: `Generate a quiz on topic: ${topic}. Difficulty: ${difficulty}. Number of Questions: ${numQuestions}. Format must be:
{
  "questions":[
    {"question":"...","options":["A","B","C","D"],"answer":"B","explanation":"..."},
    ...
  ]
}`
          }
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

// === Save Quiz Result ===
app.post("/save-result", async (req, res) => {
  try {
    const quizResult = new QuizResult(req.body);
    await quizResult.save();
    res.json({ success: true, message: "Result saved successfully" });
  } catch (err) {
    console.error("Error saving result:", err);
    res.status(500).json({ success: false, error: "Failed to save result" });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));

