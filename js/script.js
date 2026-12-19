// =========================================================
// CyberAware - Part 1
// Quiz data, showing questions, 30-second timer, next button
// Plain JavaScript only. No classes, no async, no modules.
// =========================================================

// ---------------------------------------------------------
// 1. QUIZ DATA
// Each item is one question.
// correct = the index (0 to 3) of the right option.
// ---------------------------------------------------------
const questions = [
  {
    question: "You get an email saying your bank account will be blocked unless you click a link now. What should you do?",
    options: [
      "Click the link quickly to save your account",
      "Contact your bank using its official phone number and ignore the link",
      "Reply to the email asking if it is real",
      "Forward the email to your friends"
    ],
    correct: 1,
    explanation: "This is a phishing email that tries to make you panic. Real banks never ask for details this way. Always contact the bank using the number on your card or official website."
  },
  {
    question: "Which of these is the strongest password?",
    options: [
      "password123",
      "Ahmed2010",
      "Blue#River!8Tree$Sky",
      "12345678"
    ],
    correct: 2,
    explanation: "A strong password is long and mixes upper case, lower case, numbers and symbols. It should not contain names or common words with only a few digits added."
  },
  {
    question: "What does two-factor authentication (2FA) add to your account?",
    options: [
      "A second password that you use on every login",
      "A second check, such as a code on your phone, after your password",
      "A backup email address for newsletters",
      "A faster login without a password"
    ],
    correct: 1,
    explanation: "2FA asks for a second proof after your password, like a code from an app or a fingerprint. So a stolen password alone is not enough to get into your account."
  },
  {
    question: "You are on free public Wi-Fi at a cafe. Which action is safest?",
    options: [
      "Log in to your online bank account",
      "Send your national ID number by email",
      "Only browse public websites and avoid logging in to sensitive accounts",
      "Turn off your firewall to get faster speed"
    ],
    correct: 2,
    explanation: "Public Wi-Fi can be watched by strangers or set up by attackers. Avoid logging in to banking and other private accounts on it. Use your mobile data instead when you need to."
  },
  {
    question: "What is malware?",
    options: [
      "Software that protects your computer from viruses",
      "A type of computer hardware",
      "Harmful software designed to damage or steal from your device",
      "A password manager tool"
    ],
    correct: 2,
    explanation: "Malware means malicious software. It includes viruses, ransomware and spyware. It can steal your data, damage files or lock your device."
  },
  {
    question: "A stranger calls you, says he is from IT support, and asks for your password to fix an error. What is this an example of?",
    options: [
      "Social engineering",
      "Good customer service",
      "A software update",
      "Two-factor authentication"
    ],
    correct: 0,
    explanation: "Social engineering is tricking people into giving away private information. Real IT staff never ask for your password. Do not share it, and report the call."
  },
  {
    question: "Why is it important to install software updates quickly?",
    options: [
      "Updates only change the colors of the app",
      "Updates often fix security holes that attackers can use",
      "Updates make your device run slower on purpose",
      "Updates delete your files"
    ],
    correct: 1,
    explanation: "Updates often close security holes that attackers already know about. Install them when your device asks, and turn on automatic updates."
  },
  {
    question: "Where should you download software from?",
    options: [
      "From any website that shows a big download button",
      "From the official developer website or the official app store",
      "From a link sent by an unknown person",
      "From pop-up ads on free movie sites"
    ],
    correct: 1,
    explanation: "Fake download sites often hide malware in the installer. Always use the official website or trusted app store for the program."
  },
  {
    question: "How can you protect your important files if your laptop is stolen?",
    options: [
      "Keep regular backups in a separate place, like cloud storage or an external drive",
      "Rename the files so nobody finds them",
      "Put the files in a hidden folder on the same laptop",
      "Print every file and keep it in the same bag"
    ],
    correct: 0,
    explanation: "A backup is a second copy of your files kept somewhere else. If the laptop is lost or stolen, you can still get your work back."
  },
  {
    question: "Which link is the safest sign that it belongs to your university?",
    options: [
      "https://university-login.youruni-secure.com",
      "https://www.youruni.edu/students",
      "https://youruni.edu.verify-login.net",
      "http://youruni-free-login.xyz"
    ],
    correct: 1,
    explanation: "Read the main domain name just before the first slash. Here it is youruni.edu, and the site uses https. Extra words before or after the real domain are a warning sign."
  }
];

