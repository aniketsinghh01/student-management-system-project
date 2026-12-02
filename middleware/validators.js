// middleware/validators.js - server-side validation (second level after the browser)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const today = () => new Date().toISOString().slice(0, 10);
const bad = (res, message, field) => res.status(400).json({ success: false, message, ...(field ? { field } : {}) });
const blank = v => v === undefined || v === null || String(v).trim() === '';
const isInt = (v, min, max) => /^\d+$/.test(String(v)) && Number(v) >= min && Number(v) <= max;

// empty optional strings become null so that MySQL stores NULL instead of ''
function clean(body) {
  const out = {};
  Object.keys(body || {}).forEach(k => { out[k] = typeof body[k] === 'string' ? (body[k].trim() === '' ? null : body[k].trim()) : body[k]; });
  return out;
}

exports.validateStudent = (req, res, next) => {
  req.body = clean(req.body);
  const { roll_no, first_name, last_name, email, phone, dob, gender, course_id, semester, admission_date, status } = req.body;
  if (blank(roll_no) || blank(first_name) || blank(email) || blank(course_id) || blank(semester))
    return bad(res, 'Required field missing (roll number, first name, e-mail, course and semester are mandatory)');
  if (!/^[A-Za-z0-9]{3,20}$/.test(roll_no)) return bad(res, 'Roll number must be 3 to 20 letters or digits', 'roll_no');
  if (!/^[A-Za-z .'-]{1,50}$/.test(first_name)) return bad(res, 'Enter a valid first name', 'first_name');
  if (!blank(last_name) && !/^[A-Za-z .'-]{1,50}$/.test(last_name)) return bad(res, 'Enter a valid last name', 'last_name');
  if (!EMAIL_RE.test(email)) return bad(res, 'Invalid email', 'email');
  if (!blank(phone) && !/^\d{10}$/.test(phone)) return bad(res, 'Phone must have 10 digits', 'phone');
  if (!blank(dob) && (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob > today())) return bad(res, 'Date of birth cannot be in the future', 'dob');
  if (!blank(admission_date) && !/^\d{4}-\d{2}-\d{2}$/.test(admission_date)) return bad(res, 'Enter a valid admission date', 'admission_date');
  if (!blank(gender) && !['Male', 'Female', 'Other'].includes(gender)) return bad(res, 'Select a valid gender', 'gender');
  if (!blank(status) && !['Active', 'Inactive'].includes(status)) return bad(res, 'Select a valid status', 'status');
  if (!isInt(course_id, 1, 1e9)) return bad(res, 'Select a valid course', 'course_id');
  if (!isInt(semester, 1, 12)) return bad(res, 'Select a valid semester', 'semester');
  next();
};

// factory for simple master tables (department, course, subject)
const master = (required, intRules = {}) => (req, res, next) => {
  req.body = clean(req.body);
  for (const f of required) if (blank(req.body[f])) return bad(res, `${f.replace(/_/g, ' ')} is required`, f);
  for (const [f, [min, max]] of Object.entries(intRules))
    if (!blank(req.body[f]) && !isInt(req.body[f], min, max)) return bad(res, `${f.replace(/_/g, ' ')} must be a number between ${min} and ${max}`, f);
  next();
};
exports.validateDepartment = master(['dept_name']);
exports.validateCourse = master(['course_code', 'course_name', 'dept_id', 'duration_sem'], { dept_id: [1, 1e9], duration_sem: [1, 12] });
exports.validateSubject = master(['subject_code', 'subject_name', 'course_id', 'semester'], { course_id: [1, 1e9], semester: [1, 12] });

exports.validateAttendance = (req, res, next) => {
  const { subject_id, att_date, records } = req.body || {};
  if (!isInt(subject_id, 1, 1e9)) return bad(res, 'Select a subject', 'subject_id');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(att_date || '')) return bad(res, 'Select a valid date', 'att_date');
  if (att_date > today()) return bad(res, 'Date cannot be in the future', 'att_date');
  if (!Array.isArray(records) || records.length === 0) return bad(res, 'No student records to save');
  for (const r of records)
    if (!isInt(r.student_id, 1, 1e9) || !['Present', 'Absent', 'Leave'].includes(r.status)) return bad(res, 'Invalid attendance record');
  next();
};

exports.validateMarks = (req, res, next) => {
  const { student_id, subject_id, exam_type, max_marks, marks_obtained } = req.body || {};
  if (!isInt(student_id, 1, 1e9)) return bad(res, 'Select a student', 'student_id');
  if (!isInt(subject_id, 1, 1e9)) return bad(res, 'Select a subject', 'subject_id');
  if (!['Internal', 'External'].includes(exam_type)) return bad(res, 'Select exam type', 'exam_type');
  const max = Number(max_marks), got = Number(marks_obtained);
  if (blank(max_marks) || isNaN(max) || max <= 0 || max > 1000) return bad(res, 'Maximum marks must be a positive number', 'max_marks');
  if (blank(marks_obtained) || isNaN(got) || got < 0 || got > max) return bad(res, `Marks must be between 0 and ${max}`, 'marks_obtained');
  next();
};
