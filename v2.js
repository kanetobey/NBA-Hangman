/* =========================================================
   NBA HANGMAN — VERSION 2.0
   Based on the original HangMan.js (Version 1.0).
   New in 2.0:
   - 1.0 / 2.0 version toggle (original game loads in iframe)
   - Two topics: NBA Teams & All-Time NBA Players
   - Physical keyboard typing (desktop) + soft keyboard (mobile)
   - Foul system (6 fouls = fouled out), animated hangman SVG
   - Hints, points, streaks, persistent stats, game log
   - Win/lose modal, confetti, sound effects
   ========================================================= */

'use strict';

/* ---------- Data ---------- */

const TEAM_DATA = [
    { n: "Atlanta Hawks", h: "Eastern Conference · Southeast Division" },
    { n: "Boston Celtics", h: "Eastern Conference · Atlantic Division" },
    { n: "Brooklyn Nets", h: "Eastern Conference · Atlantic Division" },
    { n: "Charlotte Hornets", h: "Eastern Conference · Southeast Division" },
    { n: "Chicago Bulls", h: "Eastern Conference · Central Division" },
    { n: "Cleveland Cavaliers", h: "Eastern Conference · Central Division" },
    { n: "Dallas Mavericks", h: "Western Conference · Southwest Division" },
    { n: "Denver Nuggets", h: "Western Conference · Northwest Division" },
    { n: "Detroit Pistons", h: "Eastern Conference · Central Division" },
    { n: "Golden State Warriors", h: "Western Conference · Pacific Division" },
    { n: "Houston Rockets", h: "Western Conference · Southwest Division" },
    { n: "Indiana Pacers", h: "Eastern Conference · Central Division" },
    { n: "Los Angeles Clippers", h: "Western Conference · Pacific Division" },
    { n: "Los Angeles Lakers", h: "Western Conference · Pacific Division" },
    { n: "Memphis Grizzlies", h: "Western Conference · Southwest Division" },
    { n: "Miami Heat", h: "Eastern Conference · Southeast Division" },
    { n: "Milwaukee Bucks", h: "Eastern Conference · Central Division" },
    { n: "Minnesota Timberwolves", h: "Western Conference · Northwest Division" },
    { n: "New Orleans Pelicans", h: "Western Conference · Southwest Division" },
    { n: "New York Knicks", h: "Eastern Conference · Atlantic Division" },
    { n: "Oklahoma City Thunder", h: "Western Conference · Northwest Division" },
    { n: "Orlando Magic", h: "Eastern Conference · Southeast Division" },
    { n: "Philadelphia 76ers", h: "Eastern Conference · Atlantic Division" },
    { n: "Phoenix Suns", h: "Western Conference · Pacific Division" },
    { n: "Portland Trail Blazers", h: "Western Conference · Northwest Division" },
    { n: "Sacramento Kings", h: "Western Conference · Pacific Division" },
    { n: "San Antonio Spurs", h: "Western Conference · Southwest Division" },
    { n: "Toronto Raptors", h: "Eastern Conference · Atlantic Division" },
    { n: "Utah Jazz", h: "Western Conference · Northwest Division" },
    { n: "Washington Wizards", h: "Eastern Conference · Southeast Division" }
];

