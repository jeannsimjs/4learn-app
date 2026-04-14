// ════════════════════════════════════════
// js/admin.js – Admin panel (categories + lessons)
// ════════════════════════════════════════

let quizBuilderCount = 0;
let editingLessonCatId = null;

// ── ADMIN SWITCH ───────────────────────
function adminSwitch(section) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('admin-' + section).classList.remove('hidden');
  document.querySelectorAll('.admin-tab')[section === 'categories' ? 0 : 1].classList.add('active');

  if (section === 'categories') loadAdminCategories();
  if (section === 'lessons') populateCategorySelect();
}

// ── CATEGORIES ─────────────────────────
async function loadAdminCategories() {
  const listEl = document.getElementById('admin-cat-list');
  listEl.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i></div>';
  try {
    const cats = await dbSelect('categories', { order: 'created_at' });
    listEl.innerHTML = '';
    if (!cats.length) {
      listEl.innerHTML = '<p style="color:var(--text-lt);padding:16px">Chưa có chủ đề nào.</p>';
      return;
    }
    cats.forEach(cat => {
      const item = document.createElement('div');
      item.className = 'admin-item';
      item.innerHTML = `
        <span style="font-size:24px">${cat.icon || '📚'}</span>
        <div class="admin-item-info">
          <strong>${escHtml(cat.name)}</strong><br/>
          <small>${escHtml(cat.description || '')}</small>
        </div>
        <div class="admin-actions">
          <button class="btn-edit" onclick="editCategory(${JSON.stringify(JSON.stringify(cat))})"><i class="fa fa-edit"></i></button>
          <button class="btn-del" onclick="deleteCategory('${cat.id}')"><i class="fa fa-trash"></i></button>
        </div>
      `;
      listEl.appendChild(item);
    });
  } catch (e) {
    listEl.innerHTML = `<p style="color:var(--red)">Lỗi: ${e.message}</p>`;
  }
}

function openCatModal(catData = null) {
  document.getElementById('cat-modal-title').textContent = catData ? 'Sửa chủ đề' : 'Thêm chủ đề';
  document.getElementById('cat-name').value  = catData?.name || '';
  document.getElementById('cat-desc').value  = catData?.description || '';
  document.getElementById('cat-icon').value  = catData?.icon || '';
  document.getElementById('cat-color').value = catData?.color || '#58CC02';
  document.getElementById('cat-edit-id').value = catData?.id || '';
  document.getElementById('cat-modal').classList.remove('hidden');
}

function closeCatModal() { document.getElementById('cat-modal').classList.add('hidden'); }

function editCategory(jsonStr) {
  openCatModal(JSON.parse(jsonStr));
}

async function saveCategory() {
  const name  = document.getElementById('cat-name').value.trim();
  const desc  = document.getElementById('cat-desc').value.trim();
  const icon  = document.getElementById('cat-icon').value.trim();
  const color = document.getElementById('cat-color').value;
  const editId = document.getElementById('cat-edit-id').value;
  if (!name) { alert('Vui lòng nhập tên chủ đề'); return; }
  try {
    if (editId) {
      await dbUpdate('categories', editId, { name, description: desc, icon, color });
    } else {
      await dbInsert('categories', { name, description: desc, icon, color });
    }
    closeCatModal();
    loadAdminCategories();
  } catch (e) { alert('Lỗi: ' + e.message); }
}

async function deleteCategory(id) {
  if (!confirm('Xóa chủ đề này? Tất cả bài học trong đó cũng sẽ bị xóa.')) return;
  try {
    // delete lessons first
    const sb = getSupabase();
    await sb.from('lessons').delete().eq('category_id', id);
    await dbDelete('categories', id);
    loadAdminCategories();
  } catch (e) { alert('Lỗi: ' + e.message); }
}

// ── LESSONS ────────────────────────────
async function populateCategorySelect() {
  const sel = document.getElementById('admin-cat-select');
  sel.innerHTML = '<option value="">-- Chọn chủ đề --</option>';
  try {
    const cats = await dbSelect('categories', { order: 'created_at' });
    cats.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id; opt.textContent = cat.name;
      sel.appendChild(opt);
    });
  } catch (e) {}
}

async function loadAdminLessons() {
  const catId = document.getElementById('admin-cat-select').value;
  editingLessonCatId = catId;
  const listEl = document.getElementById('admin-lesson-list');
  if (!catId) { listEl.innerHTML = ''; return; }
  listEl.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i></div>';
  try {
    const lessons = await dbSelect('lessons', { eq: { category_id: catId }, order: 'lesson_order' });
    listEl.innerHTML = '';
    if (!lessons.length) {
      listEl.innerHTML = '<p style="color:var(--text-lt);padding:16px">Chưa có bài học nào.</p>';
      return;
    }
    lessons.forEach(l => {
      const item = document.createElement('div');
      item.className = 'admin-item';
      item.innerHTML = `
        <div class="lesson-num" style="background:var(--green);color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800">${l.lesson_order}</div>
        <div class="admin-item-info">
          <strong>${escHtml(l.title)}</strong><br/>
          <small>+${l.xp} XP · ${JSON.parse(l.quiz_data||'[]').length} câu quiz</small>
        </div>
        <div class="admin-actions">
          <button class="btn-edit" onclick="editLesson(${JSON.stringify(JSON.stringify(l))})"><i class="fa fa-edit"></i></button>
          <button class="btn-del" onclick="deleteLesson('${l.id}')"><i class="fa fa-trash"></i></button>
        </div>
      `;
      listEl.appendChild(item);
    });
  } catch (e) {
    listEl.innerHTML = `<p style="color:var(--red)">Lỗi: ${e.message}</p>`;
  }
}

