const appEl = document.getElementById("app");

let currentIndex = 0;
let answers = {};
let lastProgressPercent = 0;

// Clears the screen container before drawing new elements.
function clearApp() {
  while (appEl.firstChild) {
    appEl.removeChild(appEl.firstChild);
  }
}

// Checks if the user has selected at least one answer for this question.
function hasAnswer(question) {
  const value = answers[question.id];
  if (question.multiple) {
    return Array.isArray(value) && value.length > 0;
  }
  return Boolean(value);
}

// Checks if a specific option is currently selected.
function isOptionSelected(question, optionValue) {
  const saved = answers[question.id];
  if (question.multiple) {
    return Array.isArray(saved) && saved.includes(optionValue);
  }
  return saved === optionValue;
}

// Saves a single choice or toggles a choice in multi-select mode.
function handleOptionClick(question, optionValue) {
  if (question.multiple) {
    const currentList = Array.isArray(answers[question.id]) ? answers[question.id] : [];
    if (currentList.includes(optionValue)) {
      answers[question.id] = currentList.filter((item) => item !== optionValue);
    } else {
      answers[question.id] = [...currentList, optionValue];
    }
  } else {
    answers[question.id] = optionValue;
  }
  renderQuestion();
}

// Creates one answer button element for the given option.
function createOptionButton(question, option) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "option-btn";
  if (isOptionSelected(question, option.value)) {
    btn.classList.add("selected");
  }
  btn.textContent = option.label;
  btn.addEventListener("click", () => handleOptionClick(question, option.value));
  return btn;
}

// Moves to the previous question while keeping all saved answers.
function handleBack() {
  if (currentIndex > 0) {
    currentIndex -= 1;
    renderQuestion("back");
  }
}

// Validates the current answer, handles normal-skin early stop, or advances.
function handleNext(errorEl) {
  const question = QUESTIONS[currentIndex];
  if (!hasAnswer(question)) {
    errorEl.textContent = "Ве молиме изберете одговор пред да продолжите.";
    return;
  }

  if (question.id === "skinType" && answers.skinType === "normal") {
    showResult(answers);
    return;
  }

  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex += 1;
    renderQuestion("next");
  } else {
    showResult(answers);
  }
}

// Resets all saved answers and returns to the first question.
function handleRestart() {
  answers = {};
  currentIndex = 0;
  lastProgressPercent = 0;
  renderQuestion("next");
}

// Creates one product card element using only facts from products.js.
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  const nameEl = document.createElement("h2");
  nameEl.className = "product-name";
  nameEl.textContent = product.name;
  card.appendChild(nameEl);

  if (product.collection) {
    const collectionEl = document.createElement("p");
    collectionEl.className = "product-collection";
    collectionEl.textContent = product.collection;
    card.appendChild(collectionEl);
  }

  if (product.inStock === false) {
    const stockEl = document.createElement("p");
    stockEl.className = "out-of-stock";
    stockEl.textContent = "Моментално нема на залиха";
    card.appendChild(stockEl);
  }

  if (typeof product.price === "number") {
    const priceEl = document.createElement("p");
    priceEl.className = "product-price";
    priceEl.textContent = `Ориентациона цена: ${product.price} ден.`;
    card.appendChild(priceEl);
  }

  if (product.url) {
    const linkEl = document.createElement("a");
    linkEl.className = "product-link";
    linkEl.href = product.url;
    linkEl.target = "_blank";
    linkEl.rel = "noopener";
    linkEl.textContent = "Погледни на puraperla.mk";
    card.appendChild(linkEl);
  }

  return card;
}

