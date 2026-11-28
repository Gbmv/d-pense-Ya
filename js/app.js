import { THEMES } from './config.js';
import {
    loadBudgets,
    saveBudgetsToStorage,
    loadExpenses,
    saveExpensesToStorage,
    syncWithCoupleApp
} from './storage.js';
import {
    formatCurrency,
    showToast,
    applySeasonalTheme,
    populateCategorySelect,
    renderDashboard,
    toggleBudgetModal
} from './ui.js';

const state = {
    currentMonth: new Date().toISOString().slice(0, 7),
    budgets: loadBudgets(),
    expenses: loadExpenses(),
    manualThemeIndex: -1
};

function handleDeleteExpense(id) {
    state.expenses = state.expenses.filter(e => e.id !== id);
    saveExpensesToStorage(state.expenses);
    showToast('🗑️ Dépense supprimée');
    renderDashboard(state, handleDeleteExpense);
}

function setupEventListeners() {
    // Sélecteur de mois
    const monthInput = document.getElementById('month-selector');
    monthInput.value = state.currentMonth;
    monthInput.addEventListener('change', (e) => {
        state.currentMonth = e.target.value;
        state.manualThemeIndex = -1;
        applySeasonalTheme(state.currentMonth, state.manualThemeIndex);
        renderDashboard(state, handleDeleteExpense);
    });

    // Changement manuel de thème
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
        state.manualThemeIndex = (state.manualThemeIndex + 1) % THEMES.length;
        applySeasonalTheme(state.currentMonth, state.manualThemeIndex);
        showToast(`Thème appliqué : ${THEMES[state.manualThemeIndex].label}`);
    });

    // Formulaire de dépense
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

        state.expenses.push(newExpense);
        saveExpensesToStorage(state.expenses);

        if (isCouple) {
            await syncWithCoupleApp(newExpense);
        } else {
            showToast(`✅ Dépense « ${desc} » ajoutée !`);
        }

        e.target.reset();
        renderDashboard(state, handleDeleteExpense);
    });

    // Modale des budgets
    document.getElementById('open-budget-modal-btn').addEventListener('click', () => {
        toggleBudgetModal(state.budgets);
    });

    document.getElementById('close-budget-modal-btn').addEventListener('click', () => {
        toggleBudgetModal(state.budgets);
    });

    document.getElementById('save-budgets-btn').addEventListener('click', () => {
        document.querySelectorAll('.budget-edit-input').forEach(input => {
            const idx = input.getAttribute('data-idx');
            state.budgets[idx].budget = parseFloat(input.value) || 0;
        });
        saveBudgetsToStorage(state.budgets);
        toggleBudgetModal(state.budgets);
        renderDashboard(state, handleDeleteExpense);
        showToast('✨ Budgets enregistrés avec succès !');
    });
}

function init() {
    populateCategorySelect(state.budgets);
    applySeasonalTheme(state.currentMonth, state.manualThemeIndex);
    setupEventListeners();
    renderDashboard(state, handleDeleteExpense);
}

init();