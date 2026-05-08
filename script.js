// ======================== AUDIO FEEDBACK ========================
let audioCtx = null;
function initAudio() {
  if (audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
}
function playBeep() {
  if (!audioCtx) initAudio();
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().then(() => beepNow()).catch(()=>{});
  } else { beepNow(); }
}
function beepNow() {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.06;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.12);
    osc.stop(audioCtx.currentTime + 0.12);
  } catch(e) {}
}
function attachSound(selector) {
  document.querySelectorAll(selector).forEach(el => {
    el.addEventListener('click', (e) => { e.stopPropagation(); playBeep(); });
  });
}

// ======================== FIXED GPT API (via corsproxy.io) ========================
const API_URL = "https://freeaichathub.com/chat";
const PROXY = "https://corsproxy.io/?";

async function callGPTAPI(message) {
  try {
    const response = await fetch(PROXY + encodeURIComponent(API_URL), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": "https://freeaichathub.com",
        "X-Requested-With": "XMLHttpRequest"
      },
      body: JSON.stringify({
        message: message,
        model: "gpt-3.5-turbo",
        language: "en"
      })
    });
    const data = await response.json();
    if (data && data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content;
    } else {
      console.error("API error", data);
      return "❌ API error: " + (data.error || "Invalid response. Try again.");
    }
  } catch (err) {
    console.error("Fetch error", err);
    return "❌ Connection error. Please check your internet or try again later. (You can use the 'Aditi Voice' tab offline)";
  }
}

// ========== GPT CHAT ==========
const gptMessages = document.getElementById('gptMessages');
const gptInput = document.getElementById('gptInput');
const gptSendBtn = document.getElementById('gptSendBtn');
function addGPTMessage(role, text) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = `<div class="msg-avatar">${role === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>'}</div><div class="bubble">${text}</div>`;
  gptMessages.appendChild(div);
  gptMessages.scrollTop = gptMessages.scrollHeight;
}
function showTypingGPT() {
  const td = document.createElement('div');
  td.className = 'message bot';
  td.id = 'gptTyping';
  td.innerHTML = `<div class="msg-avatar"><i class="fas fa-robot"></i></div><div class="typing"><span></span><span></span><span></span></div>`;
  gptMessages.appendChild(td);
  gptMessages.scrollTop = gptMessages.scrollHeight;
}
function removeTypingGPT() { const el = document.getElementById('gptTyping'); if(el) el.remove(); }
async function sendGPT() {
  const txt = gptInput.value.trim();
  if (!txt) return;
  addGPTMessage('user', txt);
  gptInput.value = '';
  showTypingGPT();
  const reply = await callGPTAPI(txt);
  removeTypingGPT();
  addGPTMessage('bot', reply);
}
gptSendBtn.addEventListener('click', sendGPT);
gptInput.addEventListener('keypress', e => { if (e.key === 'Enter') sendGPT(); });

