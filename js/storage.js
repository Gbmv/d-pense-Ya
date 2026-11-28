import { USE_FIREBASE, DEFAULT_CATEGORIES, COUPLE_CATEGORY_MAP } from './config.js';

const BUDGETS_KEY = 'alissa_budgets';
const EXPENSES_KEY = 'alissa_expenses';
const COUPLE_QUEUE_KEY = 'shared_couple_expenses';

export function loadBudgets() {
    return JSON.parse(localStorage.getItem(BUDGETS_KEY)) || structuredClone(DEFAULT_CATEGORIES);
}

export function saveBudgetsToStorage(budgets) {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
}

export function loadExpenses() {
    return JSON.parse(localStorage.getItem(EXPENSES_KEY)) || [];
}

export function saveExpensesToStorage(expenses) {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}

export async function syncWithCoupleApp(expense) {
    const couplePayload = {
        description: expense.desc,
        montant: expense.fullAmount,
        payePar: 'Alissa',
        categorie: COUPLE_CATEGORY_MAP[expense.category] || 'maison',
        mois: expense.month,
        source: 'mon-budget-app',
        createdAt: expense.createdAt
    };

    if (USE_FIREBASE) {
        // Exemple Firestore :
        // await addDoc(collection(db, "depenses_couple"), couplePayload);
    } else {
        const queue = JSON.parse(localStorage.getItem(COUPLE_QUEUE_KEY)) || [];
        queue.push(couplePayload);
        localStorage.setItem(COUPLE_QUEUE_KEY, JSON.stringify(queue));
    }
}