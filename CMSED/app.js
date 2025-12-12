/* Polished portal JS (English UI).
   Change ADMIN_PASSWORD for production. */
const ADMIN_PASSWORD = 'svuadmin2023';
const KEY_NOTICES = 'svu_cmsed_notices_v2';
const KEY_STUDENTS = 'svu_cmsed_students_v2';

const el = id => document.getElementById(id);
const escape = s => s ? String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]) : '';
const uid = p => p + '_' + Math.random().toString(36).slice(2,9);

const noticesList = el('noticesList');
const countInfo = el('countInfo');
const searchInput = el('searchInput');
const openNoticeBtn = el('openNoticeBtn');
const adminStatus = el('adminStatus');
const adminPass = el('adminPass');
const adminLoginBtn = el('adminLoginBtn');
const adminControls = el('adminControls');
const addNoticeBtn = el('addNoticeBtn');
const exportBtn = el('exportBtn');
const studentsTable = el('studentsTable');
const regForm = el('regForm');
const regMsg = el('regMsg');
const modalRoot = el('modalRoot');
el('year').textContent = new Date().getFullYear();

const sampleNotices = [{
  id: uid('n'),
  title: 'University Notification — CMSED Diploma (Batch Completed 2025)',
  date: new Date().toISOString(),
  author: 'University Office',
  body: `Subject: Information Regarding CMSED Diploma (Completed in Year 2025)

Dear CMSED Student,

This is to inform you that, as per the University guidelines, the Diploma will be issued only after one year from the completion of the course.

Since you have completed your course in 2025, the application for the Diploma will be accepted from 5th January 2026, subject to biometric verification and submission of all required documents at the University campus. (Students are required to visit the University in person to apply for the Diploma.)

The Diploma certificate will be dispatched to your postal address within 45 days from the date of application submission.

Please note that applications sent by post will not be accepted.

You are kindly requested not to call repeatedly for the same confirmation.

Thank you for your understanding and cooperation.

Regards,
Team SVU`,
  tags: ['certificate','2026','verification'],
  fileUrl: ''
}];

let notices = JSON.parse(localStorage.getItem(KEY_NOTICES) || 'null') || sampleNotices;
let students = JSON.parse(localStorage.getItem(KEY_STUDENTS) || 'null') || [];
let isAdmin = false;

function persist(){ localStorage.setItem(KEY_NOTICES, JSON.stringify(notices)); localStorage.setItem(KEY_STUDENTS, JSON.stringify(students)); }

function renderNotices(q = '') {
  const query = (q || '').trim().toLowerCase();
  const list = notices.filter(n => !query || (n.title + ' ' + n.body + ' ' + (n.tags||[]).join(' ')).toLowerCase().includes(query))
    .sort((a,b)=> new Date(b.date) - new Date(a.date));
  noticesList.innerHTML = '';
  if(!list.length){ noticesList.innerHTML = '<div class="card">No notices yet.</div>'; countInfo.textContent = '(0 notices)'; return; }
  list.forEach(n => {
    const div = document.createElement('div'); div.className = 'notice';
    div.innerHTML = `<div class="title">${escape(n.title)}</div>
      <div class="meta">${new Date(n.date).toLocaleString()} • ${escape(n.author||'University')}</div>
      <p>${escape(n.body)}</p>
      ${n.fileUrl? `<div style="margin-top:8px"><a href="${escape(n.fileUrl)}" target="_blank" class="link">View attachment</a></div>` : ''}
      ${isAdmin ? `<div style="margin-top:10px"><button data-id="${n.id}" class="btn secondary btn-delete">Delete</button></div>` : ''}`;
    noticesList.appendChild(div);
  });
  document.querySelectorAll('.btn-delete').forEach(b => b.onclick = (e) => {
    const id = e.currentTarget.dataset.id;
    if(confirm('Delete this notice?')) { notices = notices.filter(x => x.id !== id); persist(); renderNotices(searchInput.value); }
  });
  countInfo.textContent = '(' + list.length + ' notices)';
}

