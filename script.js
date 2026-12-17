// Add your own themed words and hints here!
const WORD_BANK = [
    { word: "REACT", hint: "A popular JavaScript library for building interfaces." },
    { word: "PIXEL", hint: "The smallest unit of a digital image." },
    { word: "DEBUG", hint: "The process of finding and fixing code errors." },
    { word: "LOGIC", hint: "Reasoning conducted according to strict principles." },
    { word: "CLOUD", hint: "Servers accessed over the Internet." },
    { word: "ARRAY", hint: "A data structure consisting of a collection of elements." }
];

let targetObj = {};
let currentRow = 0;
let currentTile = 0;
let isGameOver = false;
let streak = 0;
let hintUsed = false;

const guesses = [
    ["", "", "", "", ""],
    ["", "", "", "", ""],
    ["", "", "", "", ""],
    ["", "", "", "", ""],
    ["", "", "", "", ""],
    ["", "", "", "", ""]
];

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const messageContainer = document.getElementById("message-container");
const hintBtn = document.getElementById("hint-btn");
const restartBtn = document.getElementById("restart-btn");
const streakDisplay = document.getElementById("streak");

const keys = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
];

function initGame() {
    // Reset variables
    currentRow = 0;
    currentTile = 0;
    isGameOver = false;
    hintUsed = false;
    targetObj = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    
    // Reset UI
    board.innerHTML = "";
    keyboard.innerHTML = "";
    messageContainer.textContent = "";
    restartBtn.classList.add("hidden");
    hintBtn.disabled = false;
    hintBtn.textContent = "💡 Hint (1 left)";

    // Clear guesses array
    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 5; c++) {
            guesses[r][c] = "";
        }
    }

    // Build Grid
    for (let r = 0; r < 6; r++) {
        const rowEl = document.createElement("div");
        rowEl.classList.add("row");
        for (let c = 0; c < 5; c++) {
            const tile = document.createElement("div");
            tile.classList.add("tile");
            tile.id = `tile-${r}-${c}`;
            rowEl.appendChild(tile);
        }
        board.appendChild(rowEl);
    }

    // Build On-Screen Keyboard
    keys.forEach(row => {
        const rowEl = document.createElement("div");
        rowEl.classList.add("keyboard-row");
        row.forEach(key => {
            const btn = document.createElement("button");
            btn.textContent = key;
            btn.classList.add("key");
            btn.id = `key-${key}`;
            btn.addEventListener("click", () => handleInput(key));
            rowEl.appendChild(btn);
        });
        keyboard.appendChild(rowEl);
    });
}

function handleInput(key) {
    if (isGameOver) return;

    if (key === "⌫" || key === "BACKSPACE") {
        deleteLetter();
    } else if (key === "ENTER") {
        checkRow();
    } else if (/^[A-Z]$/.test(key) && currentTile < 5) {
        addLetter(key);
    }
}

function addLetter(letter) {
    const tile = document.getElementById(`tile-${currentRow}-${currentTile}`);
    tile.textContent = letter;
    tile.classList.add("filled");
    guesses[currentRow][currentTile] = letter;
    currentTile++;
}

function deleteLetter() {
    if (currentTile > 0) {
        currentTile--;
        const tile = document.getElementById(`tile-${currentRow}-${currentTile}`);
        tile.textContent = "";
        tile.classList.remove("filled");
        guesses[currentRow][currentTile] = "";
    }
}

function showMessage(msg) {
    messageContainer.textContent = msg;
}

function checkRow() {
    if (currentTile < 5) {
        showMessage("Not enough letters!");
        return;
    }

    const guessWord = guesses[currentRow].join("");
    const targetWord = targetObj.word;
    let targetLetters = targetWord.split("");
    let rowStatuses = Array(5).fill("absent");

    // First pass: check exact matches (Green)
    for (let i = 0; i < 5; i++) {
        if (guessWord[i] === targetLetters[i]) {
            rowStatuses[i] = "correct";
            targetLetters[i] = null; // Prevent duplicate yellow highlights
        }
    }

    // Second pass: check wrong-position matches (Yellow)
    for (let i = 0; i < 5; i++) {
        if (rowStatuses[i] === "absent" && targetLetters.includes(guessWord[i])) {
            rowStatuses[i] = "present";
            targetLetters[targetLetters.indexOf(guessWord[i])] = null;
        }
    }

    // Apply colors to tiles and keyboard
    for (let i = 0; i < 5; i++) {
        const tile = document.getElementById(`tile-${currentRow}-${i}`);
        const letter = guessWord[i];
        const status = rowStatuses[i];
        const keyBtn = document.getElementById(`key-${letter}`);

        tile.classList.add(status);

        // Update keyboard colors (prioritizing green > yellow > gray)
        if (status === "correct") {
            keyBtn.classList.remove("present", "absent");
            keyBtn.classList.add("correct");
        } else if (status === "present" && !keyBtn.classList.contains("correct")) {
            keyBtn.classList.remove("absent");
            keyBtn.classList.add("present");
        } else if (!keyBtn.classList.contains("correct") && !keyBtn.classList.contains("present")) {
            keyBtn.classList.add("absent");
        }
    }

    // Check Win/Loss
    if (guessWord === targetWord) {
        showMessage("🎉 Genius! You guessed it!");
        streak++;
        streakDisplay.textContent = streak;
        endGame();
    } else if (currentRow === 5) {
        showMessage(`Game Over! The word was ${targetWord}.`);
        streak = 0;
        streakDisplay.textContent = streak;
        endGame();
    } else {
        currentRow++;
        currentTile = 0;
        showMessage("");
    }
}

function endGame() {
    isGameOver = true;
    restartBtn.classList.remove("hidden");
}

// Physical keyboard support
document.addEventListener("keydown", (e) => {
    handleInput(e.key.toUpperCase());
});

// Hint Button Event
hintBtn.addEventListener("click", () => {
    if (!hintUsed && !isGameOver) {
        showMessage(`Hint: ${targetObj.hint}`);
        hintUsed = true;
        hintBtn.disabled = true;
        hintBtn.textContent = "💡 Hint Used";
    }
});

restartBtn.addEventListener("click", initGame);

// Start the game
initGame();