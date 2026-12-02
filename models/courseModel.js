// models/courseModel.js
const pool = require('../config/db');
exports.findAll = async ({ dept } = {}) => {
  let sql = `SELECT c.*, d.dept_name FROM courses c JOIN departments d ON c.dept_id = d.dept_id`;
  const params = [];
  if (dept) { sql += ' WHERE c.dept_id = ?'; params.push(dept); }
  const [rows] = await pool.execute(sql + ' ORDER BY c.course_name', params);
  return rows;
};
exports.findById = async (id) => (await pool.execute('SELECT * FROM courses WHERE course_id = ?', [id]))[0][0] || null;
exports.create = async (c) => (await pool.execute('INSERT INTO courses (course_code, course_name, dept_id, duration_sem) VALUES (?, ?, ?, ?)', [c.course_code, c.course_name, c.dept_id, c.duration_sem]))[0].insertId;
exports.update = async (id, c) => (await pool.execute('UPDATE courses SET course_code = ?, course_name = ?, dept_id = ?, duration_sem = ? WHERE course_id = ?', [c.course_code, c.course_name, c.dept_id, c.duration_sem, id]))[0].affectedRows;
exports.remove = async (id) => (await pool.execute('DELETE FROM courses WHERE course_id = ?', [id]))[0].affectedRows;
