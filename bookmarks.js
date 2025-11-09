// Bookmarks Module - bookmarks.js
// Manages bookmarked questions functionality

class BookmarksManager {
    constructor() {
        this.bookmarks = this.loadBookmarks();
    }

    // Load bookmarks from localStorage
    loadBookmarks() {
        const stored = localStorage.getItem('bookmarks');
        return stored ? JSON.parse(stored) : [];
    }

    // Save bookmarks to localStorage
    saveBookmarks() {
        localStorage.setItem('bookmarks', JSON.stringify(this.bookmarks));
    }

    // Add bookmark
    addBookmark(questionId, questionText, notes = '') {
        const existing = this.bookmarks.find(b => b.questionId === questionId);
        
        if (existing) {
            existing.notes = notes;
            existing.updatedAt = new Date().toISOString();
        } else {
            this.bookmarks.push({
                id: Date.now(),
                questionId: questionId,
                questionText: questionText,
                notes: notes,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        
        this.saveBookmarks();
        return true;
    }

    // Remove bookmark
    removeBookmark(questionId) {
        this.bookmarks = this.bookmarks.filter(b => b.questionId !== questionId);
        this.saveBookmarks();
        return true;
    }

    // Get bookmark
    getBookmark(questionId) {
        return this.bookmarks.find(b => b.questionId === questionId);
    }

    // Check if question is bookmarked
    isBookmarked(questionId) {
        return this.bookmarks.some(b => b.questionId === questionId);
    }

    // Get all bookmarks
    getAllBookmarks() {
        return this.bookmarks.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    // Get bookmarks by category
    getBookmarksByCategory(category) {
        return this.bookmarks.filter(b => 
            b.category === category
        );
    }

    // Update bookmark notes
    updateBookmarkNotes(questionId, notes) {
        const bookmark = this.getBookmark(questionId);
        if (bookmark) {
            bookmark.notes = notes;
            bookmark.updatedAt = new Date().toISOString();
            this.saveBookmarks();
            return true;
        }
        return false;
    }

    // Clear all bookmarks
    clearAllBookmarks() {
        if (confirm('Are you sure you want to clear all bookmarks?')) {
            this.bookmarks = [];
            this.saveBookmarks();
            return true;
        }
        return false;
    }

    // Export bookmarks
    exportBookmarks() {
        const data = {
            bookmarks: this.bookmarks,
            exportDate: new Date().toISOString(),
            totalBookmarks: this.bookmarks.length
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `bookmarks-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    // Import bookmarks
    importBookmarks(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.bookmarks = data.bookmarks || [];
                    this.saveBookmarks();
                    resolve(true);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // Get statistics
    getStatistics() {
        return {
            totalBookmarks: this.bookmarks.length,
            oldestBookmark: this.bookmarks.length > 0 ? 
                new Date(this.bookmarks[this.bookmarks.length - 1].createdAt) : null,
            newestBookmark: this.bookmarks.length > 0 ? 
                new Date(this.bookmarks[0].createdAt) : null,
            bookmarksWithNotes: this.bookmarks.filter(b => b.notes && b.notes.length > 0).length
        };
    }

    // Generate bookmark summary
    generateSummary() {
        const stats = this.getStatistics();
        return `
            📚 Bookmarks Summary
            ━━━━━━━━━━━━━━━━━
            Total: ${stats.totalBookmarks}
            With Notes: ${stats.bookmarksWithNotes}
            Oldest: ${stats.oldestBookmark ? stats.oldestBookmark.toLocaleDateString() : 'N/A'}
            Newest: ${stats.newestBookmark ? stats.newestBookmark.toLocaleDateString() : 'N/A'}
        `;
    }
}

// Initialize bookmarks manager
const bookmarksManager = new BookmarksManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookmarksManager;
}
