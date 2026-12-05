/* Culture Quiz : une info de culture générale tirée au hasard, sans répétition
   jusqu'à épuisement des 100 infos, puis un nouveau cycle commence. */

const CATEGORY_EMOJI = {
    'Astronomie': '🌌', 'Biologie': '🧬', 'Médecine': '🩺', 'Géographie': '🌍', 'Histoire': '🏛️',
    'Technologie': '💻', 'Physique': '⚛️', 'Chimie': '🧪', 'Monde animal': '🐘', 'Culture générale': '🎓'
};

/* Tirage pur (sans accès à l'écran) : prend l'état sauvegardé, renvoie l'info tirée et le nouvel état.
   état = { remaining: [ids pas encore tirés], cycle: numéro du cycle, last: dernier id tiré } */
function drawFromState(state, allIds, rnd) {
    const valid = new Set(allIds);
    let cycle = state.cycle || 1;
    let remaining;
    if (Array.isArray(state.remaining)) {
        remaining = state.remaining.filter(id => valid.has(id));
        if (remaining.length === 0) {
            cycle += 1;
            remaining = allIds.slice();
        }
    } else {
        remaining = allIds.slice();
    }
    let index = Math.floor(rnd() * remaining.length);
    if (remaining[index] === state.last && remaining.length > 1) {
        index = (index + 1) % remaining.length;
    }
    const id = remaining[index];
    remaining.splice(index, 1);
    return { id: id, state: { remaining: remaining, cycle: cycle, last: id } };
}

function renderQuiz() {
    const state = Store.get('quiz', {});
    const total = CULTURE_FACTS.length;
    const fact = CULTURE_FACTS.find(f => f.id === state.last);
    const card = $('quiz-card');
    card.innerHTML = '';

    if (!fact) {
        const p = document.createElement('p');
        p.className = 'fact-text';
        p.textContent = 'Appuie sur « Nouvelle info » pour découvrir une information.';
        card.appendChild(p);
    } else {
        const chip = document.createElement('div');
        chip.className = 'chip';
        chip.textContent = (CATEGORY_EMOJI[fact.category] || '') + ' ' + fact.category;
        const title = document.createElement('p');
        title.className = 'fact-title';
        title.textContent = fact.title;
        card.appendChild(chip);
        card.appendChild(title);
        if (fact.fact) {
            const text = document.createElement('p');
            text.className = 'fact-text';
            text.textContent = fact.fact;
            card.appendChild(text);
        }
    }

    const done = Array.isArray(state.remaining) ? total - state.remaining.length : 0;
    $('quiz-progress').textContent = `Cycle ${state.cycle || 1} · ${done} / ${total} infos découvertes`;
}

function nextFact() {
    const ids = CULTURE_FACTS.map(f => f.id);
    const result = drawFromState(Store.get('quiz', {}), ids, Math.random);
    Store.set('quiz', result.state);
    renderQuiz();
}

function initQuiz() {
    $('quiz-next').addEventListener('click', nextFact);
    }
