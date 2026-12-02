// controllers/attendanceController.js
const Attendance = require('../models/attendanceModel');
const { MIN_ATTENDANCE } = require('../utils/grade');

exports.save = async (req, res, next) => {
  try {
    const { subject_id, att_date, records } = req.body;
    const saved = await Attendance.saveBulk(subject_id, att_date, records);
    res.status(201).json({ success: true, data: { saved } });
  } catch (err) { next(err); }
};

exports.byClass = async (req, res, next) => {
  try {
    const { subject_id, date } = req.query;
    if (!subject_id || !date) return res.status(400).json({ success: false, message: 'subject_id and date are required' });
    res.status(200).json({ success: true, data: await Attendance.findByClass(subject_id, date) });
  } catch (err) { next(err); }
};

exports.summary = async (req, res, next) => {
  try {
    const rows = (await Attendance.summaryByStudent(req.params.studentId)).map(r => {
      const percentage = Number(r.percentage);
      return { ...r, held: Number(r.held), attended: Number(r.attended), percentage,
               status: percentage >= MIN_ATTENDANCE ? 'Eligible' : 'Shortage' };
    });
    res.status(200).json({ success: true, data: rows });
  } catch (err) { next(err); }
};
