// WHEN STARS STAND STILL — interactive cosmic experiment
// The model is an analogy for learning, not a scientific cosmology simulator.

const backgroundCanvas = document.getElementById("stars");
const backgroundContext = backgroundCanvas.getContext("2d");
const universeCanvas = document.getElementById("universe");
const universeContext = universeCanvas.getContext("2d");

const rateSlider = document.getElementById("rate");
const ageSlider = document.getElementById("age");
const rateOutput = document.getElementById("rateOut");
const ageOutput = document.getElementById("ageOut");
const statusText = document.getElementById("status");
const toggleButton = document.getElementById("toggle");

let backgroundStars = [];
let galaxies = [];
let expansionScale = 1;
let isPlaying = true;
let previousFrame = 0;
let animationFrame = null;

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

// Draw the quiet starfield behind the page.
function resizeBackground() {
  const pixelRatio = window.devicePixelRatio || 1;
  backgroundCanvas.width = window.innerWidth * pixelRatio;
  backgroundCanvas.height = window.innerHeight * pixelRatio;
  backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const amount = Math.max(70, Math.floor(window.innerWidth / 3));
  backgroundStars = Array.from({ length: amount }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: randomBetween(0.3, 1.4),
    opacity: randomBetween(0.18, 0.8),
    twinkle: randomBetween(0, Math.PI * 2)
  }));
}

function drawBackground(time = 0) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  backgroundContext.clearRect(0, 0, width, height);

  for (const star of backgroundStars) {
    const shimmer = 0.72 + 0.28 * Math.sin(time * 0.001 + star.twinkle);
    backgroundContext.globalAlpha = star.opacity * shimmer;
    backgroundContext.fillStyle = "#e4e0ff";
    backgroundContext.beginPath();
    backgroundContext.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    backgroundContext.fill();
  }

  backgroundContext.globalAlpha = 1;
  requestAnimationFrame(drawBackground);
}

// Keep the simulation canvas sharp on high-density screens.
function resizeUniverse() {
  const bounds = universeCanvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  universeCanvas.width = Math.max(1, Math.floor(bounds.width * pixelRatio));
  universeCanvas.height = Math.max(1, Math.floor(bounds.height * pixelRatio));
  universeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (galaxies.length === 0) scatterGalaxies();
  else drawUniverse();
}

function scatterGalaxies() {
  const width = universeCanvas.clientWidth;
  const height = universeCanvas.clientHeight;

  galaxies = Array.from({ length: 46 }, () => ({
    x: randomBetween(-0.43, 0.43) * width,
    y: randomBetween(-0.36, 0.36) * height,
    radius: randomBetween(1.1, 3.2),
    hue: randomBetween(190, 275)
  }));

  expansionScale = 1;
  ageSlider.value = 0;
  updateAgeLabel();
  drawUniverse();
}

function drawUniverse() {
  const width = universeCanvas.clientWidth;
  const height = universeCanvas.clientHeight;
  const centerX = width / 2;
  const centerY = height / 2;

  universeContext.clearRect(0, 0, width, height);

  const glow = universeContext.createRadialGradient(
    centerX, centerY, 0, centerX, centerY, Math.max(width, height) * 0.55
  );
  glow.addColorStop(0, "rgba(117, 94, 201, 0.18)");
  glow.addColorStop(1, "rgba(8, 11, 27, 0)");
  universeContext.fillStyle = glow;
  universeContext.fillRect(0, 0, width, height);

  // A faint ring gives the eye a sense of scale.
  universeContext.beginPath();
  universeContext.strokeStyle = "rgba(185, 168, 255, 0.18)";
  universeContext.lineWidth = 1;
  universeContext.arc(centerX, centerY, Math.min(width, height) * 0.39, 0, Math.PI * 2);
  universeContext.stroke();

  for (const galaxy of galaxies) {
    const x = centerX + galaxy.x * expansionScale;
    const y = centerY + galaxy.y * expansionScale;

    // Hide dots once they move outside the visible model.
    if (x < -15 || x > width + 15 || y < -15 || y > height + 15) continue;

    universeContext.beginPath();
    universeContext.fillStyle = `hsla(${galaxy.hue}, 90%, 80%, 0.95)`;
    universeContext.shadowBlur = 13;
    universeContext.shadowColor = `hsla(${galaxy.hue}, 90%, 70%, 0.8)`;
    universeContext.arc(x, y, galaxy.radius, 0, Math.PI * 2);
    universeContext.fill();
  }

  universeContext.shadowBlur = 0;
}

function updateAgeLabel() {
  ageOutput.textContent = `${ageSlider.value} billion years`;
}

function updateRateLabel() {
  rateOutput.textContent = `${Number(rateSlider.value).toFixed(1)}×`;
}

function describeUniverse() {
  const rate = Number(rateSlider.value);

  if (rate > 0) {
    statusText.textContent = "The cosmos is expanding. Galaxies drift apart as space stretches.";
  } else if (rate === 0) {
    statusText.textContent = "Expansion has paused in this model. Large-scale distances hold steady.";
  } else {
    statusText.textContent = "The model is contracting. Galaxies move closer together.";
  }
}

function updateScenarioButtons() {
  document.querySelectorAll(".scenario").forEach((button) => {
    const selectedRate = Number(button.dataset.rate);
    button.classList.toggle("active", Math.abs(selectedRate - Number(rateSlider.value)) < 0.06);
  });
}

function updateFromControls() {
  updateRateLabel();
  updateAgeLabel();
  updateScenarioButtons();
  describeUniverse();
}

function setRateAndRedraw(value) {
  rateSlider.value = value;
  expansionScale = Math.max(0.28, Math.min(2.6, 1 + Number(value) * Number(ageSlider.value) * 0.012));
  updateFromControls();
  drawUniverse();
}

rateSlider.addEventListener("input", () => {
  setRateAndRedraw(rateSlider.value);
});

ageSlider.addEventListener("input", () => {
  updateAgeLabel();
  expansionScale = Math.max(
    0.28,
    Math.min(2.6, 1 + Number(rateSlider.value) * Number(ageSlider.value) * 0.012)
  );
  drawUniverse();
});

document.querySelectorAll(".scenario").forEach((button) => {
  button.addEventListener("click", () => setRateAndRedraw(button.dataset.rate));
});

toggleButton.addEventListener("click", () => {
  isPlaying = !isPlaying;
  toggleButton.textContent = isPlaying ? "Ⅱ Pause motion" : "▶ Resume motion";
});

document.getElementById("reset").addEventListener("click", () => {
  rateSlider.value = 1;
  ageSlider.value = 0;
  expansionScale = 1;
  updateFromControls();
  drawUniverse();
});

document.getElementById("random").addEventListener("click", scatterGalaxies);

function animateUniverse(time) {
  if (isPlaying && previousFrame) {
    const elapsed = Math.min((time - previousFrame) / 1000, 0.05);
    const rate = Number(rateSlider.value);
    expansionScale += rate * elapsed * 0.035;
    expansionScale = Math.max(0.28, Math.min(2.6, expansionScale));
    drawUniverse();
  }

  previousFrame = time;
  animationFrame = requestAnimationFrame(animateUniverse);
}

window.addEventListener("resize", () => {
  resizeBackground();
  resizeUniverse();
});

document.addEventListener("visibilitychange", () => {
  // Avoid a large animation jump when returning to this tab.
  previousFrame = 0;
});

resizeBackground();
resizeUniverse();
updateFromControls();
requestAnimationFrame(drawBackground);
animationFrame = requestAnimationFrame(animateUniverse);