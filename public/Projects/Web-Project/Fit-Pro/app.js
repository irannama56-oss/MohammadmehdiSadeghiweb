/**
 * FITPRO APPLICATION LOGIC
 * High-performance UI controller, dual themes, responsive filters, modal manager, workout timer, sound synth.
 */

// Application State
const state = {
  theme: localStorage.getItem("fitpro_theme") || "dark",
  activeCategory: "all",
  activeDifficulty: "all",
  searchQuery: "",
  favorites: JSON.parse(localStorage.getItem("fitpro_favs") || "[]"),
  currentExercise: null,
  isFavoriteFilter: false,
  cardAnimators: new Map(),
  modalAnimator: null,
  
  // Timer State
  timerDuration: 30,
  timerRemaining: 30,
  timerInterval: null,
  isTimerRunning: false,
  soundEnabled: true
};

// Web Audio API Sound Synthesizer (No external mp3 assets needed)
class SoundFx {
  constructor() {
    this.audioCtx = null;
  }

  init() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.audioCtx = new AudioContext();
    }
  }

  playBeep(freq = 600, duration = 0.1, type = "sine") {
    if (!state.soundEnabled) return;
    this.init();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

    gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  playCountdownBeep() {
    this.playBeep(520, 0.12, "triangle");
  }

  playCompleteGong() {
    if (!state.soundEnabled) return;
    this.init();
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.22 / (i + 1), this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 1.2);
    });
  }
}

const sfx = new SoundFx();

// DOM Elements Cache
const DOM = {
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  themeIcon: document.getElementById("theme-icon"),
  categoriesContainer: document.getElementById("categories-container"),
  categoryFilterSelect: document.getElementById("category-filter-select"),
  exercisesGrid: document.getElementById("exercises-grid"),
  emptyState: document.getElementById("empty-state"),
  exerciseSearch: document.getElementById("exercise-search"),
  clearSearchBtn: document.getElementById("clear-search-btn"),
  difficultyFilter: document.getElementById("difficulty-filter"),
  shownCount: document.getElementById("shown-count"),
  favCount: document.getElementById("fav-count"),
  favoriteToggleBtn: document.getElementById("favorite-toggle-btn"),
  randomExerciseBtn: document.getElementById("random-exercise-btn"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  gridHeading: document.getElementById("grid-heading"),
  
  // Modal Elements
  modal: document.getElementById("exercise-modal"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalCanvas: document.getElementById("exercise-canvas"),
  animPauseBtn: document.getElementById("anim-pause-btn"),
  modalCategoryBadge: document.getElementById("modal-category-badge"),
  modalDifficultyBadge: document.getElementById("modal-difficulty-badge"),
  modalTitleFa: document.getElementById("modal-title-fa"),
  modalTitleEn: document.getElementById("modal-title-en"),
  modalCalories: document.getElementById("modal-calories"),
  modalReps: document.getElementById("modal-reps"),
  modalEquipment: document.getElementById("modal-equipment"),
  modalDescription: document.getElementById("modal-description"),
  modalMusclesTags: document.getElementById("modal-muscles-tags"),
  modalStepsList: document.getElementById("modal-steps-list"),
  modalBenefitsList: document.getElementById("modal-benefits-list"),
  modalMistakesList: document.getElementById("modal-mistakes-list"),
  modalFavBtn: document.getElementById("modal-fav-btn"),

  // Timer Elements
  timerDisplay: document.getElementById("timer-display"),
  timerFill: document.getElementById("timer-fill"),
  timerStartBtn: document.getElementById("timer-start-btn"),
  timerResetBtn: document.getElementById("timer-reset-btn"),
  timerSoundBtn: document.getElementById("timer-sound-btn"),
  timerPresets: document.querySelectorAll(".timer-preset-btn"),

  // Toast
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toast-message")
};

// Initialization
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initCategories();
  renderExercisesGrid();
  updateFavCountBadge();
  setupEventListeners();
  initModalAnimator();
  lucide.createIcons();
});

// Theme Management (Dark / Light)
function initTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  updateThemeIcon();
}

