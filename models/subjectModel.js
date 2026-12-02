// models/subjectModel.js
const pool = require('../config/db');
exports.findAll = async ({ course, semester } = {}) => {
  let sql = `SELECT sb.*, c.course_code FROM subjects sb JOIN courses c ON sb.course_id = c.course_id WHERE 1=1`;
  const params = [];
  if (course)   { sql += ' AND sb.course_id = ?'; params.push(course); }
  if (semester) { sql += ' AND sb.semester = ?';  params.push(semester); }
  const [rows] = await pool.execute(sql + ' ORDER BY sb.course_id, sb.semester, sb.subject_name', params);
  return rows;
};
exports.findById = async (id) => (await pool.execute('SELECT * FROM subjects WHERE subject_id = ?', [id]))[0][0] || null;
exports.create = async (s) => (await pool.execute('INSERT INTO subjects (subject_code, subject_name, course_id, semester) VALUES (?, ?, ?, ?)', [s.subject_code, s.subject_name, s.course_id, s.semester]))[0].insertId;
exports.update = async (id, s) => (await pool.execute('UPDATE subjects SET subject_code = ?, subject_name = ?, course_id = ?, semester = ? WHERE subject_id = ?', [s.subject_code, s.subject_name, s.course_id, s.semester, id]))[0].affectedRows;
exports.remove = async (id) => (await pool.execute('DELETE FROM subjects WHERE subject_id = ?', [id]))[0].affectedRows;
