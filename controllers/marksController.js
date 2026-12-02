// controllers/marksController.js
const Marks = require('../models/marksModel');
const { getGrade, PASS_PERCENT } = require('../utils/grade');

exports.save = async (req, res, next) => {
  try {
    await Marks.save(req.body);
    res.status(201).json({ success: true, data: { saved: true } });
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    if (!req.query.student_id) return res.status(400).json({ success: false, message: 'student_id is required' });
    res.status(200).json({ success: true, data: await Marks.listByStudent(req.query.student_id) });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const n = await Marks.remove(req.params.id);
    if (!n) return res.status(404).json({ success: false, message: 'Marks entry not found' });
    res.status(200).json({ success: true, data: { deleted: n } });
  } catch (err) { next(err); }
};

// result sheet: subject-wise totals, overall percentage, grade and pass/fail
exports.result = async (req, res, next) => {
  try {
    const subjects = (await Marks.subjectTotals(req.params.studentId)).map(s => {
      const max = Number(s.max_marks), got = Number(s.marks_obtained);
      const pct = max ? (got * 100) / max : 0;
      return { subject_name: s.subject_name, max_marks: max, marks_obtained: got, percentage: Math.round(pct * 100) / 100,
               result: pct >= PASS_PERCENT ? 'Pass' : 'Fail' };
    });
    const totalMax = subjects.reduce((a, s) => a + s.max_marks, 0);
    const totalGot = subjects.reduce((a, s) => a + s.marks_obtained, 0);
    const percentage = totalMax ? Math.round((totalGot * 10000) / totalMax) / 100 : 0;
    const { grade, point } = getGrade(percentage);
    const passed = subjects.length > 0 && subjects.every(s => s.result === 'Pass') && grade !== 'F';
    res.status(200).json({ success: true, data: { subjects, total_max: totalMax, total_obtained: totalGot,
      percentage, grade, grade_point: point, result: subjects.length === 0 ? 'No marks entered' : (passed ? 'Pass' : 'Fail') } });
  } catch (err) { next(err); }
};
