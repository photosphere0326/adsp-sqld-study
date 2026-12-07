const form = document.querySelector("#practice");
const result = document.querySelector("#result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const responses = new FormData(form);
  let correctCount = 0;
  let questionCount = 0;
  let answeredCount = 0;
  let missedCutoff = false;
  const report = [];

  for (const section of form.querySelectorAll("[data-section]")) {
    const questions = [...section.querySelectorAll("fieldset")];
    const correct = questions.filter((question) => {
      const response = responses.get(question.id);
      if (response !== null) answeredCount++;
      return response === question.dataset.answer;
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
  result.focus();
});
