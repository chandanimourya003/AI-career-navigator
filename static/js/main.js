/**
 * AI Career Navigator — main.js
 * Handles: animated background, preset fills, form submit, result rendering
 */

// ── YEAR ──────────────────────────────────────────────────────────────────
document.getElementById('yr').textContent = new Date().getFullYear();

// ── ANIMATED GRID BACKGROUND ─────────────────────────────────────────────
(function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = document.body.scrollHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0, 229, 160, 0.045)';
    ctx.lineWidth = 1;
    const step = 52;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }
  draw();
  window.addEventListener('resize', draw);
})();


// ── PRESET DATA ───────────────────────────────────────────────────────────
const PRESETS = {
  bca: {
    skills:    'Python basics, MS Excel, Basic HTML, MS Word',
    interests: 'AI, machine learning, web development',
    degree:    'BCA',
    goal:      'Get a Job'
  },
  beginner: {
    skills:    'Basic HTML, CSS, a little JavaScript, Canva',
    interests: 'Web design, gaming, mobile apps',
    degree:    'BSc IT',
    goal:      'Get a Job'
  },
  nontech: {
    skills:    'MS Excel, PowerPoint, communication, content writing, social media',
    interests: 'Digital marketing, business, finance, entrepreneurship',
    degree:    'BBA',
    goal:      'Start a Startup'
  }
};

// ── PRESET BUTTONS ────────────────────────────────────────────────────────
document.querySelectorAll('.preset-chip').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;

    document.getElementById('skills').value    = p.skills;
    document.getElementById('interests').value = p.interests;
    document.getElementById('degree').value    = p.degree;

    // Select matching goal radio
    document.querySelectorAll('input[name="goal"]').forEach(r => {
      r.checked = (r.value === p.goal);
    });

    // Flash filled state
    document.querySelectorAll('.preset-chip').forEach(b => b.classList.remove('filled'));
    btn.classList.add('filled');
    const orig = btn.textContent;
    btn.textContent = '✓ Filled!';
    setTimeout(() => { btn.textContent = orig; btn.classList.remove('filled'); }, 2000);
  });
});


// ── TOGGLE WIRING ─────────────────────────────────────────────────────────
// The toggle is a hidden checkbox; we wire it up so clicking the row works
document.querySelector('.reality-row').addEventListener('click', function(e) {
  // Avoid double-toggle when clicking directly on the input
  if (e.target.classList.contains('toggle-input')) return;
  const inp = document.getElementById('realityToggle');
  inp.checked = !inp.checked;
});


// ── DOM REFS ──────────────────────────────────────────────────────────────
const form        = document.getElementById('mainForm');
const analyzeBtn  = document.getElementById('analyzeBtn');
const btnLabel    = document.getElementById('btnLabel');

const emptyState  = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const errorState  = document.getElementById('errorState');
const resultsPanel = document.getElementById('resultsPanel');

const errorMsg    = document.getElementById('errorMsg');


// ── FORM SUBMIT ───────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const skills    = document.getElementById('skills').value.trim();
  const interests = document.getElementById('interests').value.trim();
  const degree    = document.getElementById('degree').value;
  const goalEl    = document.querySelector('input[name="goal"]:checked');
  const reality   = document.getElementById('realityToggle').checked;

  if (!skills || !interests || !degree || !goalEl) {
    alert('Please fill in all fields and select your primary goal!');
    return;
  }

  showLoading();

  try {
    const res = await fetch('/analyze', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skills, interests, degree,
        goal: goalEl.value,
        reality_check: reality
      })
    });

    const json = await res.json();

    if (!res.ok || json.error) {
      showError(json.error || 'Something went wrong. Please try again.');
      return;
    }

    renderResults(json.data, reality);

  } catch (err) {
    showError('Network error: ' + err.message +
      '\n\nMake sure Flask is running and your API key is set.');
  }
});


// ── STATE HELPERS ─────────────────────────────────────────────────────────
function goEmpty() {
  emptyState.classList.remove('hidden');
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  resultsPanel.classList.add('hidden');
  resetBtn();
}

function showLoading() {
  emptyState.classList.add('hidden');
  resultsPanel.classList.add('hidden');
  errorState.classList.add('hidden');
  loadingState.classList.remove('hidden');

  // Animate steps
  const steps = ['ls1','ls2','ls3','ls4'];
  steps.forEach(id => document.getElementById(id).classList.remove('active'));
  let i = 0;
  const iv = setInterval(() => {
    if (i > 0) document.getElementById(steps[i-1]).classList.remove('active');
    if (i < steps.length) {
      document.getElementById(steps[i]).classList.add('active');
      i++;
    } else {
      clearInterval(iv);
    }
  }, 800);

  analyzeBtn.disabled = true;
  btnLabel.textContent = 'Analyzing…';
}

