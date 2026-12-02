// js/students.js - student list, search/filter/sort, add, edit and delete
const $ = (id) => document.getElementById(id);
const FIELDS = ['roll_no', 'first_name', 'last_name', 'email', 'phone', 'dob', 'gender', 'course_id', 'semester', 'admission_date', 'status', 'address'];
const state = { page: 1, limit: 10, total: 0 };
let courses = [];

function params() {
  const p = new URLSearchParams({ page: state.page, limit: state.limit, sort: $('fSort').value, order: $('fOrder').value });
  if ($('search').value.trim()) p.set('search', $('search').value.trim());
  if ($('fCourse').value) p.set('course', $('fCourse').value);
  if ($('fSem').value) p.set('semester', $('fSem').value);
  if ($('fStatus').value) p.set('status', $('fStatus').value);
  return p.toString();
}

async function loadStudents() {
  try {
    const out = await apiFull('/api/students?' + params());
    state.total = out.total;
    $('rows').innerHTML = out.data.length ? out.data.map(s => `
      <tr><td>${esc(s.roll_no)}</td><td>${esc(s.first_name)} ${esc(s.last_name)}</td><td>${esc(s.course_code)}</td><td>${s.semester}</td>
      <td>${esc(s.email)}</td><td><span class="badge ${s.status === 'Active' ? '' : 'bad'}">${s.status}</span></td>
      <td><button class="sec small" onclick="editStudent(${s.student_id})">Edit</button>
          <button class="danger small" onclick="deleteStudent(${s.student_id}, '${esc(s.first_name)}')">Delete</button></td></tr>`).join('')
      : '<tr><td colspan="7" class="empty">No records found</td></tr>';
    const from = state.total ? (state.page - 1) * state.limit + 1 : 0;
    $('info').textContent = `${from}-${Math.min(state.page * state.limit, state.total)} of ${state.total}`;
    $('prev').disabled = state.page <= 1;
    $('next').disabled = state.page * state.limit >= state.total;
  } catch (e) { $('rows').innerHTML = `<tr><td colspan="7" class="empty">${esc(e.message)}</td></tr>`; }
}

let timer;
function reload() { state.page = 1; loadStudents(); }
$('search').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(reload, 300); });   // wait 300 ms after typing stops
['fCourse', 'fSem', 'fStatus', 'fSort', 'fOrder'].forEach(id => $(id).addEventListener('change', reload));
$('prev').onclick = () => { state.page--; loadStudents(); };
$('next').onclick = () => { state.page++; loadStudents(); };

// ---------- form ----------
function clearErrors() { document.querySelectorAll('.err').forEach(e => { e.textContent = ''; }); }
function showError(field, msg) { const e = document.querySelector(`.err[data-for="${field}"]`); if (e) e.textContent = msg; }
function resetForm() { FIELDS.forEach(f => { $(f).value = ''; }); $('status').value = 'Active'; $('student_id').value = ''; clearErrors(); }

function validate(d) {
  clearErrors(); let ok = true; const bad = (f, m) => { showError(f, m); ok = false; };
  if (!/^[A-Za-z0-9]{3,20}$/.test(d.roll_no)) bad('roll_no', 'Roll number is required (3-20 letters or digits)');
  if (!/^[A-Za-z .'-]{1,50}$/.test(d.first_name)) bad('first_name', 'Enter a valid first name');
  if (d.last_name && !/^[A-Za-z .'-]{1,50}$/.test(d.last_name)) bad('last_name', 'Enter a valid last name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad('email', 'Enter a valid e-mail');
  if (d.phone && !/^\d{10}$/.test(d.phone)) bad('phone', 'Phone number must contain 10 digits');
  if (d.dob && d.dob > new Date().toISOString().slice(0, 10)) bad('dob', 'Date of birth cannot be in the future');
  if (!d.course_id) bad('course_id', 'Select a valid course');
  if (!d.semester) bad('semester', 'Select a valid semester');
  return ok;
}
function readForm() { const d = {}; FIELDS.forEach(f => { d[f] = $(f).value.trim(); }); return d; }

$('btnAdd').onclick = () => { resetForm(); $('dlgTitle').textContent = 'Add Student'; $('dlg').showModal(); };
$('btnCancel').onclick = () => $('dlg').close();
$('btnReset').onclick = () => { const id = $('student_id').value; if (id) editStudent(id); else resetForm(); };

async function editStudent(id) {
  try {
    const s = await api('/api/students/' + id);
    resetForm();
    FIELDS.forEach(f => { $(f).value = s[f] ?? ''; });
    $('student_id').value = s.student_id; $('dlgTitle').textContent = 'Edit Student';
    if (!$('dlg').open) $('dlg').showModal();
  } catch (e) { toast(e.message, 'error'); }
}

$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const d = readForm();
  if (!validate(d)) return;
  const id = $('student_id').value;
  try {
    await api(id ? '/api/students/' + id : '/api/students', id ? 'PUT' : 'POST', d);
    $('dlg').close(); toast(id ? 'Student updated' : 'Student added');
    loadStudents();
  } catch (e) { if (e.field) showError(e.field, e.message); toast(e.message, 'error'); }
});

async function deleteStudent(id, name) {
  if (!confirm(`Delete ${name}? Attendance and marks of this student will also be deleted.`)) return;
  try { await api('/api/students/' + id, 'DELETE'); toast('Student deleted'); loadStudents(); }
  catch (e) { toast(e.message, 'error'); }
}

// ---------- start ----------
(async () => {
  try {
    courses = await api('/api/courses');
    fillSelect($('fCourse'), courses, 'course_id', 'course_code', 'All courses');
    fillSelect($('course_id'), courses, 'course_id', c => `${c.course_code} - ${c.course_name}`, 'Select course');
    fillSelect($('fSem'), semesterOptions().map(n => ({ n })), 'n', r => 'Semester ' + r.n, 'All semesters');
    fillSelect($('semester'), semesterOptions().map(n => ({ n })), 'n', r => r.n, 'Select semester');
  } catch (e) { toast(e.message, 'error'); }
  loadStudents();
})();
