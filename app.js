const clockEl = document.getElementById('clock');
const alarmTimeEl = document.getElementById('alarmTime');
const setBtn = document.getElementById('setBtn');
const cancelBtn = document.getElementById('cancelBtn');
const statusEl = document.getElementById('status');
const overlay = document.getElementById('overlay');
const stopBtn = document.getElementById('stopBtn');

let alarmTime = null;
let audioCtx = null;
let ringingNodes = [];

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  const now = new Date();
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  clockEl.textContent = `${h}:${m}:${s}`;

  if (alarmTime) {
    const current = `${h}:${m}`;
    if (current === alarmTime && now.getSeconds() === 0) {
      fireAlarm();
    }
  }
}

function fireAlarm() {
  overlay.classList.remove('hidden');
  startBeep();
}

function startBeep() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  function beepOnce() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.4);
    ringingNodes.push(osc);
  }

  beepOnce();
  const interval = setInterval(() => {
    if (!audioCtx) { clearInterval(interval); return; }
    beepOnce();
  }, 800);
  ringingNodes.push({ stop: () => clearInterval(interval) });
}

function stopAlarm() {
  overlay.classList.add('hidden');
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  ringingNodes = [];
  alarmTime = null;
  cancelBtn.disabled = true;
  setBtn.disabled = false;
  statusEl.textContent = 'アラームは設定されていません';
  statusEl.classList.remove('active');
}

setBtn.addEventListener('click', () => {
  const val = alarmTimeEl.value;
  if (!val) return;
  alarmTime = val;
  setBtn.disabled = true;
  cancelBtn.disabled = false;
  statusEl.textContent = `${val} にアラームをセットしました`;
  statusEl.classList.add('active');
});

cancelBtn.addEventListener('click', stopAlarm);
stopBtn.addEventListener('click', stopAlarm);

setInterval(tick, 1000);
tick();
