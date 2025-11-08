
document.addEventListener('DOMContentLoaded', () => {
    // Button references
    const newGameBtn = document.getElementById('new-game-btn');
    const loadGameBtn = document.getElementById('load-game-btn');
    const statsBtn = document.getElementById('stats-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const statusMessage = document.getElementById('status-message');


    
  

    if (!sessionStorage.getItem("playerId")){
        window.location.href = "login.html";
    }


    function showStatus(message, isError = false) {
        statusMessage.textContent = message;
        statusMessage.className = isError ? 'status-message error' : 'status-message';
        statusMessage.style.display = 'block';
    }

    function clearStatus() {
        statusMessage.style.display = 'none';
    }

    // New Game Handler
    newGameBtn.addEventListener('click', async () => {
        try {
            newGameBtn.disabled = true;
            clearStatus();
            showStatus('Creating new game...');

            await createGame(); 
            window.location.href = 'cellBlock.html';
        } catch (error) {
            console.error('Game creation failed:', error);
            showStatus('Failed to create new game. Please try again.', true);
        } finally {
            newGameBtn.disabled = false;
        }
    });

    // Load Game Handler
    loadGameBtn.addEventListener('click', async () => {
        try {
            loadGameBtn.disabled = true;
            clearStatus();
            showStatus('Loading game...');

            await loadGame(); 
        } catch (error) {
            console.error('Game load failed:', error);
            showStatus('Failed to load game. Please try again.', true);
        } finally {
            loadGameBtn.disabled = false;
        }
    });

    // Other button handlers
    statsBtn.addEventListener('click', () => {
        window.location.href = 'stats.html';
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.clear();
        window.location.href = 'login.html';
    });
});
