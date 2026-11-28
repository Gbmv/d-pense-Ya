import { MONTHLY_THEMES } from './config.js';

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