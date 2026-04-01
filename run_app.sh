#!/bin/bash
# ============================================================
#  AI Career Navigator — Mac/Linux Launcher
#  Run with: bash run_app.sh
# ============================================================

echo ""
echo "  ============================================================"
echo "    AI Career Navigator — Starting Up"
echo "  ============================================================"
echo ""

# ── SET YOUR API KEY HERE ──────────────────────────────────────
# Replace "your-key-here" with your actual OpenAI API key
export OPENAI_API_KEY="your-openai-api-key-here"

if [ "$OPENAI_API_KEY" = "your-openai-api-key-here" ]; then
  echo "  [WARNING] You have not set your OpenAI API key!"
  echo "  Open run_app.sh and replace 'your-openai-api-key-here'"
  echo "  with your actual key from https://platform.openai.com/api-keys"
  echo ""
  exit 1
fi

echo "  [1/4] API key loaded."

# ── CREATE VIRTUAL ENV ──────────────────────────────────────────
if [ ! -d "venv" ]; then
  echo "  [2/4] Creating virtual environment..."
  python3 -m venv venv
else
  echo "  [2/4] Virtual environment already exists."
fi

# ── ACTIVATE & INSTALL ──────────────────────────────────────────
source venv/bin/activate
echo "  [3/4] Installing requirements..."
pip install -r requirements.txt --quiet

echo "  [4/4] All requirements ready."
echo ""
echo "  ============================================================"
echo "    Starting Flask → Open http://localhost:5000"
echo "  ============================================================"
echo ""

# Open browser (Mac)
if [[ "$OSTYPE" == "darwin"* ]]; then
  sleep 1.5 && open http://localhost:5000 &
fi

python app.py
