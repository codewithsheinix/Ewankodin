// ADMIN: management panels (feedback status, courses CRUD, professor CRUD, bulletin CRUD)

/* ---------- Admin Feedback Management ---------- */
function renderAdminFeedback(){
  const list = JSON.parse(localStorage.getItem('studentFeedback') || '[]');
  const tbody = document.querySelector('#adminFeedbackTable tbody');
  if(!tbody) return;
  tbody.innerHTML = '';
  if(list.length === 0){
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:12px;color:#64748b">No feedbacks</td></tr>';
    return;
  }
  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="category-badge ${categoryBadgeClass(item.category)}">${item.category}</span></td>
      <td>${item.course || '-'}</td>
      <td>${item.professor || '-'}</td>
      <td class="message-cell">${escapeHtml(item.message)}</td>
      <td><span class="status-badge ${statusBadgeClass(item.status)}">${item.status}</span></td>
      <td class="admin-actions"></td>
    `;
    const actions = tr.querySelector('.admin-actions');
    const pendingBtn = document.createElement('button'); pendingBtn.className='btn btn-ghost'; pendingBtn.textContent='Pending';
    pendingBtn.onclick = ()=> updateFeedbackStatus(item.id, 'Pending');
    const reviewedBtn = document.createElement('button'); reviewedBtn.className='btn btn-primary'; reviewedBtn.textContent='Reviewed';
    reviewedBtn.onclick = ()=> updateFeedbackStatus(item.id, 'Reviewed');
    const completedBtn = document.createElement('button'); completedBtn.className='btn btn-primary'; completedBtn.style.background = '#16a34a'; completedBtn.textContent='Completed';
    completedBtn.onclick = ()=> updateFeedbackStatus(item.id, 'Completed');
    const delBtn = document.createElement('button'); delBtn.className='btn btn-danger'; delBtn.textContent='Delete';
    delBtn.onclick = ()=> { if(confirm('Delete feedback?')) deleteFeedback(item.id); };
    actions.appendChild(pendingBtn); actions.appendChild(reviewedBtn); actions.appendChild(completedBtn); actions.appendChild(delBtn);
    tbody.appendChild(tr);
  });
}
function updateFeedbackStatus(id, status){
  const arr = JSON.parse(localStorage.getItem('studentFeedback') || '[]');
  const idx = arr.findIndex(x => x.id === id);
  if(idx === -1) return;
  arr[idx].status = status;
  localStorage.setItem('studentFeedback', JSON.stringify(arr));
  refreshAll();
}
function deleteFeedback(id){
  let arr = JSON.parse(localStorage.getItem('studentFeedback') || '[]');
  arr = arr.filter(x => x.id !== id);
  localStorage.setItem('studentFeedback', JSON.stringify(arr));
  refreshAll();
}

/* ---------- Admin Courses CRUD ---------- */
document.getElementById('addCourseBtn')?.addEventListener('click', () => {
  const code = (document.getElementById('courseCode')?.value || '').trim();
  const title = (document.getElementById('courseTitle')?.value || '').trim();
  const desc = (document.getElementById('courseDesc')?.value || '').trim();
  if(!code || !title){ alert('Provide course code and title'); return; }
  const list = JSON.parse(localStorage.getItem('courses') || '[]');
  list.unshift({id: newId('c'), code, title, desc});
  localStorage.setItem('courses', JSON.stringify(list));
  document.getElementById('courseCode').value=''; document.getElementById('courseTitle').value=''; document.getElementById('courseDesc').value='';
  refreshAll();
});

function renderAdminCourses(){
  const list = JSON.parse(localStorage.getItem('courses') || '[]');
  const parent = document.getElementById('adminCoursesList'); if(!parent) return;
  parent.innerHTML = '';
  if(list.length === 0){ parent.innerHTML = '<div style="color:#64748b">No courses</div>'; return; }
  list.forEach(c => {
    const row = document.createElement('div'); row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.padding='8px 0';
    row.innerHTML = `<div><strong>${c.code} — ${c.title}</strong><div style="color:#64748b">${c.desc || ''}</div></div><div></div>`;
    const actions = document.createElement('div');
    const edit = document.createElement('button'); edit.className='btn btn-ghost'; edit.textContent='Edit';
    edit.onclick = ()=> editCoursePrompt(c.id);
    const del = document.createElement('button'); del.className='btn btn-danger'; del.textContent='Delete';
    del.onclick = ()=> { if(confirm('Delete course?')) deleteCourse(c.id); };
    actions.appendChild(edit); actions.appendChild(del);
    row.querySelector('div:last-child').appendChild(actions);
    parent.appendChild(row);
  });
}

function editCoursePrompt(id){
  const list = JSON.parse(localStorage.getItem('courses') || '[]');
  const c = list.find(x => x.id === id); if(!c) return;
  const newCode = prompt('Course code', c.code); if(newCode === null) return;
  const newTitle = prompt('Title', c.title); if(newTitle === null) return;
  const newDesc = prompt('Description', c.desc || ''); if(newDesc === null) return;
  c.code = newCode; c.title = newTitle; c.desc = newDesc;
  localStorage.setItem('courses', JSON.stringify(list));
  refreshAll();
}
function deleteCourse(id){
  let list = JSON.parse(localStorage.getItem('courses') || '[]'); list = list.filter(x => x.id !== id);
  localStorage.setItem('courses', JSON.stringify(list)); refreshAll();
}

/* ---------- Admin Professors CRUD ---------- */
document.getElementById('addProfBtn')?.addEventListener('click', () => {
  const name = (document.getElementById('profName')?.value || '').trim();
  const degree = (document.getElementById('profDegree')?.value || '').trim();
  const course = (document.getElementById('profCourse')?.value || '').trim();
  const photo = (document.getElementById('profPhoto')?.value || '').trim();
  if(!name){ alert('Enter professor name'); return; }
  const list = JSON.parse(localStorage.getItem('professors') || '[]');
  list.unshift({id: newId('p'), name, degree, course, photo});
  localStorage.setItem('professors', JSON.stringify(list));
  document.getElementById('profName').value=''; document.getElementById('profDegree').value=''; document.getElementById('profCourse').value=''; document.getElementById('profPhoto').value='';
  refreshAll();
});

function renderAdminProfs(){
  const list = JSON.parse(localStorage.getItem('professors') || '[]');
  const parent = document.getElementById('adminProfList'); if(!parent) return;
  parent.innerHTML = '';
  if(list.length === 0){ parent.innerHTML = '<div style="color:#64748b">No professors</div>'; return; }
  list.forEach(p => {
    const row = document.createElement('div'); row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.padding='8px 0';
    row.innerHTML = `<div><strong>${p.name}</strong><div style="color:#64748b">${p.degree} • ${p.course}</div></div><div></div>`;
    const actions = document.createElement('div');
    const edit = document.createElement('button'); edit.className='btn btn-ghost'; edit.textContent='Edit';
    edit.onclick = ()=> editProfPrompt(p.id);
    const del = document.createElement('button'); del.className='btn btn-danger'; del.textContent='Delete';
    del.onclick = ()=> { if(confirm('Delete professor?')) deleteProf(p.id); };
    actions.appendChild(edit); actions.appendChild(del);
    row.querySelector('div:last-child').appendChild(actions);
    parent.appendChild(row);
  });
}
function editProfPrompt(id){
  const list = JSON.parse(localStorage.getItem('professors') || '[]');
  const p = list.find(x => x.id === id); if(!p) return;
  const newName = prompt('Name', p.name); if(newName === null) return;
  const newDeg = prompt('Degree', p.degree); if(newDeg === null) return;
  const newCourse = prompt('Course taught', p.course); if(newCourse === null) return;
  p.name = newName; p.degree = newDeg; p.course = newCourse;
  localStorage.setItem('professors', JSON.stringify(list)); refreshAll();
}
function deleteProf(id){
  let list = JSON.parse(localStorage.getItem('professors') || '[]'); list = list.filter(x => x.id !== id);
  localStorage.setItem('professors', JSON.stringify(list)); refreshAll();
}

/* ---------- Admin Bulletins CRUD ---------- */
document.getElementById('addBulletinBtn')?.addEventListener('click', () => {
  const title = (document.getElementById('bulletinTitle')?.value || '').trim();
  const body = (document.getElementById('bulletinBody')?.value || '').trim();
  if(!title || !body){ alert('Provide title and message'); return; }
  const list = JSON.parse(localStorage.getItem('bulletins') || '[]');
  list.unshift({id: newId('b'), title, body, createdAt: new Date().toISOString()});
  localStorage.setItem('bulletins', JSON.stringify(list));
  document.getElementById('bulletinTitle').value=''; document.getElementById('bulletinBody').value='';
  refreshAll();
});

function renderAdminBulletins(){
  const list = JSON.parse(localStorage.getItem('bulletins') || '[]');
  const parent = document.getElementById('adminBulletinList'); if(!parent) return;
  parent.innerHTML = '';
  if(list.length === 0){ parent.innerHTML = '<div style="color:#64748b">No bulletins</div>'; return; }
  list.forEach(b => {
    const row = document.createElement('div'); row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.padding='8px 0';
    row.innerHTML = `<div><strong>${escapeHtml(b.title)}</strong><div style="color:#64748b">${escapeHtml(b.body)}</div><div style="font-size:12px;color:#94a3b8;margin-top:6px">${new Date(b.createdAt).toLocaleString()}</div></div><div></div>`;
    const actions = document.createElement('div');
    const edit = document.createElement('button'); edit.className='btn btn-ghost'; edit.textContent='Edit';
    edit.onclick = ()=> editBulletinPrompt(b.id);
    const del = document.createElement('button'); del.className='btn btn-danger'; del.textContent='Delete';
    del.onclick = ()=> { if(confirm('Delete bulletin?')) deleteBulletin(b.id); };
    actions.appendChild(edit); actions.appendChild(del);
    row.querySelector('div:last-child').appendChild(actions);
    parent.appendChild(row);
  });
}
function editBulletinPrompt(id){
  const list = JSON.parse(localStorage.getItem('bulletins') || '[]');
  const b = list.find(x => x.id === id); if(!b) return;
  const newTitle = prompt('Title', b.title); if(newTitle === null) return;
  const newBody = prompt('Message', b.body); if(newBody === null) return;
  b.title = newTitle; b.body = newBody; b.createdAt = new Date().toISOString();
  localStorage.setItem('bulletins', JSON.stringify(list));
  refreshAll();
}
function deleteBulletin(id){
  let list = JSON.parse(localStorage.getItem('bulletins') || '[]'); list = list.filter(x => x.id !== id);
  localStorage.setItem('bulletins', JSON.stringify(list)); refreshAll();
}

/* Helper wrappers to expose render functions for common refreshAll */
window.renderAdminFeedback = renderAdminFeedback;
window.renderAdminCourses = renderAdminCourses;
window.renderAdminProfs = renderAdminProfs;
window.renderAdminBulletins = renderAdminBulletins;
