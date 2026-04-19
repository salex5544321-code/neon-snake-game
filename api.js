const API_URL = 'http://localhost:5000/api';

const api = {
    async register(username, password) {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        return await res.json();
    },

    async login(username, password) {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (data.token) {
            localStorage.setItem('neon-snake-token', data.token);
            localStorage.setItem('neon-snake-user', data.username);
        }
        return data;
    },

    logout() {
        localStorage.removeItem('neon-snake-token');
        localStorage.removeItem('neon-snake-user');
    },

    getToken() {
        return localStorage.getItem('neon-snake-token');
    },

    getUser() {
        return localStorage.getItem('neon-snake-user');
    },

    async saveScore(score) {
        const token = this.getToken();
        if (!token) return;

        const res = await fetch(`${API_URL}/scores/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({ score })
        });
        return await res.json();
    },

    async getLeaderboard() {
        const res = await fetch(`${API_URL}/scores/leaderboard`);
        return await res.json();
    }
};

// UI Interactions for Auth
const authBtn = document.getElementById('auth-btn');
const authModal = document.getElementById('auth-modal');
const authSubmit = document.getElementById('auth-submit');
const authToggle = document.getElementById('auth-toggle');
const authTitle = document.getElementById('auth-title');
const authUsernameInput = document.getElementById('auth-username');
const authPasswordInput = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const usernameDisplay = document.getElementById('username-display');

let isLoginMode = true;

function updateUI() {
    const user = api.getUser();
    const startBtn = document.getElementById('start-button');
    if (user) {
        authBtn.textContent = 'LOGOUT';
        usernameDisplay.textContent = user;
        usernameDisplay.classList.remove('hidden');
        if (startBtn) startBtn.textContent = 'START GAME';
    } else {
        authBtn.textContent = 'LOGIN';
        usernameDisplay.classList.add('hidden');
        if (startBtn) startBtn.textContent = 'LOGIN TO PLAY';
    }
}

authBtn.addEventListener('click', () => {
    if (api.getUser()) {
        api.logout();
        updateUI();
    } else {
        authModal.classList.add('active');
    }
});

authToggle.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    authTitle.textContent = isLoginMode ? 'Login' : 'Register';
    authToggle.querySelector('span').textContent = isLoginMode ? 'Register' : 'Login';
    authError.classList.add('hidden');
});

authSubmit.addEventListener('click', async () => {
    const username = authUsernameInput.value;
    const password = authPasswordInput.value;

    if (!username || !password) {
        authError.textContent = 'Username and password required';
        authError.classList.remove('hidden');
        return;
    }

    try {
        let result;
        if (isLoginMode) {
            result = await api.login(username, password);
            if (result.token) {
                authModal.classList.remove('active');
                updateUI();
            } else {
                throw new Error(result.message || 'Login failed');
            }
        } else {
            result = await api.register(username, password);
            if (result.message.includes('successfully')) {
                isLoginMode = true;
                authTitle.textContent = 'Login';
                authToggle.querySelector('span').textContent = 'Register';
                authError.textContent = 'Registration successful! Please login.';
                authError.classList.remove('hidden');
                authError.classList.remove('text-danger');
            } else {
                throw new Error(result.message || 'Registration failed');
            }
        }
    } catch (err) {
        authError.textContent = err.message;
        authError.classList.add('text-danger');
        authError.classList.remove('hidden');
    }
});

// Leaderboard Logic
const viewLeaderboardBtn = document.getElementById('view-leaderboard');
const leaderboardOverlay = document.getElementById('leaderboard-overlay');
const leaderboardList = document.getElementById('leaderboard-list');

viewLeaderboardBtn.addEventListener('click', async () => {
    leaderboardOverlay.classList.add('active');
    leaderboardList.innerHTML = '<p>Loading scores...</p>';

    try {
        const scores = await api.getLeaderboard();
        leaderboardList.innerHTML = '';

        if (scores.length === 0) {
            leaderboardList.innerHTML = '<p>No scores yet. Be the first!</p>';
            return;
        }

        scores.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'leaderboard-item';
            div.innerHTML = `
                <span class="player-name">${index + 1}. ${item.username}</span>
                <span class="player-score">${item.high_score}</span>
            `;
            leaderboardList.appendChild(div);
        });
    } catch (err) {
        leaderboardList.innerHTML = '<p class="text-danger">Failed to load leaderboard</p>';
    }
});

updateUI();