const PLAYER_DATA = [
    { n: "Michael Jordan", h: "SG · Chicago Bulls · 6× champion" },
    { n: "LeBron James", h: "F · Cavs, Heat, Lakers · all-time leading scorer" },
    { n: "Kareem Abdul-Jabbar", h: "C · Bucks, Lakers · the skyhook" },
    { n: "Magic Johnson", h: "PG · Showtime Lakers" },
    { n: "Larry Bird", h: "F · Boston Celtics · 3× MVP" },
    { n: "Kobe Bryant", h: "SG · Los Angeles Lakers · The Black Mamba" },
    { n: "Shaquille O'Neal", h: "C · Magic, Lakers, Heat · The Diesel" },
    { n: "Tim Duncan", h: "PF · Spurs · The Big Fundamental" },
    { n: "Wilt Chamberlain", h: "C · scored 100 points in one game" },
    { n: "Bill Russell", h: "C · Celtics · 11× champion" },
    { n: "Stephen Curry", h: "PG · Warriors · greatest shooter ever" },
    { n: "Kevin Durant", h: "F · Thunder, Warriors, Suns · The Slim Reaper" },
    { n: "Hakeem Olajuwon", h: "C · Houston Rockets · The Dream" },
    { n: "Oscar Robertson", h: "PG · triple-double pioneer · The Big O" },
    { n: "Jerry West", h: "PG · Lakers · The Logo" },
    { n: "Charles Barkley", h: "PF · Sixers, Suns · The Round Mound of Rebound" },
    { n: "Karl Malone", h: "PF · Utah Jazz · The Mailman" },
    { n: "Dirk Nowitzki", h: "PF · Mavericks · one-legged fadeaway" },
    { n: "Allen Iverson", h: "PG · Philadelphia 76ers · The Answer" },
    { n: "Dwyane Wade", h: "SG · Miami Heat · Flash" },
    { n: "Giannis Antetokounmpo", h: "F · Milwaukee Bucks · The Greek Freak" },
    { n: "Nikola Jokic", h: "C · Denver Nuggets · The Joker" },
    { n: "Kevin Garnett", h: "PF · Wolves, Celtics · The Big Ticket" },
    { n: "Scottie Pippen", h: "SF · Bulls · Jordan's running mate" },
    { n: "David Robinson", h: "C · Spurs · The Admiral" },
    { n: "Moses Malone", h: "C · Rockets, Sixers · Chairman of the Boards" },
    { n: "Elgin Baylor", h: "SF · Lakers · pioneer of hang time" },
    { n: "Julius Erving", h: "SF · Sixers · Dr. J" },
    { n: "Isiah Thomas", h: "PG · Bad Boy Pistons" },
    { n: "John Stockton", h: "PG · Jazz · all-time assists leader" },
    { n: "Steve Nash", h: "PG · Suns · back-to-back MVP" },
    { n: "Chris Paul", h: "PG · The Point God" },
    { n: "James Harden", h: "SG · Rockets · The Beard" },
    { n: "Russell Westbrook", h: "PG · Thunder · triple-double machine" },
    { n: "Patrick Ewing", h: "C · New York Knicks" },
    { n: "Dominique Wilkins", h: "SF · Hawks · The Human Highlight Film" },
    { n: "Clyde Drexler", h: "SG · Blazers, Rockets · The Glide" },
    { n: "Gary Payton", h: "PG · Sonics · The Glove" },
    { n: "Jason Kidd", h: "PG · Nets, Mavericks · triple-double threat" },
    { n: "Ray Allen", h: "SG · Sonics, Celtics, Heat · Jesus Shuttlesworth" },
    { n: "Reggie Miller", h: "SG · Pacers · the Knicks killer" },
    { n: "Paul Pierce", h: "SF · Celtics · The Truth" },
    { n: "Carmelo Anthony", h: "SF · Nuggets, Knicks · Melo" },
    { n: "Anthony Davis", h: "PF · Pelicans, Lakers · The Brow" },
    { n: "Kawhi Leonard", h: "SF · Spurs, Raptors, Clippers · The Klaw" },
    { n: "Damian Lillard", h: "PG · Blazers · Dame Time" },
    { n: "Vince Carter", h: "SG · Raptors · Half-Man, Half-Amazing" },
    { n: "Tracy McGrady", h: "SG · Magic, Rockets · T-Mac" },
    { n: "Manu Ginobili", h: "SG · Spurs · Euro-step legend" },
    { n: "Tony Parker", h: "PG · Spurs · French floor general" },
    { n: "Pau Gasol", h: "PF · Grizzlies, Lakers · Spanish great" },
    { n: "Bob Cousy", h: "PG · Celtics · Houdini of the Hardwood" },
    { n: "Bob Pettit", h: "PF · Hawks · first ever MVP" },
    { n: "George Mikan", h: "C · Lakers · the NBA's first superstar" },
    { n: "Rick Barry", h: "SF · underhand free-throw master" },
    { n: "Walt Frazier", h: "PG · Knicks · Clyde" },
    { n: "John Havlicek", h: "SF · Celtics · Hondo" },
    { n: "Willis Reed", h: "C · Knicks · the Game 7 walk-out" },
    { n: "Kyrie Irving", h: "PG · best handles in history" },
    { n: "Klay Thompson", h: "SG · Warriors · Splash Brother" },
    { n: "Jayson Tatum", h: "SF · Boston Celtics · 2024 champion" },
    { n: "Luka Doncic", h: "PG · Mavericks, Lakers · Luka Magic" },
    { n: "Shai Gilgeous-Alexander", h: "PG · Oklahoma City Thunder · MVP" }
];

