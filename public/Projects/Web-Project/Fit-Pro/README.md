# FitPro - Ultimate Athletic Fitness & Exercise Guide 🏋️‍♂️

A modern, high-performance, single-page web application featuring 25 essential bodyweight and athletic exercises with interactive 2D biomechanical animations, interval workout timers, muscle anatomy breakdown, and full dark/light theme support.

---

## 🌟 Key Features

- **25 Comprehensive Athletic Exercises:** Covering Chest & Arms, Core & Abs, Legs & Glutes, Cardio & HIIT, and Back & Posture.
- **2D Biomechanical Kinematics Engine:** Smooth 60 FPS HTML5 Canvas vector animation loops for every exercise with muscle tension pulses and kinematic joint nodes.
- **Zero-Lag Performance:** `IntersectionObserver` viewport virtualization ensures only visible cards animate, keeping CPU & GPU usage minimal.
- **Smart Workout Timer:** Interactive interval timer with presets (30s, 45s, 60s), audio alerts (synthesized Web Audio API oscillators), and animated progress indicators.
- **Dark & Light Themes:** Sleek athletic dark mode (default) and clean modern light mode with `localStorage` persistence.
- **Persian (RTL) Localization:** 100% Persian step-by-step instructions, benefits, common mistakes, and anatomy breakdown with zero emojis (Lucide icons only).
- **Favorites Management:** Save exercises to personal favorites list with instant filter toggle.
- **Ultra-Responsive:** Pixel-perfect adaptive UI designed for all screens (mobile, tablet, desktop).

---

## 🚀 Quick Start

Simply serve the directory using any static file server:

```bash
# Using Python
python -m http.server 8080

# Or using Node
npx serve .
```

Open `http://localhost:8080` in your browser.

---

## 📁 Project Structure

```
FitPro/
├── index.html       # Semantic HTML5 RTL layout & structure
├── style.css        # Responsive CSS design system with dual themes
├── data.js          # 25 exercise definitions & localized metadata
├── animator.js      # 2D Biomechanical canvas animation engine
├── app.js           # State management, filters, modal, sound synth & timer
└── README.md        # Project documentation
```

---

## 📜 License
MIT License. Dedicated to r.2007.
