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
    const splash = $('splash');
    splash.classList.add('splash-out');
    setTimeout(() => splash.remove(), 700);
}

function initApp() {
    initThemes();
    initNumberGame();
    initQuiz();

    document.addEventListener('click', function (event) {
        const target = event.target.closest('[data-go]');
        if (target) showScreen(target.dataset.go);
    });

    $('splash').addEventListener('click', hideSplash);
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(hideSplash, reduceMotion ? 600 : 2400);

    showScreen('home');

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch((err) => console.log('Erreur Service Worker', err));
        });
    }
}

initApp();