function updateThemeIcon() {
  if (DOM.themeIcon) {
    DOM.themeIcon.setAttribute("data-lucide", state.theme === "dark" ? "sun" : "moon");
    DOM.themeToggleBtn.setAttribute("title", state.theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک");
    lucide.createIcons();
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("fitpro_theme", state.theme);
  updateThemeIcon();
  state.cardAnimators.forEach(anim => anim.render());
  if (state.modalAnimator && DOM.modal.classList.contains("active")) {
    state.modalAnimator.render();
  }
  showToast(state.theme === "dark" ? "تم تاریک فعال شد" : "تم روشن فعال شد");
}

// Category Pills Renderer
function initCategories() {
  DOM.categoriesContainer.innerHTML = CATEGORIES.map(cat => `
    <button class="cat-btn ${cat.id === state.activeCategory ? 'active' : ''}" data-category="${cat.id}">
      <i data-lucide="${cat.icon}"></i>
      <span>${cat.name}</span>
    </button>
  `).join("");
}

// Filter Logic
function getFilteredExercises() {
  return EXERCISES_DATA.filter(item => {
    // Favorites only filter
    if (state.isFavoriteFilter && !state.favorites.includes(item.id)) {
      return false;
    }

    // Category filter
    if (state.activeCategory !== "all" && item.categoryId !== state.activeCategory) {
      return false;
    }

    // Difficulty filter
    if (state.activeDifficulty !== "all" && item.difficulty !== state.activeDifficulty) {
      return false;
    }

    // Search query filter (Farsi / English / Muscles)
    if (state.searchQuery.trim() !== "") {
      const q = state.searchQuery.toLowerCase().trim();
      const matchNameFa = item.nameFa.toLowerCase().includes(q);
      const matchNameEn = item.nameEn.toLowerCase().includes(q);
      const matchDesc = item.shortDesc.toLowerCase().includes(q);
      const matchMuscles = item.primaryMuscles.some(m => m.toLowerCase().includes(q));
      if (!matchNameFa && !matchNameEn && !matchDesc && !matchMuscles) {
        return false;
      }
    }

    return true;
  });
}

// Render Main Exercise Cards Grid
function renderExercisesGrid() {
  state.cardAnimators.forEach(anim => anim.stop());
  state.cardAnimators.clear();

  const filtered = getFilteredExercises();
  DOM.shownCount.innerText = `${filtered.length} حرکت`;

  if (filtered.length === 0) {
    DOM.exercisesGrid.innerHTML = "";
    DOM.emptyState.style.display = "block";
    return;
  }

  DOM.emptyState.style.display = "none";

  DOM.exercisesGrid.innerHTML = filtered.map(ex => {
    const isFav = state.favorites.includes(ex.id);
    return `
      <div class="exercise-card" data-id="${ex.id}">
        <div class="card-visual-header">
          <canvas class="card-canvas-preview" id="preview-canvas-${ex.id}" width="360" height="185"></canvas>
          <span class="card-category-badge">${ex.category}</span>
          <span class="card-diff-badge diff-${ex.difficulty}">${ex.difficulty}</span>
          <div class="card-play-overlay" title="مشاهده آموزش">
            <i data-lucide="play"></i>
          </div>
        </div>

        <div class="card-body">
          <div class="card-title-row">
            <div>
              <h4 class="card-title-fa">${ex.nameFa}</h4>
              <span class="card-title-en">${ex.nameEn}</span>
            </div>
            <button class="card-fav-btn ${isFav ? 'is-fav' : ''}" data-id="${ex.id}" title="${isFav ? 'حذف از نشان‌ها' : 'افزودن به نشان‌ها'}">
              <i data-lucide="bookmark" ${isFav ? 'fill="currentColor"' : ''}></i>
            </button>
          </div>

          <p class="card-desc">${ex.shortDesc}</p>

          <div class="card-muscles-chips">
            ${ex.primaryMuscles.map(m => `<span class="muscle-chip primary-muscle">${m}</span>`).join("")}
          </div>

          <div class="card-footer-cta">
            <span>مشاهده آموزش و تایمر</span>
            <i data-lucide="arrow-left"></i>
          </div>
        </div>
      </div>
    `;
  }).join("");

  lucide.createIcons();

  // High-performance IntersectionObserver: only animate cards currently in viewport
  if (window.IntersectionObserver) {
    if (state.cardObserver) state.cardObserver.disconnect();
    state.cardObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.dataset.id;
        const anim = state.cardAnimators.get(id);
        if (anim) {
          if (entry.isIntersecting && !DOM.modal.classList.contains("active")) {
            anim.start();
          } else {
            anim.stop();
          }
        }
      });
    }, { rootMargin: "20px 0px" });
  }

  filtered.forEach(ex => {
    const canvas = document.getElementById(`preview-canvas-${ex.id}`);
    const cardEl = canvas ? canvas.closest(".exercise-card") : null;
    if (canvas && cardEl) {
      const animator = new ExerciseAnimator(canvas);
      animator.setExercise(ex.animType);
      animator.render(); // Render crisp initial static frame immediately
      state.cardAnimators.set(ex.id, animator);

      if (state.cardObserver) {
        state.cardObserver.observe(cardEl);
      } else {
        animator.start();
      }
    }
  });
}

