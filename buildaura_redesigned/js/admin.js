// ─── BUILDAURA ADMIN — admin.js ───

const ADMIN_USER = 'aliraza';
const ADMIN_PASS = 'aliraza@1215';

const DEFAULT_PROJECTS = [
  {
    id: 'alaya',
    name: 'Alaya Luxury Pret',
    category: 'branding',
    cover: 'images/project-1.png',
    images: ['images/project-1.png','images/project-2.png','images/project-3.png','images/project-4.png']
  }
];

let projects    = JSON.parse(localStorage.getItem('ba_projects') || 'null');
if (!projects)  { projects = DEFAULT_PROJECTS; saveProjects(); }

let tempCover   = '';
let tempGallery = [];
let editingId   = null;
let isLoggedIn  = false;

function saveProjects() {
  localStorage.setItem('ba_projects', JSON.stringify(projects));
}

// ── LOGIN ──
function checkLogin() {
  const saved = sessionStorage.getItem('ba_admin');
  if (saved === 'yes') {
    showDashboard();
  } else {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('admin-app').style.display  = 'none';
  }
}

function doLogin() {
  const u = document.getElementById('login-user').value.trim();
  const p = document.getElementById('login-pass').value;
  const err = document.getElementById('login-err');
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    sessionStorage.setItem('ba_admin', 'yes');
    showDashboard();
  } else {
    err.style.display = 'block';
    err.textContent   = 'Invalid username or password.';
    document.getElementById('login-pass').value = '';
  }
}

function showDashboard() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('admin-app').style.display  = 'flex';
  isLoggedIn = true;
  showPage('dashboard');
  updateStats();
}

function doLogout() {
  sessionStorage.removeItem('ba_admin');
  location.reload();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-pass').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  document.getElementById('login-user').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  checkLogin();
});

// ── PAGES ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  const btn = document.querySelector(`.nav-item[data-page="${id}"]`);
  if (btn) btn.classList.add('active');

  const titles = {
    dashboard:   'Dashboard',
    projects:    'Projects',
    'add-project': editingId ? 'Edit Project' : 'Add Project',
    settings:    'Settings',
    leads:       'Leads Log'
  };
  document.getElementById('topbar-title').textContent = titles[id] || '';

  if (id === 'dashboard')  updateStats();
  if (id === 'projects')   renderTable();
  if (id === 'add-project' && !editingId) resetForm();
  if (id === 'leads')      renderLeadsTable();
}

// ── STATS ──
function updateStats() {
  const branding = projects.filter(p => p.category === 'branding').length;
  const social   = projects.filter(p => p.category === 'social').length;
  document.getElementById('stat-total').textContent    = projects.length;
  document.getElementById('stat-branding').textContent = branding;
  document.getElementById('stat-social').textContent   = social;

  const leads = JSON.parse(localStorage.getItem('ba_submissions') || '[]');
  const leadsNum = document.getElementById('stat-leads');
  if (leadsNum) leadsNum.textContent = leads.length;
}

