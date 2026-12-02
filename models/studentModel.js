// models/studentModel.js - SQL for the students table (all queries are parameterised)
const pool = require('../config/db');
const SORTABLE = ['roll_no', 'first_name', 'semester', 'admission_date'];
const FIELDS = ['roll_no', 'first_name', 'last_name', 'email', 'phone', 'dob', 'gender', 'address', 'course_id', 'semester', 'admission_date', 'status'];

function where({ search, course, semester, status }) {
  let sql = ' WHERE 1=1';
  const params = [];
  if (search) {
    sql += ' AND (s.first_name LIKE ? OR s.last_name LIKE ? OR s.roll_no LIKE ? OR s.email LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (course)   { sql += ' AND s.course_id = ?'; params.push(course); }
  if (semester) { sql += ' AND s.semester = ?';  params.push(semester); }
  if (status)   { sql += ' AND s.status = ?';    params.push(status); }
  return { sql, params };
}

exports.findAll = async (q) => {
  const w = where(q);
  const col = SORTABLE.includes(q.sort) ? q.sort : 'roll_no';          // whitelist: column names cannot be parameters
  const dir = q.order === 'desc' ? 'DESC' : 'ASC';
  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 10, 1), 100);
  const page = Math.max(parseInt(q.page, 10) || 1, 1);
  const offset = (page - 1) * limit;                                   // integers only, safe to place in the SQL text
  const base = 'FROM students s JOIN courses c ON s.course_id = c.course_id';
  const [rows] = await pool.execute(
    `SELECT s.student_id, s.roll_no, s.first_name, s.last_name, s.email, s.phone, s.semester, s.status,
            s.course_id, c.course_code, c.course_name ${base}${w.sql} ORDER BY s.${col} ${dir} LIMIT ${limit} OFFSET ${offset}`, w.params);
  const [[{ total }]] = await pool.execute(`SELECT COUNT(*) AS total ${base}${w.sql}`, w.params);
  return { rows, total, page, limit };
};

exports.findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT s.*, c.course_code, c.course_name, d.dept_name
     FROM students s JOIN courses c ON s.course_id = c.course_id JOIN departments d ON c.dept_id = d.dept_id
     WHERE s.student_id = ?`, [id]);
  return rows[0] || null;
};

exports.create = async (s) => {
  const [r] = await pool.execute(
    `INSERT INTO students (${FIELDS.join(', ')}) VALUES (${FIELDS.map(() => '?').join(',')})`,
    FIELDS.map(f => (f === 'status' ? (s.status || 'Active') : (s[f] ?? null))));
  return r.insertId;
};

exports.update = async (id, s) => {
  const [r] = await pool.execute(
    `UPDATE students SET ${FIELDS.map(f => `${f} = ?`).join(', ')} WHERE student_id = ?`,
    [...FIELDS.map(f => (f === 'status' ? (s.status || 'Active') : (s[f] ?? null))), id]);
  return r.affectedRows;
};

exports.remove = async (id) => {            // attendance and marks rows are removed by ON DELETE CASCADE
  const [r] = await pool.execute('DELETE FROM students WHERE student_id = ?', [id]);
  return r.affectedRows;
};
