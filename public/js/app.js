// ════════════════════════════════════════
// js/app.js – App init, navigation, utilities
// ════════════════════════════════════════

// ── UTILITY ───────────────────────────
function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── NAVIGATION ─────────────────────────
const PAGES = ['home', 'lessons', 'lesson', 'quiz', 'league', 'admin'];

function navigate(page) {
  PAGES.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) el.classList.toggle('active', p === page);
    if (el) el.style.display = p === page ? 'block' : 'none';
  });

  // Update nav tab highlights
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.page === page);
  });

  // Page-specific loaders
  if (page === 'home') loadHome();
  if (page === 'league') loadLeague();
  if (page === 'admin') loadAdminPage();
}

// ── INIT ───────────────────────────────
function initApp() {
  initUser();

  // Show admin tab based on flag
  if (currentUser?.is_admin || localStorage.getItem('4learn_admin') === '1') {
    document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
  }

  // Show pages via display block
  PAGES.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) el.style.display = 'none';
  });

  navigate('home');
  checkWeeklyReset();

  // Secret admin toggle: Shift+click on logo
  document.querySelector('.logo-text')?.addEventListener('click', e => {
    if (e.shiftKey) toggleAdminMode();
  });
}

function toggleAdminMode() {
  const isAdmin = localStorage.getItem('4learn_admin') === '1';
  if (isAdmin) {
    localStorage.removeItem('4learn_admin');
    document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
    alert('Đã tắt chế độ Admin');
  } else {
    const pwd = prompt('Nhập mật khẩu Admin:');
    if (pwd === '4learn2024') {
      localStorage.setItem('4learn_admin', '1');
      document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
      alert('Chào mừng Admin! 👋');
    } else if (pwd !== null) {
      alert('Sai mật khẩu');
    }
  }
}

// ── BOOT ───────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Set initial display states
  PAGES.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) { el.style.display = 'none'; el.classList.remove('active'); }
  });

  if (!isConfigured()) {
    showConfig();
  } else {
    initApp();
  }
});
