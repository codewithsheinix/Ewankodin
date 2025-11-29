// COMMON: Authentication, navigation, initial seeding & utilities

// Small id helper
function newId(prefix='id'){ return prefix + '-' + Math.random().toString(36).slice(2,9); }

// Reveal body when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.visibility = 'visible';
});

// Basic seed demo data (only runs once)
function seedDemoData(){
  if(!localStorage.getItem('courses')){
    const demoCourses = [
      {id:newId('c'), code:'IT101', title:'Introduction to Programming', desc:'Basics of programming using Python.'},
      {id:newId('c'), code:'IT102', title:'Data Structures', desc:'Arrays, lists, trees, and algorithms.'},
      {id:newId('c'), code:'IT201', title:'Database Systems', desc:'Relational databases and SQL.'},
      {id:newId('c'), code:'IT202', title:'Web Development', desc:'HTML, CSS, JS basics + small projects.'}
    ];
    localStorage.setItem('courses', JSON.stringify(demoCourses));
  }

  if(!localStorage.getItem('professors')){
    const demoProfs = [
      {id:newId('p'), name:'Maria Santos', degree:'M.S. Computer Science', course:'IT101', photo:''},
      {id:newId('p'), name:'Jose Dela Cruz', degree:'Ph.D. Information Systems', course:'IT102', photo:''},
      {id:newId('p'), name:'Anna Garcia', degree:'M.A. Education', course:'IT201', photo:''}
    ];
    localStorage.setItem('professors', JSON.stringify(demoProfs));
  }

  if(!localStorage.getItem('studentFeedback')){
    const demoFB = [
      {id:newId('fb'), category:'School Suggestions', course:'IT101', professor:'Maria Santos', message:'Please extend lab hours.', status:'Pending', createdAt: new Date().toISOString()},
      {id:newId('fb'), category:'Teacher Concerns', course:'IT102', professor:'Jose Dela Cruz', message:'Request for clearer grading rubric.', status:'Reviewed', createdAt: new Date().toISOString()}
    ];
    localStorage.setItem('studentFeedback', JSON.stringify(demoFB));
  }

  if(!localStorage.getItem('bulletins')){
    const demoB = [
      {id:newId('b'), title:'Orientation', body:'Orientation on Nov 30, 9AM at Auditorium', createdAt:new Date().toISOString()},
      {id:newId('b'), title:'Maintenance', body:'Library system maintenance this weekend.', createdAt:new Date().toISOString()}
    ];
    localStorage.setItem('bulletins', JSON.stringify(demoB));
  }
  refreshAll();
}

// Wire seed button
document.getElementById('demoSeedBtn')?.addEventListener('click', () => {
  seedDemoData();
  alert('Seeded demo data');
});

// On first load, auto-seed once
if(!localStorage.getItem('appSeeded')){
  seedDemoData();
  localStorage.setItem('appSeeded','1');
}

// Navigation + auth
let currentRole = null;

function showSidebar(show){
  const sb = document.getElementById('sidebar');
  if(!sb) return;
  sb.style.display = show ? 'block' : 'none';
}
function setAdminLinkVisible(visible){
  const a = document.getElementById('adminLink'); if(!a) return; a.style.display = visible ? 'block' : 'none';
}
function setLogoutVisible(visible){
  const b = document.getElementById('logoutBtn'); if(!b) return; b.style.display = visible ? 'inline-block' : 'none';
}

function showPage(page){
  document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
  const el = document.getElementById(page);
  if(el) el.style.display = 'block';
  // update title
  const title = document.getElementById('pageTitle');
  if(title){
    if(page==='dashboard' && currentRole==='admin') title.innerText = 'Admin Dashboard';
    else if(page==='dashboard' && currentRole==='student') title.innerText = 'Student Dashboard';
    else title.innerText = page.charAt(0).toUpperCase() + page.slice(1) + ' - Feedback Portal';
  }
  // page-specific hooks
  if(page === 'feedback') window.loadStudentFeedback?.();
  if(page === 'courses') window.renderCoursesList?.();
  if(page === 'professors') window.renderProfessors?.();
  if(page === 'bulletin') window.renderBulletins?.();
  if(page === 'admin'){ window.renderAdminFeedback?.(); window.renderAdminCourses?.(); window.renderAdminProfs?.(); window.renderAdminBulletins?.(); }
}

// sidebar link clicks
document.addEventListener('click', (e) => {
  const a = e.target.closest('.sidebar a');
  if(!a) return;
  const page = a.getAttribute('data-page');
  if(page) showPage(page);
});

// login / logout wiring
document.getElementById('loginBtn')?.addEventListener('click', login);
document.getElementById('logoutBtn')?.addEventListener('click', logout);
document.getElementById('pass')?.addEventListener('keydown', (e) => { if(e.key === 'Enter') login(); });

function login(){
  const u = (document.getElementById('user')||{}).value || '';
  const p = (document.getElementById('pass')||{}).value || '';
  const err = document.getElementById('loginError');

  if(u === 'admin' && p === 'admin123'){
    currentRole = 'admin';
    document.getElementById('loginPage').style.display = 'none';
    showSidebar(true);
    setAdminLinkVisible(true);
    setLogoutVisible(true);
    showPage('admin');
    if(err) err.style.display = 'none';
  } else if(u === 'student' && p === 'student123'){
    currentRole = 'student';
    document.getElementById('loginPage').style.display = 'none';
    showSidebar(true);
    setAdminLinkVisible(false);
    setLogoutVisible(true);
    showPage('dashboard');
    if(err) err.style.display = 'none';
  } else {
    if(err) err.style.display = 'block';
  }
}

function logout(){
  currentRole = null;
  showSidebar(false);
  setLogoutVisible(false);
  document.getElementById('loginPage').style.display = 'flex';
  document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
}

// Refresh helper to update counts and lists
function refreshAll(){
  document.getElementById('totalFeedbacks').innerText = (JSON.parse(localStorage.getItem('studentFeedback')||'[]')).length;
  window.renderCoursesList?.();
  window.renderProfessors?.();
  window.renderBulletins?.();
  window.renderAdminFeedback?.();
  window.renderAdminCourses?.();
  window.renderAdminProfs?.();
  window.renderAdminBulletins?.();
}

// Expose refresh for manual calls
window.refreshAll = refreshAll;
