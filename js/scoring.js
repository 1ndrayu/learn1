/**
 * ScoreEngine handles all the complex calculations for financial indicators.
 */
class ScoreEngine {
    constructor(financeModel) {
        this.model = financeModel;
    }

    /**
     * Calculates Savings Ratio (Savings / Total Income)
     * Target: > 20%
     */
    getSavingsRatio() {
        const income = this.model.getTotal('income', 30) || 1; // avoid div by 0
        const savings = this.model.getTotal('savings', 30);
        return (savings / income) * 100;
    }

    /**
     * Calculates Debt-to-Income Ratio
     * Target: < 30%
     */
    getDebtRisk() {
        const income = this.model.getTotal('income', 30) || 1;
        const debtPayments = this.model.getTotal('debt_payment', 30);
        return (debtPayments / income) * 100;
    }

    /**
     * Calculates Emergency Fund Status (Months of Expenses saved)
     * Target: 6 months
     */
    getEmergencyFundScore() {
        const totalSavings = this.model.getTotal('savings'); // all time
        const monthExpenses = this.model.getTotal('expense', 30) || 1;
        return totalSavings / monthExpenses;
    }

    /**
     * Identifies spending pattern anomalies or highest category
     */
    getSpendingPattern() {
        const expenses = this.model.transactions.filter(tx => tx.type === 'expense' && new Date(tx.date).getTime() >= (Date.now() - 30 * 24 * 60 * 60 * 1000));
        
        if (expenses.length === 0) return { category: 'None', message: 'Not enough data' };

        const categoryTotals = expenses.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});

        const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
        const highestCategory = sortedCategories[0];
        const secondHighest = sortedCategories[1] ? sortedCategories[1][1] : 0;

        let message = 'Balanced spending';
        if (highestCategory[1] > (this.model.getTotal('income', 30) * 0.4)) {
            message = 'High allocation warning';
        }

        return {
            category: highestCategory[0].charAt(0).toUpperCase() + highestCategory[0].slice(1),
            amount: highestCategory[1],
            message: message
        };
    }

    /**
     * Generates a CIBIL-like daily spend score (300 - 900)
     */
    getOverallScore() {
        // If no income, baseline score
        if (this.model.transactions.length === 0) return 0; // Wait for data

        let score = 300; // Base score
        const maxScore = 900;
        const availablePoints = maxScore - score;

        // Weights
        // Savings Ratio: 35%
        // Debt Risk: 35%
        // Emergency Fund: 20%
        // Active Tracking (tx volume): 10%

        // 1. Savings Ratio Contribution (Max 210 pts)
        const savingsRatio = this.getSavingsRatio();
        let savingsPoints = (savingsRatio / 20) * 210; // 20% gets full points
        savingsPoints = Math.min(savingsPoints, 210);

        // 2. Debt Risk Contribution (Max 210 pts)
        const debtRisk = this.getDebtRisk();
        // Lower is better. 0% debt = 210pts, >50% debt = 0pts
        let debtPoints = 210 - ((debtRisk / 50) * 210);
        debtPoints = Math.max(0, Math.min(debtPoints, 210));

        // 3. Emergency Fund Contribution (Max 120 pts)
        const eFundMonths = this.getEmergencyFundScore();
        let eFundPoints = (eFundMonths / 6) * 120; // 6 months gets full pts
        eFundPoints = Math.min(eFundPoints, 120);

        // 4. Active Tracking Contribution (Max 60 pts)
        const recentTxCount = this.model.transactions.filter(tx => new Date(tx.date).getTime() >= (Date.now() - 30 * 24 * 60 * 60 * 1000)).length;
        let trackingPoints = (recentTxCount / 10) * 60; // 10 tx a month full pts
        trackingPoints = Math.min(trackingPoints, 60);

        score += (savingsPoints + debtPoints + eFundPoints + trackingPoints);
        
        return Math.round(score);
    }
}

// Global Instance
window.scoreEngine = new ScoreEngine(window.financeModel);
