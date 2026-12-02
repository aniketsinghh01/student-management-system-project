// models/attendanceModel.js
const pool = require('../config/db');

// Save a whole class in one transaction. A second save for the same student, subject and date updates the status.
exports.saveBulk = async (subjectId, date, records) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const r of records) {
      await conn.execute(
        `INSERT INTO attendance (student_id, subject_id, att_date, status) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status = VALUES(status)`, [r.student_id, subjectId, date, r.status]);
    }
    await conn.commit();
    return records.length;
  } catch (err) { await conn.rollback(); throw err; }
  finally { conn.release(); }
};

exports.findByClass = async (subjectId, date) => {
  const [rows] = await pool.execute('SELECT student_id, status FROM attendance WHERE subject_id = ? AND att_date = ?', [subjectId, date]);
  return rows;
};

exports.summaryByStudent = async (studentId) => {
  const [rows] = await pool.execute(
    `SELECT sb.subject_id, sb.subject_name,
            COUNT(*) AS held,
            SUM(a.status = 'Present') AS attended,
            ROUND(SUM(a.status = 'Present') * 100 / COUNT(*), 1) AS percentage
     FROM attendance a JOIN subjects sb ON a.subject_id = sb.subject_id
     WHERE a.student_id = ?
     GROUP BY sb.subject_id, sb.subject_name ORDER BY sb.subject_name`, [studentId]);
  return rows;
};
