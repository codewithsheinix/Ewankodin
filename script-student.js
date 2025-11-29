// STUDENT: Feedback UI + Courses + Professors + Bulletin

// Badge helpers (used in many places)
function categoryBadgeClass(category){
  if(category === 'School Suggestions') return 'cat-school';
  if(category === 'Teacher Concerns') return 'cat-teacher';
  if(category === 'Admin/Staff Concerns') return 'cat-admin';
  return '';
}
function statusBadgeClass(status){
  if(status === 'Pending') return 'status-pending';
  if(status === 'Reviewed') return 'status-reviewed';
  if(status === 'Completed') return 'status-completed';
  return '';
}

/* ---------- FEEDBACK (student) ---------- */

// Load feedback into table
function loadStudentFeedback(){
  const list = JSON.parse(localStorage.getItem('studentFeedback') || '[]');
  const tbody = document.getElementById('feedbackTableBody');
  // If section not present (we render dynamic content), we need to build the feedback section DOM once
  if(!tbody){
    // Build feedback HTML into section#feedback
    const section = document.getElementById('feedback');
    if(!section) return;
    section.innerHTML = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 class="section-title">Student Feedback</h3>
          <div class="flex"><button id="openFeedbackModal" class="btn btn-primary">Submit Feedback</button></div>
        </div>
        <div class="table-container">
          <table class="styled-table">
            <thead><tr><th>Category</th><th>Course</th><th>Professor</th><th>Message</th><th>Status</th></tr></thead>
            <tbody id="feedbackTableBody"></tbody>
          </table>
        </div>
      </div>

      <div class="modal-overlay" id="feedbackModal" aria-hidden="true">
        <div class="modal" role="dialog">
          <h3>Submit Feedback</h3>
          <label>Category</label>
          <select id="fbCategory">
            <option>School Suggestions</option>
            <option>Teacher Concerns</option>
            <option>Admin/Staff Concerns</option>
          </select>
          <label style="margin-top:8px">Course</label>
          <input id="fbCourse" class="input" placeholder="e.g. IT 101" />
          <label style="margin-top:8px">Professor</label>
          <input id="fbProfessor" class="input" placeholder="e.g. Mr. Dela Cruz" />
          <label style="margin-top:8px">Message</label>
          <textarea id="fbMessage" rows="4" class="input"></textarea>
          <div style="display:flex;justify-content:space-between;margin-top:12px">
            <button id="submitFeedback" class="btn btn-primary">Submit</button>
            <button id="closeFeedbackModal" class="btn btn-ghost">Cancel</button>
          </div>
        </div>
      </div>
    `;
    // wire modal handlers after injection
    document.getElementById('openFeedbackModal')?.addEventListener('click', ()=>{ const m=document.getElementById('feedbackModal'); if(m){ m.style.display='flex'; m.setAttribute('aria-hidden','false'); }});
    document.getElementById('closeFeedbackModal')?.addEventListener('click', ()=>{ const m=document.getElementById('feedbackModal'); if(m){ m.style.display='none'; m.setAttribute('aria-hidden','true'); }});
    document.getElementById('submitFeedback')?.addEventListener('click', () => {
      const category = document.getElementById('fbCategory')?.value || 'School Suggestions';
      const course = (document.getElementById('fbCourse')?.value || '').trim();
      const professor = (document.getElementById('fbProfessor')?.value || '').trim();
      const message = (document.getElementById('fbMessage')?.value || '').trim();
      if(!message){ alert('Please enter a message'); return; }
      const arr = JSON.parse(localStorage.getItem('studentFeedback')||'[]');
      arr.unshift({id:newId('fb'), category, course, professor, message, status:'Pending', createdAt:new Date().toISOString()});
      localStorage.setItem('studentFeedback', JSON.stringify(arr));
      document.getElementById('feedbackModal').style.display = 'none';
      document.getElementById('fbCourse').value=''; document.getElementById('fbProfessor').value=''; document.getElementById('fbMessage').value='';
      refreshAll();
      if(currentRole === 'student') showPage('feedback');
    });
  }

  // now populate table
  const rows = list.map(item => {
    const catClass = categoryBadgeClass(item.category);
    const statClass = statusBadgeClass(item.status);
    return `<tr>
      <td><span class="category-badge ${catClass}">${item.category}</span></td>
      <td>${item.course || '-'}</td>
      <td>${item.professor || '-'}</td>
      <td class="message-cell">${escapeHtml(item.message)}</td>
      <td><span class="status-badge ${statClass}">${item.status}</span></td>
    </tr>`;
  }).join('');
  document.getElementById('feedbackTableBody').innerHTML = rows || '<tr><td colspan="5" style="text-align:center;padding:16px;color:#64748b">No feedback yet.</td></tr>';
}

/* ---------- Courses (student view rendering) ---------- */
function renderCoursesList(){
  const list = JSON.parse(localStorage.getItem('courses') || '[]');
  const parent = document.getElementById('coursesList');
  if(!parent) return;
  parent.innerHTML = '';
  list.forEach(c => {
    const card = document.createElement('div');
    card.className = 'card-box';
    card.style.padding = '12px';
    card.style.borderRadius = '10px';
    card.innerHTML = `<strong>${c.code} — ${c.title}</strong><p style="margin:8px 0 0;color:#475569">${c.desc || ''}</p>`;
    parent.appendChild(card);
  });
}

/* ---------- Professors (student view + search) ---------- */
function renderProfessors(filter){
  const list = JSON.parse(localStorage.getItem('professors') || '[]');
  const grid = document.getElementById('profGrid'); if(!grid) return;
  grid.innerHTML = '';
  const q = (filter || '').trim().toLowerCase();
  list.filter(p => {
    if(!q) return true;
    return p.name.toLowerCase().includes(q) || (p.course || '').toLowerCase().includes(q);
  }).forEach(p => {
    const card = document.createElement('div');
    card.className = 'prof-card';
    const initials = p.name.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
    const colors = ['#ef4444','#2563eb','#16a34a','#f97316','#6d28d9'];
    const color = colors[Math.floor(Math.random()*colors.length)];
    card.innerHTML = `<div class="prof-avatar" style="background:${color}">${initials}</div>
      <div class="prof-info"><h4>${p.name}</h4><p>${p.degree}</p><p style="font-weight:600;margin-top:6px">${p.course}</p></div>`;
    grid.appendChild(card);
  });
}
document.getElementById('profSearch')?.addEventListener('input', (e)=> renderProfessors(e.target.value) );

/* ---------- Bulletin (student) ---------- */
function renderBulletins(){
  const list = JSON.parse(localStorage.getItem('bulletins') || '[]');
  const parent = document.getElementById('bulletinList'); if(!parent) return;
  parent.innerHTML = '';
  if(list.length === 0){
    parent.innerHTML = '<div class="bulletin-item">No announcements</div>'; return;
  }
  list.forEach(b => {
    const box = document.createElement('div'); box.className = 'bulletin-item';
    box.innerHTML = `<strong>${escapeHtml(b.title)}</strong><p style="margin:8px 0 0;color:#475569">${escapeHtml(b.body)}</p><div style="font-size:12px;color:#94a3b8;margin-top:8px">${new Date(b.createdAt).toLocaleString()}</div>`;
    parent.appendChild(box);
  });
}

/* ---------- small utilities ---------- */
function escapeHtml(s){ return (s+'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// Expose to window for common.js hooks
window.loadStudentFeedback = loadStudentFeedback;
window.renderCoursesList = renderCoursesList;
window.renderProfessors = renderProfessors;
window.renderBulletins = renderBulletins;
