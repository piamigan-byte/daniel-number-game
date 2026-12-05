/* Badges : un badge illustré (dessiné en SVG) par niveau */

const BADGES = [
    { level: 1, name: 'Étincelle',  color: '#f5a623',
      shape: '<path d="M50 22 L56 44 L78 50 L56 56 L50 78 L44 56 L22 50 L44 44 Z"/>' },
    { level: 2, name: 'Éclaireur',  color: '#1e88e5',
      shape: '<polygon points="50,22 68,72 50,60 32,72"/>' },
    { level: 3, name: 'Stratège',   color: '#8e24aa',
      shape: '<polygon points="50,22 74,36 74,64 50,78 26,64 26,36"/>' },
    { level: 4, name: 'Navigateur', color: '#00897b',
      shape: '<circle cx="50" cy="50" r="22" fill="none" stroke="{c}" stroke-width="6"/><polygon points="50,34 58,50 50,66 42,50"/>' },
    { level: 5, name: 'Analyste',   color: '#e53935',
      shape: '<rect x="28" y="52" width="12" height="22"/><rect x="44" y="40" width="12" height="34"/><rect x="60" y="28" width="12" height="46"/>' },
    { level: 6, name: 'Architecte', color: '#6d4c41',
      shape: '<polygon points="50,20 78,50 50,80 22,50"/>' },
    { level: 7, name: 'Visionnaire', color: '#3949ab',
      shape: '<path d="M20 50 Q50 22 80 50 Q50 78 20 50 Z"/><circle cx="50" cy="50" r="9" fill="#ffffff"/>' },
    { level: 8, name: 'Légende',    color: '#e6a100',
      shape: '<polygon points="24,70 28,36 42,54 50,30 58,54 72,36 76,70"/>' }
];

function badgeSVG(level, unlocked) {
    const b = BADGES.find(x => x.level === level);
    if (!b) return '';
    const c = unlocked ? b.color : '#9e9e9e';
    const emblem = b.shape.replace(/\{c\}/g, c);
    const opacity = unlocked ? '1' : '0.35';
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Badge ' + b.name + '">' +
        '<circle cx="50" cy="50" r="46" fill="' + c + '"/>' +
        '<circle cx="50" cy="50" r="38" fill="#ffffff"/>' +
        '<g fill="' + c + '" opacity="' + opacity + '">' + emblem + '</g></svg>';
}

function getBadges() {
    return Store.get('badges', {});
}

/* Retourne true si le badge vient d'être gagné (première victoire du niveau) */
function unlockBadge(level) {
    const badges = getBadges();
    if (badges[level]) return false;
    badges[level] = { date: new Date().toISOString().slice(0, 10) };
    Store.set('badges', badges);
    return true;
}

function renderBadges() {
    const list = $('ng-badges-list');
    const owned = getBadges();
    list.innerHTML = '';
    BADGES.forEach(b => {
        const has = !!owned[b.level];
        const card = document.createElement('div');
        card.className = 'badge-card' + (has ? '' : ' locked');
        const art = document.createElement('div');
        art.className = 'badge-svg';
        art.innerHTML = badgeSVG(b.level, has);
        const name = document.createElement('strong');
        name.textContent = b.name;
        const info = document.createElement('span');
        info.textContent = 'Niveau ' + b.level + (has ? ' · obtenu le ' + owned[b.level].date : ' · à gagner');
        card.appendChild(art);
        card.appendChild(name);
        card.appendChild(info);
        list.appendChild(card);
    });
    $('ng-badges-count').textContent = Object.keys(owned).length + ' / ' + BADGES.length + ' badges obtenus';
}
