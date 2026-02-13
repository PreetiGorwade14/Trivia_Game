let player1 = document.getElementById("name1");
let player2 = document.getElementById("name2");
let btn = document.getElementById("start");
let error_div = document.getElementById("err");
let start = document.getElementById("start-section");
let category_div = document.getElementById("category-section");

let categorySelected = document.getElementById("categorySelected");
let quizSection = document.getElementById("quiz-section");
let resultSection = document.getElementById("result-section");
let summarySection = document.getElementById("summary-section");
let qText = document.getElementById("question");
let optionsDiv = document.getElementById("options");
let turnText = document.getElementById("player-turn");
let scoreText = document.getElementById("score");
let roundInfo = document.getElementById("roundInfo");
let categoryInfo = document.getElementById("categoryInfo");
let difficultyInfo = document.getElementById("difficultyInfo");
let nextBtn = document.getElementById("next");
let categoryRoundInfo = document.getElementById("categoryRoundInfo");

let roundNumber = 1;

let roundScoreText = document.getElementById("roundScore");
let nextCategoryBtn = document.getElementById("nextCategory");
let endGameBtn = document.getElementById("endGame");
let winnerText = document.getElementById("winner");
let finalScoreText = document.getElementById("finalScore");

let selectedCategory = "";
let firstPlayerTurn = 1;
let player1Selection = "";
let player2Selection = "";
let selectionActive = true;
let questions = [];

let index = 0;
let score1 = 0;
let score2 = 0;
let currentPlayer = 1;

let allCategories = [
  "music",
  "sport_and_leisure",
  "film_and_tv",
  "arts_and_literature",
  "history",
  "society_and_culture",
  "science",
  "geography",
  "food_and_drink",
  "general_knowledge",
];
let usedCategories = [];

category_div.style.display = "none";
quizSection.style.display = "none";
resultSection.style.display = "none";
summarySection.style.display = "none";

nextCategoryBtn.addEventListener("click", chooseAnotherCategory);
endGameBtn.addEventListener("click", finalEndGame);

function playersInput() {
  btn.addEventListener("click", function () {
    let name1 = player1.value.trim().toLowerCase();
    let name2 = player2.value.trim().toLowerCase();

    if (name1 === "" || name2 === "") {
      error_div.style.display = "block";
      error_div.innerText = "Enter both players name to start the game";
      return;
    } else if (name1 === name2) {
      error_div.style.display = "block";
      error_div.innerText = "Players name should be unique";
      return;
    } else {
      error_div.style.display = "none";
    }

    start.style.display = "none";
    category_div.style.display = "block";

    categorySelection();
  });
}

function categorySelection() {
  categoryRoundInfo.innerText = `Round ${roundNumber}`;
  categorySelected.innerText = `${player1.value}'s turn to select category`;
  let categories = document.querySelectorAll(".category");
  selectionActive = true;

  categories.forEach((category) => {
    if (usedCategories.includes(category.id)) {
      category.style.display = "none";
    } else {
      category.style.display = "block";
    }
  });

  categories.forEach((category) => {
    category.onclick = async function () {
      if (!selectionActive || usedCategories.includes(category.id)) return;

      let currentSelection = category.id;
      error_div.style.display = "none";

      if (firstPlayerTurn === 1) {
        player1Selection = currentSelection;
        firstPlayerTurn = 2;
        categorySelected.innerText =
          `${player1.value} selected: ${player1Selection}\n` +
          `${player2.value}, select the same category`;
      } else {
        player2Selection = currentSelection;
        categorySelected.innerText =
          `${player1.value} selected: ${player1Selection}\n` +
          `${player2.value} selected: ${player2Selection}`;

        if (player1Selection === player2Selection) {
          selectedCategory = player1Selection;
          selectionActive = false;
          usedCategories.push(selectedCategory);
          await fetchQuestionsByCategory(selectedCategory);
        } else {
          error_div.style.display = "block";
          error_div.innerText =
            "Both Player's must select the same category to start the game";

          player1Selection = "";
          player2Selection = "";
          firstPlayerTurn = 1;
          categorySelected.innerText = `${player1.value}'s turn to select category`;
        }
      }
    };
  });
}