// ---------------------------------------------------------
// 2. STATE VARIABLES (values used while the quiz runs)
// ---------------------------------------------------------
let currentQuestionIndex = 0;    // which question is showing (0 to 9)
let selectedOption = null;       // index of the clicked option, or null
let timeLeft = 30;               // seconds left for this question
let timerId = null;              // ID of the running countdown interval
let nextTimeoutId = null;        // ID of the 1-second wait after time runs out
let questionLocked = false;      // true when the answers must not be clicked
let score = 0;                   // number of correct answers so far
let userAnswers = [];            // chosen option index for every question (null = unanswered)
let isTransitioning = false;     // true while moving to the next question (stops double clicks)
let nextCooldownId = null;       // ID of the short wait after moving on
let messageTimeoutId = null;     // ID of the 2-second wait that hides the warning

// ---------------------------------------------------------
// 3. ELEMENT REFERENCES
// We find the HTML elements once and keep them in variables.
// ---------------------------------------------------------
const startQuizBtn = document.getElementById("start-quiz-btn");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const reviewScreen = document.getElementById("review-screen");
const messageArea = document.getElementById("message-area");
const questionCounter = document.getElementById("question-counter");
const timerDisplay = document.getElementById("timer-display");
const progressBar = document.getElementById("progress-bar");
const progressWrapper = progressBar.parentElement;
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const scoreText = document.getElementById("score-text");
const percentageText = document.getElementById("percentage-text");
const resultMessage = document.getElementById("result-message");
const reviewBtn = document.getElementById("review-btn");
const backBtn = document.getElementById("back-btn");
const reviewContainer = document.getElementById("review-container");

// ---------------------------------------------------------
// 4. START THE QUIZ
// This runs when the user clicks "Start Quiz".
// ---------------------------------------------------------
function startQuiz() {
  // Stop any countdown that may still be running from an old quiz
  clearAllTimers();

  // Reset all state values
  currentQuestionIndex = 0;
  selectedOption = null;
  timeLeft = 30;
  questionLocked = false;
  score = 0;
  userAnswers = [];
  isTransitioning = false;

  // Hide the extra screens and any old warning message
  resultScreen.classList.add("d-none");
  reviewScreen.classList.add("d-none");
  hideWarning();

  // Show the question screen
  quizScreen.classList.remove("d-none");

  // Show the first question
  showQuestion();
}

// Click on "Start Quiz": scroll to the quiz section, then start
startQuizBtn.addEventListener("click", function (event) {
  event.preventDefault();   // stop the normal jump of the link
  document.getElementById("quiz").scrollIntoView({ behavior: "smooth" });
  startQuiz();
});

// ---------------------------------------------------------
// 5. SHOW ONE QUESTION
// Fills the screen with the current question and its 4 options.
// ---------------------------------------------------------
function showQuestion() {
  // Get the current question object from the array
  const currentQuestion = questions[currentQuestionIndex];

  // Make sure the question screen is visible
  quizScreen.classList.remove("d-none");

  // Reset the answer state for this new question
  selectedOption = null;
  questionLocked = false;

  // Update the "Question X of 10" text
  questionCounter.textContent =
    "Question " + (currentQuestionIndex + 1) + " of " + questions.length;

  // Update the progress bar (a percentage from 0 to 100)
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
  progressBar.style.width = progressPercent + "%";
  progressWrapper.setAttribute("aria-valuenow", Math.round(progressPercent));

  // Put the question text on the page
  questionText.textContent = currentQuestion.question;

  // Clear old answer buttons, then add the 4 new ones
  answersContainer.innerHTML = "";
  for (let i = 0; i < currentQuestion.options.length; i++) {
    const optionBtn = document.createElement("button");
    optionBtn.type = "button";
    optionBtn.className = "btn";
    optionBtn.textContent = currentQuestion.options[i];

    // Remember which option this button is (0, 1, 2 or 3)
    optionBtn.setAttribute("data-index", i);

    // When clicked, select this option
    optionBtn.addEventListener("click", function () {
      selectOption(i, optionBtn);
    });

    answersContainer.appendChild(optionBtn);
  }

  // The Next button says "Finish" on the last question
  if (currentQuestionIndex === questions.length - 1) {
    nextBtn.textContent = "Finish";
  } else {
    nextBtn.textContent = "Next";
  }

  // Hide any warning from the previous question
  hideWarning();

  // Start a fresh 30-second timer for this question
  startTimer();
}

