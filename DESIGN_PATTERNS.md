# Design Patterns & Architecture

## Project Architecture

### Frontend Architecture
```
Frontend (Client-Side)
├── HTML (Presentation)
├── CSS (Styling & Responsive)
├── JavaScript (Logic & Interactivity)
└── localStorage (Data Persistence)
```

### Backend Architecture (Optional)
```
Backend (Server-Side)
├── Node.js/Express (Server)
├── MySQL (Database)
├── JWT (Authentication)
└── REST API (Communication)
```

---

## Design Patterns Used

### 1. Model-View-Controller (MVC)
The application follows MVC pattern:
- **Model:** localStorage data structures
- **View:** HTML templates and UI components
- **Controller:** JavaScript functions managing logic

### 2. Module Pattern
Each feature is encapsulated in modules:
- `app.js` - Main application logic
- `bookmarks.js` - Bookmark management
- `analytics.js` - Analytics calculations

### 3. Singleton Pattern
```javascript
// BookmarksManager is a singleton
const bookmarksManager = new BookmarksManager();
```

### 4. Observer Pattern
Event listeners for UI interactions:
```javascript
button.addEventListener('click', handler);
```

### 5. Factory Pattern
Creating question objects:
```javascript
function createQuestion(text, options, correct) {
    return {
        id: Date.now(),
        text: text,
        options: options,
        correct: correct
    };
}
```

---

## Data Structure Patterns

### Local Storage Schema
```javascript
// Users Settings
{
    "userSettings": {
        "name": "User Name",
        "email": "user@example.com",
        "goal": "NEET-PG 2025"
    }
}

// Questions
{
    "questions": [
        {
            "id": 1,
            "text": "Question Text",
            "options": ["A", "B", "C", "D"],
            "correct": 1
        }
    ]
}

// Test Results
{
    "testResults": [
        {
            "questionId": 1,
            "answered": true,
            "correct": true,
            "score": 100,
            "timestamp": "2024-11-09T12:00:00Z"
        }
    ]
}

// Bookmarks
{
    "bookmarks": [
        {
            "id": 1,
            "questionId": 1,
            "questionText": "Question",
            "notes": "Review this",
            "createdAt": "2024-11-09T12:00:00Z"
        }
    ]
}
```

### Database Schema Pattern
```sql
-- User-centric structure
Users
├── Questions (many)
├── Quiz Sessions (many)
├── Test Results (many)
├── Bookmarks (many)
├── Analytics (many)
└── Performance Stats (many)
```

---

## API Design Pattern (REST)

### Endpoint Structure
```
GET    /api/users/profile          - Get user details
POST   /api/users/login            - User authentication
GET    /api/questions              - List questions
POST   /api/questions              - Create question
DELETE /api/questions/:id          - Delete question
POST   /api/quiz/start             - Start quiz
POST   /api/quiz/answer            - Submit answer
POST   /api/quiz/end               - End quiz
POST   /api/bookmarks              - Add bookmark
GET    /api/bookmarks              - Get bookmarks
DELETE /api/bookmarks/:id          - Remove bookmark
GET    /api/analytics/stats        - Get statistics
GET    /api/analytics/chart        - Get chart data
```

### Request/Response Pattern
```javascript
// Request
{
    "method": "POST",
    "headers": {
        "Authorization": "Bearer token",
        "Content-Type": "application/json"
    },
    "body": {
        "data": "value"
    }
}

// Response
{
    "status": 200,
    "data": {
        "id": 1,
        "message": "Success"
    }
}
```

---

## State Management Pattern

### Local State (Frontend)
```javascript
// Settings State
localStorage.setItem('userSettings', JSON.stringify(settings));

// Questions State
localStorage.setItem('questions', JSON.stringify(questions));

// Results State
localStorage.setItem('testResults', JSON.stringify(results));
```

### Server State (Backend)
```javascript
// User Sessions
jwt.sign({ userId: user.id }, JWT_SECRET)

// Database Records
INSERT INTO users (username, email) VALUES (?, ?)
```

---

## Error Handling Pattern

### Try-Catch Pattern
```javascript
try {
    // Operation
    saveData();
} catch (error) {
    console.error('Error:', error.message);
    showErrorMessage(error.message);
}
```

### Validation Pattern
```javascript
if (!questionText || options.length < 2) {
    alert('Please enter a question and at least 2 options!');
    return false;
}
```

---

## Performance Patterns

