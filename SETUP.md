# Backend Setup Guide

## Prerequisites

- Node.js v14 or higher
- MySQL 5.7 or higher
- npm or yarn package manager

---

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

This installs:
- `express` - Web framework
- `cors` - Cross-origin handling
- `mysql2` - Database driver
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `dotenv` - Environment variables

---

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=mcq_platform

JWT_SECRET=your-secret-key-here
```

---

### 3. Create Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE mcq_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mcq_platform;
```

---

### 4. Run Database Schema

```bash
mysql -u root -p mcq_platform < ../schema.sql
```

---

### 5. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:5000`

---

## API Endpoints

### User Management
- POST `/api/users/register` - Register new user
- POST `/api/users/login` - Login user
- GET `/api/users/profile` - Get user profile

### Questions
- GET `/api/questions` - Get all questions
- POST `/api/questions` - Create question
- DELETE `/api/questions/:id` - Delete question

### Quiz
- POST `/api/quiz/start` - Start quiz session
- POST `/api/quiz/answer` - Submit answer
- POST `/api/quiz/end` - End quiz session

### Bookmarks
- POST `/api/bookmarks` - Add bookmark
- GET `/api/bookmarks` - Get bookmarks
- DELETE `/api/bookmarks/:id` - Remove bookmark

### Analytics
- GET `/api/analytics/stats` - Get statistics
- GET `/api/analytics/chart` - Get chart data

---

## Development

### Run Tests

```bash
npm test
```

### View Logs

```bash
tail -f logs/app.log
```

### Database Migrations

```bash
npm run migrate
```

---

## Production Deployment

### 1. Build

```bash
npm run build
```

### 2. Set Environment Variables

```env
NODE_ENV=production
JWT_SECRET=your-production-secret
DB_PASSWORD=your-production-password
```

### 3. Start Server

```bash
npm start
```

---

## Docker Setup

### Build Docker Image

```bash
docker build -t mcq-platform-backend .
```

### Run Docker Container

```bash
docker run -p 5000:5000 \
  -e DB_HOST=db \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=mcq_platform \
  mcq-platform-backend
```

---

## Docker Compose Setup

### Create docker-compose.yml

```yaml
version: '3.8'

services:
  db:
    image: mysql:5.7
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: mcq_platform
    ports:
      - "3306:3306"
    volumes:
      - db_data:/var/lib/mysql

  api:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DB_HOST: db
      DB_USER: root
      DB_PASSWORD: password
      DB_NAME: mcq_platform
    depends_on:
      - db
    volumes:
      - ./backend:/app

volumes:
  db_data:
```

### Run with Docker Compose

```bash
docker-compose up
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1"

# Create database if missing
mysql -u root -p < schema.sql
```

### JWT Token Issues

- Ensure JWT_SECRET is set in .env
- Check token format: `Authorization: Bearer <token>`
- Verify token hasn't expired

### CORS Issues

- Check CORS_ORIGIN in .env
- Ensure frontend URL is in allowed origins
- Use `*` for development only

---

## Performance Optimization

### Enable Query Caching

```sql
SET GLOBAL query_cache_size=0;
SET GLOBAL query_cache_type=OFF;
```

### Add Database Indexes

```sql
CREATE INDEX idx_user_id ON test_results(user_id);
CREATE INDEX idx_question_id ON test_results(question_id);
```

### Enable GZIP Compression

```javascript
const compression = require('compression');
app.use(compression());
```

---

## Monitoring

### Application Health

```bash
curl http://localhost:5000/api/health
```

### Database Status

```sql
SHOW STATUS;
```

### Server Logs

```bash
tail -100 logs/app.log
```

---

## Backup & Restore

### Backup Database

```bash
mysqldump -u root -p mcq_platform > backup.sql
```

### Restore Database

```bash
mysql -u root -p mcq_platform < backup.sql
```

---

## Advanced Configuration

### SSL/HTTPS

```javascript
const https = require('https');
const fs = require('fs');

const options = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(443);
```

### Load Balancing

Use Nginx or HAProxy to distribute load:

```nginx
upstream api_backend {
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}

server {
    listen 80;
    location /api {
        proxy_pass http://api_backend;
    }
}
```

### Redis Caching

```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache queries
const getCachedData = async (key) => {
    const cached = await client.get(key);
    if (cached) return JSON.parse(cached);
    
    const data = await fetchFromDB();
    await client.setex(key, 3600, JSON.stringify(data));
    return data;
};
```

---

## API Documentation

See `docs/API.md` for complete API documentation with examples.

---

## Support

For backend issues:
1. Check logs: `tail -f logs/app.log`
2. Run tests: `npm test`
3. Enable debug mode: `DEBUG=* npm start`
4. Contact support: `backend-support@mcqplatform.com`

---

## Next Steps

1. ✅ Setup backend server
2. ✅ Configure database
3. ✅ Test API endpoints
4. ✅ Deploy to production
5. ✅ Setup monitoring
6. ✅ Configure backups
