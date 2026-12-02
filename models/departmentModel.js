// models/departmentModel.js
const pool = require('../config/db');
exports.findAll = async () => {
  const [rows] = await pool.execute(
    `SELECT d.*, (SELECT COUNT(*) FROM courses c WHERE c.dept_id = d.dept_id) AS course_count
     FROM departments d ORDER BY d.dept_name`);
  return rows;
};
exports.findById = async (id) => (await pool.execute('SELECT * FROM departments WHERE dept_id = ?', [id]))[0][0] || null;
exports.create = async (d) => (await pool.execute('INSERT INTO departments (dept_name, hod_name) VALUES (?, ?)', [d.dept_name, d.hod_name ?? null]))[0].insertId;
exports.update = async (id, d) => (await pool.execute('UPDATE departments SET dept_name = ?, hod_name = ? WHERE dept_id = ?', [d.dept_name, d.hod_name ?? null, id]))[0].affectedRows;
exports.remove = async (id) => (await pool.execute('DELETE FROM departments WHERE dept_id = ?', [id]))[0].affectedRows;
