const startBtn = document.getElementById("startQuiz");
const topicInput = document.getElementById("topic");
const quizContainer = document.getElementById("quizContainer");
const submitBtn = document.getElementById("submitQuiz");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");
const resultDiv = document.getElementById("result");

let quizData = [];
let currentIndex = 0;
let selectedAnswers = [];

// Start Quiz
startBtn.addEventListener("click", async () => {
  const topic = topicInput.value.trim();
  if (!topic) {
    alert("Please enter a topic!");
    return;
  }

  quizContainer.innerHTML = "⏳ Loading quiz...";
  resultDiv.innerText = "";
  submitBtn.style.display = "block";
  progressContainer.style.display = "block";
  progressBar.style.width = "0%";
  selectedAnswers = [];
  currentIndex = 0;

  try {
    const res = await fetch("/generate-quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;

    try {
      quizData = JSON.parse(text).questions;
    } catch {
      quizContainer.innerHTML = `<pre>${text}</pre>`;
      return;
    }

    renderQuestion(currentIndex);
    updateProgress();
  } catch (err) {
    console.error(err);
    quizContainer.innerHTML = "❌ Error generating quiz.";
  }
});

function renderQuestion(index) {
  const q = quizData[index];
  quizContainer.innerHTML = `
    <div class="question">
      <p>Q${index + 1}/${quizData.length}: ${q.question}</p>
      ${q.options
        .map(
          (opt, i) => `
        <label>
          <input type="radio" name="q${index}" value="${opt}" ${
            selectedAnswers[index] === i ? "checked" : ""
          }>
          ${opt}
        </label>
      `
        )
        .join("")}
    </div>
    <div class="quiz-navigation">
      <button id="prevBtn" class="btn primary-btn" ${
        index === 0 ? "disabled" : ""
      }>Previous</button>
      ${
        index < quizData.length - 1
          ? '<button id="nextBtn" class="btn primary-btn">Next</button>'
          : '<button id="finishBtn" class="btn submit-btn">Finish</button>'
      }  <!-- Finish button -->
    </div>
  `;

  // Record selection
  quizContainer.querySelectorAll("input[type=radio]").forEach((input, i) => {
    input.addEventListener("change", () => {
      selectedAnswers[index] = i;
      updateProgress();
    });
  });

  // Navigation buttons
  const prevBtn = document.getElementById("prevBtn");
  if (prevBtn) prevBtn.addEventListener("click", () => navigateQuestion(-1));

  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", () => navigateQuestion(1));

  const finishBtn = document.getElementById("finishBtn");
  if (finishBtn) finishBtn.addEventListener("click", showResults);

  if (submitBtn) submitBtn.addEventListener("click", showResults); // Finish triggers results
}

// Navigate questions
function navigateQuestion(step) {
  currentIndex += step;
  renderQuestion(currentIndex);
}

// Update progress bar
function updateProgress() {
  const answered = selectedAnswers.filter((a) => a !== undefined).length;
  const total = quizData.length;
  progressBar.style.width = `${(answered / total) * 100}%`;
}



function showResults() {
  quizContainer.innerHTML = "";
  progressContainer.style.display = "none";
  submitBtn.style.display = "none";

  let score = 0;
  let answers = [];

  quizData.forEach((q, i) => {
    const selected = selectedAnswers[i];
    const userAnswer = selected !== undefined ? q.options[selected] : "Not answered";
    const correctAnswerLetter = q.answer;
    const selectedLetter = selected !== undefined ? String.fromCharCode(65 + selected) : "N/A";
    const correctAnswerText = q.options[correctAnswerLetter.charCodeAt(0) - 65];

    const isCorrect = selectedLetter === correctAnswerLetter;
    if (isCorrect) score++;

    answers.push({
      question: q.question,
      selected: userAnswer,
      correct: correctAnswerText,
      isCorrect
    });

    const div = document.createElement("div");
    div.classList.add("question");
    div.innerHTML = `
      <p>Q${i + 1}: ${q.question}</p>
      <p>Your Answer: <b>${selectedLetter}. ${userAnswer}</b></p>
      <p>Correct Answer: <b>${correctAnswerLetter}. ${correctAnswerText}</b></p>
      <p class="explanation ${isCorrect ? "correct" : "wrong"}">${q.explanation}</p>
      <hr>
    `;
    quizContainer.appendChild(div);
  });

  resultDiv.innerText = `Your Score: ${score} / ${quizData.length}`;
  quizContainer
    .querySelectorAll(".explanation")
    .forEach((e) => (e.style.display = "block"));


  // ✅ Save result to backend
  const username = prompt("Enter your name to save your result:") || "Anonymous";
  fetch("/save-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      topic: topicInput.value.trim(),
      difficulty: document.getElementById("difficulty")?.value || "medium",
      numQuestions: quizData.length,
      score,
      totalQuestions: quizData.length,
      answers
    })
  });
}
