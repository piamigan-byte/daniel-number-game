/* Thèmes de couleurs */

const THEMES = [
    { id: 'vert',     name: 'Vert',            color: '#008000', bg: '#ffffff' },
    { id: 'rose',     name: 'Rose clair',      color: '#d81b60', bg: '#ffffff' },
    { id: 'orange',   name: 'Orange jaunâtre', color: '#f5a623', bg: '#ffffff' },
    { id: 'bordeaux', name: 'Rouge bordeaux',  color: '#800020', bg: '#ffffff' },
    { id: 'sombre',   name: 'Mode sombre',     color: '#2ecc71', bg: '#121212' }
];
const DEFAULT_THEME = 'vert';

function getTheme() {
    const saved = Store.get('theme', DEFAULT_THEME);
    return THEMES.some(t => t.id === saved) ? saved : DEFAULT_THEME;
}

function applyTheme(id) {
    const theme = THEMES.find(t => t.id === id) || THEMES[0];
    document.documentElement.setAttribute('data-theme', theme.id);
    const meta = $('meta-theme-color');
    if (meta) meta.setAttribute('content', theme.bg);
    Store.set('theme', theme.id);
    renderThemeList();
}

function renderThemeList() {
    const list = $('theme-list');
    if (!list) return;
    const current = getTheme();
    list.innerHTML = '';
    THEMES.forEach(t => {
        const b = document.createElement('button');
        b.className = 'theme-btn';
        const dot = document.createElement('span');
        dot.className = 'theme-dot';
        dot.style.background = t.color;
        const label = document.createElement('span');
        label.textContent = t.name + (t.id === current ? '  ✓' : '');
        b.appendChild(dot);
        b.appendChild(label);
        b.addEventListener('click', () => applyTheme(t.id));
        list.appendChild(b);
    });
}

function initThemes() {
    applyTheme(getTheme());
}
