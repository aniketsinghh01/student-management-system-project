// utils/grade.js - grade scale used in Decision Table 1 (Annexure A-3)
function getGrade(percentage) {
  if (percentage >= 90) return { grade: 'O',  point: 10 };
  if (percentage >= 75) return { grade: 'A+', point: 9 };
  if (percentage >= 65) return { grade: 'A',  point: 8 };
  if (percentage >= 55) return { grade: 'B+', point: 7 };
  if (percentage >= 50) return { grade: 'B',  point: 6 };
  if (percentage >= 45) return { grade: 'C',  point: 5 };
  if (percentage >= 40) return { grade: 'P',  point: 4 };
  return { grade: 'F', point: 0 };
}
const PASS_PERCENT = 40;       // minimum percentage in every subject
const MIN_ATTENDANCE = 75;     // minimum attendance percentage (Decision Table 2)
module.exports = { getGrade, PASS_PERCENT, MIN_ATTENDANCE };
