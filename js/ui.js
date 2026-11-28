import { MONTHLY_THEMES } from './config.js';

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

export function formatCurrency(val) {
    return Number(val).toFixed(2).replace('.', ',');
}

export function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('opacity-0');
    setTimeout(() => toast.classList.add('opacity-0'), 3500);
}

export function applyMonthlyTheme(monthStr, manualMonthKey = null) {
    const monthKey = manualMonthKey || (monthStr ? monthStr.split('-')[1] : '11');
    const theme = MONTHLY_THEMES[monthKey] || MONTHLY_THEMES['11'];

    document.body.className = `min-h-screen pb-20 ${theme.class}`;
    document.getElementById('season-icon').textContent = theme.icon;
    document.getElementById('season-label').textContent = theme.label;
}

export function populateCategorySelect(budgets) {
    const catSelect = document.getElementById('category');
    if (!catSelect) return;
    catSelect.innerHTML = budgets
        .map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
        .join('');
}

export function renderDashboard(state, onDeleteExpense) {
    const monthExpenses = state.expenses.filter(e => e.month === state.currentMonth);
    
    const totalBudget = state.budgets.reduce((acc, cat) => acc + Number(cat.budget), 0);
    const totalSpent = monthExpenses.reduce((acc, exp) => acc + Number(exp.personalAmount), 0);
    const remaining = totalBudget - totalSpent;
    const globalPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

    document.getElementById('total-spent').textContent = formatCurrency(totalSpent);
    document.getElementById('total-budget').textContent = formatCurrency(totalBudget);
    
    const globalBar = document.getElementById('global-progress');
    globalBar.style.width = `${globalPct}%`;
    globalBar.style.backgroundColor = totalSpent > totalBudget ? '#ef4444' : 'var(--accent)';

    const statusText = document.getElementById('budget-status-text');
    if (remaining >= 0) {
        statusText.textContent = `✨ Il te reste ${formatCurrency(remaining)} $ sur ton budget global`;
        statusText.className = 'text-xs mt-2 font-medium text-emerald-600';
    } else {
        statusText.textContent = `⚠️ Budget dépassé de ${formatCurrency(Math.abs(remaining))} $`;
        statusText.className = 'text-xs mt-2 font-semibold text-red-500';
    }

    renderCategories(state.budgets, monthExpenses);
    renderTransactions(state.budgets, monthExpenses, onDeleteExpense);
}

function renderCategories(budgets, monthExpenses) {
    const catList = document.getElementById('categories-list');
    if (!catList) return;
    catList.innerHTML = '';

    budgets.forEach(cat => {
        const spentInCat = monthExpenses
            .filter(e => e.category === cat.id)
            .reduce((acc, e) => acc + Number(e.personalAmount), 0);
        
        const pct = cat.budget > 0 ? (spentInCat / cat.budget) * 100 : 0;
        const clampedPct = Math.min(pct, 100);
        
        let barColor = 'var(--accent)';
        if (pct >= 100) barColor = '#ef4444';
        else if (pct >= 80) barColor = '#f59e0b';

        catList.innerHTML += `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="font-semibold">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span>
                    <span class="text-xs font-medium">
                        <strong class="${pct > 100 ? 'text-red-500' : ''}">${formatCurrency(spentInCat)} $</strong> 
                        <span class="opacity-60">/ ${Number(cat.budget).toFixed(0)} $</span>
                    </span>
                </div>
                <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500" style="width: ${clampedPct}%; background-color: ${barColor};"></div>
                </div>
            </div>
        `;
    });
}

function renderTransactions(budgets, monthExpenses, onDeleteExpense) {
    const txList = document.getElementById('transactions-list');
    if (!txList) return;

    if (monthExpenses.length === 0) {
        txList.innerHTML = `<p class="text-xs opacity-60 text-center py-4">Aucune dépense enregistrée pour ce mois.</p>`;
        return;
    }

    txList.innerHTML = monthExpenses.slice().reverse().map(exp => {
        const cat = budgets.find(c => c.id === exp.category) || { icon: '💸', name: 'Autre' };
        return `
            <div class="pt-2.5 flex justify-between items-center">
                <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-sm font-semibold">${cat.icon} ${exp.desc}</span>
                        ${exp.isCouple ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 font-bold">💑 Couple (Total : ${formatCurrency(exp.fullAmount)} $)</span>` : ''}
                    </div>
                    <span class="text-[11px] opacity-60">${escapeHtml(cat.name)}</span>
                </div>
                <div class="flex items-center gap-3">
                    <span class="font-bold text-sm">-${formatCurrency(exp.personalAmount)} $</span>
                    <button data-delete-id="${exp.id}" title="Supprimer" aria-label="Supprimer cette dépense" class="delete-expense-btn text-xs text-slate-300 hover:text-red-500">✕</button>
                </div>
            </div>
        `;
    }).join('');

    txList.querySelectorAll('.delete-expense-btn').forEach(btn => {
        btn.addEventListener('click', () => onDeleteExpense(btn.dataset.deleteId));
    });
}

export function renderBudgetInputs(budgets) {
    const container = document.getElementById('budget-inputs');
    container.innerHTML = budgets.map((cat, idx) => `
        <div class="flex items-center justify-between gap-3">
            <label class="text-sm font-medium">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</label>
            <input type="number" step="1" min="0" data-idx="${idx}" value="${Number(cat.budget) || 0}" class="budget-edit-input w-28 px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-right font-semibold">
        </div>
    `).join('');
}

export function toggleBudgetModal(budgets) {
    const modal = document.getElementById('budget-modal');
    if (!modal) return;
    modal.classList.toggle('hidden');
    modal.classList.toggle('flex');

    if (!modal.classList.contains('hidden')) {
        renderBudgetInputs(budgets);
    }
}