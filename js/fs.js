/**
 * fs.js - Handles the File System Access API
 * Allows the user to select a local file to persist `FinscoreData.json`.
 * Once the handle is obtained, the system quietly syncs on every data mutation.
 */

class FileSystemService {
    constructor() {
        this.fileHandle = null;
    }

    /**
     * Attempts to open the save file picker.
     * Required to be triggered by a direct user gesture (e.g., button click).
     */
    async initializeSync() {
        if (!('showSaveFilePicker' in window)) {
            console.warn('File System Access API is not supported in this browser.');
            return false;
        }

        try {
            this.fileHandle = await window.showSaveFilePicker({
                suggestedName: 'FinscoreData.json',
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            return true;
        } catch (error) {
            console.error('User cancelled file picker or failed to get handle.', error);
            return false;
        }
    }

    /**
     * Checks if a file handle is currently active and permitted to write.
     */
    async isActive() {
        if (!this.fileHandle) return false;
        try {
            const permission = await this.fileHandle.queryPermission({ mode: 'readwrite' });
            if (permission === 'granted') return true;
            const request = await this.fileHandle.requestPermission({ mode: 'readwrite' });
            return request === 'granted';
        } catch(e) {
            return false;
        }
    }

    /**
     * Writes the entire database array directly to the user's local file.
     * @param {Array} transactionsData - The array wrapper of JSON.
     */
    async syncToFile(transactionsData) {
        if (!await this.isActive()) return;
        
        try {
            const writableStream = await this.fileHandle.createWritable();
            await writableStream.write(JSON.stringify(transactionsData, null, 2));
            await writableStream.close();
            console.log('Successfully synced data to local file system.');
        } catch (error) {
            console.error('Failed to sync to file:', error);
        }
    }
}

// Export a singleton instance globally for the App to use
window.fsService = new FileSystemService();
