// Game Configuration
const BOARD_SIZE = 10;
const TOTAL_CELLS = 100;
const SNAKES = {
    16: 6,
    47: 26,
    49: 11,
    56: 53,
    62: 19,
    64: 60,
    87: 24,
    93: 73,
    95: 75,
    98: 78
};
const LADDERS = {
    1: 38,
    4: 14,
    9: 31,
    21: 42,
    28: 84,
    36: 44,
    51: 67,
    71: 91,
    80: 100
};

// Game State
let players = [];
let currentPlayerIndex = 0;
let isRolling = false;

// DOM Elements
const boardEl = document.getElementById('board');
const canvasEl = document.getElementById('lines-canvas');
const ctx = canvasEl.getContext('2d');
const diceEl = document.getElementById('dice');
const rollBtn = document.getElementById('roll-btn');
const messageLog = document.getElementById('message-log');
const currentPlayerNameEl = document.getElementById('current-player-name');

// Audio
const sounds = {
    roll: document.getElementById('sound-roll'),
    move: document.getElementById('sound-move'),
    ladder: document.getElementById('sound-ladder'),
    snake: document.getElementById('sound-snake'),
    win: document.getElementById('sound-win')
};

function playSound(name) {
    if (sounds[name]) {
        sounds[name].currentTime = 0;
        sounds[name].play().catch(e => console.log("Audio play failed:", e));
    }
}

