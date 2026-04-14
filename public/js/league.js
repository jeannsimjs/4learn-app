// ════════════════════════════════════════
// js/league.js – Global XP league
// ════════════════════════════════════════

let currentTier = 'gold';

// Tier thresholds (weekly XP)
const TIER_THRESHOLDS = { gold: 200, silver: 100, bronze: 0 };
const TOP_N = 20; // users per tier

async function loadLeague() {
  switchTier(currentTier);
}

async function switchTier(tier) {
  currentTier = tier;
  document.querySelectorAll('.tier-btn').forEach(b => {
    b.className = 'tier-btn';
    if (b.dataset.tier === tier) b.classList.add('active', tier);
  });

  const list = document.getElementById('league-list');
  list.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i></div>';

  try {
    // Get all leaderboard entries sorted by weekly XP
    const all = await dbSelect('leaderboard', { order: 'xp_week', asc: false });

    // Assign tiers based on rank (top 10 = gold, 11-20 = silver, rest = bronze)
    const ranked = all.map((u, i) => ({ ...u, rank: i + 1 }));
    const tierMap = {
      gold:   ranked.filter(u => u.rank <= 10),
      silver: ranked.filter(u => u.rank > 10 && u.rank <= 20),
      bronze: ranked.filter(u => u.rank > 20),
    };

    // Include current user if not in top
    const myEntry = ranked.find(u => u.user_id === currentUser?.id);
    let entries = tierMap[tier];

    // If current user is in another tier, inject them
    if (myEntry && !entries.find(u => u.user_id === myEntry.user_id)) {
      entries = [...entries, { ...myEntry, is_me: true }];
    }

    if (!entries.length) {
      // Demo entries when DB is empty
      entries = buildDemoEntries(tier);
    }

    renderLeagueList(entries, tier);
  } catch (e) {
    // Offline / not set up: render local user + demo
    const entries = buildDemoEntries(tier);
    renderLeagueList(entries, tier);
  }
}

function buildDemoEntries(tier) {
  const demoNames = ['Rồng Đỏ','Phượng Vàng','Kỳ Lân Bạc','Hổ Oai','Long Thần','Đại Bàng','Ngọc Rồng','Thần Phong'];
  const base = { gold: 300, silver: 150, bronze: 50 }[tier];
  const demo = demoNames.map((name, i) => ({
    user_id: 'demo_' + i,
    name,
    xp_week: base - i * 20 + Math.floor(Math.random() * 15),
    rank: i + 1
  }));
  // Inject current user
  if (currentUser) {
    demo.push({
      user_id: currentUser.id,
      name: currentUser.name,
      xp_week: currentUser.xp_this_week || 0,
      rank: demo.length + 1,
      is_me: true
    });
  }
  return demo.sort((a, b) => b.xp_week - a.xp_week).map((u, i) => ({ ...u, rank: i + 1 }));
}

function renderLeagueList(entries, tier) {
  const list = document.getElementById('league-list');
  list.innerHTML = '';

  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

  entries.forEach(entry => {
    const item = document.createElement('div');
    const isMe = entry.user_id === currentUser?.id || entry.is_me;
    const topClass = entry.rank <= 3 ? `top-${entry.rank}` : '';
    item.className = `league-item ${topClass} ${isMe ? 'is-me' : ''}`;
    item.innerHTML = `
      <span class="league-rank">${medals[entry.rank] || entry.rank}</span>
      <span class="league-name">${escHtml(entry.name)}${isMe ? ' <small>(Bạn)</small>' : ''}</span>
      <span class="league-xp">${entry.xp_week || 0} XP</span>
    `;
    list.appendChild(item);
  });
}

// ── Weekly reset check ─────────────────
function checkWeeklyReset() {
  const lastReset = localStorage.getItem('4learn_last_reset');
  const now = new Date();
  const weekStart = getWeekStart(now).toISOString();

  if (lastReset && lastReset < weekStart) {
    // New week: check user's last-week rank and show modal
    const prevRank = parseInt(localStorage.getItem('4learn_prev_rank') || '99');
    if (prevRank <= 3) showResetModal(prevRank);

    // Reset weekly XP
    currentUser.xp_this_week = 0;
    saveUser();
    localStorage.setItem('4learn_last_reset', weekStart);
  } else if (!lastReset) {
    localStorage.setItem('4learn_last_reset', weekStart);
  }
}

function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function showResetModal(rank) {
  const modal = document.getElementById('reset-modal');
  const titles = { 1: 'Nhất tuần! 🏆', 2: 'Hạng Nhì! 🥈', 3: 'Hạng Ba! 🥉' };
  const emojis = { 1: '🏆', 2: '🥈', 3: '🥉' };
  const descs  = {
    1: 'Bạn đứng đầu bảng xếp hạng tuần trước. Tiếp tục phát huy!',
    2: 'Thành tích tuyệt vời! Bạn vào top 2 tuần trước!',
    3: 'Top 3 thật ấn tượng! Học thêm để leo lên cao hơn!'
  };
  document.getElementById('reset-rank-display').textContent = emojis[rank];
  document.getElementById('reset-rank-title').textContent = titles[rank];
  document.getElementById('reset-rank-desc').textContent = descs[rank];
  modal.classList.remove('hidden');
}

function closeResetModal() {
  document.getElementById('reset-modal').classList.add('hidden');
}