// ── TABLE ──
function renderTable() {
  const tbody = document.getElementById('proj-tbody');
  if (!projects.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No projects yet. Click "Add Project" to get started.</td></tr>';
    return;
  }
  tbody.innerHTML = projects.map(p => `
    <tr>
      <td>
        <div class="proj-cell">
          <img src="${p.cover}" class="proj-thumb" alt="">
          <span>${p.name}</span>
        </div>
      </td>
      <td><span class="badge ${p.category === 'branding' ? 'badge-brand' : 'badge-social'}">${p.category === 'branding' ? 'Branding' : 'Social Media'}</span></td>
      <td>${p.images.length}</td>
      <td>
        <div class="actions">
          <button class="btn btn-outline btn-sm" onclick="editProject('${p.id}')">Edit</button>
          <button class="btn btn-danger btn-sm"  onclick="deleteProject('${p.id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ── FORM ──
function resetForm() {
  editingId   = null;
  tempCover   = '';
  tempGallery = [];
  document.getElementById('proj-name').value     = '';
  document.getElementById('proj-cat').value      = 'branding';
  document.getElementById('cover-preview').innerHTML   = '';
  document.getElementById('gallery-preview').innerHTML = '';
  document.getElementById('form-heading').textContent  = 'Add New Project';
  document.getElementById('topbar-title').textContent  = 'Add Project';
}

function openAddProject() {
  resetForm();
  showPage('add-project');
}

function handleCoverUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = e => {
    tempCover = e.target.result;
    document.getElementById('cover-preview').innerHTML =
      `<div class="preview-grid"><div class="preview-item"><img src="${tempCover}"><button class="rm" onclick="removeCover()">✕</button></div></div>`;
  };
  r.readAsDataURL(file);
}

function removeCover() {
  tempCover = '';
  document.getElementById('cover-preview').innerHTML = '';
}

function handleGalleryUpload(input) {
  Array.from(input.files).forEach(file => {
    const r = new FileReader();
    r.onload = e => { tempGallery.push(e.target.result); renderGalleryPreview(); };
    r.readAsDataURL(file);
  });
}

function renderGalleryPreview() {
  document.getElementById('gallery-preview').innerHTML = `
    <div class="preview-grid">
      ${tempGallery.map((img,i) => `
        <div class="preview-item">
          <img src="${img}" alt="">
          <button class="rm" onclick="removeGalleryImg(${i})">✕</button>
        </div>
      `).join('')}
    </div>
  `;
}

function removeGalleryImg(i) {
  tempGallery.splice(i,1);
  renderGalleryPreview();
}

function saveProject() {
  const name = document.getElementById('proj-name').value.trim();
  const cat  = document.getElementById('proj-cat').value;

  if (!name) { showToast('Please enter a project name.', 'error'); return; }
  if (!tempCover && !tempGallery.length) { showToast('Please upload at least a cover image.', 'error'); return; }

  if (editingId) {
    const idx = projects.findIndex(p => p.id === editingId);
    if (idx > -1) {
      projects[idx].name     = name;
      projects[idx].category = cat;
      if (tempCover)          projects[idx].cover  = tempCover;
      if (tempGallery.length) projects[idx].images = [...tempGallery];
    }
    showToast('Project updated!', 'success');
  } else {
    projects.push({
      id:       'proj_' + Date.now(),
      name, category: cat,
      cover:  tempCover || tempGallery[0],
      images: tempGallery.length ? [...tempGallery] : [tempCover]
    });
    showToast('Project added!', 'success');
  }

  saveProjects();
  resetForm();
  showPage('projects');
  updateStats();
}

function editProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;

  editingId = p.id;
  tempCover = '';
  tempGallery = [...p.images];

  document.getElementById('proj-name').value = p.name;
  document.getElementById('proj-cat').value  = p.category;
  document.getElementById('form-heading').textContent = 'Edit Project';

  // Show existing cover
  document.getElementById('cover-preview').innerHTML = p.cover
    ? `<div class="preview-grid"><div class="preview-item"><img src="${p.cover}"></div></div>`
    : '';

  // Show existing gallery
  renderGalleryPreview();
  showPage('add-project');
  document.getElementById('topbar-title').textContent = 'Edit Project';
}

function deleteProject(id) {
  if (!confirm('Delete this project? This cannot be undone.')) return;
  projects = projects.filter(p => p.id !== id);
  saveProjects();
  renderTable();
  updateStats();
  showToast('Project deleted.', 'success');
}

// ── SETTINGS ──
function saveSettings() {
  const ig  = document.getElementById('set-ig').value.trim();
  const cta = document.getElementById('set-cta').value.trim();
  const wa  = document.getElementById('set-whatsapp').value.trim();
  if (ig)  localStorage.setItem('ba_ig', ig);
  if (cta) localStorage.setItem('ba_cta', cta);
  if (wa)  localStorage.setItem('ba_whatsapp', wa);
  showToast('Settings saved!', 'success');
}

function loadSettings() {
  const ig  = localStorage.getItem('ba_ig')  || '@buildaura.studio';
  const cta = localStorage.getItem('ba_cta') || 'DM AURA on Instagram';
  const wa  = localStorage.getItem('ba_whatsapp') || '+91 70166 47163';
  document.getElementById('set-ig').value  = ig;
  document.getElementById('set-cta').value = cta;
  document.getElementById('set-whatsapp').value = wa;
}

// ── TOAST ──
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent  = msg;
  t.className    = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── LEADS ──
function renderLeadsTable() {
  const tbody = document.getElementById('leads-tbody');
  if (!tbody) return;
  
  const leads = JSON.parse(localStorage.getItem('ba_submissions') || '[]');
  if (!leads.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No leads received yet. Form submissions will show up here.</td></tr>';
    return;
  }
  
  // Sort leads by date descending
  leads.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  tbody.innerHTML = leads.map((l, idx) => {
    const date = new Date(l.timestamp).toLocaleString();
    return `
      <tr>
        <td>${date}</td>
        <td><strong>${escapeHtml(l.name)}</strong></td>
        <td>${escapeHtml(l.brand)}</td>
        <td><span class="badge badge-brand">${escapeHtml(l.service || 'N/A')}</span></td>
        <td>
          <div class="actions">
            <button class="btn btn-outline btn-sm" onclick="toggleLeadDetails(${idx})">View Details</button>
            <button class="btn btn-danger btn-sm" onclick="deleteLead('${l.id}')">Delete</button>
          </div>
        </td>
      </tr>
      <tr class="lead-details-row" id="lead-details-${idx}" style="display:none; background:rgba(212,175,55,0.01);">
        <td colspan="5" style="padding:20px; border-bottom:1px solid var(--border);">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; font-size:11px;">
            <div>
              <p style="margin-bottom:8px; color:var(--gold); font-size:9px; letter-spacing:1px; text-transform:uppercase;">Contact Info</p>
              <p style="margin-bottom:6px;"><strong>WhatsApp:</strong> <a href="https://wa.me/${l.whatsapp ? l.whatsapp.replace(/\D/g, '') : ''}" target="_blank" style="color:var(--gold); text-decoration:underline;">${escapeHtml(l.whatsapp || 'N/A')}</a></p>
              <p style="margin-bottom:6px;"><strong>Instagram:</strong> <a href="https://instagram.com/${l.instagram ? l.instagram.replace('@', '').replace(' ', '') : ''}" target="_blank" style="color:var(--gold); text-decoration:underline;">${escapeHtml(l.instagram || 'N/A')}</a></p>
            </div>
            <div>
              <p style="margin-bottom:8px; color:var(--gold); font-size:9px; letter-spacing:1px; text-transform:uppercase;">Project Details</p>
              <p style="margin-bottom:8px; white-space:pre-wrap;"><strong>Current Situation:</strong><br>${escapeHtml(l.situation || 'N/A')}</p>
              <p style="margin-bottom:8px; white-space:pre-wrap;"><strong>Goals & Vision:</strong><br>${escapeHtml(l.vision || 'N/A')}</p>
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function toggleLeadDetails(idx) {
  const el = document.getElementById(`lead-details-${idx}`);
  if (el) {
    el.style.display = el.style.display === 'none' ? 'table-row' : 'none';
  }
}

function deleteLead(id) {
  if (!confirm('Delete this lead submission? This cannot be undone.')) return;
  let leads = JSON.parse(localStorage.getItem('ba_submissions') || '[]');
  leads = leads.filter(l => l.id !== id);
  localStorage.setItem('ba_submissions', JSON.stringify(leads));
  renderLeadsTable();
  updateStats();
  showToast('Lead deleted.', 'success');
}

function clearAllLeads() {
  if (!confirm('Are you sure you want to clear ALL lead submissions? This cannot be undone.')) return;
  localStorage.setItem('ba_submissions', '[]');
  renderLeadsTable();
  updateStats();
  showToast('All leads cleared.', 'success');
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
