# AI Resume & Skill Gap Analyzer

An AI-powered MERN platform that analyzes resumes against job descriptions,
calculates a transparent ATS-style match score, detects skill gaps, and
generates personalized learning roadmaps.

## Stack
React + Vite + Tailwind · Node + Express · MongoDB · Gemini/OpenAI

## Quick Start
```bash
git clone <repo>
cd ai-resume-analyzer
cp client/.env.example client/.env
cp server/.env.example server/.env
# fill in env values
cd server && npm install && npm run dev
cd ../client && npm install && npm run dev