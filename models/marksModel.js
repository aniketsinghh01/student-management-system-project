// models/marksModel.js
const pool = require('../config/db');

exports.save = async (m) => {            // one row per student, subject and exam type (re-entry updates it)
  const [r] = await pool.execute(
    `INSERT INTO marks (student_id, subject_id, exam_type, max_marks, marks_obtained) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE max_marks = VALUES(max_marks), marks_obtained = VALUES(marks_obtained)`,
    [m.student_id, m.subject_id, m.exam_type, m.max_marks, m.marks_obtained]);
  return r.insertId;
};

exports.listByStudent = async (studentId) => {
  const [rows] = await pool.execute(
    `SELECT m.mark_id, sb.subject_name, m.exam_type, m.max_marks, m.marks_obtained
     FROM marks m JOIN subjects sb ON m.subject_id = sb.subject_id
     WHERE m.student_id = ? ORDER BY sb.subject_name, m.exam_type`, [studentId]);
  return rows;
};

exports.subjectTotals = async (studentId) => {
  const [rows] = await pool.execute(
    `SELECT sb.subject_id, sb.subject_code, sb.subject_name,
            SUM(m.max_marks) AS max_marks, SUM(m.marks_obtained) AS marks_obtained
     FROM marks m JOIN subjects sb ON m.subject_id = sb.subject_id
     WHERE m.student_id = ? GROUP BY sb.subject_id, sb.subject_code, sb.subject_name ORDER BY sb.subject_name`, [studentId]);
  return rows;
};

exports.remove = async (id) => (await pool.execute('DELETE FROM marks WHERE mark_id = ?', [id]))[0].affectedRows;
