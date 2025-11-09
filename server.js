// Backend API - server.js (Node.js/Express)
// Optional: Use this if you want to migrate from localStorage to a real backend

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mcq_platform',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Middleware - Verify JWT
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// ==================== USER ROUTES ====================

// Register User
app.post('/api/users/register', async (req, res) => {
    try {
        const { username, email, password, fullName, studyGoal } = req.body;
        const conn = await pool.getConnection();

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        await conn.execute(
            'INSERT INTO users (username, email, password_hash, full_name, study_goal) VALUES (?, ?, ?, ?, ?)',
            [username, email, hashedPassword, fullName, studyGoal]
        );

        conn.release();
        res.json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Login User
app.post('/api/users/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const conn = await pool.getConnection();

        const [users] = await conn.execute('SELECT * FROM users WHERE email = ?', [email]);
        conn.release();

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET);
        res.json({ 
            token, 
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get User Profile
app.get('/api/users/profile', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [users] = await conn.execute('SELECT * FROM users WHERE id = ?', [req.userId]);
        conn.release();

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];
        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.full_name,
            studyGoal: user.study_goal
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==================== QUESTIONS ROUTES ====================

// Get All Questions
app.get('/api/questions', verifyToken, async (req, res) => {
    try {
        const { category, difficulty } = req.query;
        const conn = await pool.getConnection();

        let query = 'SELECT * FROM questions WHERE user_id = ?';
        let params = [req.userId];

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }
        if (difficulty) {
            query += ' AND difficulty = ?';
            params.push(difficulty);
        }

        const [questions] = await conn.execute(query, params);
        conn.release();

        res.json(questions);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Create Question
app.post('/api/questions', verifyToken, async (req, res) => {
    try {
        const { title, category, difficulty, options } = req.body;
        const conn = await pool.getConnection();

        const [result] = await conn.execute(
            'INSERT INTO questions (user_id, title, category, difficulty) VALUES (?, ?, ?, ?)',
            [req.userId, title, category, difficulty]
        );

        const questionId = result.insertId;

        // Insert options
        for (let i = 0; i < options.length; i++) {
            await conn.execute(
                'INSERT INTO question_options (question_id, option_text, is_correct, option_index) VALUES (?, ?, ?, ?)',
                [questionId, options[i].text, options[i].isCorrect || false, i]
            );
        }

        conn.release();
        res.json({ id: questionId, message: 'Question created successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete Question
app.delete('/api/questions/:id', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();
        
        // Verify ownership
        const [questions] = await conn.execute(
            'SELECT * FROM questions WHERE id = ? AND user_id = ?',
            [req.params.id, req.userId]
        );

        if (questions.length === 0) {
            conn.release();
            return res.status(404).json({ error: 'Question not found' });
        }

        await conn.execute('DELETE FROM questions WHERE id = ?', [req.params.id]);
        conn.release();

        res.json({ message: 'Question deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==================== QUIZ ROUTES ====================

// Start Quiz Session
app.post('/api/quiz/start', verifyToken, async (req, res) => {
    try {
        const { totalQuestions } = req.body;
        const conn = await pool.getConnection();

        const [result] = await conn.execute(
            'INSERT INTO quiz_sessions (user_id, total_questions, status) VALUES (?, ?, ?)',
            [req.userId, totalQuestions, 'in_progress']
        );

        conn.release();
        res.json({ sessionId: result.insertId });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Submit Quiz Answer
app.post('/api/quiz/answer', verifyToken, async (req, res) => {
    try {
        const { questionId, selectedOptionId, timeTaken } = req.body;
        const conn = await pool.getConnection();

        // Get correct answer
        const [options] = await conn.execute(
            'SELECT id FROM question_options WHERE question_id = ? AND is_correct = 1',
            [questionId]
        );

        const isCorrect = options.length > 0 && options[0].id === selectedOptionId;
        const score = isCorrect ? 100 : 0;

        await conn.execute(
            'INSERT INTO test_results (user_id, question_id, selected_option_id, is_correct, score, time_taken) VALUES (?, ?, ?, ?, ?, ?)',
            [req.userId, questionId, selectedOptionId, isCorrect, score, timeTaken]
        );

        conn.release();
        res.json({ isCorrect, score });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// End Quiz Session
app.post('/api/quiz/end', verifyToken, async (req, res) => {
    try {
        const { sessionId, correctAnswers, totalScore } = req.body;
        const conn = await pool.getConnection();

        await conn.execute(
            'UPDATE quiz_sessions SET status = ?, correct_answers = ?, total_score = ?, ended_at = NOW() WHERE id = ? AND user_id = ?',
            ['completed', correctAnswers, totalScore, sessionId, req.userId]
        );

        conn.release();
        res.json({ message: 'Quiz session ended' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==================== BOOKMARKS ROUTES ====================

// Add Bookmark
app.post('/api/bookmarks', verifyToken, async (req, res) => {
    try {
        const { questionId, notes } = req.body;
        const conn = await pool.getConnection();

        await conn.execute(
            'INSERT INTO bookmarks (user_id, question_id, notes) VALUES (?, ?, ?)',
            [req.userId, questionId, notes || null]
        );

        conn.release();
        res.json({ message: 'Question bookmarked' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Bookmarks
app.get('/api/bookmarks', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();

        const [bookmarks] = await conn.execute(
            `SELECT b.*, q.title, q.category FROM bookmarks b
             JOIN questions q ON b.question_id = q.id
             WHERE b.user_id = ?
             ORDER BY b.bookmarked_at DESC`,
            [req.userId]
        );

        conn.release();
        res.json(bookmarks);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Remove Bookmark
app.delete('/api/bookmarks/:questionId', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();

        await conn.execute(
            'DELETE FROM bookmarks WHERE user_id = ? AND question_id = ?',
            [req.userId, req.params.questionId]
        );

        conn.release();
        res.json({ message: 'Bookmark removed' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==================== ANALYTICS ROUTES ====================

// Get User Statistics
app.get('/api/analytics/stats', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();

        const [stats] = await conn.execute(
            `SELECT 
                COUNT(DISTINCT qs.id) as total_quizzes,
                AVG(qs.total_score) as avg_score,
                MAX(qs.total_score) as best_score,
                SUM(qs.correct_answers) as total_correct
             FROM quiz_sessions qs
             WHERE qs.user_id = ? AND qs.status = 'completed'`,
            [req.userId]
        );

        conn.release();
        res.json(stats[0]);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Performance Chart Data
app.get('/api/analytics/chart', verifyToken, async (req, res) => {
    try {
        const conn = await pool.getConnection();

        const [results] = await conn.execute(
            `SELECT 
                DATE(created_at) as date,
                AVG(score) as avg_score,
                COUNT(*) as attempts
             FROM test_results
             WHERE user_id = ?
             GROUP BY DATE(created_at)
             ORDER BY date DESC
             LIMIT 30`,
            [req.userId]
        );

        conn.release();
        res.json(results);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