// ========== Aditi VOICE (offline tutor) ==========
const AditiMessages = document.getElementById('AditiMessages');
const AditiInput = document.getElementById('AditiInput');
const AditiSendBtn = document.getElementById('AditiSendBtn');
function speakText(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.pitch = 1.2; u.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  const female = voices.find(v => v.name.includes('Samantha') || v.name.includes('Google UK Female'));
  if (female) u.voice = female;
  window.speechSynthesis.speak(u);
}
function getAditiAnswer(q) {
  const query = q.toLowerCase();
  if (query.includes('newton')) return "Newton's 2nd law: F = ma. Draw free body diagrams!";
  if (query.includes('kinematics')) return "v = u + at, s = ut + ½at², v² = u² + 2as. Projectile motion too!";
  if (query.includes('work-energy')) return "Work-Energy Theorem: net work = change in kinetic energy.";
  if (query.includes('chemical bonding')) return "Ionic, covalent bonds. VSEPR theory: shapes and hybridisation.";
  if (query.includes('integration by parts')) return "∫u dv = uv – ∫v du. Choose u using ILATE rule.";
  if (query.includes('strategy')) return "NCERT first, daily problems, weekly mocks. You'll crack it! 💖";
  return "🌸 I'm Aditi. Ask me about Newton's law, integration, chemical bonding, or JEE strategy. I'll talk back!";
}
function addAditiMessage(role, text) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = `<div class="msg-avatar">${role === 'bot' ? '<i class="fas fa-feather-alt"></i>' : '<i class="fas fa-user"></i>'}</div><div class="bubble">${text}</div>`;
  AditiMessages.appendChild(div);
  AditiMessages.scrollTop = AditiMessages.scrollHeight;
}
function showTypingAditi() {
  const td = document.createElement('div');
  td.className = 'message bot';
  td.id = 'AditiTyping';
  td.innerHTML = `<div class="msg-avatar"><i class="fas fa-feather-alt"></i></div><div class="typing"><span></span><span></span><span></span></div>`;
  AditiMessages.appendChild(td);
  AditiMessages.scrollTop = AditiMessages.scrollHeight;
}
function removeTypingAditi() { const el = document.getElementById('AditiTyping'); if(el) el.remove(); }
function sendAditi() {
  const txt = AditiInput.value.trim();
  if (!txt) return;
  addAditiMessage('user', txt);
  AditiInput.value = '';
  showTypingAditi();
  setTimeout(() => {
    removeTypingAditi();
    const reply = getAditiAnswer(txt);
    addAditiMessage('bot', reply);
    speakText(reply.replace(/[^a-zA-Z0-9 .,!?]/g, ''));
  }, 300);
}
AditiSendBtn.addEventListener('click', sendAditi);
AditiInput.addEventListener('keypress', e => { if (e.key === 'Enter') sendAditi(); });
document.querySelectorAll('.chip').forEach(ch => {
  ch.addEventListener('click', () => {
    AditiInput.value = ch.getAttribute('data-msg');
    sendAditi();
  });
});

// ========== TEXT QUESTION ==========
const textMessages = document.getElementById('textMessages');
const textFileInput = document.getElementById('textFileInput');
const textStatus = document.getElementById('textStatus');
const clearTextBtn = document.getElementById('clearTextBtn');
const textQuestion = document.getElementById('textQuestion');
const solveTextBtn = document.getElementById('solveTextBtn');
let currentText = "";
function addTextMessage(role, text) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = `<div class="msg-avatar">${role === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>'}</div><div class="bubble">${text}</div>`;
  textMessages.appendChild(div);
  textMessages.scrollTop = textMessages.scrollHeight;
}
function showTypingText() {
  const td = document.createElement('div');
  td.className = 'message bot';
  td.id = 'textTyping';
  td.innerHTML = `<div class="msg-avatar"><i class="fas fa-robot"></i></div><div class="typing"><span></span><span></span><span></span></div>`;
  textMessages.appendChild(td);
  textMessages.scrollTop = textMessages.scrollHeight;
}
function removeTypingText() { const el = document.getElementById('textTyping'); if(el) el.remove(); }
textFileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file && file.type === "text/plain") {
    const reader = new FileReader();
    reader.onload = ev => { currentText = ev.target.result; textQuestion.value = currentText; textStatus.innerText = `✅ ${file.name}`; };
    reader.readAsText(file);
  } else { textStatus.innerText = "❌ Only .txt"; textFileInput.value = ""; }
});
clearTextBtn.addEventListener('click', () => { textFileInput.value = ""; textQuestion.value = ""; currentText = ""; textStatus.innerText = "Cleared ♡"; });
async function solveText() {
  let q = textQuestion.value.trim();
  if (!q && !currentText) { addTextMessage('bot', "🌸 Please upload a .txt or paste a question."); return; }
  if (!q) q = currentText;
  addTextMessage('user', q);
  textQuestion.value = ""; currentText = ""; textFileInput.value = ""; textStatus.innerText = "Solving...";
  showTypingText();
  const reply = await callGPTAPI(`Solve this JEE question step by step:\n\n${q}`);
  removeTypingText();
  addTextMessage('bot', reply);
  textStatus.innerText = "Done!";
}
solveTextBtn.addEventListener('click', solveText);

