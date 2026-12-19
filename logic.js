// Turns the user's answers object into true/false flags matching FLAGS in rules.js.
function getFlags(answers) {
  const problems = Array.isArray(answers.problems) ? answers.problems : [];

  return {
    oily: answers.skinType === "oily",
    dry: answers.skinType === "dry",
    tight: answers.afterWash === "tight" || answers.afterWash === "partly-tight",
    sensitive: answers.sensitivity === "often" || answers.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: Boolean(answers.blackheads) && answers.blackheads !== "no",
    acneRed: answers.acne === "red",
    acneWhiteOrNone: answers.acne === "white" || answers.acne === "none",
    anyAcne: problems.includes("acne") || (Boolean(answers.acne) && answers.acne !== "none"),
    under14: answers.age === "under-14",
    over20: Boolean(answers.age) && answers.age !== "under-14" && answers.age !== "14-20",
    shortRoutine: answers.routineTime === "2-3-min",
    longRoutine: answers.routineTime === "10-min"
  };
}

// Checks if a routine set's needs are all true and none of its mustNot flags are true.
function doesSetMatch(routineSet, flags) {
  const needsMet = routineSet.needs.every((flag) => flags[flag]);
  const mustNotMet = routineSet.mustNot.every((flag) => !flags[flag]);
  return needsMet && mustNotMet;
}

// Replaces product IDs in a routine set with the full product objects from PRODUCTS.
function mapSetProducts(routineSet) {
  const products = routineSet.products
    .map((id) => PRODUCTS.find((product) => product.id === id))
    .filter(Boolean);

  return {
    id: routineSet.id,
    who: routineSet.who,
    products,
    missing: Array.isArray(routineSet.missing) ? routineSet.missing : []
  };
}

// Picks the matching routine set for the given answers, or BASIC_ROUTINE as fallback.
function getRoutine(answers) {
  if (answers.skinType === "normal") {
    return mapSetProducts(BASIC_ROUTINE);
  }

  const flags = getFlags(answers);
  const matchedSet = ROUTINE_SETS.find((routineSet) => doesSetMatch(routineSet, flags));
  return mapSetProducts(matchedSet || BASIC_ROUTINE);
}