function showError(msg) {
  loadingState.classList.add('hidden');
  resultsPanel.classList.add('hidden');
  emptyState.classList.add('hidden');
  errorState.classList.remove('hidden');
  errorMsg.textContent = msg;
  resetBtn();
}

function resetBtn() {
  analyzeBtn.disabled = false;
  btnLabel.textContent = 'Analyze My Career Path →';
}


// ── RENDER ────────────────────────────────────────────────────────────────
function renderResults(data, realityOn) {
  loadingState.classList.add('hidden');
  resultsPanel.classList.remove('hidden');

  renderPaths(data.career_paths || []);
  renderSkillGap(data.skill_gap || {}, realityOn);
  renderProjects(data.projects || []);
  renderRoadmap(data.roadmap || {});

  resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  resetBtn();
}

// A — Career Paths
function renderPaths(paths) {
  const grid = document.getElementById('pathsGrid');
  grid.innerHTML = '';

  paths.forEach((p, i) => {
    const reasons = (p.why || []).map(r => `<li>${esc(r)}</li>`).join('');
    const card = document.createElement('div');
    card.className = 'path-card' + (i === 0 ? ' primary' : '');
    card.innerHTML = `
      <div class="path-rank">${i === 0 ? '★ TOP PICK' : '#' + (i + 1)}</div>
      <span class="path-emoji">${esc(p.emoji || '🎯')}</span>
      <div class="path-name">${esc(p.name || '')}</div>
      <ul class="path-reasons">${reasons}</ul>
    `;
    grid.appendChild(card);
  });
}

// B — Skill Gap
function renderSkillGap(gap, realityOn) {
  const body = document.getElementById('skillGapBody');
  body.innerHTML = '';

  const skills = gap.missing || [];
  const note   = gap.reality_check_note || '';

  const tagsHtml = skills.map(s => `
    <div class="skill-tag">
      <span class="skill-dot"></span>${esc(s)}
    </div>`).join('');

  body.innerHTML = `<div class="skill-tags">${tagsHtml}</div>`;

  if (realityOn && note) {
    body.innerHTML += `
      <div class="reality-box">
        <div class="reality-box-label">⚡ Reality Check</div>
        <p>${esc(note)}</p>
      </div>`;
  }
}

// C — Projects
function renderProjects(projects) {
  const list = document.getElementById('projectsList');
  list.innerHTML = '';

  projects.forEach((p, i) => {
    const diff = (p.difficulty || 'Beginner').toLowerCase();
    const diffClass = diff.includes('inter') ? 'diff-intermediate'
                    : diff.includes('adv')   ? 'diff-advanced'
                    : 'diff-beginner';

    const techTags = (p.tech || []).map(t => `<span class="tech-tag">${esc(t)}</span>`).join('');

    const card = document.createElement('div');
    card.className = 'project-card';
    card.innerHTML = `
      <div class="project-index">0${i+1}</div>
      <div class="project-body">
        <div class="project-name">${esc(p.name || '')}</div>
        <div class="project-desc">${esc(p.description || '')}</div>
        <div class="project-footer">
          <span class="diff-badge ${diffClass}">${esc(p.difficulty || 'Beginner')}</span>
          ${techTags}
        </div>
      </div>
    `;
    list.appendChild(card);
  });
}

// D — Roadmap
function renderRoadmap(roadmap) {
  const grid = document.getElementById('roadmapGrid');
  grid.innerHTML = '';

  const weeks = [
    { key: 'week1', label: 'WEEK 1' },
    { key: 'week2', label: 'WEEK 2' },
    { key: 'week3', label: 'WEEK 3' },
    { key: 'week4', label: 'WEEK 4' },
  ];

  weeks.forEach(({ key, label }) => {
    const w = roadmap[key] || {};
    const tasks = w.tasks || [];
    const theme = w.theme || '';

    const taskItems = tasks.map(t => `<li>${esc(t)}</li>`).join('');

    const card = document.createElement('div');
    card.className = 'week-card';
    card.innerHTML = `
      <div class="week-header">
        <span class="week-num">${label}</span>
        <span class="week-theme">${esc(theme)}</span>
      </div>
      <ul class="week-tasks">${taskItems}</ul>
    `;
    grid.appendChild(card);
  });
}

// ── UTILITY ───────────────────────────────────────────────────────────────
function esc(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(String(str)));
  return d.innerHTML;
}