// ---------------------------------------------------------
// 6. SELECT AN ANSWER
// Clicking an option marks it as selected (only one at a time).
// ---------------------------------------------------------
function selectOption(index, clickedBtn) {
  // Do nothing if the question is already locked
  if (questionLocked === true) {
    return;
  }

  // Remove the "selected" class from every answer button
  const allButtons = answersContainer.querySelectorAll("button");
  for (let i = 0; i < allButtons.length; i++) {
    allButtons[i].classList.remove("selected");
  }

  // Add the "selected" class to the clicked button
  clickedBtn.classList.add("selected");

  // Remember the chosen option number
  selectedOption = index;
}

// ---------------------------------------------------------
// 7. TIMER (30 SECONDS PER QUESTION)
// ---------------------------------------------------------
function startTimer() {
  // Always clear an old timer first so timers never stack
  clearAllTimers();

  // Reset the countdown values
  timeLeft = 30;
  updateTimerDisplay();

  // Run this function every 1000 ms (1 second)
  timerId = setInterval(function () {
    timeLeft = timeLeft - 1;
    updateTimerDisplay();

    // When time is up, lock the question and move on
    if (timeLeft <= 0) {
      handleTimeUp();
    }
  }, 1000);
}

// Show the current time and turn the timer red under 10 seconds
function updateTimerDisplay() {
  timerDisplay.textContent = timeLeft + "s";

  if (timeLeft < 10) {
    timerDisplay.classList.add("timer-low");
  } else {
    timerDisplay.classList.remove("timer-low");
  }
}

// Runs when the 30 seconds are finished
function handleTimeUp() {
  // Stop the countdown
  clearInterval(timerId);
  timerId = null;

  // Lock the question: it counts as unanswered (wrong later)
  lockQuestion();

  // The answer is "unanswered", so clear the selected option
  selectedOption = null;

  // Wait 1 second, then move to the next question automatically
  nextTimeoutId = setTimeout(function () {
    goToNextQuestion();
  }, 1000);
}

// Lock all answer buttons so they cannot be clicked anymore
function lockQuestion() {
  questionLocked = true;

  const allButtons = answersContainer.querySelectorAll("button");
  for (let i = 0; i < allButtons.length; i++) {
    allButtons[i].disabled = true;
  }
}

// ---------------------------------------------------------
// 8. NEXT BUTTON
// Moves to the next question, or finishes on the last one.
// ---------------------------------------------------------
function goToNextQuestion() {
  // Ignore the click if we are already moving to the next question
  // (this stops a double click on Next from skipping a question)
  if (isTransitioning === true) {
    return;
  }

  // Mark that we are moving on now
  isTransitioning = true;

  // Stop the timer and the auto-move wait from the current question
  clearAllTimers();

  // Save the answer for this question and update the score
  recordCurrentAnswer();

  // Are we on the last question?
  if (currentQuestionIndex === questions.length - 1) {
    finishQuiz();
  } else {
    currentQuestionIndex = currentQuestionIndex + 1;
    showQuestion();
  }

  // Short cooldown (300 ms) so fast extra clicks are ignored too
  nextCooldownId = setTimeout(function () {
    isTransitioning = false;
    nextCooldownId = null;
  }, 300);
}