async function fetchQuestionsByCategory(category) {
  try {
    let url = `https://the-trivia-api.com/v2/questions?categories=${category}&limit=50`;
    let res = await fetch(url);
    let all = await res.json();

    let easy = all.filter((q) => q.difficulty === "easy").slice(0, 2);
    let medium = all.filter((q) => q.difficulty === "medium").slice(0, 2);
    let hard = all.filter((q) => q.difficulty === "hard").slice(0, 2);

    questions = [...easy, ...medium, ...hard];
    console.log(questions);

    if (questions.length === 6) {
      startQuiz();
    } else {
      error_div.style.display = "block";
      error_div.innerText =
        "Not enough questions found for this category. Please try again.";
      usedCategories.pop();
      selectionActive = true;
      player1Selection = "";
      player2Selection = "";
      firstPlayerTurn = 1;
      categorySelected.innerText = `${player1.value}'s turn to select category`;
    }
  } catch (err) {
    console.error("Fetch failed :", err);
    error_div.style.display = "block";
    error_div.innerText = "Error fetching questions.";
  }
}

function startQuiz() {
  currentPlayer = 1;
  index = 0;
  category_div.style.display = "none";
  quizSection.style.display = "block";
  showQuestion();
}

function showQuestion() {
  if (index >= questions.length) {
    showRoundSummary();
    return;
  }

  let q = questions[index];
  roundInfo.innerText = `Round ${roundNumber} • Question ${index + 1} / ${
    questions.length
  }`;
  categoryInfo.innerText = `Category: ${selectedCategory}`;
  difficultyInfo.innerText = `Difficulty: ${q.difficulty.toUpperCase()}`;
  turnText.innerText = `${
    currentPlayer === 1 ? player1.value : player2.value
  } → Your Turn`;
  qText.innerText = q.question.text;

  nextBtn.disabled = true;
  nextBtn.style.display = "none";

  let allOptions = [...q.incorrectAnswers, q.correctAnswer];
  allOptions.sort(() => Math.random() - 0.5);

  optionsDiv.innerHTML = "";

  allOptions.forEach((option) => {
    let btn = document.createElement("button");
    btn.innerText = option;
    btn.className = "option-btn";
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".option-btn")
        .forEach((b) => (b.disabled = true));
      checkAnswer(option, q.correctAnswer, btn);

      nextBtn.disabled = false;
      nextBtn.style.display = "block";
    });
    optionsDiv.appendChild(btn);
  });

  scoreText.innerText = `${player1.value}: ${score1} | ${player2.value}: ${score2}`;
}

function checkAnswer(selected, correct, selectedBtn) {
  let difficulty = questions[index].difficulty;

  if (selected === correct) {
    selectedBtn.style.backgroundColor = "green";

    if (currentPlayer === 1) {
      if (difficulty === "easy") score1 += 10;
      else if (difficulty === "medium") score1 += 15;
      else score1 += 20;
    } else {
      if (difficulty === "easy") score2 += 10;
      else if (difficulty === "medium") score2 += 15;
      else score2 += 20;
    }
  } else {
    selectedBtn.style.backgroundColor = "red";
    document.querySelectorAll(".option-btn").forEach((b) => {
      if (b.innerText === correct) {
        b.style.backgroundColor = "green";
      }
    });
  }
}

nextBtn.addEventListener("click", () => {
  nextBtn.disabled = true;
  nextBtn.style.display = "none";

  currentPlayer = currentPlayer === 1 ? 2 : 1;
  index++;

  showQuestion();
});

function showRoundSummary() {
  quizSection.style.display = "none";
  summarySection.style.display = "block";

  roundScoreText.innerText = `Current Scores: ${player1.value}: ${score1} | ${player2.value}: ${score2}`;

  if (usedCategories.length === allCategories.length) {
    nextCategoryBtn.disabled = true;
    nextCategoryBtn.innerText = "No more categories!";
  } else {
    nextCategoryBtn.disabled = false;
    nextCategoryBtn.innerText = "Choose Another Category";
  }
}

function chooseAnotherCategory() {
  roundNumber++;
  index = 0;
  questions = [];
  currentPlayer = 1;
  player1Selection = "";
  player2Selection = "";
  firstPlayerTurn = 1;
  selectionActive = true;

  summarySection.style.display = "none";
  category_div.style.display = "block";
  categorySelection();
}

function finalEndGame() {
  summarySection.style.display = "none";
  resultSection.style.display = "block";

  if (score1 > score2) winnerText.innerText = `${player1.value} wins! `;
  else if (score2 > score1) winnerText.innerText = `${player2.value} wins! `;
  else winnerText.innerText = `It's a draw! `;

  finalScoreText.innerText = `Final Score: ${player1.value}: ${score1} | ${player2.value}: ${score2}`;
}

playersInput();