const MODE_INFO = {
    teams: { data: TEAM_DATA, label: "Teams", single: "Team" },
    players: { data: PLAYER_DATA, label: "Players", single: "Player" }
};

const MAX_FOULS = 6;
const KB_LETTER_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const KB_NUMBER_ROW = "1234567890";

/* ---------- Elements ---------- */

const $ = (id) => document.getElementById(id);

const els = {
    vt1: $("vt-1"), vt2: $("vt-2"), v1Frame: $("v1-frame"),
    tabTeams: $("tab-teams"), tabPlayers: $("tab-players"),
    pregame: $("pregame"), layout: $("game-layout"),
    roundLabel: $("round-label"), foulDots: $("foul-dots"),
    hintBtn: $("hint-btn"), hintText: $("hint-text"), soundBtn: $("sound-btn"),
    wordDisplay: $("word-display"), keyboard: $("keyboard"),
    noHintCounter: $("nohint-counter"),
    statWins: $("stat-wins"), statLosses: $("stat-losses"),
    statStreak: $("stat-streak"), statPoints: $("stat-points"),
    newGameBtn: $("new-game-btn"), resetStatsBtn: $("reset-stats-btn"),
    historyList: $("history-list"), historyEmpty: $("history-empty"),
    modal: $("modal"), modalEmoji: $("modal-emoji"), modalTitle: $("modal-title"),
    modalMsg: $("modal-msg"), modalAnswer: $("modal-answer"),
    modalPoints: $("modal-points"), modalNextBtn: $("modal-next-btn"),
    typeBtn: $("type-btn"), typeInput: $("type-input"),
    confettiCanvas: $("confetti-canvas")
};

/* ---------- State ---------- */

let mode = null;
const pools = { teams: [], players: [] };
let current = null;          // { n, h }
let answer = "";             // lowercase answer
let revealed = new Set();    // correctly guessed chars
let wrongSet = new Set();    // wrong chars
let fouls = 0;
let hintsLeft = 2;
let roundOver = true;
let lost = false;

const STATS_KEY = "nbaHangman2.stats";
const MUTE_KEY = "nbaHangman2.muted";
const ROUND_KEY = "nbaHangman2.round";

let stats = { wins: 0, losses: 0, streak: 0, best: 0, points: 0, noHintWins: 0 };
function loadStats() {
    try {
        const saved = JSON.parse(localStorage.getItem(STATS_KEY));
        if (saved && typeof saved === "object") stats = { ...stats, ...saved };
    } catch (e) { /* fresh start */ }
}
loadStats();

let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { /* storage is blocked: sound on */ }

const isGuessable = (ch) => /^[a-z0-9]$/.test(ch);

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Some browsers block storage. The game still plays; it just can't remember.
function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* nothing to save to */ }
}

function saveStats() {
    store(STATS_KEY, JSON.stringify(stats));
}

/* ---------- Version toggle ---------- */

function setVersion(v) {
    document.body.dataset.version = v;
    els.vt1.classList.toggle("active", v === "1");
    els.vt2.classList.toggle("active", v === "2");
    if (v === "1" && !els.v1Frame.src) {
        els.v1Frame.src = "index.html"; // untouched original game
    }
}

// 1.0 sits on top of this page, so keys pressed there can still arrive here.
const showingV2 = () => document.body.dataset.version === "2";

