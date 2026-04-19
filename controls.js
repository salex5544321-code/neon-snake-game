// Keyboard controls
window.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            game.setDirection(0, -1);
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            game.setDirection(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            game.setDirection(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            game.setDirection(1, 0);
            break;
    }
});

// Touch controls for mobile
let touchStartX = 0;
let touchStartY = 0;

window.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

window.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;

    handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
}, { passive: true });

function handleSwipe(startX, startY, endX, endY) {
    const diffX = endX - startX;
    const diffY = endY - startY;

    // Threshold to prevent accidental swipes
    if (Math.abs(diffX) < 30 && Math.abs(diffY) < 30) return;

    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal swipe
        if (diffX > 0) {
            game.setDirection(1, 0); // Right
        } else {
            game.setDirection(-1, 0); // Left
        }
    } else {
        // Vertical swipe
        if (diffY > 0) {
            game.setDirection(0, 1); // Down
        } else {
            game.setDirection(0, -1); // Up
        }
    }
}
