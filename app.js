const appEl = document.getElementById("app");

let currentIndex = 0;
let answers = {};
let lastProgressPercent = 0;

const MISSING_PRODUCT_LABELS = {
  "Lavender soap (not on the shop yet)": "Сапун од лаванда"
};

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
    showResultWithLoading(answers);
    return;
  }

  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex += 1;
    renderQuestion("next");
  } else {
    showResultWithLoading(answers);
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

// Creates an inline SVG checkmark that draws itself.
function createCheckmarkSvg() {
  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("class", "ritual-check");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  const circle = document.createElementNS(svgNs, "circle");
  circle.setAttribute("class", "ritual-check-circle");
  circle.setAttribute("cx", "12");
  circle.setAttribute("cy", "12");
  circle.setAttribute("r", "10");
  svg.appendChild(circle);

  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("class", "ritual-check-mark");
  path.setAttribute("d", "M7.5 12.5l3 3 6-6.5");
  svg.appendChild(path);

  return svg;
}

// Builds profile chip labels based only on the user's answers and getFlags().
function getProfileChips(finalAnswers) {
  const flags = getFlags(finalAnswers);
  const chips = [];

  if (flags.oily) {
    chips.push("Мрсна кожа");
  }
  if (flags.dry) {
    chips.push("Сува кожа");
  }
  if (finalAnswers.skinType === "normal") {
    chips.push("Нормална кожа");
  }
  if (flags.sensitive) {
    chips.push("Чувствителна кожа");
  }
  if (flags.pores) {
    chips.push("Проширени пори");
  }
  if (flags.blackheads) {
    chips.push("Митесери");
  }
  if (flags.peeling) {
    chips.push("Лупење");
  }
  if (flags.spots) {
    chips.push("Дамки и траги");
  }

  return chips;
}

// Shows a short pearl loading screen before revealing the result.
function showResultWithLoading(finalAnswers) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    showResult(finalAnswers);
    return;
  }

  clearApp();
  const loadingWrap = document.createElement("div");
  loadingWrap.className = "loading-screen";

  const pearl = document.createElement("div");
  pearl.className = "welcome-pearl";
  pearl.setAttribute("aria-hidden", "true");
  loadingWrap.appendChild(pearl);

  const loadingText = document.createElement("p");
  loadingText.className = "loading-text";
  loadingText.textContent = "Вашиот ритуал се подготвува…";
  loadingWrap.appendChild(loadingText);

  appEl.appendChild(loadingWrap);
  setTimeout(() => showResult(finalAnswers), 1500);
}

