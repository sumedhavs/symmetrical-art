
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let width = canvas.width;
let height = canvas.height;
let centerX = width / 2;
let centerY = height / 2;
let drawing = false;
let shapes = [];
let intervalId;
let sliceCount = 6;
let patternStyle = "floral";

document.getElementById("sliceCount").addEventListener("change", (e) => {
  sliceCount = parseInt(e.target.value);
});

document.getElementById("patternStyle").addEventListener("change", (e) => {
  patternStyle = e.target.value;
});

function resetCanvas() {
  ctx.clearRect(0, 0, width, height);
  shapes = [];
  clearInterval(intervalId);
}

function resumeDrawing() {
  if (!drawing) {
    drawing = true;
    intervalId = setInterval(drawShape, 2000);
  }
}

function startDrawing() {
  resetCanvas();
  resumeDrawing();
}

function drawShape() {
  if (!drawing) return;

  const shape = generateShape();
  shapes.push(shape);
  animateShape(shape);
}

function generateShape() {
  const angle = Math.random() * 2 * Math.PI;
  const radius = Math.random() * (width / 2 - 50) + 20;
  const x = centerX + radius * Math.cos(angle);
  const y = centerY + radius * Math.sin(angle);
  const size = Math.random() * 30 + 10;
  const color = `hsl(${Math.floor(Math.random() * 360)}, 100%, 60%)`;

  let type = "line";
  if (patternStyle === "floral") {
    type = Math.random() > 0.5 ? "curve" : "circle";
  } else if (patternStyle === "geometric") {
    type = "line";
  } else if (patternStyle === "mandala") {
    type = Math.random() > 0.5 ? "curve" : "leaf";
  }

  return { x, y, size, color, type };
}

function animateShape(shape) {
  const duration = 1000;
  const startTime = performance.now();

  function drawFrame(timestamp) {
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);

    ctx.strokeStyle = shape.color;
    ctx.lineWidth = 2;

    for (let i = 0; i < sliceCount; i++) {
      const angle = (2 * Math.PI * i) / sliceCount;
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);
      ctx.translate(-centerX, -centerY);

      ctx.beginPath();
      if (shape.type === "line") {
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + (shape.x - centerX) * progress, centerY + (shape.y - centerY) * progress);
      } else if (shape.type === "curve") {
        const cp1x = centerX + (shape.x - centerX) * 0.5;
        const cp1y = centerY + (shape.y - centerY) * 0.5 - 20;
        ctx.moveTo(centerX, centerY);
        ctx.quadraticCurveTo(cp1x, cp1y, centerX + (shape.x - centerX) * progress, centerY + (shape.y - centerY) * progress);
      } else if (shape.type === "circle") {
        ctx.arc(shape.x, shape.y, shape.size * progress, 0, 2 * Math.PI);
      } else if (shape.type === "leaf") {
        ctx.moveTo(centerX, centerY);
        ctx.quadraticCurveTo(
          centerX + (shape.x - centerX) * 0.5,
          centerY + (shape.y - centerY) * 1.2,
          centerX + (shape.x - centerX) * progress,
          centerY + (shape.y - centerY) * progress
        );
      }
      ctx.stroke();
      ctx.restore();
    }

    if (progress < 1) {
      requestAnimationFrame(drawFrame);
    }
  }

  requestAnimationFrame(drawFrame);
}
