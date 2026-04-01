@echo off
title AI Career Navigator - Starting...
color 0A
cls

echo.
echo  ============================================================
echo    AI Career Navigator - Starting Up
echo  ============================================================
echo.

:: ================================================================
:: STEP 1: PASTE YOUR GROQ API KEY BELOW
:: Get a free key at: https://console.groq.com
:: ================================================================
set OPENAI_API_KEY=YOUR_GROQ_API_KEY_HERE

:: ================================================================
:: These lines tell the app to use Groq (free) instead of OpenAI
:: DO NOT change these two lines
:: ================================================================
set AI_BASE_URL=https://api.groq.com/openai/v1
set AI_MODEL=llama-3.3-70b-versatile

:: ================================================================

if "%OPENAI_API_KEY%"==YOUR_GROQ_API_KEY_HERE (
    echo  [WARNING] You have not set your Groq API key!
    echo  Open run_app.bat in Notepad and replace YOUR_GROQ_API_KEY_HERE
    echo  with your actual key from https://console.groq.com
    echo.
    pause
    exit /b
)

echo  [1/4] API key loaded.

if not exist "venv\" (
    echo  [2/4] Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo  [ERROR] Python not found. Install from https://python.org
        pause
        exit /b
    )
) else (
    echo  [2/4] Virtual environment found.
)

call venv\Scripts\activate.bat

echo  [3/4] Installing packages...
pip install flask==3.0.3 openai==1.30.5 httpx==0.27.0 --quiet 2>nul
echo  [4/4] Packages ready.

echo.
echo  ============================================================
echo    Flask is starting - browser will open automatically
echo    URL: http://localhost:5000
echo  ============================================================
echo.

start /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5000"

python app.py

echo.
echo  Flask stopped.
pause
