// ===== REWARD DATA =====
const REWARDS = [
  // LEGENDARY (2% chance)
  { emoji: "👑", name: "Royal Crown", message: "You are the chosen one!", rarity: "legendary", weight: 1 },
  { emoji: "💎", name: "Diamond Soul", message: "Rarest of the rare!", rarity: "legendary", weight: 1 },
  { emoji: "🦄", name: "Unicorn Blessing", message: "Mythical luck activated!", rarity: "legendary", weight: 0.5 },
  { emoji: "🌈", name: "Rainbow Jackpot", message: "All colors align for you!", rarity: "legendary", weight: 0.5 },

  // EPIC (8% chance)
  { emoji: "🔮", name: "Crystal Ball", message: "Your future looks bright!", rarity: "epic", weight: 2 },
  { emoji: "⚡", name: "Lightning Strike", message: "Electrifying luck!", rarity: "epic", weight: 2 },
  { emoji: "🧞", name: "Genie's Wish", message: "3 wishes granted... maybe", rarity: "epic", weight: 2 },
  { emoji: "🐉", name: "Dragon's Favor", message: "The dragon smiles upon you!", rarity: "epic", weight: 2 },

  // RARE (20% chance)
  { emoji: "⭐", name: "Lucky Star", message: "Stars are aligned today!", rarity: "rare", weight: 5 },
  { emoji: "🎁", name: "Mystery Gift", message: "Something special awaits!", rarity: "rare", weight: 5 },
  { emoji: "🍀", name: "Four-Leaf Clover", message: "Classic luck charm found!", rarity: "rare", weight: 5 },
  { emoji: "🎯", name: "Bullseye", message: "Perfect aim, perfect luck!", rarity: "rare", weight: 5 },

  // COMMON (50% chance)
  { emoji: "🪙", name: "Lucky Coin", message: "A small fortune!", rarity: "common", weight: 10 },
  { emoji: "🌟", name: "Sparkle", message: "A little shine for your day!", rarity: "common", weight: 10 },
  { emoji: "🎈", name: "Balloon Pop", message: "Pop! Something nice inside!", rarity: "common", weight: 10 },
  { emoji: "🍪", name: "Fortune Cookie", message: "Good things are coming!", rarity: "common", weight: 10 },
  { emoji: "🧲", name: "Luck Magnet", message: "Attracting good vibes!", rarity: "common", weight: 10 },

  // UNLUCKY (20% chance)
  { emoji: "🐸", name: "Frog Curse", message: "Ribbit... try again!", rarity: "unlucky", weight: 5 },
  { emoji: "💨", name: "Poof!", message: "Your luck vanished!", rarity: "unlucky", weight: 5 },
  { emoji: "🌧️", name: "Rain Cloud", message: "A little rain on your parade", rarity: "unlucky", weight: 5 },
  { emoji: "🫠", name: "Melted Luck", message: "It slipped right through...", rarity: "unlucky", weight: 5 },
];

const RARITY_ORDER = { legendary: 5, epic: 4, rare: 3, common: 2, unlucky: 1 };
const RARITY_COLORS = {
  legendary: "#ffd700",
  epic: "#a855f7",
  rare: "#3b82f6",
  common: "#06d6a0",
  unlucky: "#ef4444",
};

// ===== STATE =====
let tapCount = 0;
let bestReward = null;
let streak = 0;
let lastRarity = null;
let history = [];

// ===== DOM =====
const tapBtn = document.getElementById("tapBtn");
const tapEmoji = document.getElementById("tapEmoji");
const rippleContainer = document.getElementById("rippleContainer");
const resultCard = document.getElementById("resultCard");
const resultEmoji = document.getElementById("resultEmoji");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const resultRarity = document.getElementById("resultRarity");
const tapCountEl = document.getElementById("tapCount");
const bestRewardEl = document.getElementById("bestReward");
const streakEl = document.getElementById("streak");
const historyList = document.getElementById("historyList");
const shareSection = document.getElementById("shareSection");
const shareBtn = document.getElementById("shareBtn");

// ===== WEIGHTED RANDOM =====
function getRandomReward() {
  const totalWeight = REWARDS.reduce((sum, r) => sum + r.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const reward of REWARDS) {
    rand -= reward.weight;
    if (rand <= 0) return reward;
  }
  return REWARDS[REWARDS.length - 1];
}

// ===== TAP HANDLER =====
let lastReward = null;