els.vt1.addEventListener("click", () => setVersion("1"));
els.vt2.addEventListener("click", () => setVersion("2"));

/* ---------- Round lifecycle ---------- */

// Leaving a round one miss from fouling out is a loss, whether by New Game or
// by switching topic. Otherwise a streak never has to end.
function countWalkAway() {
    if (roundOver || fouls < MAX_FOULS - 1) return;
    stats.losses++;
    stats.streak = 0;
    saveStats();
    addHistory(current.n, false, 2 - hintsLeft);
}

function startRound(newMode) {
    countWalkAway();
    mode = newMode;
    if (pools[mode].length === 0) {
        pools[mode] = shuffle([...MODE_INFO[mode].data]);
    }
    current = pools[mode].pop();
    answer = current.n.toLowerCase();
    revealed = new Set();
    wrongSet = new Set();
    fouls = 0;
    hintsLeft = 2;
    roundOver = false;
    lost = false;
    saveRound();
    showRound();
}

function showRound() {
    els.tabTeams.classList.toggle("active", mode === "teams");
    els.tabPlayers.classList.toggle("active", mode === "players");
    els.pregame.classList.add("hidden");
    els.layout.classList.remove("hidden");

    renderScoutingReport();
    els.modal.classList.add("hidden");

    renderRoundLabel();
    renderFouls();
    renderHintBtn();
    renderWord();
    renderKeyboard();
    renderStats();
}

// The round being played is kept, so a refresh comes back to it with the same
// fouls and hints. A refresh is no way out of a loss, and a phone that reloads
// the page by itself costs nobody a streak.
function saveRound() {
    store(ROUND_KEY, JSON.stringify(roundOver ? null : {
        mode, name: current.n, revealed: [...revealed], wrong: [...wrongSet], hintsLeft
    }));
}

function resumeRound() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(ROUND_KEY)); } catch (e) { /* nothing to come back to */ }
    if (!saved || !Object.keys(MODE_INFO).includes(saved.mode)) return false;
    if (!Array.isArray(saved.revealed) || !Array.isArray(saved.wrong) || ![0, 1, 2].includes(saved.hintsLeft)) return false;
    const data = MODE_INFO[saved.mode].data;
    const pick = data.find((entry) => entry.n === saved.name);
    if (!pick) return false;
    const name = pick.n.toLowerCase();
    const right = new Set(saved.revealed.filter((c) => isGuessable(c) && name.includes(c)));
    const wrong = new Set(saved.wrong.filter((c) => isGuessable(c) && !name.includes(c)));
    if (wrong.size >= MAX_FOULS || [...name].filter(isGuessable).every((c) => right.has(c))) return false;

    mode = saved.mode;
    pools[mode] = shuffle(data.filter((entry) => entry !== pick));
    current = pick;
    answer = name;
    revealed = right;
    wrongSet = wrong;
    fouls = wrong.size;
    hintsLeft = saved.hintsLeft;
    roundOver = false;
    lost = false;
    showRound();
    return true;
}

// Two tabs share one round and one set of stats. Otherwise a second tab could
// foul out to learn the name, and the first could still win with it.
window.addEventListener("storage", (e) => {
    if (e.key === STATS_KEY) {
        loadStats();
        renderStats();
    }
    if (e.key === ROUND_KEY && !resumeRound()) {
        roundOver = true;
        els.modal.classList.add("hidden");
        els.layout.classList.add("hidden");
        els.pregame.classList.remove("hidden");
        els.tabTeams.classList.remove("active");
        els.tabPlayers.classList.remove("active");
    }
});

function renderRoundLabel() {
    const info = MODE_INFO[mode];
    const done = info.data.length - pools[mode].length;
    els.roundLabel.textContent = `${info.single} ${done} of ${info.data.length}`;
}

function renderFouls() {
    els.foulDots.innerHTML = "";
    for (let i = 0; i < MAX_FOULS; i++) {
        const dot = document.createElement("span");
        dot.className = "foul-dot" + (i < fouls ? " filled" : "");
        els.foulDots.appendChild(dot);
    }
    for (let i = 0; i < MAX_FOULS; i++) {
        $(`part-${i}`).classList.toggle("show", i < fouls);
    }
}