// Initialization
function initBoard() {
    boardEl.innerHTML = '';
    // Create cells 100 down to 1
    // Layout is boustrophedon (snake-like)
    // Row 10 (top): 100 <- 91
    // Row 9: 81 -> 90
    // ...
    // Row 1 (bottom): 1 -> 10

    // However, CSS Grid populates top-left to bottom-right.
    // Row 1 in grid is actually game row 10 (cells 91-100 or 100-91).

    // Let's iterate rows from top (9) to bottom (0)
    for (let row = 9; row >= 0; row--) {
        const isEvenRow = (row % 2 === 0); // 0, 2, 4... (game rows 1, 3, 5...) - Bottom is row 0
        // Wait, loop `row` from 9 down to 0 corresponds to visual top to bottom.
        // Game row 10 (top) is index 9.

        // Correct logic:
        // Visual Row 0 (Top): Game Row 10 (91-100). If row index 9 is "odd" or "even"?
        // Let's use standard coordinates: (x,y) from 0 to 9.
        // Cell number calculation:
        // If row is even (0, 2, ... from bottom), it goes Left->Right.
        // If row is odd (1, 3, ... from bottom), it goes Right->Left.

        // But we are rendering divs in order.
        // We need 100 divs.

        let rowCells = [];
        for (let col = 0; col < 10; col++) {
             // Calculate cell number based on visual position
             // We are filling visual rows from top to bottom.
             // Visual Row 0 is Game Row 10 (Val 91-100).
             // Visual Row 9 is Game Row 1 (Val 1-10).

             let gameRow = 9 - row; // 0 for top visual row? No.
             // Let's iterate visual rows 0 to 9.
        }
    }

    // Easier way: Create 100 divs and use Flex/Grid order or just calculate number.
    // Let's stick to generating in order 100..1 (top-left to bottom-right?)
    // No, standard board is 1 at bottom-left.
    // So visual top-left is 100. Visual top-right is 91. (Right to Left)
    // Visual row 2 (index 1): 81 -> 90 (Left to Right).

    // Let's loop visual rows 0 to 9.
    for (let r = 0; r < 10; r++) {
        let start, end, dir;
        // Top row is r=0. Game Row 10.
        // Game Rows: 1..10.
        // Game Row = 10 - r.
        let gameRow = 10 - r;

        if (gameRow % 2 === 0) {
            // Even Game Row (10, 8, 6...): Decreasing (100->91, 80->71...)
            // Actually, if 100 is top-left, then 100, 99, 98...
            // Standard: 100 is usually top-left.
            // Let's check:
            // Row 1 (Bottom): 1 (Left) -> 10 (Right).
            // Row 2: 11 (Right) -> 20 (Left).
            // ...
            // Row 10: 91 (Right) -> 100 (Left).
            // So Top-Left is 100. Top-Right is 91.

            // Wait, if Row 2 is R->L (11...20), then 20 is Left, 11 is Right.
            // Let's trace:
            // 1 (BL) -> 10 (BR)
            // 11 (BR) -> 20 (BL)
            // 21 (BL) -> 30 (BR)
            // ...
            // 91 (BL) -> 100 (BR) if Row 10 is Left->Right.
            // 10 is Even. So Even rows are Right->Left?
            // Row 1 (Odd): L->R
            // Row 2 (Even): R->L
            // Row 10 (Even): R->L
            // So 100 is at BL? No.

            // Row 10 (Top): 100 (Left) <- 91 (Right).
            // Row 9: 81 (Right) -> 90 (Left)? No.

            // Let's assume standard Boustrophedon starting at Bottom-Left = 1.
            // Row 1 (y=0): 1..10 (L->R)
            // Row 2 (y=1): 20..11 (L<-R) -> So 20 is Left, 11 is Right.
            // Row 10 (y=9): 100..91 (L<-R) -> So 100 is Left, 91 is Right.

            // So Visual Row 0 (Top) is Row 10.
            // It runs 100 down to 91 (Left to Right visually).
            // Wait, if 100 is Left, and 91 is Right.
            // Then 100, 99, 98...
            // So for r=0 (Top): Numbers are 100, 99, ... 91.

            start = gameRow * 10;
            end = start - 9;
            dir = -1;
        } else {
            // Odd Game Row (9, 7...): Increasing (81->90).
            // Row 9: 81 (Left) -> 90 (Right).
            // So for r=1 (Visual row 2): 81, 82... 90.
            start = (gameRow - 1) * 10 + 1;
            end = start + 9;
            dir = 1;
        }

        for (let c = 0; c < 10; c++) {
            const cellVal = start + (c * dir);
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${cellVal}`;
            cell.innerText = cellVal;
            boardEl.appendChild(cell);
        }
    }
}

function drawLines() {
    // Resize canvas to match board
    canvasEl.width = boardEl.clientWidth;
    canvasEl.height = boardEl.clientHeight;

    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    // Draw Snakes (Red)
    for (const [head, tail] of Object.entries(SNAKES)) {
        drawConnection(parseInt(head), tail, '#e53935', 'snake');
    }

    // Draw Ladders (Green)
    for (const [bottom, top] of Object.entries(LADDERS)) {
        drawConnection(bottom, top, '#43a047', 'ladder');
    }
}

function getCellCenter(num) {
    const cell = document.getElementById(`cell-${num}`);
    if (!cell) return { x: 0, y: 0 };

    const rect = cell.getBoundingClientRect();
    const boardRect = boardEl.getBoundingClientRect();

    return {
        x: rect.left - boardRect.left + rect.width / 2,
        y: rect.top - boardRect.top + rect.height / 2
    };
}

function drawConnection(from, to, color, type) {
    const start = getCellCenter(from);
    const end = getCellCenter(to);

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.lineWidth = 5;
    ctx.strokeStyle = color;
    ctx.stroke();

    // Draw head/tail markers
    ctx.beginPath();
    ctx.arc(start.x, start.y, 8, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(end.x, end.y, 4, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
}

function startGame(numPlayers) {
    players = [];
    for (let i = 1; i <= numPlayers; i++) {
        players.push({
            id: i,
            name: `Pemain ${i}`,
            position: 1,
            colorClass: `player-${i}`
        });
    }

    currentPlayerIndex = 0;

    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    document.getElementById('game-screen').classList.add('active');

    initBoard();
    // Wait for layout to settle before drawing lines
    setTimeout(() => {
        drawLines();
        renderPlayers();
    }, 100);

    updateStatus();
    window.addEventListener('resize', () => {
        drawLines();
        renderPlayers(); // Re-position tokens
    });
}

function renderPlayers() {
    // Remove existing tokens
    document.querySelectorAll('.player-token').forEach(el => el.remove());

    // Group players by cell to handle overlap
    const cellMap = {};
    players.forEach(p => {
        if (!cellMap[p.position]) cellMap[p.position] = [];
        cellMap[p.position].push(p);
    });

    players.forEach((p, index) => {
        const cell = document.getElementById(`cell-${p.position}`);
        if (cell) {
            const token = document.createElement('div');
            token.className = `player-token ${p.colorClass}`;

            // Adjust position if multiple players on same cell
            const peers = cellMap[p.position];
            if (peers.length > 1) {
                const offsetIndex = peers.indexOf(p);
                const offset = (offsetIndex - (peers.length - 1) / 2) * 10;
                token.style.transform = `translate(${offset}px, ${offset}px)`;
            }

            cell.appendChild(token);
        }
    });
}

function rollDice() {
    if (isRolling) return;
    isRolling = true;
    rollBtn.disabled = true;

    playSound('roll');
    diceEl.classList.add('rolling');

    let rolls = 0;
    const interval = setInterval(() => {
        diceEl.innerText = Math.floor(Math.random() * 6) + 1;
        rolls++;
        if (rolls > 10) {
            clearInterval(interval);
            finalizeRoll();
        }
    }, 100);
}

function finalizeRoll() {
    diceEl.classList.remove('rolling');
    const steps = Math.floor(Math.random() * 6) + 1;
    diceEl.innerText = steps;

    const player = players[currentPlayerIndex];
    messageLog.innerText = `${player.name} melempar ${steps}`;

    movePlayer(player, steps);
}

function movePlayer(player, steps) {
    let currentPos = player.position;
    let targetPos = currentPos + steps;

    if (targetPos > 100) {
        const diff = targetPos - 100;
        targetPos = 100 - diff;
        messageLog.innerText += `. Mental balik ke ${targetPos}!`;
    }

    // Animate step by step? Or just jump. Let's just jump for simplicity first, or step-by-step for "polish".
    // Let's do a simple direct move first, then check special.

    player.position = targetPos;
    playSound('move');
    renderPlayers();

    setTimeout(() => {
        checkSpecial(player);
    }, 500);
}

function checkSpecial(player) {
    let pos = player.position;

    // Win condition
    if (pos === 100) {
        playSound('win');
        setTimeout(() => showWinner(player), 500);
        return;
    }

    // Snake
    if (SNAKES[pos]) {
        messageLog.innerText += ` Ups! Kena Ular! Turun ke ${SNAKES[pos]}`;
        playSound('snake');
        player.position = SNAKES[pos];
        renderPlayers();
    }
    // Ladder
    else if (LADDERS[pos]) {
        messageLog.innerText += ` Yey! Naik Tangga ke ${LADDERS[pos]}`;
        playSound('ladder');
        player.position = LADDERS[pos];
        renderPlayers();
    }

    // Next turn
    isRolling = false;
    rollBtn.disabled = false;
    currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
    updateStatus();
}

function updateStatus() {
    const player = players[currentPlayerIndex];
    currentPlayerNameEl.innerText = player.name;
    currentPlayerNameEl.className = player.colorClass; // Maybe style text color

    // Scroll player into view if needed? No, board is fixed.
}

function showWinner(player) {
    document.getElementById('winner-screen').classList.remove('hidden');
    document.getElementById('winner-screen').classList.add('active');
    document.getElementById('winner-text').innerText = `${player.name} Menang!`;
}

function resetGame() {
    location.reload(); // Simple reset
}

// Initial draw (empty)
initBoard();
