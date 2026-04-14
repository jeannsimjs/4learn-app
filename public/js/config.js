// ════════════════════════════════════════
// js/config.js – API key config management
// ════════════════════════════════════════

function isConfigured() {
  return !!(
    localStorage.getItem('4learn_sb_url') &&
    localStorage.getItem('4learn_sb_key') &&
    localStorage.getItem('4learn_groq_key')
  );
}

function showConfig() {
  document.getElementById('config-modal').classList.remove('hidden');
  const url = localStorage.getItem('4learn_sb_url') || '';
  const key = localStorage.getItem('4learn_sb_key') || '';
  const groq = localStorage.getItem('4learn_groq_key') || '';
  document.getElementById('cfg-sb-url').value = url;
  document.getElementById('cfg-sb-key').value = key;
  document.getElementById('cfg-groq-key').value = groq;
}

function saveConfig() {
  const url  = document.getElementById('cfg-sb-url').value.trim();
  const key  = document.getElementById('cfg-sb-key').value.trim();
  const groq = document.getElementById('cfg-groq-key').value.trim();
  if (!url || !key || !groq) {
    alert('Vui lòng điền đầy đủ thông tin.');
    return;
  }
  localStorage.setItem('4learn_sb_url', url);
  localStorage.setItem('4learn_sb_key', key);
  localStorage.setItem('4learn_groq_key', groq);
  resetSupabaseClient();
  document.getElementById('config-modal').classList.add('hidden');
  initApp();
}
