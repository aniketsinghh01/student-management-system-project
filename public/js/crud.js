// js/crud.js - generic add / edit / delete page used by departments, courses and subjects
// The page defines a global ENTITY object that describes the endpoint, fields and table columns.
const $ = (id) => document.getElementById(id);
let rowsData = [];

function inputHtml(f) {
  const req = f.required ? ' <span class="req">*</span>' : '';
  const ctl = f.type === 'select' ? `<select id="f_${f.name}"></select>` : `<input id="f_${f.name}" type="${f.type || 'text'}" ${f.min ? `min="${f.min}" max="${f.max}"` : ''}>`;
  return `<label>${f.label}${req}${ctl}<span class="err" id="e_${f.name}"></span></label>`;
}
function build() {
  document.title = ENTITY.plural + ' - Student Management System';
  $('title').textContent = ENTITY.plural;
  $('btnAdd').textContent = '+ Add ' + ENTITY.title;
  $('thead').innerHTML = '<tr>' + ENTITY.columns.map(c => `<th>${c[1]}</th>`).join('') + '<th>Actions</th></tr>';
  $('fields').innerHTML = ENTITY.fields.map(inputHtml).join('');
}
async function loadOptions() {
  for (const f of ENTITY.fields.filter(x => x.type === 'select')) {
    const rows = await api(f.from);
    fillSelect($('f_' + f.name), rows, f.value, f.text, 'Select');
  }
}
async function load() {
  try {
    rowsData = await api(ENTITY.endpoint);
    $('rows').innerHTML = rowsData.length ? rowsData.map(r => `<tr>${ENTITY.columns.map(c => `<td>${esc(r[c[0]])}</td>`).join('')}
      <td><button class="sec small" onclick="edit(${r[ENTITY.id]})">Edit</button> <button class="danger small" onclick="del(${r[ENTITY.id]})">Delete</button></td></tr>`).join('')
      : `<tr><td colspan="${ENTITY.columns.length + 1}" class="empty">No records found</td></tr>`;
  } catch (e) { $('rows').innerHTML = `<tr><td colspan="${ENTITY.columns.length + 1}" class="empty">${esc(e.message)}</td></tr>`; }
}
function clearForm() { $('rid').value = ''; ENTITY.fields.forEach(f => { $('f_' + f.name).value = ''; $('e_' + f.name).textContent = ''; }); }
$('btnAdd').onclick = () => { clearForm(); $('dlgTitle').textContent = 'Add ' + ENTITY.title; $('dlg').showModal(); };
$('btnCancel').onclick = () => $('dlg').close();
function edit(id) {
  const r = rowsData.find(x => x[ENTITY.id] === id); if (!r) return;
  clearForm(); ENTITY.fields.forEach(f => { $('f_' + f.name).value = r[f.name] ?? ''; });
  $('rid').value = id; $('dlgTitle').textContent = 'Edit ' + ENTITY.title; $('dlg').showModal();
}
$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const d = {}; let ok = true;
  ENTITY.fields.forEach(f => {
    d[f.name] = $('f_' + f.name).value.trim(); $('e_' + f.name).textContent = '';
    if (f.required && !d[f.name]) { $('e_' + f.name).textContent = f.label + ' is required'; ok = false; }
  });
  if (!ok) return;
  const id = $('rid').value;
  try {
    await api(id ? `${ENTITY.endpoint}/${id}` : ENTITY.endpoint, id ? 'PUT' : 'POST', d);
    $('dlg').close(); toast(ENTITY.title + (id ? ' updated' : ' added')); load();
  } catch (e) { if (e.field && $('e_' + e.field)) $('e_' + e.field).textContent = e.message; toast(e.message, 'error'); }
});
async function del(id) {
  if (!confirm('Delete this ' + ENTITY.title.toLowerCase() + '?')) return;
  try { await api(`${ENTITY.endpoint}/${id}`, 'DELETE'); toast(ENTITY.title + ' deleted'); load(); }
  catch (e) { toast(e.message, 'error'); }          // e.g. "Record is in use and cannot be deleted"
}
build(); loadOptions().then(load).catch(e => toast(e.message, 'error'));
