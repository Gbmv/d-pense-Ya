export const USE_FIREBASE = false;

export const DEFAULT_CATEGORIES = [
    { id: 'housing', name: 'Logement', icon: '🏠', budget: 0 },
    { id: 'food', name: 'Alimentation', icon: '🛒', budget: 0 },
    { id: 'transport', name: 'Transport', icon: '🚗', budget: 0 },
    { id: 'health', name: 'Santé', icon: '💊', budget: 0 },
    { id: 'leisure', name: 'Loisirs', icon: '🎉', budget: 0 },
    { id: 'other', name: 'Autre', icon: '💸', budget: 0 }
];

export const COUPLE_CATEGORY_MAP = {
    housing: 'maison',
    food: 'epicerie',
    transport: 'transport',
    health: 'sante',
    leisure: 'loisirs',
    other: 'maison'
};

export const MONTHLY_THEMES = {
    '01': { label: 'Hiver', icon: '❄️', class: 'theme-01' },
    '02': { label: 'Saint-Valentin', icon: '💗', class: 'theme-02' },
    '03': { label: 'Printemps', icon: '🌱', class: 'theme-03' },
    '04': { label: 'Fleurs', icon: '🌸', class: 'theme-04' },
    '05': { label: 'Lilas', icon: '💜', class: 'theme-05' },
    '06': { label: "Été", icon: '☀️', class: 'theme-06' },
    '07': { label: 'Plage', icon: '🏖️', class: 'theme-07' },
    '08': { label: 'Coucher de soleil', icon: '🌅', class: 'theme-08' },
    '09': { label: 'Rentrée', icon: '🍂', class: 'theme-09' },
    '10': { label: 'Automne', icon: '🎃', class: 'theme-10' },
    '11': { label: 'Cocooning', icon: '🍁', class: 'theme-11' },
    '12': { label: 'Fêtes', icon: '🎄', class: 'theme-12' }
};