// Modal Animation Engine Init
function initModalAnimator() {
  if (DOM.modalCanvas) {
    state.modalAnimator = new ExerciseAnimator(DOM.modalCanvas);
  }
}

// Open Exercise Details Modal
function openExerciseModal(exerciseId) {
  const exercise = EXERCISES_DATA.find(e => e.id === exerciseId);
  if (!exercise) return;

  state.currentExercise = exercise;

  DOM.modalTitleFa.innerText = exercise.nameFa;
  DOM.modalTitleEn.innerText = exercise.nameEn;
  DOM.modalCategoryBadge.innerText = exercise.category;
  DOM.modalDifficultyBadge.innerText = `سطح: ${exercise.difficulty}`;
  DOM.modalCalories.innerText = exercise.calories;
  DOM.modalReps.innerText = exercise.reps;
  DOM.modalEquipment.innerText = exercise.equipment;
  DOM.modalDescription.innerText = exercise.fullDesc;

  const isFav = state.favorites.includes(exercise.id);
  DOM.modalFavBtn.classList.toggle("is-fav", isFav);
  DOM.modalFavBtn.setAttribute("data-id", exercise.id);

  DOM.modalMusclesTags.innerHTML = [
    ...exercise.primaryMuscles.map(m => `<span class="tag-badge"><i data-lucide="activity"></i> ${m}</span>`),
    ...exercise.secondaryMuscles.map(m => `<span class="tag-badge secondary">${m}</span>`)
  ].join("");

  DOM.modalStepsList.innerHTML = exercise.steps.map(step => `
    <li>${step}</li>
  `).join("");

  DOM.modalBenefitsList.innerHTML = exercise.benefits.map(b => `
    <div class="benefit-item">
      <i data-lucide="check-circle-2"></i>
      <span>${b}</span>
    </div>
  `).join("");

  DOM.modalMistakesList.innerHTML = exercise.mistakes.map(m => `
    <li>
      <i data-lucide="alert-circle"></i>
      <span>${m}</span>
    </li>
  `).join("");

  resetTimer();

  DOM.modal.classList.add("active");
  DOM.modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  // Pause card animators while modal is open to save CPU/GPU resources
  state.cardAnimators.forEach(anim => anim.stop());

  // Defer canvas sizing to ensure modal DOM is visible and layout is calculated
  requestAnimationFrame(() => {
    if (state.modalAnimator) {
      state.modalAnimator.initCanvasSize();
      state.modalAnimator.setExercise(exercise.animType);
      state.modalAnimator.start();
      DOM.animPauseBtn.innerHTML = '<i data-lucide="pause"></i>';
      lucide.createIcons();
    }
  });
}

// Close Modal
function closeExerciseModal() {
  DOM.modal.classList.remove("active");
  DOM.modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (state.modalAnimator) {
    state.modalAnimator.stop();
  }
  pauseTimer();

  // Resume visible cards
  if (state.cardObserver) {
    document.querySelectorAll(".exercise-card").forEach(card => {
      state.cardObserver.unobserve(card);
      state.cardObserver.observe(card);
    });
  }
}

