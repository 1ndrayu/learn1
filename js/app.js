/**
 * App.js binds the DOM UI to the Finance and Scoring models.
 */

document.addEventListener('DOMContentLoaded', async () => {
    const model = window.financeModel;
    const engine = window.scoreEngine;

    // DOM Elements - Form
    const footerFormWrapper = document.getElementById('footer-form-wrapper');
    const toggleFormBtn = document.getElementById('toggle-form-btn');
    const glassFooter = document.querySelector('.glass-footer');
    const form = document.getElementById('transaction-form');
    const formStatus = document.getElementById('form-status');
    const txList = document.getElementById('transaction-list');
    const syncBtn = document.getElementById('sync-btn');
    
    // Score Dashboard Elements
    const mainScoreValue = document.getElementById('main-score-value');
    const mainScoreRing = document.getElementById('main-score-ring');
    const spendPatternValue = document.getElementById('spend-pattern-value');
    const spendPatternSubtext = document.getElementById('spend-pattern-subtext');
    const savingsRatioValue = document.getElementById('savings-ratio-value');
    const emergencyFundValue = document.getElementById('emergency-fund-value');
    const debtRiskValue = document.getElementById('debt-risk-value');
    const debtRiskSubtext = document.getElementById('debt-risk-subtext');

    /**
     * Formatting Utilities
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const getIconForType = (type) => {
        switch(type) {
            case 'expense': return { icon: 'shopping_cart', color: 'var(--text-dark)' };
            case 'income': return { icon: 'payments', color: 'var(--primary-brand)' };
            case 'savings': return { icon: 'savings', color: 'var(--primary-accent)' };
            case 'debt_payment': return { icon: 'credit_score', color: 'var(--text-muted)' };
            default: return { icon: 'receipt', color: 'var(--border-color)' };
        }
    };

    /**
     * UI Updaters
     */
    const updateDashboard = () => {
        // If no transactions yet
        if (model.transactions.length === 0) {
            mainScoreValue.textContent = '--';
            mainScoreRing.style.strokeDashoffset = 264; // empty circle
            spendPatternValue.textContent = '--';
            spendPatternSubtext.textContent = 'Waiting for data';
            savingsRatioValue.textContent = '--%';
            emergencyFundValue.textContent = '--';
            debtRiskValue.textContent = '--%';
            return;
        }

        // Main Score
        const score = engine.getOverallScore();
        mainScoreValue.textContent = score;
        
        // Animate Ring (max score 900, min 300)
        // 264 is the circumference of the circle
        const normalizedScore = Math.max(0, score - 300) / 600; // 0.0 to 1.0
        const dashOffset = 264 - (264 * normalizedScore);
        mainScoreRing.style.strokeDashoffset = dashOffset;
        
        // Color ring based on score
        if (score >= 700) mainScoreRing.style.stroke = 'var(--primary-accent)';
        else if (score >= 500) mainScoreRing.style.stroke = 'var(--text-muted)';
        else mainScoreRing.style.stroke = 'var(--text-dark)';

        // Pattern
        const pattern = engine.getSpendingPattern();
        if (pattern.category !== 'None') {
            spendPatternValue.textContent = pattern.category;
            spendPatternSubtext.textContent = `${formatCurrency(pattern.amount)} - ${pattern.message}`;
        }

        // Savings Ratio
        const ratio = engine.getSavingsRatio();
        savingsRatioValue.textContent = `${ratio.toFixed(1)}%`;
        if (ratio >= 20) savingsRatioValue.style.color = 'var(--primary-accent)';
        else savingsRatioValue.style.color = 'var(--text-dark)';

        // Emergency Fund
        const eFund = engine.getEmergencyFundScore();
        emergencyFundValue.textContent = `${eFund.toFixed(1)} mo`;
        if (eFund >= 6) emergencyFundValue.style.color = 'var(--primary-accent)';
        else emergencyFundValue.style.color = 'var(--text-dark)';

        // Debt Risk
        const debtRisk = engine.getDebtRisk();
        debtRiskValue.textContent = `${debtRisk.toFixed(1)}%`;
        if (debtRisk > 30) {
            debtRiskValue.style.color = 'var(--text-dark)';
            debtRiskSubtext.textContent = 'High risk';
        } else {
            debtRiskValue.style.color = 'var(--text-dark)';
            debtRiskSubtext.textContent = 'Safe zone';
        }
    };

    const updateTransactionList = () => {
        txList.innerHTML = '';
        
        if (model.transactions.length === 0) {
            txList.innerHTML = `
                <div class="empty-state">
                    <span class="material-icons-round empty-icon">receipt_long</span>
                    <p>No transactions yet.</p>
                </div>
            `;
            return;
        }

        // Only show latest 20 txs
        const displayLimit = Math.min(model.transactions.length, 20);

        for (let i = 0; i < displayLimit; i++) {
            const tx = model.transactions[i];
            const { icon, color } = getIconForType(tx.type);
            
            const div = document.createElement('div');
            div.className = 'tx-item';
            div.innerHTML = `
                <div class="tx-info">
                    <div class="tx-icon" style="background-color: ${color}">
                        <span class="material-icons-round">${icon}</span>
                    </div>
                    <div class="tx-details">
                        <h4>${tx.category.charAt(0).toUpperCase() + tx.category.slice(1)} ${tx.note ? ` - ${tx.note}` : ''}</h4>
                        <p>${formatDate(tx.date)}</p>
                    </div>
                </div>
                <div class="tx-amount ${tx.type}">
                    ${tx.type === 'expense' ? '-' : '+'}${formatCurrency(tx.amount)}
                </div>
            `;
            txList.appendChild(div);
        }
    };

    /**
     * Event Listeners
     */
    if (syncBtn) {
        syncBtn.addEventListener('click', async () => {
             const success = await window.fsService.initializeSync();
             if (success) {
                 syncBtn.classList.add('synced');
                 syncBtn.title = "Syncing to Local File";
                 // Trigger an immediate sync of current data
                 window.financeModel.getAllTransactions().then(data => {
                     window.fsService.syncToFile(data);
                 });
             }
        });
    }

    model.subscribe(() => {
        updateDashboard();
        updateTransactionList();
    });

    toggleFormBtn.addEventListener('click', () => {
        glassFooter.classList.toggle('expanded');
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const type = document.getElementById('tx-type').value;
        const amount = document.getElementById('tx-amount').value;
        const category = document.getElementById('tx-category').value;
        let date = document.getElementById('tx-date').value;
        const note = document.getElementById('tx-note').value;

        // If no date, use today
        if (!date) {
            date = new Date().toISOString().split('T')[0];
        }

        try {
            await model.addTransaction({ type, amount, category, date, note });
            
            // Reset form
            form.reset();
            // Default select values
            document.getElementById('tx-type').value = 'expense';
            document.getElementById('tx-category').value = 'food';
            document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];

            formStatus.textContent = 'Transaction saved!';
            formStatus.className = 'form-status success';
            setTimeout(() => { formStatus.textContent = ''; }, 3000);
            
            // Auto-collapse after adding
            setTimeout(() => {
                glassFooter.classList.remove('expanded');
            }, 800);
            
        } catch (error) {
            formStatus.textContent = 'Error saving transaction.';
            formStatus.className = 'form-status error';
            console.error(error);
        }
    });

    /**
     * Initialization
     */
    // Set default date to today
    document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];

    // Load initial data
    try {
        await model.loadData();
    } catch (e) {
        console.error("Failed to initialize database", e);
    }
});