tapBtn.addEventListener("click", (e) => {
  // Ripple
  const rect = tapBtn.getBoundingClientRect();
  const ripple = document.createElement("div");
  ripple.className = "ripple";
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = e.clientX - rect.left - size / 2 + "px";
  ripple.style.top = e.clientY - rect.top - size / 2 + "px";
  rippleContainer.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());

  // Pulse animation
  tapBtn.classList.remove("tapping");
  void tapBtn.offsetWidth;
  tapBtn.classList.add("tapping");

  // Get reward
  const reward = getRandomReward();
  lastReward = reward;

  // Update stats
  tapCount++;
  tapCountEl.textContent = tapCount;

  // Streak
  if (lastRarity === reward.rarity && reward.rarity !== "unlucky") {
    streak++;
  } else {
    streak = reward.rarity !== "unlucky" ? 1 : 0;
  }
  lastRarity = reward.rarity;
  streakEl.textContent = streak > 0 ? streak + " 🔥" : "0";

  // Best reward
  if (!bestReward || RARITY_ORDER[reward.rarity] > RARITY_ORDER[bestReward.rarity]) {
    bestReward = reward;
    bestRewardEl.textContent = reward.emoji;
  }

  // Show result
  showResult(reward);

  // Add to history
  addToHistory(reward);

  // Show share
  shareSection.classList.remove("hidden");

  // Effects
  if (reward.rarity === "legendary") {
    spawnConfetti(40);
    screenFlash(RARITY_COLORS.legendary);
  } else if (reward.rarity === "epic") {
    spawnConfetti(20);
    screenFlash(RARITY_COLORS.epic);
  }

  // Change button emoji briefly
  tapEmoji.textContent = reward.emoji;
  setTimeout(() => {
    tapEmoji.textContent = "🍀";
  }, 800);
});

// ===== SHOW RESULT =====
function showResult(reward) {
  resultCard.className = "result-card";

  resultEmoji.textContent = reward.emoji;
  resultTitle.textContent = reward.name;
  resultMessage.textContent = reward.message;

  resultRarity.textContent = reward.rarity;
  resultRarity.className = "result-rarity rarity-" + reward.rarity;

  // Glow
  if (reward.rarity === "legendary") resultCard.classList.add("legendary-glow");
  else if (reward.rarity === "epic") resultCard.classList.add("epic-glow");
  else if (reward.rarity === "rare") resultCard.classList.add("rare-glow");
}

// ===== HISTORY =====
function addToHistory(reward) {
  history.unshift(reward);
  if (history.length > 20) history.pop();

  // Clear empty message
  const emptyMsg = historyList.querySelector(".empty-history");
  if (emptyMsg) emptyMsg.remove();

  const item = document.createElement("div");
  item.className = "history-item";
  item.innerHTML = `
    <span class="hi-emoji">${reward.emoji}</span>
    <div class="hi-info">
      <div class="hi-name">${reward.name}</div>
      <div class="hi-rarity" style="color:${RARITY_COLORS[reward.rarity]}">${reward.rarity}</div>
    </div>
  `;

  historyList.prepend(item);

  // Limit visible items
  while (historyList.children.length > 10) {
    historyList.removeChild(historyList.lastChild);
  }
}

// ===== CONFETTI =====
function spawnConfetti(count) {
  const colors = ["#ffd700", "#a855f7", "#3b82f6", "#06d6a0", "#ef4444", "#f97316", "#ec4899"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.top = -10 + "px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    piece.style.width = Math.random() * 8 + 6 + "px";
    piece.style.height = Math.random() * 8 + 6 + "px";
    piece.style.animationDuration = Math.random() * 1 + 1 + "s";
    piece.style.animationDelay = Math.random() * 0.3 + "s";
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

// ===== SCREEN FLASH =====
function screenFlash(color) {
  const flash = document.createElement("div");
  flash.className = "screen-flash";
  flash.style.background = `radial-gradient(circle, ${color}33, transparent 70%)`;
  document.body.appendChild(flash);
  flash.addEventListener("animationend", () => flash.remove());
}

// ===== SHARE =====
shareBtn.addEventListener("click", () => {
  if (!lastReward) return;

  const text = `🍀 LuckTap Result!\n\n${lastReward.emoji} ${lastReward.name} (${lastReward.rarity.toUpperCase()})\n"${lastReward.message}"\n\nTaps: ${tapCount} | Streak: ${streak} 🔥\n\nTry your luck too! 👉`;

  if (navigator.share) {
    navigator.share({ title: "LuckTap — My Result", text }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      shareBtn.textContent = "✅ Copied!";
      setTimeout(() => {
        shareBtn.textContent = "📤 Share Result";
      }, 2000);
    });
  }
});

// ===== PARTICLE BACKGROUND =====
(function initParticles() {
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  let particles = [];
  const PARTICLE_COUNT = 50;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 58, 237, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
})();