// Draws a rounded rectangle path on a 2D canvas context.
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Splits text into lines so each line fits within maxWidth on the canvas.
function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  words.forEach((word) => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

// Draws a 1080x1350 ritual summary image on a canvas and downloads it as PNG.
async function downloadRoutineImage(products) {
  try {
    await Promise.all([
      document.fonts.load('300 30px Montserrat', "PURA PERLA"),
      document.fonts.load('400 24px Montserrat', "Вашиот ритуал"),
      document.fonts.load('500 34px Montserrat', "Вашиот ритуал"),
      document.fonts.load('600 50px Montserrat', "Вашиот ритуал")
    ]);
    await document.fonts.ready;
  } catch (e) {
    // Fallback fonts in the canvas font string will be used automatically.
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  const fontFamily = '"Montserrat", system-ui, Arial, sans-serif';

  ctx.fillStyle = "#F7F5F2";
  ctx.fillRect(0, 0, 1080, 1350);

  drawRoundedRect(ctx, 64, 64, 952, 1222, 24);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#E8E8E8";
  ctx.stroke();

  const pearlX = 540;
  const pearlY = 152;
  const pearlR = 44;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.08)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  const pearlGrad = ctx.createRadialGradient(
    pearlX - 13,
    pearlY - 15,
    5,
    pearlX,
    pearlY,
    pearlR
  );
  pearlGrad.addColorStop(0, "#FFFFFF");
  pearlGrad.addColorStop(0.5, "#F7F5F2");
  pearlGrad.addColorStop(0.85, "#FFF4E0");
  pearlGrad.addColorStop(1, "#E8E8E8");
  ctx.fillStyle = pearlGrad;
  ctx.beginPath();
  ctx.arc(pearlX, pearlY, pearlR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1F1F1F";
  ctx.font = `300 30px ${fontFamily}`;
  ctx.fillText("P U R A   P E R L A", 540, 236);

  ctx.font = `600 50px ${fontFamily}`;
  ctx.fillText("Вашиот ритуал", 540, 298);

  ctx.fillStyle = "#F0A432";
  ctx.fillRect(480, 338, 120, 4);

  let itemFontSize = 30;
  let itemLineHeight = 38;
  let itemPaddingY = 20;
  let itemGap = 16;

  if (products.length <= 4) {
    itemFontSize = 34;
    itemLineHeight = 44;
    itemPaddingY = 26;
    itemGap = 22;
  } else if (products.length >= 6) {
    itemFontSize = 26;
    itemLineHeight = 32;
    itemPaddingY = 14;
    itemGap = 12;
  }

  const boxX = 120;
  const boxWidth = 840;
  const textMaxWidth = boxWidth - 88;

  ctx.font = `500 ${itemFontSize}px ${fontFamily}`;
  const productItems = products.map((product) => {
    const lines = wrapCanvasText(ctx, product.name, textMaxWidth);
    const boxHeight = lines.length * itemLineHeight + itemPaddingY * 2;
    return { lines, boxHeight };
  });

  const totalListHeight = productItems.reduce((sum, item, index) => {
    const gap = index < productItems.length - 1 ? itemGap : 0;
    return sum + item.boxHeight + gap;
  }, 0);

  const listTop = 362;
  const listBottom = 1112;
  let currentY =
    listTop + Math.max(0, (listBottom - listTop - totalListHeight) / 2);

  ctx.textAlign = "left";
  productItems.forEach((item) => {
    drawRoundedRect(ctx, boxX, currentY, boxWidth, item.boxHeight, 14);
    ctx.fillStyle = "#FAFAFA";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#E8E8E8";
    ctx.stroke();

    ctx.fillStyle = "#F0A432";
    ctx.beginPath();
    ctx.arc(boxX + 28, currentY + item.boxHeight / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1F1F1F";
    item.lines.forEach((line, lineIndex) => {
      const textY =
        currentY + itemPaddingY + itemLineHeight / 2 + lineIndex * itemLineHeight;
      ctx.fillText(line, boxX + 52, textY);
    });

    currentY += item.boxHeight + itemGap;
  });

  ctx.textAlign = "center";
  ctx.fillStyle = "#1F1F1F";
  ctx.font = `600 26px ${fontFamily}`;
  ctx.fillText("puraperla.mk", 540, 1142);

  ctx.fillStyle = "#666666";
  ctx.font = `400 24px ${fontFamily}`;
  const disclaimer =
    "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";
  const disclaimerLines = wrapCanvasText(ctx, disclaimer, 860);
  disclaimerLines.forEach((line, index) => {
    ctx.fillText(line, 540, 1184 + index * 32);
  });

  const link = document.createElement("a");
  link.download = "pura-perla-ritual.png";
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Shows the recommended routine cards, disclaimer, and restart button.
function showResult(finalAnswers) {
  clearApp();
  window.scrollTo(0, 0);
  const routine = getRoutine(finalAnswers);

  if (routine.missing.length > 0) {
    console.warn("Missing products in routine:", routine.missing);
  }

  const header = document.createElement("div");
  header.className = "ritual-header";
  header.appendChild(createCheckmarkSvg());

  const title = document.createElement("h1");
  title.className = "question-text ritual-title";
  title.textContent = "Вашиот ритуал";
  header.appendChild(title);
  appEl.appendChild(header);

  const chips = getProfileChips(finalAnswers);
  if (chips.length > 0) {
    const chipsWrap = document.createElement("div");
    chipsWrap.className = "profile-chips";
    chips.forEach((label) => {
      const chip = document.createElement("span");
      chip.className = "profile-chip";
      chip.textContent = label;
      chipsWrap.appendChild(chip);
    });
    appEl.appendChild(chipsWrap);
  }

  const list = document.createElement("div");
  list.className = "result-list";
  routine.products.forEach((product, index) => {
    const card = createProductCard(product);
    card.classList.add("product-card-enter");
    card.style.animationDelay = `${index * 150}ms`;
    list.appendChild(card);
  });
  appEl.appendChild(list);

  if (routine.missing.length > 0) {
    const missingNote = document.createElement("p");
    missingNote.className = "missing-note";
    const missingLabels = routine.missing.map(
      (item) => MISSING_PRODUCT_LABELS[item] || item
    );
    missingNote.textContent = `Во овој ритуал спаѓа и производ што сè уште не е достапен во продавницата: ${missingLabels.join(", ")}`;
    appEl.appendChild(missingNote);
  }

  const disclaimer = document.createElement("p");
  disclaimer.className = "disclaimer";
  disclaimer.textContent =
    "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";
  appEl.appendChild(disclaimer);

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "nav-btn result-save-btn";
  saveBtn.textContent = "Сочувај го ритуалот";
  saveBtn.addEventListener("click", () => downloadRoutineImage(routine.products));
  appEl.appendChild(saveBtn);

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
