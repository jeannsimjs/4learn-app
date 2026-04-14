// ════════════════════════════════════════
// js/chatbot.js – AI Chatbot with page context
// ════════════════════════════════════════

let chatHistory = [];
const SYSTEM_PROMPT = `Bạn là trợ lý học tập AI của ứng dụng 4Learn - ứng dụng học tập tiếng Việt. 
Nhiệm vụ của bạn là giúp người dùng học tập, giải thích bài học, và trả lời câu hỏi.
Luôn trả lời bằng tiếng Việt. Thân thiện, vui vẻ, và khuyến khích người dùng.
Khi người dùng gửi nội dung trang web (HTML), hãy phân tích nó và trả lời dựa trên ngữ cảnh đó.
Giữ câu trả lời ngắn gọn (dưới 200 từ trừ khi cần thiết).`;

function toggleChatbot() {
  const panel = document.getElementById('chatbot-panel');
  panel.classList.toggle('hidden');
  if (!panel.classList.contains('hidden')) {
    document.getElementById('chatbot-input').focus();
  }
}

async function sendChat() {
  const input = document.getElementById('chatbot-input');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';

  appendChatMsg(msg, 'user');

  // Capture current page HTML for context
  const pageHTML = getCurrentPageContext();

  // Build messages
  chatHistory.push({
    role: 'user',
    content: `[Nội dung trang hiện tại]\n${pageHTML}\n\n[Câu hỏi của người dùng]\n${msg}`
  });

  const loadingEl = appendChatMsg('Đang suy nghĩ...', 'bot loading');

  try {
    const messages = [
      ...chatHistory.slice(-6) // Keep last 3 turns for context
    ];

    const reply = await groqChat([
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages
    ]);

    loadingEl.remove();
    chatHistory.push({ role: 'assistant', content: reply });
    appendChatMsg(reply, 'bot');
  } catch (e) {
    loadingEl.remove();
    appendChatMsg('Xin lỗi, có lỗi xảy ra: ' + e.message, 'bot');
  }
}

function appendChatMsg(text, type) {
  const msgs = document.getElementById('chatbot-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg ' + type;
  div.textContent = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function getCurrentPageContext() {
  // Get the active page content (text only, to save tokens)
  const activePage = document.querySelector('.page.active');
  if (!activePage) return '';

  // Extract readable text from the current page
  const clone = activePage.cloneNode(true);
  // Remove buttons, icons
  clone.querySelectorAll('button, i, .admin-actions').forEach(el => el.remove());
  const text = clone.innerText || clone.textContent;
  // Limit to ~2000 chars
  return text.slice(0, 2000).trim();
}