function renderHintBtn() {
    els.hintBtn.textContent = `💡 Hint ×${hintsLeft}`;
    els.hintBtn.disabled = hintsLeft === 0 || roundOver;
}

function renderWord() {
    els.wordDisplay.innerHTML = "";
    current.n.split(" ").forEach((word) => {
        const group = document.createElement("div");
        group.className = "word-group";
        group.style.setProperty("--len", word.length); // long names shrink to fit
        word.split("").forEach((char) => {
            const tile = document.createElement("span");
            tile.className = "tile";
            const lower = char.toLowerCase();
            if (!isGuessable(lower)) {
                tile.classList.add("punct");
                tile.textContent = char;
            } else if (revealed.has(lower)) {
                tile.classList.add("revealed");
                tile.textContent = char;
            } else if (roundOver && lost) {
                tile.classList.add("missed");
                tile.textContent = char;
            } else {
                tile.innerHTML = "&nbsp;";
            }
            group.appendChild(tile);
        });
        els.wordDisplay.appendChild(group);
    });
}

function renderKeyboard() {
    els.keyboard.innerHTML = "";
    const rows = mode === "teams" ? [KB_NUMBER_ROW, ...KB_LETTER_ROWS] : KB_LETTER_ROWS;
    rows.forEach((rowChars) => {
        const row = document.createElement("div");
        row.className = "kb-row";
        rowChars.split("").forEach((ch) => {
            const key = document.createElement("button");
            key.type = "button";
            key.className = "kb-key";
            key.textContent = ch;
            key.dataset.key = ch;
            key.addEventListener("click", () => handleGuess(ch));
            row.appendChild(key);
        });
        els.keyboard.appendChild(row);
    });
    updateKeyboardStates();
}

function updateKeyboardStates() {
    els.keyboard.querySelectorAll(".kb-key").forEach((key) => {
        const ch = key.dataset.key;
        if (revealed.has(ch) && answer.includes(ch)) {
            key.classList.add("correct");
            key.disabled = true;
        } else if (wrongSet.has(ch)) {
            key.classList.add("wrong");
            key.disabled = true;
        } else {
            key.disabled = roundOver;
        }
    });
}

function renderStats() {
    els.statWins.textContent = stats.wins;
    els.statLosses.textContent = stats.losses;
    els.statStreak.textContent = stats.streak >= 2 ? `🔥${stats.streak}` : stats.streak;
    els.statStreak.classList.toggle("hot", stats.streak >= 2);
    els.statPoints.textContent = stats.points.toLocaleString();
    els.noHintCounter.textContent = `🧠 No-hint wins: ${stats.noHintWins}`;
}

/* ---------- Guessing ---------- */

function handleGuess(chRaw) {
    if (roundOver || !mode) return;
    const ch = String(chRaw).toLowerCase();
    if (!isGuessable(ch)) return;
    if (revealed.has(ch) || wrongSet.has(ch)) return;

    if (answer.includes(ch)) {
        revealed.add(ch);
        playSound("correct");
    } else {
        wrongSet.add(ch);
        fouls++;
        playSound("wrong");
    }

    renderWord();
    renderFouls();
    updateKeyboardStates();
    checkEnd();
    saveRound();
}

function checkEnd() {
    const solved = [...answer].filter(isGuessable).every((c) => revealed.has(c));
    if (solved) {
        endRound(true);
    } else if (fouls >= MAX_FOULS) {
        endRound(false);
    }
}

const HINT_BONUS = [75, 30, 0]; // indexed by hints used: clean game pays the most

