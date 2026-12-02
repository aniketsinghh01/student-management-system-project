// js/marks.js - enter marks, list entries and show the result sheet
const $ = (id) => document.getElementById(id);

$('exam').onchange = () => { $('max').value = $('exam').value === 'Internal' ? 30 : 70; };

$('student').onchange = async () => {                 // show only the subjects of the student's course and semester
  const id = $('student').value; if (!id) return fillSelect($('subject'), [], 'subject_id', 'subject_name', 'Select subject');
  try {
    const s = await api('/api/students/' + id);
    const subs = await api(`/api/subjects?course=${s.course_id}&semester=${s.semester}`);
    fillSelect($('subject'), subs, 'subject_id', 'subject_name', subs.length ? 'Select subject' : 'No subjects defined');
  } catch (e) { toast(e.message, 'error'); }
};

$('save').onclick = async () => {
  const d = { student_id: Number($('student').value), subject_id: Number($('subject').value), exam_type: $('exam').value,
              max_marks: Number($('max').value), marks_obtained: $('got').value === '' ? NaN : Number($('got').value) };
  if (!d.student_id || !d.subject_id) return toast('Select student and subject', 'error');
  if (isNaN(d.max_marks) || d.max_marks <= 0) return toast('Enter valid maximum marks', 'error');
  if (isNaN(d.marks_obtained) || d.marks_obtained < 0 || d.marks_obtained > d.max_marks) return toast(`Marks must be between 0 and ${d.max_marks}`, 'error');
  try { await api('/api/marks', 'POST', d); toast('Marks saved'); $('got').value = ''; } catch (e) { toast(e.message, 'error'); }
};

$('viewMarks').onclick = async () => {
  if (!$('student').value) return toast('Select a student', 'error');
  try {
    const rows = await api('/api/marks?student_id=' + $('student').value);
    $('summary').innerHTML = '';
    $('thead').innerHTML = '<tr><th>Subject</th><th>Exam</th><th>Max Marks</th><th>Marks Obtained</th><th></th></tr>';
    $('rows').innerHTML = rows.length ? rows.map(r => `<tr><td>${esc(r.subject_name)}</td><td>${r.exam_type}</td><td>${r.max_marks}</td><td>${r.marks_obtained}</td>
      <td><button class="danger small" onclick="delMark(${r.mark_id})">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="empty">No marks entered</td></tr>';
  } catch (e) { toast(e.message, 'error'); }
};
async function delMark(id) {
  if (!confirm('Delete this marks entry?')) return;
  try { await api('/api/marks/' + id, 'DELETE'); toast('Entry deleted'); $('viewMarks').click(); } catch (e) { toast(e.message, 'error'); }
}

$('viewResult').onclick = async () => {
  if (!$('student').value) return toast('Select a student', 'error');
  try {
    const r = await api('/api/marks/result/' + $('student').value);
    $('thead').innerHTML = '<tr><th>Subject</th><th>Max Marks</th><th>Marks Obtained</th><th>Percentage</th><th>Result</th></tr>';
    $('rows').innerHTML = r.subjects.length ? r.subjects.map(s => `<tr><td>${esc(s.subject_name)}</td><td>${s.max_marks}</td><td>${s.marks_obtained}</td><td>${s.percentage}%</td>
      <td><span class="badge ${s.result === 'Pass' ? '' : 'bad'}">${s.result}</span></td></tr>`).join('') : '<tr><td colspan="5" class="empty">No marks entered</td></tr>';
    $('summary').innerHTML = r.subjects.length ? `<div>Total: <b>${r.total_obtained} / ${r.total_max}</b></div><div>Percentage: <b>${r.percentage}%</b></div>
      <div>Grade: <b>${r.grade}</b> (GP ${r.grade_point})</div><div>Result: <span class="badge ${r.result === 'Pass' ? '' : 'bad'}">${r.result}</span></div>` : '';
  } catch (e) { toast(e.message, 'error'); }
};

(async () => {
  try {
    const all = await api('/api/students?limit=100&sort=roll_no');
    fillSelect($('student'), all, 'student_id', s => `${s.roll_no} - ${s.first_name} ${s.last_name || ''} (${s.course_code} Sem ${s.semester})`, 'Select student');
    fillSelect($('subject'), [], 'subject_id', 'subject_name', 'Select subject');
  } catch (e) { toast(e.message, 'error'); }
})();