### Lazy Loading
```javascript
// Load questions only when needed
function displayQuestions() {
    if (questions.length === 0) {
        loadQuestions();
    }
}
```

### Debouncing
```javascript
// Debounce search input
let searchTimeout;
input.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        search(e.target.value);
    }, 300);
});
```

### Memoization
```javascript
// Cache analytics calculations
const analyticsCache = {};
function getAnalytics(range) {
    if (analyticsCache[range]) {
        return analyticsCache[range];
    }
    const result = calculateAnalytics(range);
    analyticsCache[range] = result;
    return result;
}
```

---

## Security Patterns

### Password Hashing
```javascript
// Backend: Hash passwords
const hashedPassword = await bcrypt.hash(password, 10);
```

### JWT Authentication
```javascript
// Generate token
const token = jwt.sign({ userId: user.id }, JWT_SECRET);

// Verify token
jwt.verify(token, JWT_SECRET);
```

### CORS Configuration
```javascript
// Allow cross-origin requests
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
```

### SQL Injection Prevention
```javascript
// Use parameterized queries
await conn.execute(
    'SELECT * FROM users WHERE id = ?',
    [userId]
);
```

---

## Testing Pattern

### Unit Testing
```javascript
// Test individual functions
test('addBookmark should add bookmark', () => {
    bookmarksManager.addBookmark(1, 'Test');
    expect(bookmarksManager.isBookmarked(1)).toBe(true);
});
```

### Integration Testing
```javascript
// Test feature workflows
test('Quiz workflow', async () => {
    startQuiz();
    submitAnswer();
    endQuiz();
    checkAnalytics();
});
```

---

## Scalability Patterns

### Horizontal Scaling (Backend)
- Multiple server instances
- Load balancing
- Database replication

### Vertical Scaling (Database)
- Database indexing
- Query optimization
- Caching layer (Redis)

### Caching Strategy
```javascript
// Frontend cache
localStorage.setItem('cache_key', data);

// Backend cache
redis.set('cache_key', data);
```

---

## Deployment Patterns

### Frontend Deployment
- Static hosting (GitHub Pages, Netlify)
- CDN distribution
- Gzip compression

### Backend Deployment
- Docker containerization
- Kubernetes orchestration
- CI/CD pipeline

---

## Monitoring & Logging Pattern

### Frontend Logging
```javascript
console.log('Event:', event);
console.error('Error:', error);
```

### Backend Logging
```javascript
logger.info('Quiz session started', { userId, sessionId });
logger.error('Database error', { error });
```

### Analytics Event Pattern
```javascript
// Track user actions
trackEvent('quiz_started', { userId, questionCount });
trackEvent('question_answered', { userId, questionId, isCorrect });
```

---

## Configuration Management Pattern

### Environment Variables
```
.env.example - Template
.env.local - Local development
.env.production - Production config
```

### Configuration Object
```javascript
const config = {
    API_URL: process.env.API_URL,
    QUIZ_TIME_LIMIT: 60,
    MAX_QUESTIONS: 100
};
```

---

## Summary of Patterns

| Pattern | Purpose | Usage |
|---------|---------|-------|
| MVC | Separation of concerns | Application structure |
| Module | Encapsulation | Feature organization |
| Singleton | Single instance | Global managers |
| Factory | Object creation | Question/Quiz creation |
| Observer | Event handling | UI interactions |
| REST | API design | Backend endpoints |
| JWT | Authentication | Secure API access |
| Caching | Performance | Reduce database load |
| Error Handling | Reliability | Exception management |
| Validation | Data integrity | Input checking |

---

## Best Practices

1. **Keep functions small** - Single responsibility
2. **Use meaningful names** - Clear variable/function names
3. **Comment complex logic** - Explain the why, not the what
4. **DRY principle** - Don't repeat yourself
5. **Error handling** - Handle all edge cases
6. **Testing** - Write tests for critical functions
7. **Performance** - Monitor and optimize
8. **Security** - Validate all inputs
9. **Accessibility** - Support all users
10. **Documentation** - Keep docs updated

---

## Future Improvements

- [ ] Implement Redux for state management
- [ ] Add TypeScript for type safety
- [ ] Implement Progressive Web App (PWA)
- [ ] Add real-time collaboration
- [ ] Implement machine learning for recommendations
- [ ] Add mobile app (React Native)
- [ ] Implement GraphQL API
- [ ] Add advanced analytics
- [ ] Implement A/B testing
- [ ] Add multi-language support
