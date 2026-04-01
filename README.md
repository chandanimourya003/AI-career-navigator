# ◈ AI Career Navigator

> A structured, AI-powered career guidance app for students — Flask + OpenAI.
> Clean dark UI · Structured JSON output · One-click launcher

---

## 📁 Folder Structure

```
career_navigator/
├── app.py                    ← Flask backend (main server + AI logic)
├── requirements.txt          ← Python dependencies
├── run_app.bat               ← Windows one-click launcher
├── run_app.sh                ← Mac/Linux launcher
├── .gitignore
│
├── templates/
│   └── index.html            ← Main HTML page (Flask renders this)
│
└── static/
    ├── css/
    │   └── style.css         ← All styles
    └── js/
        └── main.js           ← Frontend logic, rendering, presets
```

---

## 🚀 Option A — Run with One Click (Windows)

1. Open `run_app.bat` in **Notepad**
2. Find this line:
   ```
   set OPENAI_API_KEY=your-openai-api-key-here
   ```
3. Replace `your-openai-api-key-here` with your actual OpenAI key
4. **Save** the file
5. **Double-click** `run_app.bat`
6. Browser opens automatically at `http://localhost:5000`

---

## 🚀 Option B — Run Manually (All OS)

### Step 1 — Install Python
Download from https://python.org (Python 3.9+)

### Step 2 — Create & activate virtual environment
```bash
python -m venv venv

# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

### Step 3 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 4 — Set your API key
```bash
# Windows:
set OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx

# Mac/Linux:
export OPENAI_API_KEY="sk-xxxxxxxxxxxxxxxx"
```

Get your key at: https://platform.openai.com/api-keys

### Step 5 — Run
```bash
python app.py
```

Open browser: **http://localhost:5000**

---

## ☁️ Deploy on Render (Free Hosting)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "AI Career Navigator"
git remote add origin https://github.com/YOUR_USERNAME/ai-career-navigator.git
git push -u origin main
```

### Step 2 — Create Render account
→ https://render.com (free tier available)

### Step 3 — New Web Service
- Connect your GitHub repo
- **Runtime**: Python 3
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn app:app`

### Step 4 — Add Environment Variable
In Render dashboard → Environment tab:
```
OPENAI_API_KEY = sk-xxxxxxxxxxxxxxxx
```

### Step 5 — Deploy
Click "Create Web Service" → wait ~2 min → get your live URL!

---

## 🧠 How the AI Prompt Works

The `build_prompt()` function in `app.py`:

1. **Structured input** — skills, interests, degree, goal
2. **Strict JSON schema** — GPT is told ONLY to return valid JSON
3. **Reality Check** — adds a blunt honesty instruction when toggled
4. **Short bullets enforced** — prompt explicitly says no paragraphs
5. **Safety net** — backend strips markdown fences if GPT adds them

---

## ✨ Features

| Feature | Details |
|---|---|
| 🎯 Career Paths | 3 AI-recommended paths with reasons |
| 📊 Skill Gap | Missing skills you need to learn |
| 🛠️ Projects | 3 portfolio project ideas with tech stack |
| 🗺️ Roadmap | Week-by-week 30-day action plan |
| ⚡ Reality Check | Honest, critical feedback mode |
| 👆 Presets | 3 one-click demo profiles |
| 🎨 UI | Dark, professional, card-based layout |
| 📱 Responsive | Works on mobile too |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python + Flask |
| Frontend | HTML + CSS + Vanilla JS |
| AI | OpenAI GPT-3.5-turbo |
| Fonts | Plus Jakarta Sans + JetBrains Mono |
| Deploy | Render (free) |

Here's the Youtubbe link 
https://youtu.be/40dxRBRlFmc
