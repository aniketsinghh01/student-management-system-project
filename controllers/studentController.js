// controllers/studentController.js
const Student = require('../models/studentModel');
const Course = require('../models/courseModel');

// the course must exist and the semester must not exceed its duration
async function checkCourse(body, res) {
  const course = await Course.findById(body.course_id);
  if (!course) { res.status(400).json({ success: false, message: 'Invalid course', field: 'course_id' }); return false; }
  if (Number(body.semester) > course.duration_sem) {
    res.status(400).json({ success: false, message: `Select a valid semester (course has ${course.duration_sem} semesters)`, field: 'semester' }); return false;
  }
  return true;
}

exports.list = async (req, res, next) => {
  try {
    const { rows, total, page, limit } = await Student.findAll(req.query);
    res.status(200).json({ success: true, data: rows, total, page, limit });
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const s = await Student.findById(req.params.id);
    if (!s) return res.status(404).json({ success: false, message: 'Student not found' });
    res.status(200).json({ success: true, data: s });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    if (!(await checkCourse(req.body, res))) return;
    const id = await Student.create(req.body);
    res.status(201).json({ success: true, data: { student_id: id } });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    if (!(await Student.findById(req.params.id))) return res.status(404).json({ success: false, message: 'Student not found' });
    if (!(await checkCourse(req.body, res))) return;
    await Student.update(req.params.id, req.body);
    res.status(200).json({ success: true, data: { student_id: Number(req.params.id) } });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const n = await Student.remove(req.params.id);
    if (!n) return res.status(404).json({ success: false, message: 'Student not found' });
    res.status(200).json({ success: true, data: { deleted: n } });
  } catch (err) { next(err); }
};