function endRound(won) {
    roundOver = true;
    lost = !won;
    const hintsUsed = 2 - hintsLeft;
    let pts = 0;
    let hintBonus = 0;

    if (won) {
        stats.wins++;
        stats.streak++;
        stats.best = Math.max(stats.best, stats.streak);
        hintBonus = HINT_BONUS[hintsUsed];
        if (hintsUsed === 0) stats.noHintWins++;
        pts = 100 + (MAX_FOULS - fouls) * 20 + (stats.streak - 1) * 25 + hintBonus;
        stats.points += pts;
    } else {
        stats.losses++;
        stats.streak = 0;
    }
    saveStats();
    addHistory(current.n, won, hintsUsed);
    renderWord();
    renderStats();
    renderHintBtn();
    updateKeyboardStates();

    if (won) {
        playSound("win");
        launchConfetti();
    } else {
        playSound("lose");
    }
    showModal(won, pts, hintsUsed, hintBonus);
}

const WIN_TITLES = ["BUCKETS!", "SWISH!", "AND-ONE!", "NOTHING BUT NET!", "CLUTCH!"];
const WIN_MSGS = [
    "You called game!",
    "That was a heat check and you stayed hot.",
    "Straight cash from way downtown.",
    "MVP! MVP! MVP!",
    "You cooked that one like a vet."
];
const LOSE_MSGS = [
    "Six fouls — you're headed to the locker room.",
    "The refs did NOT bail you out on that one.",
    "Tough scratch. Run it back?",
    "Even the greats miss free throws sometimes.",
    "That one goes in the film session."
];

function showModal(won, pts, hintsUsed, hintBonus) {
    els.modalEmoji.textContent = won ? (hintsUsed === 0 ? "🧠" : "🏆") : "😤";
    els.modalTitle.textContent = won
        ? (hintsUsed === 0 ? "NO-HINT BUCKETS!" : WIN_TITLES[Math.floor(Math.random() * WIN_TITLES.length)])
        : "FOULED OUT";
    els.modalMsg.textContent = won
        ? WIN_MSGS[Math.floor(Math.random() * WIN_MSGS.length)]
        : LOSE_MSGS[Math.floor(Math.random() * LOSE_MSGS.length)];
    els.modalAnswer.textContent = current.n;
    let ptsText = "";
    if (won) {
        ptsText = `+${pts} pts`;
        if (hintsUsed === 0) ptsText += ` · 🧠 no-hint bonus +${hintBonus}`;
        else if (hintBonus > 0) ptsText += ` · 💡 low-hint bonus +${hintBonus}`;
        if (stats.streak >= 2) ptsText += ` · 🔥 ${stats.streak} streak`;
    }
    els.modalPoints.textContent = ptsText;
    els.modal.classList.remove("hidden");
    els.modalNextBtn.focus();
}

function nextRound() {
    els.modal.classList.add("hidden");
    startRound(mode);
}

/* ---------- Hints ---------- */

function useHint() {
    if (roundOver || hintsLeft <= 0) return;
    const isFirstHint = hintsLeft === 2;
    // Decrement before any effects: the free letter can end the round,
    // and endRound must see the correct hints-used count.
    hintsLeft--;
    if (isFirstHint) {
        // Hint 1: scouting report (division / player info)
        renderScoutingReport();
    } else {
        // Hint 2: reveal a random letter (no foul charged)
        const candidates = [...new Set([...answer].filter(isGuessable))]
            .filter((c) => !revealed.has(c));
        if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            revealed.add(pick);
            renderWord();
            updateKeyboardStates();
            playSound("correct");
            checkEnd();
        }
    }
    renderHintBtn();
    saveRound();
}

// Out from the first hint until the round is over.
function renderScoutingReport() {
    els.hintText.textContent = hintsLeft < 2 ? `📋 Scouting report: ${current.h}` : "";
    els.hintText.classList.toggle("hidden", hintsLeft === 2);
}

/* ---------- History log ---------- */

function addHistory(name, won, hintsUsed) {
    els.historyEmpty.classList.add("hidden");
    const li = document.createElement("li");
    li.className = won ? "won" : "lost";
    const badge = document.createElement("span");
    badge.className = "history-badge";
    badge.textContent = mode === "teams" ? "Team" : "Player";
    li.appendChild(badge);
    li.appendChild(document.createTextNode(`${won ? "✓" : "✗"} ${name}`));
    const tag = document.createElement("span");
    if (won && hintsUsed === 0) {
        tag.className = "hint-tag gold";
        tag.textContent = "🧠 no hints";
        tag.title = "Won without using any hints!";
    } else {
        tag.className = "hint-tag";
        tag.textContent = `💡×${hintsUsed}`;
        tag.title = `${hintsUsed} hint${hintsUsed === 1 ? "" : "s"} used`;
    }
    li.appendChild(tag);
    els.historyList.prepend(li);
}

