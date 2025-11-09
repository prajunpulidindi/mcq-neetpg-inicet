# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All endpoints (except login/register) require JWT token:
```
Authorization: Bearer <token>
```

---

## User Endpoints

### Register User
**POST** `/users/register`

Request:
```json
{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "studyGoal": "NEET-PG 2025"
}
```

Response:
```json
{
    "message": "User registered successfully"
}
```

---

### Login User
**POST** `/users/login`

Request:
```json
{
    "email": "john@example.com",
    "password": "password123"
}
```

Response:
```json
{
    "token": "eyJhbGc...",
    "user": {
        "id": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "fullName": "John Doe"
    }
}
```

---

### Get User Profile
**GET** `/users/profile`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "studyGoal": "NEET-PG 2025"
}
```

---

## Question Endpoints

### Get All Questions
**GET** `/questions`

Query Parameters:
- `category` (optional): Filter by category
- `difficulty` (optional): Filter by difficulty (easy, medium, hard)

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
[
    {
        "id": 1,
        "user_id": 1,
        "title": "What is anatomy?",
        "category": "Anatomy",
        "difficulty": "easy",
        "created_at": "2024-11-09T12:00:00Z"
    }
]
```

---

### Create Question
**POST** `/questions`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
    "title": "What is anatomy?",
    "category": "Anatomy",
    "difficulty": "easy",
    "options": [
        {"text": "Study of body structures", "isCorrect": true},
        {"text": "Study of diseases", "isCorrect": false},
        {"text": "Study of physiology", "isCorrect": false},
        {"text": "Study of pharmacology", "isCorrect": false}
    ]
}
```

Response:
```json
{
    "id": 1,
    "message": "Question created successfully"
}
```

---

### Delete Question
**DELETE** `/questions/:id`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
    "message": "Question deleted successfully"
}
```

---

## Quiz Endpoints

### Start Quiz Session
**POST** `/quiz/start`

Headers:
```
Authorization: Bearer <token>
```

Request:
```json
{
    "totalQuestions": 20
}
```

Response:
```json
{
    "sessionId": 1
}
```

---

### Submit Quiz Answer
**POST** `/quiz/answer`

Headers:
```
Authorization: Bearer <token>
```

Request:
```json
{
    "questionId": 1,
    "selectedOptionId": 5,
    "timeTaken": 45
}
```

Response:
```json
{
    "isCorrect": true,
    "score": 100
}
```

---

### End Quiz Session
**POST** `/quiz/end`

Headers:
```
Authorization: Bearer <token>
```

Request:
```json
{
    "sessionId": 1,
    "correctAnswers": 18,
    "totalScore": 1800
}
```

Response:
```json
{
    "message": "Quiz session ended"
}
```

---

## Bookmark Endpoints

### Add Bookmark
**POST** `/bookmarks`

Headers:
```
Authorization: Bearer <token>
```

Request:
```json
{
    "questionId": 1,
    "notes": "Review this topic"
}
```

Response:
```json
{
    "message": "Question bookmarked"
}
```

---

### Get Bookmarks
**GET** `/bookmarks`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
[
    {
        "id": 1,
        "question_id": 1,
        "title": "What is anatomy?",
        "category": "Anatomy",
        "notes": "Review this topic",
        "bookmarked_at": "2024-11-09T12:00:00Z"
    }
]
```

---

### Remove Bookmark
**DELETE** `/bookmarks/:questionId`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
    "message": "Bookmark removed"
}
```

---

## Analytics Endpoints

### Get User Statistics
**GET** `/analytics/stats`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
    "total_quizzes": 10,
    "avg_score": 85.5,
    "best_score": 95,
    "total_correct": 156
}
```

---

### Get Performance Chart Data
**GET** `/analytics/chart`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
[
    {
        "date": "2024-11-09",
        "avg_score": 85,
        "attempts": 5
    },
    {
        "date": "2024-11-08",
        "avg_score": 80,
        "attempts": 4
    }
]
```

---

## Error Responses

### 400 Bad Request
```json
{
    "error": "Invalid input"
}
```

### 401 Unauthorized
```json
{
    "error": "No token provided"
}
```

### 404 Not Found
```json
{
    "error": "User not found"
}
```

### 500 Internal Server Error
```json
{
    "error": "Server error"
}
```

---

## Rate Limiting

- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Pagination

For list endpoints, add query parameters:
```
?page=1&limit=20
```

Response:
```json
{
    "data": [...],
    "total": 100,
    "page": 1,
    "limit": 20,
    "pages": 5
}
```

---

## Sorting

```
?sort=-created_at   (descending)
?sort=created_at    (ascending)
```

---

## Filtering

```
?category=Anatomy
?difficulty=hard
?year=2024
```

---

## Example cURL Requests

### Register
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "fullName": "John Doe"
  }'
```

### Get Questions
```bash
curl -X GET http://localhost:5000/api/questions \
  -H "Authorization: Bearer <token>"
```

### Create Question
```bash
curl -X POST http://localhost:5000/api/questions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Question text",
    "category": "Anatomy",
    "difficulty": "easy",
    "options": [...]
  }'
```

---

## WebSocket Events (Real-time - Future Enhancement)

```javascript
// Live quiz updates
socket.on('quiz_started', (data) => {
    console.log('Quiz started by:', data.userId);
});

socket.on('answer_submitted', (data) => {
    console.log('Answer submitted:', data.isCorrect);
});

socket.on('quiz_ended', (data) => {
    console.log('Quiz ended, score:', data.score);
});
```

---

## Versioning

Current API Version: **v1**

Future versions:
- `/api/v2/...`
- `/api/v3/...`

---

## SDK & Client Libraries

### JavaScript/Node.js
```javascript
const mcqClient = new MCQClient({
    baseURL: 'http://localhost:5000/api',
    token: 'your-token'
});

const questions = await mcqClient.questions.getAll();
```

### Python
```python
from mcq_client import MCQClient

client = MCQClient(
    base_url='http://localhost:5000/api',
    token='your-token'
)

questions = client.questions.get_all()
```

---

## Support

For API issues, contact: `api-support@mcqplatform.com`

API Status: https://status.mcqplatform.com