function openLessonModal(lessonData = null) {
  document.getElementById('lesson-modal-title').textContent = lessonData ? 'Sửa bài học' : 'Thêm bài học';
  document.getElementById('lesson-title-inp').value = lessonData?.title || '';
  document.getElementById('lesson-md').value = lessonData?.content || '';
  document.getElementById('lesson-xp').value  = lessonData?.xp || 10;
  document.getElementById('lesson-order').value = lessonData?.lesson_order || 1;
  document.getElementById('lesson-edit-id').value = lessonData?.id || '';
  quizBuilderCount = 0;
  const builder = document.getElementById('quiz-builder');
  builder.innerHTML = '';
  // Load existing quiz
  const existing = JSON.parse(lessonData?.quiz_data || '[]');
  existing.forEach(q => addQuizQuestion(q));
  document.getElementById('lesson-modal').classList.remove('hidden');
}

function closeLessonModal() { document.getElementById('lesson-modal').classList.add('hidden'); }

function editLesson(jsonStr) {
  openLessonModal(JSON.parse(jsonStr));
}

function addQuizQuestion(data = null) {
  quizBuilderCount++;
  const idx = quizBuilderCount;
  const opts = data?.options || ['', '', '', ''];
  const correct = data?.correct ?? 0;
  const div = document.createElement('div');
  div.className = 'quiz-q-builder';
  div.id = 'qqb-' + idx;
  div.innerHTML = `
    <button class="remove-q-btn" onclick="removeQuizQ(${idx})" style="float:right"><i class="fa fa-times"></i></button>
    <div class="form-group">
      <label>Câu hỏi ${idx}</label>
      <input type="text" id="qq-q-${idx}" value="${escHtml(data?.question || '')}" placeholder="Nhập câu hỏi..." />
    </div>
    <label style="font-size:12px;font-weight:800;color:var(--text-lt)">CÁC LỰA CHỌN (chọn đáp án đúng)</label>
    <div class="quiz-options-builder">
      ${opts.map((opt, i) => `
        <div class="quiz-opt-row">
          <input type="radio" name="correct-${idx}" value="${i}" ${correct === i ? 'checked' : ''} />
          <input type="text" id="qq-opt-${idx}-${i}" value="${escHtml(opt)}" placeholder="Lựa chọn ${i+1}" />
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('quiz-builder').appendChild(div);
}

function removeQuizQ(idx) {
  document.getElementById('qqb-' + idx)?.remove();
}

function collectQuizData() {
  const questions = [];
  document.querySelectorAll('.quiz-q-builder').forEach(div => {
    const idx = div.id.replace('qqb-', '');
    const question = document.getElementById(`qq-q-${idx}`)?.value?.trim();
    if (!question) return;
    const options = [0, 1, 2, 3].map(i => document.getElementById(`qq-opt-${idx}-${i}`)?.value?.trim() || '');
    const correctRadio = div.querySelector(`input[name="correct-${idx}"]:checked`);
    const correct = correctRadio ? parseInt(correctRadio.value) : 0;
    questions.push({ question, options, correct });
  });
  return questions;
}

async function saveLesson() {
  const catId = document.getElementById('admin-cat-select').value || editingLessonCatId;
  if (!catId) { alert('Vui lòng chọn chủ đề trước'); return; }
  const title   = document.getElementById('lesson-title-inp').value.trim();
  const content = document.getElementById('lesson-md').value;
  const xp      = parseInt(document.getElementById('lesson-xp').value) || 10;
  const order   = parseInt(document.getElementById('lesson-order').value) || 1;
  const editId  = document.getElementById('lesson-edit-id').value;
  const quiz    = collectQuizData();
  if (!title) { alert('Vui lòng nhập tiêu đề bài học'); return; }
  try {
    const row = { category_id: catId, title, content, xp, lesson_order: order, quiz_data: JSON.stringify(quiz) };
    if (editId) { await dbUpdate('lessons', editId, row); }
    else        { await dbInsert('lessons', row); }
    closeLessonModal();
    loadAdminLessons();
  } catch (e) { alert('Lỗi: ' + e.message); }
}

async function deleteLesson(id) {
  if (!confirm('Xóa bài học này?')) return;
  try {
    await dbDelete('lessons', id);
    loadAdminLessons();
  } catch (e) { alert('Lỗi: ' + e.message); }
}

async function loadAdminPage() {
  loadAdminCategories();
  populateCategorySelect();
}
