// ════════════════════════════════════════
// js/lessons.js – Lessons list + viewer
// ════════════════════════════════════════

let currentCategory = null;
let currentLesson   = null;

async function openCategory(cat) {
  currentCategory = cat;
  navigate('lessons');
  const header = document.getElementById('lessons-header');
  const list   = document.getElementById('lessons-list');
  header.innerHTML = `
    <h2>${cat.icon || '📚'} ${escHtml(cat.name)}</h2>
    <p>${escHtml(cat.description || '')}</p>
  `;
  list.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i></div>';
  try {
    const lessons = await dbSelect('lessons', { eq: { category_id: cat.id }, order: 'lesson_order', asc: true });
    if (!lessons.length) {
      list.innerHTML = '<p style="color:var(--text-lt);text-align:center;padding:32px">Chưa có bài học nào.</p>';
      return;
    }
    list.innerHTML = '';
    lessons.forEach((lesson, i) => {
      const done = isLessonCompleted(lesson.id);
      const item = document.createElement('div');
      item.className = 'lesson-item' + (done ? ' completed' : '');
      item.innerHTML = `
        <div class="lesson-num">${done ? '✓' : i + 1}</div>
        <div class="lesson-info">
          <h3>${escHtml(lesson.title)}</h3>
          <p>${done ? 'Đã hoàn thành' : 'Chưa học'}</p>
        </div>
        <span class="lesson-xp-badge">+${lesson.xp || 10} XP</span>
      `;
      item.onclick = () => openLesson(lesson);
      list.appendChild(item);
    });
  } catch (e) {
    list.innerHTML = `<p style="color:var(--red)">Lỗi: ${e.message}</p>`;
  }
}

function backToLessons() {
  navigate('lessons');
}

function openLesson(lesson) {
  currentLesson = lesson;
  navigate('lesson');
  const wrap = document.getElementById('lesson-content-wrap');
  const alreadyDone = isLessonCompleted(lesson.id);
  const hasQuiz = lesson.quiz_data && JSON.parse(lesson.quiz_data || '[]').length > 0;

  wrap.innerHTML = `
    <div class="lesson-title-row">
      <h1>${escHtml(lesson.title)}</h1>
      <span class="lesson-xp-badge">+${lesson.xp || 10} XP</span>
    </div>
    <div class="lesson-markdown">${marked.parse(lesson.content || '')}</div>
    <button class="lesson-done-btn" onclick="${hasQuiz && !alreadyDone ? 'startLessonQuiz()' : 'completeLessonDirect()'}">
      ${alreadyDone ? '✓ Đã hoàn thành' : hasQuiz ? '🧠 Bắt đầu Quiz' : '✓ Hoàn thành bài học'}
    </button>
  `;
  if (alreadyDone) {
    wrap.querySelector('.lesson-done-btn').disabled = true;
    wrap.querySelector('.lesson-done-btn').style.opacity = '0.6';
  }
}

function completeLessonDirect() {
  if (!currentLesson) return;
  markLessonCompleted(currentLesson.id);
  addXP(currentLesson.xp || 10);
  openCategory(currentCategory);
  navigate('lessons');
}

function startLessonQuiz() {
  if (!currentLesson) return;
  const questions = JSON.parse(currentLesson.quiz_data || '[]');
  if (!questions.length) { completeLessonDirect(); return; }
  startQuiz(questions, currentLesson);
}
