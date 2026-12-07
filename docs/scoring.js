const form = document.querySelector("#practice");
const result = document.querySelector("#result");
const options = document.querySelectorAll('.question input[type="radio"]');
const legacyKey = "study-answers-v1:" + location.pathname;
const answerPrefix = "study-answers-v2:" + location.pathname + ":";

function restoreAnswers() {
  try {
    const legacy = JSON.parse(localStorage.getItem(legacyKey) || "{}");
    const responses = new Map();
    for (const option of options) {
      if (!responses.has(option.name)) {
        responses.set(option.name, localStorage.getItem(answerPrefix + option.name) ?? legacy?.[option.name]);
      }
      if (responses.get(option.name) === option.value && !option.checked) {
        option.checked = true;
        result?.replaceChildren();
      }
    }
  } catch {
    // Storage can be unavailable in a restricted browser session.
  }
}

restoreAnswers();
window.addEventListener("pageshow", restoreAnswers);
window.addEventListener("storage", (event) => {
  if (event.key?.startsWith(answerPrefix)) restoreAnswers();
});

document.addEventListener("change", (event) => {
  const option = event.target;
  if (!option.matches('.question input[type="radio"]')) return;
  result?.replaceChildren();
  try {
    localStorage.setItem(answerPrefix + option.name, option.value);
  } catch {
    // The current answers can still be graded without persistent storage.
  }
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const responses = new FormData(form);
  let correctCount = 0;
  let questionCount = 0;
  let answeredCount = 0;
  let missedCutoff = false;
  const report = [];
  const mistakes = [];
  const skipped = [];

  for (const section of form.querySelectorAll("[data-section]")) {
    const questions = [...section.querySelectorAll("fieldset")];
    const correct = questions.filter((question) => {
      const response = responses.get(question.id);
      if (response !== null) answeredCount++;
      if (response === question.dataset.answer) return true;
      (response === null ? skipped : mistakes).push(question);
      return false;
    }).length;
    const belowCutoff = correct * 5 < questions.length * 2;
    correctCount += correct;
    questionCount += questions.length;
    missedCutoff ||= belowCutoff;
    report.push(section.dataset.section + " " + correct + "/" + questions.length +
      (belowCutoff ? " (과락)" : ""));
  }

  const passed = correctCount * 5 >= questionCount * 3 && !missedCutoff;
  const unanswered = questionCount - answeredCount;
  result.textContent =
    "총점 " + (correctCount * 100 / questionCount) + "점 · " +
    (passed ? "합격 기준 충족" : "합격 기준 미달") + " · 미응답 " + unanswered +
    "문항. " + report.join(" · ");
  for (const [label, questions] of [["오답", mistakes], ["미응답", skipped]]) {
    if (!questions.length) continue;
    const list = document.createElement("span");
    list.className = "review-links";
    list.append(label + " ");
    for (const question of questions) {
      const link = document.createElement("a");
      link.href = "#" + question.id;
      link.textContent = question.id.slice(1) + "번";
      list.append(link);
    }
    result.append(list);
  }
  result.focus();
});
