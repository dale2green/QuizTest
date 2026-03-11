import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const db = new pg.Client({
  user: "postgres",
  host: "172.20.133.115",
  database: "world",
  password: "Freddy",
  port: 5432
});

const app = express();
const port = 3000;

await db.connect();

// Load quiz data once
let quiz = [];
try {
  const result = await db.query("SELECT * FROM flags");
  quiz = result.rows; // keep ISO codes as-is
} catch (err) {
  console.error("Error loading flags:", err);
}

let totalCorrect = 0;
let currentQuestion = {};


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// home page
app.get("/", (req, res) => {
  totalCorrect = 0;
  nextQuestion();
  console.log("FLAG FOR QUESTION:", currentQuestion.flag);
  res.render("index.ejs", { question: currentQuestion });
});

// answer
app.post("/submit", (req, res) => {
  const answer = req.body.answer.trim().toLowerCase();
  const correctAnswer = currentQuestion.name.toLowerCase();

  const isCorrect = answer === correctAnswer;

  if (!isCorrect) {
    return res.render("index.ejs", {
      question: currentQuestion,
      wasCorrect: false,
      totalScore: totalCorrect
    });
  }

  totalCorrect++;
  nextQuestion();
  console.log("FLAG FOR QUESTION:", currentQuestion.flag);

  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: true,
    totalScore: totalCorrect
  });
});

function nextQuestion() {
  currentQuestion = quiz[Math.floor(Math.random() * quiz.length)];
}

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});