/* ============================================================
   CONFIG — change things here
   ============================================================ */

// The result of each spin is decided by spin.php on the server.
// (To use an n8n webhook instead, put its Production URL here.)
const SPIN_ENDPOINT = "spin.php";

// How long a spin takes (ms) and how many full turns it makes.
const SPIN_DURATION = 5500;
const MIN_TURNS = 5;
const MAX_TURNS = 7;

// The slices, in order around the wheel.
// 50 appears twice so the wheel looks natural.
const SEGMENTS = [
  { value: 50,   color: "#ffc93c", text: "#2a1760" },
  { value: 500,  color: "#7a4dff", text: "#ffffff" },
  { value: 100,  color: "#1fc8b5", text: "#053b35" },
  { value: 1000, color: "#ff5c8a", text: "#ffffff" },
  { value: 200,  color: "#ff9a3c", text: "#3a1a00" },
  { value: 50,   color: "#ffc93c", text: "#2a1760" },
  { value: 500,  color: "#7a4dff", text: "#ffffff" },
  { value: 100,  color: "#1fc8b5", text: "#053b35" },
  { value: 1000, color: "#ff5c8a", text: "#ffffff" },
  { value: 200,  color: "#ff9a3c", text: "#3a1a00" },
];

/* ============================================================
   Drawing the wheel
   ============================================================ */

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spin");
const dialog = document.getElementById("result");
const amountEl = document.getElementById("result-amount");
const againBtn = document.getElementById("again");
const confettiEl = document.getElementById("confetti");

const SIZE = canvas.width;
const CENTER = SIZE / 2;
const RADIUS = CENTER - 6;
const ARC = (Math.PI * 2) / SEGMENTS.length;

function drawWheel() {
  ctx.clearRect(0, 0, SIZE, SIZE);

  SEGMENTS.forEach((seg, i) => {
    // Slice 0 starts at the top (12 o'clock) and goes clockwise.
    const start = i * ARC - Math.PI / 2;
    const end = start + ARC;

    ctx.beginPath();
    ctx.moveTo(CENTER, CENTER);
    ctx.arc(CENTER, CENTER, RADIUS - 28, start, end);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#fff8e7";
    ctx.stroke();

    // Label
    ctx.save();
    ctx.translate(CENTER, CENTER);
    ctx.rotate(start + ARC / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = seg.text;
    ctx.font = "700 54px Fredoka, 'Trebuchet MS', sans-serif";
    ctx.fillText("₱" + seg.value, RADIUS - 70, 0);
    ctx.restore();
  });

  // Outer rim
  ctx.beginPath();
  ctx.arc(CENTER, CENTER, RADIUS - 14, 0, Math.PI * 2);
  ctx.lineWidth = 28;
  ctx.strokeStyle = "#1a0d40";
  ctx.stroke();

  // Rim bulbs
  const bulbs = SEGMENTS.length * 2;
  for (let i = 0; i < bulbs; i++) {
    const a = (i / bulbs) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(
      CENTER + Math.cos(a) * (RADIUS - 14),
      CENTER + Math.sin(a) * (RADIUS - 14),
      6, 0, Math.PI * 2
    );
    ctx.fillStyle = i % 2 === 0 ? "#ffc93c" : "#fff8e7";
    ctx.fill();
  }
}

/* ============================================================
   Spinning
   ============================================================ */

let rotation = 0; // total degrees turned so far
let spinning = false;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function pickSegmentIndex(value) {
  const matches = SEGMENTS.map((_, i) => i).filter((i) => SEGMENTS[i].value === value);
  return matches[Math.floor(Math.random() * matches.length)];
}

async function fetchResult() {
  const res = await fetch(SPIN_ENDPOINT, { method: "POST" });
  if (!res.ok) throw new Error("Server error");
  const data = await res.json();
  return data.value;
}

async function spin() {
  if (spinning) return;
  spinning = true;
  spinBtn.disabled = true;

  let index;
  try {
    index = pickSegmentIndex(await fetchResult());
  } catch (err) {
    spinning = false;
    spinBtn.disabled = false;
    alert("Can't reach the wheel. Please try again.");
    return;
  }

  // Land somewhere inside the slice, not always dead centre.
  const sliceDeg = 360 / SEGMENTS.length;
  const jitter = (Math.random() - 0.5) * sliceDeg * 0.6;
  const sliceCenterDeg = index * sliceDeg + sliceDeg / 2;

  // The pointer is at the top, so we need this slice to end up at 0 degrees.
  const targetMod = (360 - ((sliceCenterDeg + jitter) % 360)) % 360;
  const currentMod = ((rotation % 360) + 360) % 360;
  const delta = (targetMod - currentMod + 360) % 360;

  const turns = MIN_TURNS + Math.floor(Math.random() * (MAX_TURNS - MIN_TURNS + 1));
  rotation += turns * 360 + delta;

  const duration = reducedMotion ? 800 : SPIN_DURATION;
  canvas.style.transition = `transform ${duration}ms cubic-bezier(0.12, 0.6, 0.08, 1)`;
  canvas.style.transform = `rotate(${rotation}deg)`;

  setTimeout(() => finish(SEGMENTS[index].value), duration + 100);
}

function finish(value) {
  spinning = false;
  spinBtn.disabled = false;
  amountEl.textContent = "₱" + value;
  dialog.showModal();
  if (!reducedMotion) launchConfetti();
}

/* ============================================================
   Confetti
   ============================================================ */

function launchConfetti() {
  const colors = ["#ffc93c", "#ff5c8a", "#1fc8b5", "#7a4dff", "#ff9a3c", "#fff8e7"];
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement("span");
    bit.className = "bit";
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = colors[Math.floor(Math.random() * colors.length)];
    bit.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    bit.style.animationDelay = Math.random() * 0.6 + "s";
    confettiEl.appendChild(bit);
  }
  setTimeout(() => (confettiEl.innerHTML = ""), 5500);
}

/* ============================================================
   Events
   ============================================================ */

spinBtn.addEventListener("click", spin);
canvas.addEventListener("click", spin);
againBtn.addEventListener("click", () => dialog.close());

// Wait for the font so the wheel labels use it, then draw.
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(drawWheel);
drawWheel();
