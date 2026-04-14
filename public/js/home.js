// ════════════════════════════════════════
// js/home.js – Home page: categories grid
// ════════════════════════════════════════

async function loadHome() {
  const grid = document.getElementById('categories-grid');
  grid.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>';
  try {
    const categories = await dbSelect('categories', { order: 'created_at', asc: true });
    if (!categories.length) {
      grid.innerHTML = '<p style="text-align:center;color:var(--text-lt);padding:40px">Chưa có chủ đề nào. Admin hãy tạo chủ đề đầu tiên!</p>';
      return;
    }
    grid.innerHTML = '';
    for (const cat of categories) {
      const lessons = await dbSelect('lessons', { eq: { category_id: cat.id } });
      const completed = lessons.filter(l => isLessonCompleted(l.id)).length;
      const card = document.createElement('div');
      card.className = 'category-card';
      card.style.setProperty('--card-color', cat.color || '#58CC02');
      card.innerHTML = `
        <span class="category-icon">${cat.icon || '📚'}</span>
        <div class="category-name">${escHtml(cat.name)}</div>
        <div class="category-desc">${escHtml(cat.description || '')}</div>
        <span class="category-badge">${completed}/${lessons.length} bài</span>
      `;
      card.onclick = () => openCategory(cat);
      grid.appendChild(card);
    }
  } catch (e) {
    grid.innerHTML = `<p style="color:var(--red);padding:20px">Lỗi: ${e.message}</p>`;
  }
}
