/* Outils communs : sauvegarde locale et raccourci d'accès aux éléments.
   Toutes les clés commencent par "daniel-" (ex. daniel-records). */

const Store = {
    prefix: 'daniel-',
    get(key, fallback) {
        try {
            const value = localStorage.getItem(this.prefix + key);
            return value === null ? fallback : JSON.parse(value);
        } catch (e) {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
        } catch (e) {}
    }
};

const $ = (id) => document.getElementById(id);
