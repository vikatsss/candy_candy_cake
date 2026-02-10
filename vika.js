const STAGES = ['shape', 'batter', 'icing', 'topping', 'finish'];
const POSITIONS = [10, 35, 60, 85, 110]; // Percentages on belt

let gameState = {
  currentStageIndex: 0,
  score: 0,
  timeLeft: 60,
  target: {},
  currentCake: {
    shape: null,
    batter: null,
    icing: null,
    topping: null
  },
  timerInterval: null,
  level: 1
};

// --- Initialization ---
function startGame() {
  gameState.score = 0;
  gameState.timeLeft = 60; // Start with 60s
  gameState.currentStageIndex = 0;
  gameState.level = 1;

  updateScoreUI();
  generateTarget();
  resetPlayerCake();

  // Hide modal if open
  const modal = document.getElementById('reward-modal');
  if (modal) modal.classList.add('hidden');

  clearInterval(gameState.timerInterval);
  gameState.timerInterval = setInterval(() => {
    gameState.timeLeft--;
    document.getElementById("timer").innerText = gameState.timeLeft;
    if (gameState.timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function generateTarget() {
  const shapes = ['square', 'circle', 'heart'];
  const batters = ['vanilla', 'chocolate', 'strawberry'];
  const icings = ['chocolate', 'vanilla', 'berry'];
  const toppings = ['sprinkles', 'cherry', 'candy'];

  gameState.target = {
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    batter: batters[Math.floor(Math.random() * batters.length)],
    icing: icings[Math.floor(Math.random() * icings.length)],
    topping: toppings[Math.floor(Math.random() * toppings.length)]
  };

  renderCake(gameState.target, document.getElementById("target-cake"));
}

function resetPlayerCake() {
  gameState.currentCake = { shape: null, batter: null, icing: null, topping: null };
  gameState.currentStageIndex = 0;
  updateCakeVisuals();
  updateConveyorPosition();
}

// --- Interaction ---

function setShape(shape) {
  if (gameState.currentStageIndex !== 0) return; // Only at stage 0
  gameState.currentCake.shape = shape;
  updateCakeVisuals();
  setTimeout(advanceCake, 500); // Auto-advance
}

function setBatter(batter) {
  if (gameState.currentStageIndex !== 1) return;
  gameState.currentCake.batter = batter;
  updateCakeVisuals();
  setTimeout(advanceCake, 500);
}

function setIcing(icing) {
  if (gameState.currentStageIndex !== 2) return;
  gameState.currentCake.icing = icing;
  updateCakeVisuals();
  setTimeout(advanceCake, 500);
}

function setTopping(topping) {
  if (gameState.currentStageIndex !== 3) return;
  gameState.currentCake.topping = topping;
  updateCakeVisuals();
  setTimeout(advanceCake, 500);
}

function advanceCake() {
  if (gameState.timeLeft <= 0) return;

  // Validation: Can't move past shape if no shape selected
  if (gameState.currentStageIndex === 0 && !gameState.currentCake.shape) {
    showNotification("Wybierz kształt!", 1500);
    return;
  }
  // Validation: Can't move past batter if no batter selected
  if (gameState.currentStageIndex === 1 && !gameState.currentCake.batter) {
    showNotification("Wybierz ciasto!", 1500);
    return;
  }

  gameState.currentStageIndex++;

  if (gameState.currentStageIndex >= 4) {
    // Finished
    checkWinCondition();
    setTimeout(resetPlayerCake, 1000); // Wait a bit then reset
  } else {
    updateConveyorPosition();
  }
}

// --- Rendering ---

function updateConveyorPosition() {
  const cakeEl = document.getElementById("player-cake");
  const pos = POSITIONS[gameState.currentStageIndex];
  cakeEl.style.left = pos + "%";
}

function updateCakeVisuals() {
  renderCake(gameState.currentCake, document.getElementById("player-cake"));
}

function renderCake(data, container) {
  container.innerHTML = ''; // Clear

  // 1. Base Layer
  if (data.shape) {
    const base = document.createElement('img');
    base.src = `base-${data.shape}.svg`;
    base.className = 'layer-base';
    base.onerror = () => console.error("Base img error", base.src);

    // Apply filters for batter flavor
    // Default SVG is "Vanilla" (Yellowish)
    if (data.batter === 'chocolate') {
      base.style.filter = 'sepia(1) hue-rotate(320deg) brightness(0.6) saturate(1.5)';
    } else if (data.batter === 'strawberry') {
      base.style.filter = 'sepia(0.5) hue-rotate(300deg) saturate(2) brightness(0.9)';
    } else {
      // Vanilla - make it whiter (less yellow)
      base.style.filter = 'grayscale(0.6) brightness(1.1)';
    }

    container.appendChild(base);

    // 2. Icing Layer
    if (data.icing) {
      const icing = document.createElement('img');
      icing.src = `icing-${data.shape}.svg`;
      icing.className = 'layer-icing';
      icing.onerror = () => console.error("Icing img error", icing.src);

      // Icing Coloring
      // Default SVG is White
      if (data.icing === 'chocolate') {
        icing.style.filter = 'sepia(1) hue-rotate(320deg) brightness(0.4)';
      } else if (data.icing === 'berry') {
        // Force strong Purple
        icing.style.filter = 'invert(24%) sepia(96%) saturate(4645%) hue-rotate(265deg) brightness(92%) contrast(123%)';
      } else {
        // Vanilla (Pure White)
        icing.style.filter = 'grayscale(100%) brightness(120%)';
      }

      container.appendChild(icing);
    }

    // 3. Topping Layer
    if (data.topping) {
      // Map topping names to files if needed, or matched names
      let toppingFile = `top-${data.topping}.svg`;

      const topImg = document.createElement('img');
      topImg.src = toppingFile;
      // Add specific class for topping type so we can style sprinkles differently
      topImg.className = `layer-topping topping-${data.topping}`;

      // Error handling for GitHub Pages/Path issues
      topImg.onerror = function () {
        console.error("Image failed to load:", toppingFile);
        // Optional: show visual placeholder or border?
        this.style.border = "2px solid red";
      };

      container.appendChild(topImg);
    }
  }
}

// --- Game Logic ---

function checkWinCondition() {
  const t = gameState.target;
  const p = gameState.currentCake;

  let match = true;
  if (t.shape !== p.shape) match = false;
  if (t.batter !== p.batter) match = false;
  if (t.icing !== p.icing) match = false;
  if (t.topping !== p.topping) match = false;

  if (match) {
    showNotification("Super! Idealny tort! +10 pkt", 2000);
    gameState.score += 10;

    // Level Up Logic
    // Level 2 (30-50 pts)
    if (gameState.score === 30) {
      gameState.level = 2;
      showNotification("Awans! Poziom 2 🚀\n(Czas +20s)", 3000);
      gameState.timeLeft += 20;
    }
    // Level 3 (60-90 pts)
    if (gameState.score === 60) {
      gameState.level = 3;
      showNotification("Awans! Poziom 3 🔥\n(Czas +20s)", 3000);
      gameState.timeLeft += 20;
    }

    // Win Game at 80 pts (Easier!)
    if (gameState.score >= 80) {
      winGame();
      return;
    }

    generateTarget(); // New order
  } else {
    showNotification("Nie pasuje do zamówienia. Spróbuj jeszcze raz.", 2000);
    // No penalty, just try again
  }
  updateScoreUI();
}

function updateScoreUI() {
  document.getElementById("score").innerText = gameState.score;
  const levelEl = document.getElementById("level");
  if (levelEl) levelEl.innerText = gameState.level;
}

function endGame() {
  clearInterval(gameState.timerInterval);
  showNotification(`Koniec czasu! Twój wynik: ${gameState.score}`, 5000);
}

function winGame() {
  clearInterval(gameState.timerInterval);
  const modal = document.getElementById('reward-modal');
  modal.classList.remove('hidden');
  // Fireworks or confetti could go here
}

// --- Helpers ---
function showNotification(message, duration = 2000) {
  const notifEl = document.getElementById('notification-area');
  const msgEl = document.getElementById('notification-message');

  if (!notifEl || !msgEl) return;

  msgEl.innerText = message;
  notifEl.classList.remove('hidden');

  setTimeout(() => {
    notifEl.classList.add('hidden');
  }, duration);
}

// Rules / Start Logic
function closeRulesAndStart() {
  document.getElementById('rules-modal').classList.add('hidden');
  startGame();
}

// Don't start immediately anymore. Wait for user.
// startGame();
