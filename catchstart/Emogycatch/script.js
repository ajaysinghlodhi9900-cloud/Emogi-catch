const gameArea = document.getElementById("gameArea");
const basket = document.getElementById("basket");

const scoreText = document.getElementById("score");
const bestText = document.getElementById("best");
const livesText = document.getElementById("lives");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const gameOverScreen = document.getElementById("gameOver");
const finalScoreText = document.getElementById("finalScore");


let score =0;
let lives =5;
let basketPosition =50;
let gameRunning =false;
let emojis = [];
let animationId;
let spawnInterval;

let bestScore = Number(localStorage.getItem("emojiBest")) || 0;
bestText.textContent = bestScore;

const emojiList = ["⭐", "💎", "🍎", "🍕", "🎁", "❤️"];
document.addEventListener("keydown", (event) => {
    if (!gameRunning) return;

    if (event.key === "ArrowLeft") {
        basketPosition -= 5;
    }

    if (event.key === "ArrowRight") {
        basketPosition += 5;
    }

    basketPosition = Math.max(5, Math.min(95, basketPosition));

    basket.style.left = basketPosition + "%";
});

// 4. Create falling emojis
function createEmoji() {
    if (!gameRunning) return;

    const emoji = document.createElement("div");

    emoji.classList.add("falling-emoji");
    emoji.textContent = emojiList[
        Math.floor(Math.random() * emojiList.length)
    ];

    const x = Math.random() * 90 + 5;

    emoji.style.position = "absolute";
    emoji.style.left = x + "%";
    emoji.style.top = "0px";
    emoji.style.fontSize = "30px";

    gameArea.appendChild(emoji);

    emojis.push({
        element: emoji,
        x: x,
        y: 0,
        speed: Math.random() * 1 + 1
    });
}

// 5. Game animation and collision detection
function gameLoop() {
    if (!gameRunning) return;

    const basketRect = basket.getBoundingClientRect();

    emojis.forEach((emoji, index) => {
        emoji.y += emoji.speed;
        emoji.element.style.top = emoji.y + "px";

        const emojiRect = emoji.element.getBoundingClientRect();

        // Check collision
        const caught =
            emojiRect.bottom >= basketRect.top &&
            emojiRect.left < basketRect.right &&
            emojiRect.right > basketRect.left &&
            emojiRect.top < basketRect.bottom;

        if (caught) {
            score++;
            scoreText.textContent = score;

            emoji.element.remove();
            emojis.splice(index, 1);

            return;
        }

        // Check if emoji missed the basket
        if (emoji.y > gameArea.clientHeight) {
            lives--;
            livesText.textContent = lives;

            emoji.element.remove();
            emojis.splice(index, 1);

            if (lives <= 0) {
                endGame();
            }
        }
    });

    animationId = requestAnimationFrame(gameLoop);
}

// 6. Start game
function startGame() {
    if (gameRunning) return;

    score = 0;
    lives = 5;
    basketPosition = 50;

    scoreText.textContent = score;
    livesText.textContent = lives;

    basket.style.left = "50%";

    emojis.forEach(emoji => emoji.element.remove());
    emojis = [];

    gameOverScreen.style.display = "none";
    startBtn.style.display = "none";

    gameRunning = true;

    spawnInterval = setInterval(createEmoji, 1000);

    gameLoop();
}

// 7. Game over
function endGame() {
    gameRunning = false;

    cancelAnimationFrame(animationId);
    clearInterval(spawnInterval);

    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem("emojiBest", bestScore);
        bestText.textContent = bestScore;
    }

    finalScoreText.textContent = score;
    gameOverScreen.style.display = "flex";
}

// 8. Restart game
function restartGame() {
    startGame();
}

// Button events
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);