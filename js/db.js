/**
 * DatabaseService handles all IndexedDB operations.
 * It ensures ACID properties (Atomicity, Consistency, Isolation, Durability)
 * through native IndexedDB transactions.
 */
class DatabaseService {
    constructor(dbName = 'FinScoreDB', version = 1) {
        this.dbName = dbName;
        this.version = version;
        this.db = null;
        this.initPromise = this.init();
    }

    /**
     * Initializes the IndexedDB connection and schema.
     */
    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = (event) => {
                console.error("Database error:", event.target.errorCode);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Transactions store
                if (!db.objectStoreNames.contains('transactions')) {
                    const objectStore = db.createObjectStore('transactions', { keyPath: 'id' });
                    // Indexes for optimized querying
                    objectStore.createIndex('date', 'date', { unique: false });
                    objectStore.createIndex('type', 'type', { unique: false });
                    objectStore.createIndex('category', 'category', { unique: false });
                }
            };
        });
    }

    /**
     * Ensures db is initialized before executing operations.
     */
    async getDb() {
        if (!this.db) {
            await this.initPromise;
        }
        return this.db;
    }

    /**
     * Adds a new record with ACID properties (Atomicity is guaranteed by IDB transaction).
     */
    async addRecord(storeName, record) {
        const db = await this.getDb();
        return new Promise((resolve, reject) => {
            // ReadWrite transaction
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);

            const request = store.add(record);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
            
            // Ensures full Atomicity - if anything fails during transaction completion, it rolls back
            transaction.onabort = () => reject(new Error('Transaction aborted'));
            transaction.onerror = () => reject(transaction.error);
        });
    }

    /**
     * Retrieves all records from a specific store.
     */
    async getAllRecords(storeName) {
        const db = await this.getDb();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Deletes a record by its key.
     */
    async deleteRecord(storeName, key) {
        const db = await this.getDb();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Clears an entire store.
     */
    async clearStore(storeName) {
        const db = await this.getDb();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
}

// Export as a global singleton for basic HTML inclusion
window.dbService = new DatabaseService();
