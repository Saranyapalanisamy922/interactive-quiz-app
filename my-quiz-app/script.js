
const startForm = document.getElementById("start-form");

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const username = document.getElementById("username");
const questionCount = document.getElementById("question-count");
const difficulty = document.getElementById("difficulty");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");

const nextButton = document.getElementById("next-btn");

let playerName = "";
let questions = [];
let currentIndex = 0;
let score = 0;
let answers = [];

let timer;
let timeLeft = 15;


// Convert API HTML entities into readable text
function decodeHTML(text) {

    const textarea = document.createElement("textarea");

    textarea.innerHTML = text;

    return textarea.value;
}


// Start Quiz
startForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    playerName = username.value.trim();

    if (playerName === "") {
        document.getElementById("error").textContent =
            "Please enter your name";
        return;
    }

    const amount = questionCount.value;
    const level = difficulty.value;

    const url =
        `https://opentdb.com/api.php?amount=${amount}&difficulty=${level}&type=multiple`;

    try {

        const response = await fetch(url);

        const data = await response.json();

        if (data.response_code !== 0 || data.results.length === 0) {
            throw new Error("Questions are not available. Try again.");
        }

        questions = data.results;

        currentIndex = 0;
        score = 0;
        answers = [];

        document.getElementById("welcome").textContent =
            "Welcome " + playerName;

        startScreen.classList.add("hidden");

        quizScreen.classList.remove("hidden");

        showQuestion();

    }

    catch(error) {

        document.getElementById("error").textContent =
            error.message;

    }

});


// Display Question
function showQuestion() {

    clearInterval(timer);

    timeLeft = 15;

    document.getElementById("timer").textContent = timeLeft;

    const currentQuestion = questions[currentIndex];

    questionElement.textContent =
        decodeHTML(currentQuestion.question);

    document.getElementById("question-number").textContent =
        `Question ${currentIndex + 1} of ${questions.length}`;

    document.getElementById("progress-bar").style.width =
        `${(currentIndex / questions.length) * 100}%`;


    // Combine correct and incorrect answers
    let choices = [
        ...currentQuestion.incorrect_answers,
        currentQuestion.correct_answer
    ];

    // Shuffle options
    choices.sort(() => Math.random() - 0.5);

    optionsElement.innerHTML = "";

    choices.forEach(function(choice, index) {

        const label = document.createElement("label");

        label.className = "option";

        const radio = document.createElement("input");

        radio.type = "radio";
        radio.name = "answer";
        radio.value = choice;

        const span = document.createElement("span");

        span.textContent =
            String.fromCharCode(65 + index) + ". " +
            decodeHTML(choice);

        label.append(radio, span);

        optionsElement.appendChild(label);

    });


    document.getElementById("answer-error").textContent = "";

    nextButton.textContent =
        currentIndex === questions.length - 1
        ? "Finish Quiz"
        : "Next Question";

    startTimer();

}


// Countdown Timer
function startTimer() {

    timer = setInterval(function() {

        timeLeft--;

        document.getElementById("timer").textContent = timeLeft;

        if (timeLeft <= 0) {

            clearInterval(timer);

            saveAnswer(null);

            goToNextQuestion();

        }

    }, 1000);

}


// Next Button
nextButton.addEventListener("click", function() {

    const selectedOption =
        document.querySelector('input[name="answer"]:checked');

    if (!selectedOption) {

        document.getElementById("answer-error").textContent =
            "Please select an answer";

        return;

    }

    clearInterval(timer);

    saveAnswer(selectedOption.value);

    goToNextQuestion();

});


// Save Answer
function saveAnswer(selectedAnswer) {

    const currentQuestion = questions[currentIndex];

    const correctAnswer = currentQuestion.correct_answer;

    const isCorrect = selectedAnswer === correctAnswer;

    if (isCorrect) {
        score++;
    }

    answers.push({

        question: decodeHTML(currentQuestion.question),

        selected: selectedAnswer
            ? decodeHTML(selectedAnswer)
            : "Not Answered",

        correct: decodeHTML(correctAnswer),

        isCorrect: isCorrect

    });

}


// Move to Next Question
function goToNextQuestion() {

    currentIndex++;

    if (currentIndex < questions.length) {

        showQuestion();

    } else {

        showResult();

    }

}


// Display Result
function showResult() {

    clearInterval(timer);

    quizScreen.classList.add("hidden");

    resultScreen.classList.remove("hidden");

    document.getElementById("result-name").textContent =
        playerName;

    document.getElementById("score").textContent =
        score + " / " + questions.length;

    document.getElementById("progress-bar").style.width = "100%";

    const reviewElement = document.getElementById("review");

    reviewElement.innerHTML = "";

    answers.forEach(function(answer, index) {

        const div = document.createElement("div");

        div.className = "review-item";

        const question = document.createElement("p");

        question.textContent =
            `${index + 1}. ${answer.question}`;

        const selected = document.createElement("p");

        selected.textContent =
            "Your Answer: " + answer.selected;

        selected.className =
            answer.isCorrect ? "correct" : "wrong";

        const correct = document.createElement("p");

        correct.textContent =
            "Correct Answer: " + answer.correct;

        div.append(question, selected, correct);

        reviewElement.appendChild(div);

    });

}


// Restart Quiz
document.getElementById("restart-btn").addEventListener("click", function() {

    clearInterval(timer);

    resultScreen.classList.add("hidden");

    startScreen.classList.remove("hidden");

});