function renderStudentsTable() {
  studentsTable.innerHTML = '';
  students.slice(0,500).forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escape(s.name)}</td><td>${escape(s.enrollment)}</td><td>${escape(s.semester||'')}</td>`;
    studentsTable.appendChild(tr);
  });
}

regForm.onsubmit = function(e){
  e.preventDefault();
  const data = {
    name: el('name').value.trim(),
    enrollment: el('enroll').value.trim(),
    dob: el('dob').value,
    semester: el('sem').value.trim(),
    phone: el('phone').value.trim(),
    email: el('email').value.trim(),
    address: el('addr').value.trim(),
    registeredAt: new Date().toISOString()
  };
  if(!data.name){ regMsg.textContent = 'Name is required'; regMsg.style.color = ''; return; }
  if(!data.enrollment){ regMsg.textContent = 'Enrollment is required'; regMsg.style.color = ''; return; }
  if(data.phone && !/^\d{10}$/.test(data.phone)){ regMsg.textContent = 'Phone must be 10 digits'; regMsg.style.color = ''; return; }
  if(students.some(s => s.enrollment === data.enrollment)){ regMsg.textContent = 'This enrollment already exists'; regMsg.style.color = '#d64545'; return; }
  students.unshift(data); persist(); renderStudentsTable(); regMsg.textContent = 'Registration successful'; regMsg.style.color = '#0f766e';
  regForm.reset();
  setTimeout(()=> regMsg.textContent = '', 3000);
};

adminLoginBtn.onclick = function(){
  const p = adminPass.value || '';
  if(p === ADMIN_PASSWORD){
    isAdmin = true; adminPass.value = '';
    el('addNoticeBtn').style.display = 'inline-block';
    adminControls.style.display = 'block';
    adminStatus.querySelector('span').textContent = 'Logged in';
    alert('Admin logged in. You can add/delete notices and export students.');
    renderNotices(searchInput.value);
  } else {
    alert('Incorrect password');
  }
};

openNoticeBtn.onclick = () => openAddNoticeModal();

el('addNoticeBtn').onclick = () => openAddNoticeModal();

function openAddNoticeModal(prefill = {}) {
  modalRoot.style.display = 'block';
  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.innerHTML = `
    <div class="modal-back"></div>
    <div class="modal" role="dialog" aria-modal="true">
      <h3>New Notice</h3>
      <div style="margin-top:12px;display:grid;gap:8px">
        <input id="mTitle" class="input" placeholder="Title" value="${escape(prefill.title||'')}" />
        <input id="mDate" type="datetime-local" class="input" value="${prefill.date? new Date(prefill.date).toISOString().slice(0,16): new Date().toISOString().slice(0,16)}" />
        <input id="mAuthor" class="input" placeholder="Author (optional)" value="${escape(prefill.author||'University')}" />
        <input id="mFile" class="input" placeholder="File URL (optional)" value="${escape(prefill.fileUrl||'')}" />
        <input id="mTags" class="input" placeholder="Tags (comma separated)" value="${escape((prefill.tags||[]).join(','))}" />
        <textarea id="mBody" class="input" rows="6" placeholder="Notice body">${escape(prefill.body||'')}</textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button id="publishBtn" class="btn primary">Publish</button>
          <button id="cancelBtn" class="btn secondary">Cancel</button>
        </div>
      </div>
    </div>
  `;
  el('cancelBtn').onclick = closeModal;
  el('publishBtn').onclick = () => {
    const title = el('mTitle').value.trim();
    if(!title){ alert('Title is required'); return; }
    const n = {
      id: uid('n'),
      title,
      date: el('mDate').value ? new Date(el('mDate').value).toISOString() : new Date().toISOString(),
      author: el('mAuthor').value.trim() || 'University',
      body: el('mBody').value.trim(),
      tags: el('mTags').value.split(',').map(t=>t.trim()).filter(Boolean),
      fileUrl: el('mFile').value.trim()
    };
    notices.unshift(n); persist(); closeModal(); renderNotices(searchInput.value);
  };
}

function closeModal(){
  modalRoot.style.display = 'none';
  modalRoot.setAttribute('aria-hidden','true');
  modalRoot.innerHTML = '';
}

exportBtn.onclick = function(){
  if(!students.length){ alert('No students to export'); return; }
  const headers = ['name','enrollment','dob','semester','phone','email','address','registeredAt'];
  const rows = students.map(s => headers.map(h => `\"${String(s[h] || '').replace(/\"/g,'\"\"')}\"`).join(','));
  const csv = [headers.join(',')].concat(rows).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'svu_cmsed_students.csv'; a.click();
  URL.revokeObjectURL(a.href);
};

searchInput.oninput = function(){ renderNotices(this.value); };
if(!localStorage.getItem(KEY_NOTICES)) persist();
renderNotices('');
renderStudentsTable();

// debug
window.__svu = { notices, students, persist, renderNotices };
