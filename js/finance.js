/**
 * Represents a single financial transaction.
 */
class Transaction {
    constructor({ type, amount, category, date, note }) {
        this.id = crypto.randomUUID(); // Unique identifier
        this.type = type; // 'expense', 'income', 'savings', 'debt_payment'
        this.amount = parseFloat(amount);
        this.category = category;
        this.date = date; // YYYY-MM-DD
        this.note = note || '';
        this.timestamp = Date.now();
    }
}

/**
 * FinanceModel is the core OOP business logic layer managing the financial data.
 */
class FinanceModel {
    constructor(dbService) {
        this.db = dbService;
        this.transactions = [];
        this.listeners = [];
    }

    /**
     * Subscribe to data changes (Observer pattern).
     */
    subscribe(callback) {
        this.listeners.push(callback);
    }

    /**
     * Notify all subscribers that data has changed.
     */
    notify() {
        this.listeners.forEach(callback => callback(this.transactions));
    }

    /**
     * Loads all transactions from the local DB.
     */
    async loadData() {
        try {
            this.transactions = await this.db.getAllRecords('transactions');
            // Sort by date descending
            this.transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            this.notify();
            return this.transactions;
        } catch (error) {
            console.error("Failed to load transactions", error);
            throw error;
        }
    }

    /**
     * Adds a new transaction.
     */
    async addTransaction(data) {
        try {
            const tx = new Transaction(data);
            await this.db.addRecord('transactions', tx);
            
            // Update local state and notify
            this.transactions.unshift(tx);
            this.transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            this.notify();
            
            return tx;
        } catch (error) {
            console.error("Failed to add transaction", error);
            throw error;
        }
    }

    /**
     * Deletes a transaction.
     */
    async deleteTransaction(id) {
        try {
            await this.db.deleteRecord('transactions', id);
            this.transactions = this.transactions.filter(tx => tx.id !== id);
            this.notify();
        } catch (error) {
            console.error("Failed to delete transaction", error);
            throw error;
        }
    }

    /**
     * Returns total for a specific time window and type.
     */
    getTotal(type = null, daysBack = null) {
        let relevantTx = this.transactions;
        
        if (type) {
            relevantTx = relevantTx.filter(tx => tx.type === type);
        }
        
        if (daysBack !== null) {
            const cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - daysBack);
            const cutoffTime = cutoff.getTime();
            
            relevantTx = relevantTx.filter(tx => new Date(tx.date).getTime() >= cutoffTime);
        }

        return relevantTx.reduce((sum, tx) => sum + tx.amount, 0);
    }
}

// Global instance
window.financeModel = new FinanceModel(window.dbService);
