// script_supabase.js - Supabase Integration for Backend Database
// Optional: Use this to migrate from localStorage to Supabase cloud database

class SupabaseService {
    constructor(supabaseUrl, supabaseKey) {
        this.supabaseUrl = supabaseUrl;
        this.supabaseKey = supabaseKey;
        this.initialized = false;
    }

    // Initialize Supabase
    async init() {
        try {
            // Supabase initialization logic
            this.initialized = true;
            console.log('✅ Supabase initialized');
        } catch (error) {
            console.error('❌ Supabase initialization failed:', error);
        }
    }

    // Sync user data to Supabase
    async syncUserData(userId, userData) {
        try {
            const response = await fetch(`${this.supabaseUrl}/rest/v1/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`
                },
                body: JSON.stringify({
                    user_id: userId,
                    ...userData
                })
            });
            
            if (!response.ok) throw new Error('Failed to sync user data');
            console.log('✅ User data synced to Supabase');
            return true;
        } catch (error) {
            console.error('❌ Sync failed:', error);
            return false;
        }
    }

    // Get user data from Supabase
    async getUserData(userId) {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/users?user_id=eq.${userId}`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Authorization': `Bearer ${this.supabaseKey}`
                    }
                }
            );
            
            if (!response.ok) throw new Error('Failed to fetch user data');
            const data = await response.json();
            return data[0] || null;
        } catch (error) {
            console.error('❌ Fetch failed:', error);
            return null;
        }
    }

    // Save quiz results to Supabase
    async saveQuizResults(userId, quizData) {
        try {
            const response = await fetch(`${this.supabaseUrl}/rest/v1/quiz_results`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`
                },
                body: JSON.stringify({
                    user_id: userId,
                    ...quizData,
                    timestamp: new Date().toISOString()
                })
            });
            
            if (!response.ok) throw new Error('Failed to save quiz results');
            console.log('✅ Quiz results saved');
            return true;
        } catch (error) {
            console.error('❌ Save failed:', error);
            return false;
        }
    }

    // Save bookmarks to Supabase
    async saveBookmarks(userId, bookmarks) {
        try {
            const response = await fetch(`${this.supabaseUrl}/rest/v1/bookmarks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`
                },
                body: JSON.stringify({
                    user_id: userId,
                    bookmarks: bookmarks,
                    sync_timestamp: new Date().toISOString()
                })
            });
            
            if (!response.ok) throw new Error('Failed to save bookmarks');
            console.log('✅ Bookmarks synced');
            return true;
        } catch (error) {
            console.error('❌ Sync failed:', error);
            return false;
        }
    }

    // Get bookmarks from Supabase
    async getBookmarks(userId) {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/bookmarks?user_id=eq.${userId}`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Authorization': `Bearer ${this.supabaseKey}`
                    }
                }
            );
            
            if (!response.ok) throw new Error('Failed to fetch bookmarks');
            const data = await response.json();
            return data[0]?.bookmarks || [];
        } catch (error) {
            console.error('❌ Fetch failed:', error);
            return [];
        }
    }

    // Get quiz results from Supabase
    async getQuizResults(userId, limit = 50) {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/quiz_results?user_id=eq.${userId}&order=timestamp.desc&limit=${limit}`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Authorization': `Bearer ${this.supabaseKey}`
                    }
                }
            );
            
            if (!response.ok) throw new Error('Failed to fetch results');
            return await response.json();
        } catch (error) {
            console.error('❌ Fetch failed:', error);
            return [];
        }
    }

    // Sync offline data when online
    async syncOfflineData(userId, localData) {
        try {
            // Sync quiz results
            if (localData.quizResults && localData.quizResults.length > 0) {
                for (const result of localData.quizResults) {
                    await this.saveQuizResults(userId, result);
                }
            }

            // Sync bookmarks
            if (localData.bookmarks) {
                await this.saveBookmarks(userId, localData.bookmarks);
            }

            // Sync user data
            if (localData.settings) {
                await this.syncUserData(userId, localData.settings);
            }

            console.log('✅ All offline data synced');
            return true;
        } catch (error) {
            console.error('❌ Sync failed:', error);
            return false;
        }
    }

    // Check online status and sync
    checkOnlineStatus(userId) {
        if (navigator.onLine) {
            console.log('🟢 Online - Syncing data...');
            const localData = {
                quizResults: JSON.parse(localStorage.getItem('testResults') || '[]'),
                bookmarks: JSON.parse(localStorage.getItem('bookmarks') || '[]'),
                settings: JSON.parse(localStorage.getItem('userSettings') || '{}')
            };
            this.syncOfflineData(userId, localData);
        } else {
            console.log('🔴 Offline - Using local storage');
        }
    }
}

// Usage Example:
/*
const supabaseService = new SupabaseService(
    'https://your-project.supabase.co',
    'your-public-anon-key'
);

await supabaseService.init();

// Save quiz result
await supabaseService.saveQuizResults('user-123', {
    quiz_id: 1,
    score: 85,
    questions_correct: 17,
    questions_total: 20
});

// Get bookmarks
const bookmarks = await supabaseService.getBookmarks('user-123');

// Check online and sync
supabaseService.checkOnlineStatus('user-123');

// Listen for online/offline events
window.addEventListener('online', () => {
    console.log('Back online - syncing...');
    supabaseService.checkOnlineStatus('user-id');
});

window.addEventListener('offline', () => {
    console.log('Offline - using local storage');
});
*/

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SupabaseService;
}
