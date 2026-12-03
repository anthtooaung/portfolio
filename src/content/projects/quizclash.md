---
title: "QuizClash"
badge: "Full-Stack"
category: "Web & AI"
kicker: "QuizClash · Ctrl Alt Defeat"
team: "Ctrl Alt Defeat"
tone: "stream"
date: "2026-11-16"
summary: "Turn static study notes into live, AI-powered multiplayer quiz battles in seconds."
tags: ["FastAPI", "Python","React", "PostgreSQL", "WebSockets", "Docker"]
highlightTabs: ["AI Parsing", "Live Rooms", "Bilingual"]
repo: "https://github.com/ctrl-alt-defeat-project-study-group/quiz_clash_frontend"
backendRepo: "https://github.com/ctrl-alt-defeat-project-study-group/quiz_clash_backend"
images:
  - src: "/projects/quizclash/01-overview-hero.webp"
    caption: "QuizClash · Landing hero & interactive sample quiz"
  - src: "/projects/quizclash/02-features.webp"
    caption: "QuizClash · Build, practice solo, and play live"
  - src: "/projects/quizclash/03-how-it-works.webp"
    caption: "QuizClash · Three-step workflow & play options"
  - src: "/projects/quizclash/04-sign-in.webp"
    caption: "QuizClash · Sign in with Google OAuth or email"
  - src: "/projects/quizclash/05-sign-up.webp"
    caption: "QuizClash · Account creation & score progress preview"
  - src: "/projects/quizclash/06-dashboard.webp"
    caption: "QuizClash · Workspace dashboard & recent quizzes"
  - src: "/projects/quizclash/07generate-quiz.webp"
    caption: "QuizClash · Generate quiz from study notes or uploaded files"
  - src: "/projects/quizclash/08-live-games.webp"
    caption: "QuizClash · Live games — host or join a room with a PIN"
---

**Studying alone from static PDFs and dense notes leads to passive reading, low retention, and zero engagement.**

Traditional study methods make it hard to test your knowledge actively or review interactively with peers—especially when materials are spread across different formats or languages. **QuizClash** bridges that gap by transforming raw study files (`.pdf`, `.docx`, `.csv`, `.txt`) into structured quizzes using Gemini AI and rule-based parsing. Built with the Ctrl Alt Defeat study group, it pairs an interactive frontend with a FastAPI & PostgreSQL backend to deliver real-time WebSocket multiplayer rooms, live leaderboard scoring, and bilingual (English & Myanmar) worksheet exports.

## Highlights

- **Zero-Friction Quiz Creation:** Eliminates manual question writing by parsing `.csv`, `.txt`, `.pdf`, and `.docx` files into structured tests via rule-based engines and Gemini AI
- **Real-Time Competitive Study:** Replaces passive solo review with live WebSocket multiplayer rooms featuring 6-digit PIN lobbies, live scoring, and match history
- **Offline & Bilingual Accessibility:** Bridges language and connectivity gaps with bilingual English & Myanmar PDF/Word worksheet exports alongside Argon2, JWT cookie auth, and Google OAuth 2.0
