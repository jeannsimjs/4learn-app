// ════════════════════════════════════════
// js/auth.js – User session (localStorage-based for simplicity)
// ════════════════════════════════════════

let currentUser = null;

function initUser() {
  let user = JSON.parse(localStorage.getItem('4learn_user') || 'null');
  if (!user) {
    // Create a guest user with random name
    const names = ['Rồng Xanh','Phượng Hoàng','Hổ Vàng','Kỳ Lân','Long Vương','Thần Điêu'];
    user = {
      id: 'user_' + Math.random().toString(36).slice(2, 10),
      name: names[Math.floor(Math.random() * names.length)] + ' ' + Math.floor(Math.random()*100),
      xp: 0,
      xp_this_week: 0,
      streak: 0,
      last_study_date: null,
      completed_lessons: [],
      is_admin: false,
      tier: 'bronze',
    };
    localStorage.setItem('4learn_user', JSON.stringify(user));
  }
  currentUser = user;
  updateStreak();
  renderUserStats();
}

function saveUser() {
  localStorage.setItem('4learn_user', JSON.stringify(currentUser));
}

function updateStreak() {
  const today = new Date().toDateString();
  const last = currentUser.last_study_date;
  if (last === today) return; // already studied today
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (last === yesterday) {
    currentUser.streak++;
  } else if (last && last !== yesterday) {
    currentUser.streak = 0;
  }
}

function renderUserStats() {
  document.getElementById('user-xp').textContent = currentUser.xp;
  document.getElementById('user-streak').textContent = currentUser.streak;
}

function addXP(amount) {
  currentUser.xp += amount;
  currentUser.xp_this_week = (currentUser.xp_this_week || 0) + amount;
  currentUser.last_study_date = new Date().toDateString();
  currentUser.streak = currentUser.streak || 1;
  saveUser();
  renderUserStats();
  showXPToast(amount);
  syncUserToLeaderboard();
}

function showXPToast(amount) {
  const toast = document.getElementById('xp-toast');
  document.getElementById('xp-toast-val').textContent = amount;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2200);
}

function markLessonCompleted(lessonId) {
  if (!currentUser.completed_lessons.includes(lessonId)) {
    currentUser.completed_lessons.push(lessonId);
    saveUser();
  }
}

function isLessonCompleted(lessonId) {
  return currentUser.completed_lessons.includes(lessonId);
}

function showProfile() {
  const user = currentUser;
  const msg = `👤 ${user.name}\n⚡ XP tổng: ${user.xp}\n🔥 Chuỗi ngày: ${user.streak}\n📚 Đã hoàn thành: ${user.completed_lessons.length} bài\n🏅 Hạng: ${tierLabel(user.tier)}`;
  alert(msg);
}

function tierLabel(t) {
  return { gold: '🥇 Vàng', silver: '🥈 Bạc', bronze: '🥉 Đồng' }[t] || '🥉 Đồng';
}

async function syncUserToLeaderboard() {
  try {
    await dbUpsert('leaderboard', {
      user_id: currentUser.id,
      name: currentUser.name,
      xp_week: currentUser.xp_this_week,
      xp_total: currentUser.xp,
      updated_at: new Date().toISOString()
    }, 'user_id');
  } catch (e) {
    // silently fail if table doesn't exist yet
  }
}
