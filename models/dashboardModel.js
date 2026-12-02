// models/dashboardModel.js
const pool = require('../config/db');
const one = async (sql) => Object.values((await pool.execute(sql))[0][0])[0];

exports.summary = async () => {
  const [byCourse] = await pool.execute(
    `SELECT c.course_code, COUNT(s.student_id) AS students
     FROM courses c LEFT JOIN students s ON s.course_id = c.course_id AND s.status = 'Active'
     GROUP BY c.course_id, c.course_code ORDER BY c.course_code`);
  return {
    students: Number(await one("SELECT COUNT(*) FROM students WHERE status = 'Active'")),
    courses: Number(await one('SELECT COUNT(*) FROM courses')),
    departments: Number(await one('SELECT COUNT(*) FROM departments')),
    subjects: Number(await one('SELECT COUNT(*) FROM subjects')),
    low_attendance: Number(await one(
      `SELECT COUNT(*) FROM (SELECT student_id FROM attendance GROUP BY student_id
       HAVING SUM(status = 'Present') * 100 / COUNT(*) < 75) t`)),
    by_course: byCourse
  };
};