// Shows the recommended routine cards, disclaimer, and restart button.
function showResult(finalAnswers) {
  clearApp();
  const routine = getRoutine(finalAnswers);

  if (routine.missing.length > 0) {
    console.warn("Missing products in routine:", routine.missing);
  }

  const title = document.createElement("h1");
  title.className = "question-text";
  title.textContent = "Вашата рутина";
  appEl.appendChild(title);

  const list = document.createElement("div");
  list.className = "result-list";
  routine.products.forEach((product) => {
    list.appendChild(createProductCard(product));
  });
  appEl.appendChild(list);

  const disclaimer = document.createElement("p");
  disclaimer.className = "disclaimer";
  disclaimer.textContent =
    "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";
  appEl.appendChild(disclaimer);

  const restartBtn = document.createElement("button");
  restartBtn.type = "button";
  restartBtn.className = "nav-btn primary";
  restartBtn.textContent = "Почни одново";
  restartBtn.addEventListener("click", handleRestart);
  appEl.appendChild(restartBtn);
}

// Renders the current question screen with progress, options, and navigation.
function renderQuestion(direction = "none") {
  clearApp();
  const question = QUESTIONS[currentIndex];

  const progress = document.createElement("p");
  progress.className = "progress";
  progress.textContent = `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`;
  appEl.appendChild(progress);

  const progressTrack = document.createElement("div");
  progressTrack.className = "progress-track";
  const progressFill = document.createElement("div");
  progressFill.className = "progress-fill";

  const newPercent = ((currentIndex + 1) / QUESTIONS.length) * 100;
  if (newPercent !== lastProgressPercent) {
    progressFill.style.width = `${lastProgressPercent}%`;
    progressTrack.appendChild(progressFill);
    appEl.appendChild(progressTrack);
    void progressFill.offsetWidth;
    progressFill.style.width = `${newPercent}%`;
  } else {
    progressFill.style.width = `${newPercent}%`;
    progressTrack.appendChild(progressFill);
    appEl.appendChild(progressTrack);
  }
  lastProgressPercent = newPercent;

  const questionStage = document.createElement("div");
  questionStage.className = "question-stage";
  if (direction === "next") {
    questionStage.classList.add("question-enter-next");
  } else if (direction === "back") {
    questionStage.classList.add("question-enter-back");
  }

  const heading = document.createElement("h1");
  heading.className = "question-text";
  heading.textContent = question.text;
  questionStage.appendChild(heading);

  const optionsWrap = document.createElement("div");
  optionsWrap.className = "options";
  question.options.forEach((option, index) => {
    const btn = createOptionButton(question, option);
    if (direction !== "none") {
      btn.style.animationDelay = `${index * 70}ms`;
    }
    optionsWrap.appendChild(btn);
  });
  questionStage.appendChild(optionsWrap);

  appEl.appendChild(questionStage);

  const errorEl = document.createElement("p");
  errorEl.className = "error-msg";
  appEl.appendChild(errorEl);

  const navRow = document.createElement("div");
  navRow.className = "nav-row";

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "nav-btn";
  backBtn.textContent = "Назад";
  backBtn.disabled = currentIndex === 0;
  backBtn.addEventListener("click", handleBack);

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "nav-btn primary";
  nextBtn.textContent = "Следно";
  nextBtn.addEventListener("click", () => handleNext(errorEl));

  navRow.appendChild(backBtn);
  navRow.appendChild(nextBtn);
  appEl.appendChild(navRow);
}

// Shows the calm welcome screen before the first question.
function showWelcome() {
  clearApp();

  const welcomeWrap = document.createElement("div");
  welcomeWrap.className = "welcome-screen";

  const pearl = document.createElement("div");
  pearl.className = "welcome-pearl";
  pearl.setAttribute("aria-hidden", "true");
  welcomeWrap.appendChild(pearl);

  const heading = document.createElement("h1");
  heading.className = "welcome-title";
  heading.textContent = "Откријте го вашиот ритуал";
  welcomeWrap.appendChild(heading);

  const copy = document.createElement("p");
  copy.className = "welcome-text";
  copy.textContent =
    "Одговорете на неколку прашања и добијте предлог за нега од Pura Perla.";
  welcomeWrap.appendChild(copy);

  const startBtn = document.createElement("button");
  startBtn.type = "button";
  startBtn.className = "nav-btn primary welcome-btn";
  startBtn.textContent = "Започни";
  startBtn.addEventListener("click", () => renderQuestion("next"));
  welcomeWrap.appendChild(startBtn);

  appEl.appendChild(welcomeWrap);
}

showWelcome();