/* ---------- Typing (desktop + mobile) ---------- */

document.addEventListener("keydown", (e) => {
    if (!showingV2() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!els.modal.classList.contains("hidden")) {
        if (e.key === "Enter") { e.preventDefault(); nextRound(); }
        return;
    }
    if (/^[a-zA-Z0-9]$/.test(e.key)) {
        handleGuess(e.key);
    }
});

// Hidden input summons the soft keyboard on phones/tablets
function focusTypeInput() {
    els.typeInput.style.zIndex = "1"; // must be focusable to open soft keyboard
    els.typeInput.focus({ preventScroll: true });
    els.typeInput.style.zIndex = "-1";
}

els.typeBtn.addEventListener("click", focusTypeInput);
els.wordDisplay.addEventListener("click", () => {
    if ("ontouchstart" in window) focusTypeInput();
});

els.typeInput.addEventListener("input", () => {
    const val = els.typeInput.value;
    if (val && showingV2()) handleGuess(val[val.length - 1]);
    els.typeInput.value = "";
});

/* ---------- Sound ---------- */

let audioCtx = null;

function beep(freq, startTime, duration, type = "sine", gain = 0.12) {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
}

function playSound(kind) {
    if (muted) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const t = audioCtx.currentTime;
        if (kind === "correct") {
            beep(660, t, 0.12, "sine");
            beep(880, t + 0.07, 0.12, "sine");
        } else if (kind === "wrong") {
            beep(180, t, 0.2, "square", 0.07);
        } else if (kind === "win") {
            [523, 659, 784, 1047].forEach((f, i) => beep(f, t + i * 0.11, 0.22, "triangle"));
        } else if (kind === "lose") {
            [330, 262, 196].forEach((f, i) => beep(f, t + i * 0.16, 0.25, "sawtooth", 0.06));
        }
    } catch (e) { /* audio unavailable — play on silently */ }
}

function renderSoundBtn() {
    els.soundBtn.textContent = muted ? "🔇" : "🔊";
    els.soundBtn.title = muted ? "Unmute sound" : "Mute sound";
}

els.soundBtn.addEventListener("click", () => {
    muted = !muted;
    store(MUTE_KEY, muted ? "1" : "0");
    renderSoundBtn();
});

/* ---------- Confetti ---------- */

function launchConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#f97316", "#c8102e", "#1d428a", "#fbbf24", "#22c55e", "#ffffff"];
    const parts = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vy: 2.5 + Math.random() * 3.5,
        vx: -1.5 + Math.random() * 3,
        rot: Math.random() * Math.PI,
        vr: -0.12 + Math.random() * 0.24,
        color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const start = performance.now();

    function frame(now) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        parts.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vr;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        if (now - start < 2800) {
            requestAnimationFrame(frame);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    requestAnimationFrame(frame);
}

/* ---------- Wiring ---------- */

els.tabTeams.addEventListener("click", () => startRound("teams"));
els.tabPlayers.addEventListener("click", () => startRound("players"));
els.newGameBtn.addEventListener("click", () => startRound(mode));
els.modalNextBtn.addEventListener("click", nextRound);
els.hintBtn.addEventListener("click", useHint);

els.resetStatsBtn.addEventListener("click", () => {
    if (!confirm("Reset all stats and clear the game log?")) return;
    stats = { wins: 0, losses: 0, streak: 0, best: 0, points: 0, noHintWins: 0 };
    saveStats();
    els.historyList.innerHTML = "";
    els.historyEmpty.classList.remove("hidden");
    renderStats();
});

/* ---------- Init ---------- */

renderSoundBtn();
renderStats();
resumeRound();
setVersion("2");