// Click on "Next" / "Finish"
nextBtn.addEventListener("click", function () {
  // If no answer is chosen and the timer is still running, do NOT move on.
  // Show a red warning for 2 seconds instead.
  if (selectedOption === null && questionLocked === false) {
    showWarning("Please select an answer first");
    return;
  }

  goToNextQuestion();
});

// ---------------------------------------------------------
// 9. SCORING
// ---------------------------------------------------------
// Save the chosen option for the current question and add 1 point if it is correct.
function recordCurrentAnswer() {
  // Store the answer for this question (null if the user did not answer)
  userAnswers.push(selectedOption);

  // Check the answer against the correct option number
  const currentQuestion = questions[currentQuestionIndex];
  if (selectedOption === currentQuestion.correct) {
    score = score + 1;
  }
}

// ---------------------------------------------------------
// 10. FINISH THE QUIZ
// Shows the result screen with score, percentage and a message.
// ---------------------------------------------------------
function finishQuiz() {
  // Stop any running timer
  clearAllTimers();

  // Work out the percentage (rounded to a whole number)
  const percentage = Math.round((score / questions.length) * 100);

  // Pick a message based on the score
  let message = "";
  if (score >= 9) {
    message = "Cyber Expert";
  } else if (score >= 6) {
    message = "Cyber Aware";
  } else if (score >= 3) {
    message = "Needs Practice";
  } else {
    message = "High Risk, Keep Learning";
  }

  // Put the results on the result screen
  scoreText.textContent = score + " / " + questions.length;
  percentageText.textContent = percentage + "%";
  resultMessage.textContent = message;

  // Hide the question screen and show the result screen
  quizScreen.classList.add("d-none");
  resultScreen.classList.remove("d-none");

  // The quiz is finished, so moving-on clicks are no longer blocked
  isTransitioning = false;

  // Remove any warning message that is still showing
  hideWarning();

  // Scroll to the result so the user can see it
  document.getElementById("quiz").scrollIntoView({ behavior: "smooth" });
}

// Click on "Restart": reset everything and go back to question 1
restartBtn.addEventListener("click", function () {
  document.getElementById("quiz").scrollIntoView({ behavior: "smooth" });
  startQuiz();
});

// ---------------------------------------------------------
// 11. REVIEW WRONG ANSWERS
// Builds one card for each question the user got wrong or did not answer.
// ---------------------------------------------------------
function buildReview() {
  // Start with an empty list
  reviewContainer.innerHTML = "";

  // Count how many questions were wrong or unanswered
  let wrongCount = 0;

  // Check every question one by one
  for (let i = 0; i < questions.length; i++) {
    const currentQuestion = questions[i];
    const userAnswer = userAnswers[i];

    // Skip this question if the user answered it correctly
    if (userAnswer === currentQuestion.correct) {
      continue;
    }

    wrongCount = wrongCount + 1;

    // Create the card for this wrong question
    const card = document.createElement("div");
    card.className = "review-card";

    // The question text (with its number)
    const questionLine = document.createElement("p");
    questionLine.className = "review-question";
    questionLine.textContent = (i + 1) + ". " + currentQuestion.question;
    card.appendChild(questionLine);

    // "Your answer" label
    const yourLabel = document.createElement("p");
    yourLabel.className = "mono-label";
    yourLabel.textContent = "Your answer";
    card.appendChild(yourLabel);

    // The user's answer in red, or a note if time ran out
    const yourAnswerLine = document.createElement("p");
    yourAnswerLine.className = "review-wrong";
    if (userAnswer === null) {
      yourAnswerLine.textContent = "No answer, time ran out";
    } else {
      yourAnswerLine.textContent = currentQuestion.options[userAnswer];
    }
    card.appendChild(yourAnswerLine);

    // "Correct answer" label
    const correctLabel = document.createElement("p");
    correctLabel.className = "mono-label";
    correctLabel.textContent = "Correct answer";
    card.appendChild(correctLabel);

    // The correct answer in green
    const correctLine = document.createElement("p");
    correctLine.className = "review-correct";
    correctLine.textContent = currentQuestion.options[currentQuestion.correct];
    card.appendChild(correctLine);

    // The short explanation
    const explanationLine = document.createElement("p");
    explanationLine.textContent = currentQuestion.explanation;
    card.appendChild(explanationLine);

    // Add the card to the review container
    reviewContainer.appendChild(card);
  }

  // If there are no wrong answers, show a friendly message instead
  if (wrongCount === 0) {
    const perfectCard = document.createElement("div");
    perfectCard.className = "review-card perfect";

    const perfectText = document.createElement("p");
    perfectText.className = "review-correct";
    perfectText.textContent = "Perfect score, nothing to review!";

    perfectCard.appendChild(perfectText);
    reviewContainer.appendChild(perfectCard);
  }
}

