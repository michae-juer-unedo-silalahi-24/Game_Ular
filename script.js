const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('bestScore');
const gameOverElement = document.getElementById('gameover');

const gridSize = 20;
const gridWidth = canvas.width / gridSize;
const gridHeight = canvas.height / gridSize;

let snake = [{ x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) }];
let food = { x: 5, y: 5 };
let direction = 'right';
let score = 0;
let gameRunning = true;

// Ambil best score dari localStorage
let bestScore = localStorage.getItem('bestScore') || 0;
bestScoreElement.textContent = bestScore;

// 🎵 Efek Suara
const eatSound = new Audio("sound/makan2.mp3");
const bgMusic = new Audio("sound/musik.mp3");
const deathSound = new Audio("sound/death.mp3");

bgMusic.loop = true;
bgMusic.volume = 0.7;
deathSound.volume = 0.9;

function startMusic() {
  if (bgMusic.paused) {
    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {}); // biar autoplay tidak error di browser
  }
}

function draw() {
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Gambar ular
  ctx.fillStyle = 'green';
  snake.forEach(segment => {
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
  });

  // Gambar makanan
  ctx.fillStyle = 'red';
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
}

function update() {
  if (!gameRunning) return;

  const head = { ...snake[0] };

  if (direction === 'up') head.y--;
  if (direction === 'down') head.y++;
  if (direction === 'left') head.x--;
  if (direction === 'right') head.x++;

  // Tabrakan dinding
  if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
    endGame();
    return;
  }

  // Tabrakan badan sendiri
  for (let segment of snake) {
    if (segment.x === head.x && segment.y === head.y) {
      endGame();
      return;
    }
  }

  snake.unshift(head);

  // Jika makan
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreElement.textContent = score;
    eatSound.currentTime = 0;
    eatSound.play();

    // Update best score
    if (score > bestScore) {
      bestScore = score;
      bestScoreElement.textContent = bestScore;
      localStorage.setItem('bestScore', bestScore);
    }

    generateFood();
  } else {
    snake.pop();
  }
}

function generateFood() {
  food = {
    x: Math.floor(Math.random() * gridWidth),
    y: Math.floor(Math.random() * gridHeight),
  };
}

function endGame() {
  gameRunning = false;
  gameOverElement.style.display = 'block';

  // 🎵 Hentikan musik latar
  bgMusic.pause();
  bgMusic.currentTime = 0;

  // 💀 Putar efek mati singkat
  deathSound.currentTime = 0;
  deathSound.play();
}

function restartgame() {
  snake = [{ x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) }];
  direction = 'right';
  score = 0;
  scoreElement.textContent = score;
  gameRunning = true;
  gameOverElement.style.display = 'none';
  generateFood();

  // 🎵 Hentikan semua suara lalu mulai musik latar lagi
  deathSound.pause();
  deathSound.currentTime = 0;
  bgMusic.currentTime = 0;
  bgMusic.play();
}

function gameLoop() {
  update();
  draw();
}

document.addEventListener('keydown', (e) => {
  startMusic(); // 🎶 musik mulai saat pertama kali tombol ditekan

  if (e.key === 'ArrowUp' && direction !== 'down') direction = 'up';
  if (e.key === 'ArrowDown' && direction !== 'up') direction = 'down';
  if (e.key === 'ArrowLeft' && direction !== 'right') direction = 'left';
  if (e.key === 'ArrowRight' && direction !== 'left') direction = 'right';
});

setInterval(gameLoop, 150);
