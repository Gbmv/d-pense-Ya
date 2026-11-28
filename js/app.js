import { MONTHLY_THEMES } from './config.js';
import {
    loadBudgets,
    saveBudgetsToStorage,
    loadExpenses,
    saveExpensesToStorage,
    loadAchievements,
    saveAchievementsToStorage,
    syncWithCoupleApp
} from './storage.js';
import {
    showToast,
    applyMonthlyTheme,
    populateCategorySelect,
    renderDashboard,
    toggleBudgetModal,
    renderBudgetInputs,
    getExpenseStreaks,
    STREAK_MILESTONES
} from './ui.js';

const MONTH_KEYS = Object.keys(MONTHLY_THEMES).sort();

const state = {
    currentMonth: new Date().toISOString().slice(0, 7),
    budgets: loadBudgets(),
    expenses: loadExpenses(),
    achievements: loadAchievements(),
    manualMonthKey: null,
    budgetDraft: null
};

const historicalBestStreak = getExpenseStreaks(state.expenses).best;
if (historicalBestStreak > state.achievements.bestStreak) {
    state.achievements.bestStreak = historicalBestStreak;
    saveAchievementsToStorage(state.achievements);
}

function updateBudgetDraftFromInputs() {
    document.querySelectorAll('.budget-edit-input').forEach(input => {
        const idx = Number(input.dataset.idx);
        if (!state.budgetDraft || !state.budgetDraft[idx]) return;
        state.budgetDraft[idx].budget = parseFloat(input.value) || 0;
    });
}

function handleDeleteExpense(id) {
    state.expenses = state.expenses.filter(e => e.id !== id);
    saveExpensesToStorage(state.expenses);
    showToast('🗑️ Dépense supprimée');
    renderDashboard(state, handleDeleteExpense);
}

function setupEventListeners() {
    const monthInput = document.getElementById('month-selector');
    monthInput.value = state.currentMonth;
    monthInput.addEventListener('change', (e) => {
        if (!e.target.value) return;
        state.currentMonth = e.target.value;
        state.manualMonthKey = null;
        applyMonthlyTheme(state.currentMonth, null);
        renderDashboard(state, handleDeleteExpense);
    });

    // Bouton 🎨 : permet de prévisualiser les 12 thèmes mois par mois
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
        const activeKey = state.manualMonthKey || state.currentMonth.split('-')[1];
        const nextIdx = (MONTH_KEYS.indexOf(activeKey) + 1) % MONTH_KEYS.length;
        state.manualMonthKey = MONTH_KEYS[nextIdx];
        applyMonthlyTheme(state.currentMonth, state.manualMonthKey);
        showToast(`Aperçu : ${MONTHLY_THEMES[state.manualMonthKey].label}`);
    });

    document.getElementById('expense-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const desc = document.getElementById('desc').value.trim();
        const fullAmount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const isCouple = document.getElementById('is-couple').checked;

        const personalAmount = isCouple ? (fullAmount / 2) : fullAmount;

        const newExpense = {
            id: Date.now().toString(),
            month: state.currentMonth,
            desc,
            fullAmount,
            personalAmount,
            category,
            isCouple,
            paidBy: 'Alissa',
            createdAt: new Date().toISOString()
        };

        const previousBestStreak = state.achievements.bestStreak;
        state.expenses.push(newExpense);
        saveExpensesToStorage(state.expenses);
        const streaks = getExpenseStreaks(state.expenses);
        state.achievements.bestStreak = Math.max(previousBestStreak, streaks.best);
        const unlockedMilestone = STREAK_MILESTONES.find(milestone =>
            previousBestStreak < milestone && state.achievements.bestStreak >= milestone
        );
        if (state.achievements.bestStreak > previousBestStreak) {
            saveAchievementsToStorage(state.achievements);
        }

        if (isCouple) {
            await syncWithCoupleApp(newExpense);
        }

        const successMessage = isCouple
            ? `💑 « ${desc} » envoyé vers Dépense Couple !`
            : `✅ Dépense « ${desc} » ajoutée !`;
        showToast(
            unlockedMilestone
                ? `${successMessage} 🎉 Badge ${unlockedMilestone} jours débloqué !`
                : successMessage,
            Boolean(unlockedMilestone)
        );

        e.target.reset();
        renderDashboard(state, handleDeleteExpense);
    });

    document.getElementById('open-budget-modal-btn').addEventListener('click', () => {
        state.budgetDraft = structuredClone(state.budgets);
        toggleBudgetModal(state.budgetDraft);
    });

    document.getElementById('close-budget-modal-btn').addEventListener('click', () => {
        toggleBudgetModal(state.budgets);
        state.budgetDraft = null;
    });

    document.getElementById('add-budget-category-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('new-budget-category-name');
        const name = nameInput.value.trim();

        if (!name) {
            showToast('Entre un nom pour la catégorie.');
            return;
        }

        if (state.budgetDraft.some(category => category.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
            showToast('Cette catégorie existe déjà.');
            return;
        }

        updateBudgetDraftFromInputs();
        state.budgetDraft.push({
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name,
            icon: '🏷️',
            budget: 0
        });
        renderBudgetInputs(state.budgetDraft);
        nameInput.value = '';
        nameInput.focus();
        showToast('Catégorie ajoutée. Enregistre les budgets pour la sauvegarder.');
    });

    document.getElementById('save-budgets-btn').addEventListener('click', () => {
        updateBudgetDraftFromInputs();
        state.budgets = state.budgetDraft;
        saveBudgetsToStorage(state.budgets);
        toggleBudgetModal(state.budgets);
        state.budgetDraft = null;
        populateCategorySelect(state.budgets);
        renderDashboard(state, handleDeleteExpense);
        showToast('✨ Budgets enregistrés avec succès !');
    });
}

function init() {
    populateCategorySelect(state.budgets);
    applyMonthlyTheme(state.currentMonth);
    setupEventListeners();
    renderDashboard(state, handleDeleteExpense);
}

init();