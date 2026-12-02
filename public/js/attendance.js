// js/attendance.js - mark attendance of a class and view the attendance summary of a student
const $ = (id) => document.getElementById(id);
let students = [], subjects = [];
const today = () => new Date().toISOString().slice(0, 10);

async function loadSubjects() {
  const c = $('course').value, s = $('sem').value;
  if (!c || !s) { fillSelect($('subject'), [], 'subject_id', 'subject_name', 'Select subject'); return; }
  subjects = await api(`/api/subjects?course=${c}&semester=${s}`);
  fillSelect($('subject'), subjects, 'subject_id', 'subject_name', subjects.length ? 'Select subject' : 'No subjects for this semester');
}

$('load').onclick = async () => {
  if (!$('course').value || !$('sem').value || !$('subject').value || !$('date').value) return toast('Select course, semester, subject and date', 'error');
  if ($('date').value > today()) return toast('Date cannot be in the future', 'error');
  try {
    students = await api(`/api/students?course=${$('course').value}&semester=${$('sem').value}&status=Active&limit=100&sort=roll_no`);
    const existing = await api(`/api/attendance?subject_id=${$('subject').value}&date=${$('date').value}`);
    const saved = Object.fromEntries(existing.map(e => [e.student_id, e.status]));
    $('rows').innerHTML = students.length ? students.map(s => `<tr><td>${esc(s.roll_no)}</td><td>${esc(s.first_name)} ${esc(s.last_name)}</td>
      <td class="radios">${['Present', 'Absent', 'Leave'].map(v => `<label><input type="radio" name="st_${s.student_id}" value="${v}" ${(saved[s.student_id] || 'Present') === v ? 'checked' : ''}> ${v}</label>`).join('')}</td></tr>`).join('')
      : '<tr><td colspan="3" class="empty">No active students in this course and semester</td></tr>';
    if (existing.length) toast('Attendance already saved for this date was loaded');
  } catch (e) { toast(e.message, 'error'); }
};
$('allP').onclick = () => document.querySelectorAll('#rows input[value="Present"]').forEach(r => { r.checked = true; });
$('save').onclick = async () => {
  if (!students.length) return toast('Load students first', 'error');
  const records = students.map(s => ({ student_id: s.student_id, status: (document.querySelector(`input[name="st_${s.student_id}"]:checked`) || {}).value || 'Present' }));
  try {
    await api('/api/attendance', 'POST', { subject_id: Number($('subject').value), att_date: $('date').value, records });
    toast('Attendance saved');
  } catch (e) { toast(e.message, 'error'); }
};
$('show').onclick = async () => {
  if (!$('student').value) return toast('Select a student', 'error');
  try {
    const rows = await api('/api/attendance/summary/' + $('student').value);
    $('sumRows').innerHTML = rows.length ? rows.map(r => `<tr><td>${esc(r.subject_name)}</td><td>${r.held}</td><td>${r.attended}</td><td>${r.percentage.toFixed(1)}%</td>
      <td><span class="badge ${r.status === 'Eligible' ? '' : 'bad'}">${r.status}</span></td></tr>`).join('') : '<tr><td colspan="5" class="empty">No attendance recorded for this student</td></tr>';
  } catch (e) { toast(e.message, 'error'); }
};
$('course').onchange = $('sem').onchange = () => loadSubjects().catch(e => toast(e.message, 'error'));

(async () => {
  $('date').value = today(); $('date').max = today();
  try {
    const courses = await api('/api/courses');
    fillSelect($('course'), courses, 'course_id', 'course_code', 'Course');
    fillSelect($('sem'), semesterOptions().map(n => ({ n })), 'n', r => 'Semester ' + r.n, 'Semester');
    fillSelect($('subject'), [], 'subject_id', 'subject_name', 'Select subject');
    const all = await api('/api/students?limit=100&sort=roll_no');
    fillSelect($('student'), all, 'student_id', s => `${s.roll_no} - ${s.first_name} ${s.last_name || ''} (${s.course_code} Sem ${s.semester})`, 'Select student');
  } catch (e) { toast(e.message, 'error'); }
})();
