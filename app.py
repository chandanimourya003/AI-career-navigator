"""
AI Career Navigator - app.py
==============================
Run with: python app.py
Open: http://localhost:5000
"""

import os
import json
from flask import Flask, render_template, request, jsonify
from openai import OpenAI

# ── CREATE FLASK APP ──────────────────────────────────────────────────────────
app = Flask(__name__)

# ── CREATE AI CLIENT (works for both OpenAI and Groq) ────────────────────────
API_KEY  = os.environ.get("OPENAI_API_KEY", "")
BASE_URL = os.environ.get("AI_BASE_URL", "https://api.groq.com/openai/v1")
MODEL    = os.environ.get("AI_MODEL", "llama3-8b-8192")

client = OpenAI(
    api_key=API_KEY,
    base_url=BASE_URL
)


# ── PROMPT BUILDER ────────────────────────────────────────────────────────────
def build_prompt(skills, interests, degree, goal, reality_check):

    reality_instruction = ""
    if reality_check:
        reality_instruction = (
            "\nREALITY CHECK MODE IS ON: Be brutally honest. "
            "Point out real challenges such as weak math, market competition, "
            "consistency issues etc. Be direct and constructive. "
            "Fill the reality_check_note field with 2-3 honest sentences."
        )
    else:
        reality_instruction = "\nKeep the reality_check_note field as an empty string."

    prompt = f"""
You are an expert career counselor helping a student plan their future.

Student Profile:
- Current Skills: {skills}
- Interests: {interests}
- Degree / Background: {degree}
- Primary Goal: {goal}
{reality_instruction}

Return your response as VALID JSON ONLY.
No explanation. No markdown. No extra text. Pure JSON only.

Use this EXACT structure:

{{
  "career_paths": [
    {{
      "name": "Career Title",
      "emoji": "🎯",
      "why": ["Short reason 1", "Short reason 2", "Short reason 3"]
    }},
    {{
      "name": "Career Title 2",
      "emoji": "💡",
      "why": ["Short reason 1", "Short reason 2"]
    }},
    {{
      "name": "Career Title 3",
      "emoji": "🚀",
      "why": ["Short reason 1", "Short reason 2"]
    }}
  ],
  "skill_gap": {{
    "missing": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5"],
    "reality_check_note": ""
  }},
  "projects": [
    {{
      "name": "Project Name",
      "description": "One clear sentence about what it does.",
      "difficulty": "Beginner",
      "tech": ["Python", "Flask"]
    }},
    {{
      "name": "Project Name 2",
      "description": "One clear sentence about what it does.",
      "difficulty": "Intermediate",
      "tech": ["React", "API"]
    }},
    {{
      "name": "Project Name 3",
      "description": "One clear sentence about what it does.",
      "difficulty": "Beginner",
      "tech": ["HTML", "CSS", "JS"]
    }}
  ],
  "roadmap": {{
    "week1": {{
      "theme": "Foundation",
      "tasks": ["Task 1", "Task 2", "Task 3"]
    }},
    "week2": {{
      "theme": "Building",
      "tasks": ["Task 1", "Task 2", "Task 3"]
    }},
    "week3": {{
      "theme": "Practice",
      "tasks": ["Task 1", "Task 2", "Task 3"]
    }},
    "week4": {{
      "theme": "Launch",
      "tasks": ["Task 1", "Task 2", "Task 3"]
    }}
  }}
}}

Rules:
- Keep all text SHORT. No long paragraphs.
- Each reason must be under 12 words.
- Each task must be one clear action under 10 words.
- JSON must be valid. No trailing commas.
"""
    return prompt.strip()


# ── ROUTES ────────────────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        body = request.get_json()

        skills        = body.get("skills", "").strip()
        interests     = body.get("interests", "").strip()
        degree        = body.get("degree", "").strip()
        goal          = body.get("goal", "").strip()
        reality_check = body.get("reality_check", False)

        if not all([skills, interests, degree, goal]):
            return jsonify({"error": "All fields are required."}), 400

        if not API_KEY:
            return jsonify({"error": "API key not set. Please check run_app.bat."}), 500

        prompt = build_prompt(skills, interests, degree, goal, reality_check)

        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "You are a career counselor AI. You ONLY respond in pure valid JSON. No markdown. No extra text. Pure JSON only."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=1600
        )

        raw = response.choices[0].message.content.strip()

        # Strip markdown fences if model adds them
        if "```" in raw:
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        result = json.loads(raw)
        return jsonify({"success": True, "data": result})

    except json.JSONDecodeError as e:
        return jsonify({
            "error": f"AI returned invalid format. Please try again. ({str(e)})"
        }), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── START ─────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n✅ AI Career Navigator is running!")
    print("👉 Open in browser: http://localhost:5000\n")
    app.run(debug=True, port=5000)