// ========== IMAGE OCR ==========
const imageMessages = document.getElementById('imageMessages');
const imageFileInput = document.getElementById('imageFileInput');
const imageStatus = document.getElementById('imageStatus');
const clearImageBtn = document.getElementById('clearImageBtn');
const imagePreviewDiv = document.getElementById('imagePreview');
const solveImageBtn = document.getElementById('solveImageBtn');
let currentImageFile = null;
function addImageMessage(role, text) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = `<div class="msg-avatar">${role === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>'}</div><div class="bubble">${text}</div>`;
  imageMessages.appendChild(div);
  imageMessages.scrollTop = imageMessages.scrollHeight;
}
function showTypingImage() {
  const td = document.createElement('div');
  td.className = 'message bot';
  td.id = 'imageTyping';
  td.innerHTML = `<div class="msg-avatar"><i class="fas fa-robot"></i></div><div class="typing"><span></span><span></span><span></span></div>`;
  imageMessages.appendChild(td);
  imageMessages.scrollTop = imageMessages.scrollHeight;
}
function removeTypingImage() { const el = document.getElementById('imageTyping'); if(el) el.remove(); }
imageFileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
    currentImageFile = file;
    imageStatus.innerText = `📷 ${file.name}`;
    const reader = new FileReader();
    reader.onload = ev => { imagePreviewDiv.innerHTML = `<img src="${ev.target.result}" class="image-preview" alt="preview">`; };
    reader.readAsDataURL(file);
  } else { imageStatus.innerText = "❌ Only JPG/PNG"; imageFileInput.value = ""; currentImageFile = null; imagePreviewDiv.innerHTML = ""; }
});
clearImageBtn.addEventListener('click', () => { imageFileInput.value = ""; currentImageFile = null; imageStatus.innerText = "Cleared ♡"; imagePreviewDiv.innerHTML = ""; });
async function processImageOCR() {
  if (!currentImageFile) { addImageMessage('bot', "📸 Please select an image first."); return; }
  addImageMessage('user', "Image uploaded. OCR in progress...");
  showTypingImage();
  try {
    const { data: { text } } = await Tesseract.recognize(currentImageFile, 'eng');
    if (!text.trim()) throw new Error("No text found");
    addImageMessage('bot', `📝 Extracted: ${text.substring(0, 200)}...\nSending to GPT...`);
    showTypingImage();
    const solution = await callGPTAPI(`Solve this JEE problem step by step. Question: ${text}`);
    removeTypingImage();
    addImageMessage('bot', solution);
  } catch (err) {
    removeTypingImage();
    addImageMessage('bot', "❌ OCR failed. Try a clearer image or use text upload.");
  }
}
solveImageBtn.addEventListener('click', processImageOCR);

// ========== TAB SWITCH ==========
const tabs = document.querySelectorAll('.tab');
const sections = {
  gpt: document.getElementById('gptSection'),
  Aditi: document.getElementById('AditiSection'),
  textq: document.getElementById('textqSection'),
  imageq: document.getElementById('imageqSection')
};
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-tab');
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    Object.values(sections).forEach(sec => sec.classList.remove('active'));
    sections[target].classList.add('active');
  });
});

// attach audio to all interactive elements
attachSound('.tab, .btn-send, .chip, .file-label, .image-label, #clearTextBtn, #clearImageBtn, #solveTextBtn, #solveImageBtn, #gptSendBtn, #AditiSendBtn');

// preload speech voices
if (window.speechSynthesis) window.speechSynthesis.getVoices();