// Click on "Review Wrong Answers": fill the list, then show the review screen
reviewBtn.addEventListener("click", function () {
  buildReview();
  resultScreen.classList.add("d-none");
  reviewScreen.classList.remove("d-none");
});

// Click on "Back": return to the result screen
backBtn.addEventListener("click", function () {
  reviewScreen.classList.add("d-none");
  resultScreen.classList.remove("d-none");
});

// ---------------------------------------------------------
// 12. WARNING MESSAGE
// Shows the red message area for 2 seconds, then hides it again.
// ---------------------------------------------------------
function showWarning(text) {
  // Put the text in the message area and make it visible
  messageArea.textContent = text;
  messageArea.classList.remove("d-none");

  // Clear an old hide timer so timers never stack
  if (messageTimeoutId !== null) {
    clearTimeout(messageTimeoutId);
    messageTimeoutId = null;
  }

  // Hide the message after 2 seconds
  messageTimeoutId = setTimeout(function () {
    messageArea.classList.add("d-none");
    messageTimeoutId = null;
  }, 2000);
}

// Hides the message area right away and cancels the pending hide timer
function hideWarning() {
  if (messageTimeoutId !== null) {
    clearTimeout(messageTimeoutId);
    messageTimeoutId = null;
  }
  messageArea.classList.add("d-none");
}

// ---------------------------------------------------------
// 13. ACTIVE NAVBAR LINK
// Highlights the link of the section the user is looking at.
// ---------------------------------------------------------
function updateActiveNav() {
  // All page sections and all navbar links
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".custom-navbar .nav-link");

  // A small offset so a section counts as "current" when its top reaches
  // just below the sticky navbar
  const scrollPos = window.scrollY + 120;
  let currentId = "home";

  // Find the last section whose top is above the scroll position
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].offsetTop <= scrollPos) {
      currentId = sections[i].id;
    }
  }

  // If the user reached the bottom of the page, mark the last section
  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 5;
  if (atBottom === true && sections.length > 0) {
    currentId = sections[sections.length - 1].id;
  }

  // Add the "active" class to the matching link, remove it from the others
  for (let i = 0; i < navLinks.length; i++) {
    if (navLinks[i].getAttribute("href") === "#" + currentId) {
      navLinks[i].classList.add("active");
    } else {
      navLinks[i].classList.remove("active");
    }
  }
}

// Update the active link while scrolling
window.addEventListener("scroll", updateActiveNav);

// Set the correct link when the page first loads
updateActiveNav();

// On small screens: close the open menu after a navbar link is clicked
const navLinksAll = document.querySelectorAll(".custom-navbar .nav-link");
const navCollapse = document.getElementById("mainNav");

for (let i = 0; i < navLinksAll.length; i++) {
  navLinksAll[i].addEventListener("click", function () {
    // Only needed when the menu is open (small screens)
    if (navCollapse.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }
  });
}

// ---------------------------------------------------------
// 14. HELPER: CLEAR ALL TIMERS
// Always call this before starting a new timer or leaving a question.
// ---------------------------------------------------------
function clearAllTimers() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }

  if (nextTimeoutId !== null) {
    clearTimeout(nextTimeoutId);
    nextTimeoutId = null;
  }

  if (nextCooldownId !== null) {
    clearTimeout(nextCooldownId);
    nextCooldownId = null;
  }

  if (messageTimeoutId !== null) {
    clearTimeout(messageTimeoutId);
    messageTimeoutId = null;
  }
}
