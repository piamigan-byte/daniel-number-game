/* Application : navigation entre les écrans, écran de démarrage, démarrage général */

function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('hidden', s.id !== 'screen-' + name);
    });
    if (name === 'ng-levels') renderLevels();
    else if (name === 'ng-records') renderRecords();
    else if (name === 'ng-badges') renderBadges();
    else if (name === 'quiz') renderQuiz();
    else if (name === 'settings') renderThemeList();
    window.scrollTo(0, 0);
}

let splashDone = false;
function hideSplash() {
    if (splashDone) return;
    splashDone = true;
    const splash = document.getElementById('splash');
    if (!splash) return;
    splash.classList.add('splash-out');
    setTimeout(() => splash.remove(), 700);
}

/* Bandeau rouge en bas de l'écran : affiche le problème directement sur le téléphone */
function showError(text) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:200;padding:12px;background:#b00020;color:#fff;font-size:14px;text-align:left;';
    box.textContent = text;
    document.body.appendChild(box);
}

/* Liste les fichiers qui n'ont pas été chargés (absents, mal nommés ou incomplets) */
function missingFiles() {
    const missing = [];
    if (typeof Store === 'undefined') missing.push('js/storage.js');
    if (typeof initThemes === 'undefined') missing.push('js/themes.js');
    if (typeof BADGES === 'undefined') missing.push('js/badges.js');
    if (typeof initNumberGame === 'undefined') missing.push('js/number-game.js');
    if (typeof initQuiz === 'undefined') missing.push('js/culture-quiz.js');
    if (typeof CULTURE_FACTS === 'undefined') missing.push('data/culture-facts.js');
    if (typeof MOTIVATIONAL_MESSAGES === 'undefined') missing.push('data/motivational-messages.js');
    return missing;
}
/* Vérifie que tous les fichiers du cache sont bien en ligne (sinon le Service Worker ne s'installe pas) */
const ASSET_LIST = [
    'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png',
    'css/style.css', 'css/themes.css', 'css/animations.css',
    'js/storage.js', 'js/themes.js', 'js/badges.js', 'js/number-game.js', 'js/culture-quiz.js', 'js/app.js',
    'data/culture-facts.js', 'data/motivational-messages.js'
];
function checkAssets() {
    Promise.all(ASSET_LIST.map(p =>
        fetch(p, { cache: 'no-store' }).then(r => (r.ok ? null : p)).catch(() => p)
    )).then(results => {
        const failed = results.filter(Boolean);
        if (failed.length > 0) showError('Introuvable(s) en ligne : ' + failed.join(', '));
    });
}
function initApp() {
    const splash = document.getElementById('splash');
    if (splash) splash.addEventListener('click', hideSplash);
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(hideSplash, reduceMotion ? 600 : 2400);

    document.addEventListener('click', function (event) {
        const target = event.target.closest('[data-go]');
        if (target) showScreen(target.dataset.go);
    });

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch((err) => console.log('Erreur Service Worker', err));
        });
    }

    const missing = missingFiles();
    if (missing.length > 0) {
        showError('Fichier(s) manquant(s), mal nommé(s) ou incomplet(s) : ' + missing.join(', '));
        return;
    }

    try {
        initThemes();
        initNumberGame();
        initQuiz();
        showScreen('home');
    } catch (e) {
        showError('Erreur au démarrage : ' + e.message);
    }
}

initApp();
