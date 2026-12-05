/* Number Game : le jeu de devinettes numériques */

const MAX_LEVEL = 8;

let ngLevel = 1, ngMax = 100, ngTarget = 0, ngAttempts = 0, ngOptimal = 0;
let ngLow = 1, ngHigh = 100, ngGuesses = [], ngOver = false, ngLastMotivation = -1;

function fmt(n) { return n.toLocaleString('fr-FR'); }
function levelMax(level) { return Math.pow(10, level + 1); }

/* Nombre d'essais maximum garanti par la dichotomie : floor(log2(n)) + 1 */
function optimalAttempts(n) {
    let count = 0;
    while (n > 0) {
        n = Math.floor(n / 2);
        count++;
    }
    return count;
}

function loadLevel() {
    const l = Number(Store.get('level', 1));
    return Number.isInteger(l) && l >= 1 && l <= MAX_LEVEL ? l : 1;
}

function setMessage(text, cls) {
    const m = $('ng-message');
    m.textContent = text;
    m.className = 'message ' + (cls || '');
}

function pickMotivation() {
    const n = MOTIVATIONAL_MESSAGES.length;
    let i = Math.floor(Math.random() * n);
    if (n > 1 && i === ngLastMotivation) {
        i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    }
    ngLastMotivation = i;
    return MOTIVATIONAL_MESSAGES[i];
}

function startGame() {
    ngMax = levelMax(ngLevel);
    ngTarget = Math.floor(Math.random() * ngMax) + 1;
    ngAttempts = 0;
    ngGuesses = [];
    ngOver = false;
    ngLow = 1;
    ngHigh = ngMax;
    ngOptimal = optimalAttempts(ngMax);

    $('ng-stats').textContent = `Niveau ${ngLevel} | Cible : 1 à ${fmt(ngMax)} (Optimal : ${ngOptimal} essais)`;
    setMessage('À vous de jouer.', '');
    $('ng-input').value = '';
    $('ng-game-area').classList.remove('hidden');
    $('ng-end-area').classList.add('hidden');
    renderHistory();
    updateInterval();
    showScreen('ng-game');
    $('ng-input').focus();
}

function updateInterval() {
    $('ng-interval').textContent = `Essais : ${ngAttempts} | Encore possible : ${fmt(ngLow)} à ${fmt(ngHigh)}`;
}

function renderHistory() {
    const list = $('ng-history');
    list.innerHTML = '';
    for (let i = ngGuesses.length - 1; i >= 0; i--) {
        const g = ngGuesses[i];
        const li = document.createElement('li');
        const left = document.createElement('span');
        left.textContent = `#${i + 1}  ${fmt(g.value)}`;
        const right = document.createElement('span');
        right.textContent = g.label;
        right.className = g.cls;
        li.appendChild(left);
        li.appendChild(right);
        list.appendChild(li);
    }
}

function checkGuess() {
    if (ngOver) return;
    const input = $('ng-input');
    const guess = Number(input.value);

    if (input.value === '' || !Number.isInteger(guess) || guess < 1 || guess > ngMax) {
        setMessage('Entrée invalide.', 'warn');
        input.focus();
        return;
    }

    if (ngGuesses.some(g => g.value === guess)) {
        setMessage('Déjà proposé !', 'warn');
        input.value = '';
        input.focus();
        return;
    }

    ngAttempts++;

    if (guess < ngTarget) {
        setMessage('Trop petit !', 'lt');
        if (guess + 1 > ngLow) ngLow = guess + 1;
        ngGuesses.push({ value: guess, label: 'Trop petit', cls: 'lt' });
    } else if (guess > ngTarget) {
        setMessage('Trop grand !', 'gt');
        if (guess - 1 < ngHigh) ngHigh = guess - 1;
        ngGuesses.push({ value: guess, label: 'Trop grand', cls: 'gt' });
    } else {
        ngGuesses.push({ value: guess, label: 'Trouvé !', cls: 'win' });
        let msg = `Bravo ! Trouvé en ${ngAttempts} essai${ngAttempts > 1 ? 's' : ''}.`;
        if (ngAttempts < ngOptimal) msg += ' Chanceux !';
        else if (ngAttempts === ngOptimal) msg += ' PARFAIT !';
        setMessage(msg, 'win');
        ngLow = ngHigh = guess;
        ngOver = true;
        updateRecord();
        showEnd(unlockBadge(ngLevel));
        renderHistory();
        updateInterval();
        return;
    }

    renderHistory();
    updateInterval();
    input.value = '';
    input.focus();
}

function showEnd(newBadge) {
    $('ng-motivation').textContent = pickMotivation();
    const box = $('ng-badge-box');
    if (newBadge) {
        const b = BADGES.find(x => x.level === ngLevel);
        box.innerHTML = badgeSVG(ngLevel, true) + '<p>Nouveau badge : <strong>' + b.name + '</strong></p>';
        box.classList.remove('hidden');
    } else {
        box.innerHTML = '';
        box.classList.add('hidden');
    }
    $('ng-game-area').classList.add('hidden');
    $('ng-end-area').classList.remove('hidden');
    $('ng-next').classList.toggle('hidden', ngLevel >= MAX_LEVEL);
}

function updateRecord() {
    const records = Store.get('records', {});
    const r = records[ngLevel] || { best: ngAttempts, games: 0 };
    r.games++;
    if (ngAttempts < r.best) r.best = ngAttempts;
    records[ngLevel] = r;
    Store.set('records', records);
}

function nextLevel() {
    if (ngLevel < MAX_LEVEL) {
        ngLevel++;
        Store.set('level', ngLevel);
        startGame();
    }
}

function renderLevels() {
    const list = $('ng-levels-list');
    list.innerHTML = '';
    for (let l = 1; l <= MAX_LEVEL; l++) {
        const b = document.createElement('button');
        b.textContent = `Niveau ${l} : 1 à ${fmt(levelMax(l))}` + (l === ngLevel ? '  ✓' : '');
        b.addEventListener('click', () => {
            ngLevel = l;
            Store.set('level', l);
            startGame();
        });
        list.appendChild(b);
    }
}

function renderRecords() {
    const list = $('ng-records-list');
    list.innerHTML = '';
    const records = Store.get('records', {});
    for (let l = 1; l <= MAX_LEVEL; l++) {
        const row = document.createElement('div');
        const optimal = optimalAttempts(levelMax(l));
        const r = records[l];
        row.textContent = r
            ? `Niveau ${l} (1 à ${fmt(levelMax(l))}) : record ${r.best} essais · ${r.games} partie(s) · optimal ${optimal}`
            : `Niveau ${l} (1 à ${fmt(levelMax(l))}) : pas encore joué · optimal ${optimal}`;
        list.appendChild(row);
    }
}

function initNumberGame() {
    ngLevel = loadLevel();
    $('ng-play').addEventListener('click', startGame);
    $('ng-validate').addEventListener('click', checkGuess);
    $('ng-replay').addEventListener('click', startGame);
    $('ng-next').addEventListener('click', nextLevel);
    $('ng-input').addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            checkGuess();
        }
    });
}
