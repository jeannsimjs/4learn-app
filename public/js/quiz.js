// ════════════════════════════════════════
// js/quiz.js – Quiz engine
// ════════════════════════════════════════

let quizQuestions = [];
let quizIndex = 0;
let quizCorrect = 0;
let quizLesson = null;

function startQuiz(questions, lesson) {
  quizQuestions = questions;
  quizIndex = 0;
  quizCorrect = 0;
  quizLesson = lesson;
  navigate('quiz');
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const wrap = document.getElementById('quiz-wrap');
  if (quizIndex >= quizQuestions.length) {
    showQuizResults();
    return;
  }
  const q = quizQuestions[quizIndex];
  const pct = Math.round((quizIndex / quizQuestions.length) * 100);

  wrap.innerHTML = `
    <div class="quiz-progress-bar">
      <div class="quiz-progress-fill" style="width:${pct}%"></div>
    </div>
    <div class="quiz-question-card">
      <div class="quiz-q-label">Câu ${quizIndex + 1} / ${quizQuestions.length}</div>
      <div class="quiz-q-text">${escHtml(q.question)}</div>
      <div class="quiz-options" id="quiz-opts">
        ${q.options.map((opt, i) => `
          <button class="quiz-option" onclick="selectOption(this, ${i}, ${q.correct})" data-idx="${i}">
            ${escHtml(opt)}
          </button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback"></div>
      <button class="quiz-next-btn" id="quiz-next-btn" onclick="nextQuestion()">
        ${quizIndex + 1 < quizQuestions.length ? 'Câu tiếp theo →' : 'Xem kết quả 🎉'}
      </button>
    </div>
  `;
}

function selectOption(btn, selected, correct) {
  // Disable all options
  document.querySelectorAll('.quiz-option').forEach(b => b.onclick = null);

  const feedback = document.getElementById('quiz-feedback');
  const nextBtn  = document.getElementById('quiz-next-btn');
  const isCorrect = selected === correct;

  if (isCorrect) {
    btn.classList.add('correct');
    quizCorrect++;
    feedback.className = 'quiz-feedback correct';
    feedback.textContent = '✓ Chính xác! Tuyệt vời! 🎉';
  } else {
    btn.classList.add('wrong');
    const correctBtn = document.querySelector(`.quiz-option[data-idx="${correct}"]`);
    if (correctBtn) correctBtn.classList.add('correct');
    feedback.className = 'quiz-feedback wrong';
    feedback.textContent = `✗ Chưa đúng. Đáp án đúng: ${quizQuestions[quizIndex].options[correct]}`;
  }

  nextBtn.classList.add('visible');
}

function nextQuestion() {
  quizIndex++;
  renderQuizQuestion();
}

function showQuizResults() {
  const total = quizQuestions.length;
  const pct = Math.round((quizCorrect / total) * 100);
  const passed = pct >= 50;
  const emoji = pct === 100 ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '😅';
  const xpEarned = passed ? (quizLesson?.xp || 10) : Math.floor((quizLesson?.xp || 10) * 0.3);

  document.getElementById('quiz-wrap').innerHTML = `
    <div class="quiz-results">
      <span class="big-emoji">${emoji}</span>
      <h2>${passed ? 'Xuất sắc!' : 'Cố gắng hơn nhé!'}</h2>
      <p>${quizCorrect}/${total} câu đúng &nbsp;·&nbsp; +${xpEarned} XP</p>
      <button class="btn-primary" onclick="finishQuiz(${xpEarned}, ${passed})">Tiếp tục học!</button>
    </div>
  `;
}

function finishQuiz(xpEarned, passed) {
  if (quizLesson && !isLessonCompleted(quizLesson.id)) {
    markLessonCompleted(quizLesson.id);
    addXP(xpEarned);
  }
  if (currentCategory) {
    openCategory(currentCategory);
    navigate('lessons');
  } else {
    navigate('home');
  }
}
