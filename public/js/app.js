// js/app.js - shared navigation, toast messages and small helpers
const NAV = [['index.html', 'Dashboard'], ['students.html', 'Students'], ['departments.html', 'Departments'], ['courses.html', 'Courses'],
  ['subjects.html', 'Subjects'], ['attendance.html', 'Attendance'], ['marks.html', 'Marks & Result']];
(function buildNav() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const el = document.getElementById('nav');
  if (!el) return;
  el.className = 'top';
  el.innerHTML = '<span class="brand">Student Management System</span>' +
    NAV.map(([href, name]) => `<a href="${href}" class="${href === here ? 'active' : ''}">${name}</a>`).join('');
  const t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t);
})();

let toastTimer;
function toast(msg, type = 'ok') {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'show ' + type;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 3200);
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function fillSelect(sel, rows, valueKey, textFn, placeholder) {
  sel.innerHTML = (placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : '') +
    rows.map(r => `<option value="${esc(r[valueKey])}">${esc(typeof textFn === 'function' ? textFn(r) : r[textFn])}</option>`).join('');
}
const semesterOptions = (max = 8) => Array.from({ length: max }, (_, i) => i + 1);
