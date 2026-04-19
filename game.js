class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.gridSize = 20;
        this.tileCount = 0; // Calculated on resize

        this.snake = [];
        this.food = { x: 5, y: 5 };
        this.dx = 1;
        this.dy = 0;
        this.nextDx = 1;
        this.nextDy = 0;

        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('neon-snake-highscore')) || 0;

        this.isGameOver = false;
        this.isPaused = true;
        this.gameInterval = null;
        this.speed = 120; // ms

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.updateHUD();
        this.resetGame();
    }

    resize() {
        const wrapper = this.canvas.parentElement;
        const size = Math.min(wrapper.clientWidth, wrapper.clientHeight) - 20;
        this.canvas.width = size;
        this.canvas.height = size;
        this.tileCount = Math.floor(size / this.gridSize);
    }

    resetGame() {
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        this.dx = 1;
        this.dy = 0;
        this.nextDx = 1;
        this.nextDy = 0;
        this.score = 0;
        this.isGameOver = false;
        this.isPaused = true;
        this.speed = 120;
        this.updateHUD();
        this.spawnFood();
    }

    start() {
        if (!this.isPaused) return;
        this.isPaused = false;
        if (this.gameInterval) clearInterval(this.gameInterval);
        this.gameInterval = setInterval(() => this.loop(), this.speed);
    }

    stop() {
        this.isPaused = true;
        clearInterval(this.gameInterval);
    }

    spawnFood() {
        while (true) {
            const newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };

            // Check if food spawned on snake
            const onSnake = this.snake.some(part => part.x === newFood.x && part.y === newFood.y);
            if (!onSnake) {
                this.food = newFood;
                break;
            }
        }
    }

    setDirection(dx, dy) {
        // Prevent 180 degree turns
        if (dx === -this.dx && dy === -this.dy) return;
        this.nextDx = dx;
        this.nextDy = dy;
    }

    loop() {
        if (this.isPaused || this.isGameOver) return;

        this.dx = this.nextDx;
        this.dy = this.nextDy;

        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };

        // Wall collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }

        // Self collision
        if (this.snake.some(part => part.x === head.x && part.y === head.y)) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        // Food collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('neon-snake-highscore', this.highScore);
            }
            this.updateHUD();
            this.spawnFood();

            // Increase speed slightly
            if (this.speed > 60) {
                this.stop();
                this.speed -= 2;
                this.start();
            }
        } else {
            this.snake.pop();
        }

        this.draw();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Food
        this.drawTile(this.food.x, this.food.y, '#ff00c8', true);

        // Draw Snake
        this.snake.forEach((part, index) => {
            const color = index === 0 ? '#00f2ff' : 'rgba(0, 242, 255, 0.6)';
            this.drawTile(part.x, part.y, color, index === 0);
        });
    }

    drawTile(x, y, color, isSpecial = false) {
        const padding = 2;
        const size = this.gridSize - padding * 2;
        const px = x * this.gridSize + padding;
        const py = y * this.gridSize + padding;

        this.ctx.shadowBlur = isSpecial ? 15 : 5;
        this.ctx.shadowColor = color;
        this.ctx.fillStyle = color;

        // Rounded corners for snake/food
        this.roundRect(px, py, size, size, 4);
        this.ctx.fill();

        this.ctx.shadowBlur = 0;
    }

    roundRect(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x + r, y);
        this.ctx.arcTo(x + w, y, x + w, y + h, r);
        this.ctx.arcTo(x + w, y + h, x, y + h, r);
        this.ctx.arcTo(x, y + h, x, y, r);
        this.ctx.arcTo(x, y, x + w, y, r);
        this.ctx.closePath();
    }

    updateHUD() {
        document.getElementById('current-score').textContent = this.score.toString().padStart(3, '0');
        document.getElementById('high-score').textContent = this.highScore.toString().padStart(3, '0');
    }

    async gameOver() {
        this.isGameOver = true;
        this.stop();
        document.getElementById('final-score-val').textContent = this.score;
        document.getElementById('game-over-screen').classList.add('active');

        // Save score to backend if logged in
        if (typeof api !== 'undefined' && api.getToken()) {
            try {
                await api.saveScore(this.score);
                console.log('Score saved to database');
            } catch (err) {
                console.error('Failed to save score:', err);
            }
        }
    }
}

// UI Controllers
const game = new SnakeGame();
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-button');
const restartBtn = document.getElementById('restart-button');

startBtn.addEventListener('click', () => {
    if (typeof api !== 'undefined' && !api.getUser()) {
        document.getElementById('auth-modal').classList.add('active');
        return;
    }
    startScreen.classList.remove('active');
    game.resetGame();
    game.start();
});

restartBtn.addEventListener('click', () => {
    gameOverScreen.classList.remove('active');
    game.resetGame();
    game.start();
});
