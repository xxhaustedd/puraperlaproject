const appEl = document.getElementById("app");

let currentIndex = 0;
const answers = {};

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
  console.log("answers:", answers);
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
    renderQuestion();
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
    renderQuestion();
  } else {
    showResult(answers);
  }
}

// Shows the placeholder result screen after finishing or stopping early.
function showResult(finalAnswers) {
  clearApp();
  console.log("Final answers:", finalAnswers);

  const title = document.createElement("h2");
  title.className = "question-text";
  title.textContent = "Result coming soon";
  appEl.appendChild(title);

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "nav-btn";
  backBtn.textContent = "Назад";
  backBtn.addEventListener("click", renderQuestion);
  appEl.appendChild(backBtn);
}

// Renders the current question screen with progress, options, and navigation.
function renderQuestion() {
  clearApp();
  const question = QUESTIONS[currentIndex];

  const progress = document.createElement("p");
  progress.className = "progress";
  progress.textContent = `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`;
  appEl.appendChild(progress);

  const heading = document.createElement("h1");
  heading.className = "question-text";
  heading.textContent = question.text;
  appEl.appendChild(heading);

  const optionsWrap = document.createElement("div");
  optionsWrap.className = "options";
  question.options.forEach((option) => {
    optionsWrap.appendChild(createOptionButton(question, option));
  });
  appEl.appendChild(optionsWrap);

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

renderQuestion();