// Workout Timer Logic
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateTimerDisplay() {
  DOM.timerDisplay.innerText = formatTime(state.timerRemaining);
  const percent = (state.timerRemaining / state.timerDuration) * 100;
  DOM.timerFill.style.width = `${percent}%`;

  if (state.isTimerRunning) {
    DOM.timerDisplay.classList.add("active");
  } else {
    DOM.timerDisplay.classList.remove("active");
  }
}

function startTimer() {
  if (state.isTimerRunning) {
    pauseTimer();
    return;
  }

  state.isTimerRunning = true;
  DOM.timerStartBtn.innerHTML = '<i data-lucide="pause"></i> <span>توقف تایمر</span>';
  lucide.createIcons();

  state.timerInterval = setInterval(() => {
    state.timerRemaining--;
    updateTimerDisplay();

    if (state.timerRemaining > 0 && state.timerRemaining <= 3) {
      sfx.playCountdownBeep();
    }

    if (state.timerRemaining <= 0) {
      clearInterval(state.timerInterval);
      state.isTimerRunning = false;
      DOM.timerStartBtn.innerHTML = '<i data-lucide="rotate-ccw"></i> <span>تکرار ست</span>';
      lucide.createIcons();
      sfx.playCompleteGong();
      showToast(`ست تمرین ${state.currentExercise ? state.currentExercise.nameFa : ''} به پایان رسید`);
    }
  }, 1000);

  updateTimerDisplay();
}

function pauseTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  state.isTimerRunning = false;
  DOM.timerStartBtn.innerHTML = '<i data-lucide="play"></i> <span>ادامه تایمر</span>';
  lucide.createIcons();
  updateTimerDisplay();
}

function resetTimer() {
  pauseTimer();
  state.timerRemaining = state.timerDuration;
  DOM.timerStartBtn.innerHTML = '<i data-lucide="play"></i> <span>شروع تایمر</span>';
  lucide.createIcons();
  updateTimerDisplay();
}

// Toast Notifications
function showToast(message) {
  DOM.toastMessage.innerText = message;
  DOM.toast.classList.add("show");
  setTimeout(() => {
    DOM.toast.classList.remove("show");
  }, 3000);
}

// Favorites Management
function toggleFavorite(id, e) {
  if (e) e.stopPropagation();
  const index = state.favorites.indexOf(id);
  const exercise = EXERCISES_DATA.find(x => x.id === id);
  const name = exercise ? exercise.nameFa : "حرکت";

  if (index > -1) {
    state.favorites.splice(index, 1);
    showToast(`"${name}" از نشان‌شده‌ها حذف شد`);
  } else {
    state.favorites.push(id);
    showToast(`"${name}" به نشان‌شده‌ها افزوده شد`);
  }

  localStorage.setItem("fitpro_favs", JSON.stringify(state.favorites));
  updateFavCountBadge();
  renderExercisesGrid();

  if (state.currentExercise && state.currentExercise.id === id) {
    DOM.modalFavBtn.classList.toggle("is-fav", state.favorites.includes(id));
  }
}

function updateFavCountBadge() {
  DOM.favCount.innerText = state.favorites.length;
}

// Event Listeners
function setupEventListeners() {
  // Theme Switcher Button
  DOM.themeToggleBtn.addEventListener("click", toggleTheme);

  // Category Select Dropdown
  DOM.categoryFilterSelect.addEventListener("change", (e) => {
    state.activeCategory = e.target.value;
    state.isFavoriteFilter = false;
    DOM.favoriteToggleBtn.classList.remove("active-filter");
    const selectedOption = e.target.options[e.target.selectedIndex];
    DOM.gridHeading.innerText = selectedOption.text;
    initCategories();
    renderExercisesGrid();
  });

  // Category Pills Click (Desktop)
  DOM.categoriesContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-btn");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    DOM.categoryFilterSelect.value = state.activeCategory;
    state.isFavoriteFilter = false;
    DOM.favoriteToggleBtn.classList.remove("active-filter");
    DOM.gridHeading.innerText = btn.querySelector("span").innerText;
    initCategories();
    renderExercisesGrid();
  });

  // Search Input
  DOM.exerciseSearch.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    DOM.clearSearchBtn.style.display = state.searchQuery ? "block" : "none";
    renderExercisesGrid();
  });

  DOM.clearSearchBtn.addEventListener("click", () => {
    state.searchQuery = "";
    DOM.exerciseSearch.value = "";
    DOM.clearSearchBtn.style.display = "none";
    renderExercisesGrid();
  });

  // Difficulty Filter
  DOM.difficultyFilter.addEventListener("change", (e) => {
    state.activeDifficulty = e.target.value;
    renderExercisesGrid();
  });

  // Favorites Nav Button
  DOM.favoriteToggleBtn.addEventListener("click", () => {
    state.isFavoriteFilter = !state.isFavoriteFilter;
    DOM.favoriteToggleBtn.classList.toggle("active-filter", state.isFavoriteFilter);
    DOM.gridHeading.innerText = state.isFavoriteFilter ? "حرکات نشان‌شده شما" : "همه حرکات ورزشی";
    renderExercisesGrid();
  });

  // Random Exercise Picker
  DOM.randomExerciseBtn.addEventListener("click", () => {
    const randomIndex = Math.floor(Math.random() * EXERCISES_DATA.length);
    const randomExercise = EXERCISES_DATA[randomIndex];
    openExerciseModal(randomExercise.id);
  });

  // Reset Filters
  DOM.resetFiltersBtn.addEventListener("click", () => {
    state.activeCategory = "all";
    state.activeDifficulty = "all";
    state.searchQuery = "";
    state.isFavoriteFilter = false;
    DOM.exerciseSearch.value = "";
    DOM.clearSearchBtn.style.display = "none";
    DOM.difficultyFilter.value = "all";
    DOM.categoryFilterSelect.value = "all";
    DOM.favoriteToggleBtn.classList.remove("active-filter");
    DOM.gridHeading.innerText = "همه حرکات ورزشی";
    initCategories();
    renderExercisesGrid();
  });

  // Grid Card Click Delegation
  DOM.exercisesGrid.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".card-fav-btn");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.id, e);
      return;
    }

    const card = e.target.closest(".exercise-card");
    if (card) {
      openExerciseModal(card.dataset.id);
    }
  });

  // Modal Close Events
  DOM.modalCloseBtn.addEventListener("click", closeExerciseModal);
  DOM.modal.addEventListener("click", (e) => {
    if (e.target === DOM.modal) closeExerciseModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && DOM.modal.classList.contains("active")) {
      closeExerciseModal();
    }
  });

  // Modal Animation Pause / Play
  DOM.animPauseBtn.addEventListener("click", () => {
    if (state.modalAnimator) {
      const isPlaying = state.modalAnimator.togglePlay();
      DOM.animPauseBtn.innerHTML = isPlaying ? '<i data-lucide="pause"></i>' : '<i data-lucide="play"></i>';
      lucide.createIcons();
    }
  });

  // Modal Favorite Button
  DOM.modalFavBtn.addEventListener("click", () => {
    if (state.currentExercise) {
      toggleFavorite(state.currentExercise.id);
    }
  });

  // Timer Buttons
  DOM.timerStartBtn.addEventListener("click", startTimer);
  DOM.timerResetBtn.addEventListener("click", resetTimer);

  DOM.timerPresets.forEach(btn => {
    btn.addEventListener("click", () => {
      DOM.timerPresets.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.timerDuration = parseInt(btn.dataset.time, 10);
      resetTimer();
    });
  });

  DOM.timerSoundBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    DOM.timerSoundBtn.classList.toggle("active", state.soundEnabled);
    DOM.timerSoundBtn.innerHTML = state.soundEnabled ? '<i data-lucide="volume-2"></i>' : '<i data-lucide="volume-x"></i>';
    lucide.createIcons();
    showToast(state.soundEnabled ? "صدای اعلان فعال شد" : "صدای اعلان غیرفعال شد");
  });

  // Dynamic Window Resize & Orientation Change Handling
  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (state.modalAnimator && DOM.modal.classList.contains("active")) {
        state.modalAnimator.initCanvasSize();
      }
      state.cardAnimators.forEach(anim => anim.initCanvasSize());
    }, 150);
  });
}
