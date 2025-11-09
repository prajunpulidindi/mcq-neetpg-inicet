-- NEET-PG & INICET MCQ Platform Database Schema
-- This schema is for reference if you want to migrate to a backend database

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    study_goal VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

-- Questions Table
CREATE TABLE questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title TEXT NOT NULL,
    category VARCHAR(100),
    difficulty ENUM('easy', 'medium', 'hard'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_category (category),
    INDEX idx_difficulty (difficulty)
);

-- Question Options Table
CREATE TABLE question_options (
    id INT PRIMARY KEY AUTO_INCREMENT,
    question_id INT NOT NULL,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    option_index INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_question_id (question_id),
    UNIQUE KEY unique_option (question_id, option_index)
);

-- Test Results Table
CREATE TABLE test_results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option_id INT,
    is_correct BOOLEAN,
    score INT,
    time_taken INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY (selected_option_id) REFERENCES question_options(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_question_id (question_id),
    INDEX idx_created_at (created_at)
);

-- Quiz Sessions Table
CREATE TABLE quiz_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    total_questions INT,
    correct_answers INT,
    total_score INT,
    duration_minutes INT,
    status ENUM('in_progress', 'completed', 'abandoned'),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at)
);

-- Bookmarks Table
CREATE TABLE bookmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    question_id INT NOT NULL,
    notes TEXT,
    bookmarked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_bookmark (user_id, question_id),
    INDEX idx_user_id (user_id),
    INDEX idx_question_id (question_id)
);

-- Analytics Table
CREATE TABLE analytics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    metric_date DATE,
    total_tests INT DEFAULT 0,
    average_score DECIMAL(5,2),
    best_score INT,
    worst_score INT,
    total_time_minutes INT,
    questions_attempted INT,
    questions_correct INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_metric (user_id, metric_date),
    INDEX idx_user_id (user_id),
    INDEX idx_metric_date (metric_date)
);

-- Performance Stats Table
CREATE TABLE performance_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    category VARCHAR(100),
    total_attempted INT DEFAULT 0,
    total_correct INT DEFAULT 0,
    accuracy_percentage DECIMAL(5,2),
    average_time_seconds INT,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_category_stat (user_id, category),
    INDEX idx_user_id (user_id),
    INDEX idx_category (category)
);

-- Question Tags Table
CREATE TABLE question_tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    question_id INT NOT NULL,
    tag_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_question_id (question_id),
    INDEX idx_tag_name (tag_name)
);

-- Study Progress Table
CREATE TABLE study_progress (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    total_questions INT DEFAULT 0,
    questions_completed INT DEFAULT 0,
    questions_bookmarked INT DEFAULT 0,
    weekly_tests INT DEFAULT 0,
    monthly_tests INT DEFAULT 0,
    consistency_score DECIMAL(5,2),
    last_study_date DATE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- Create Indexes for better performance
CREATE INDEX idx_test_results_user_date ON test_results(user_id, created_at);
CREATE INDEX idx_quiz_sessions_user_date ON quiz_sessions(user_id, started_at);
CREATE INDEX idx_bookmarks_user_date ON bookmarks(user_id, bookmarked_at);

-- Views for analytics

-- User Performance Summary View
CREATE VIEW user_performance_summary AS
SELECT 
    u.id,
    u.username,
    u.email,
    COUNT(DISTINCT qs.id) as total_quizzes,
    AVG(qs.total_score) as avg_score,
    MAX(qs.total_score) as best_score,
    SUM(qs.correct_answers) as total_correct,
    SUM(qs.total_questions) as total_attempted
FROM users u
LEFT JOIN quiz_sessions qs ON u.id = qs.user_id AND qs.status = 'completed'
GROUP BY u.id, u.username, u.email;

-- Category Performance View
CREATE VIEW category_performance AS
SELECT 
    ps.user_id,
    ps.category,
    ps.total_attempted,
    ps.total_correct,
    ps.accuracy_percentage,
    RANK() OVER (PARTITION BY ps.user_id ORDER BY ps.accuracy_percentage DESC) as category_rank
FROM performance_stats ps;

-- Daily Progress View
CREATE VIEW daily_progress AS
SELECT 
    user_id,
    metric_date,
    total_tests,
    average_score,
    best_score,
    questions_correct,
    ROUND((questions_correct / questions_attempted * 100), 2) as daily_accuracy
FROM analytics
ORDER BY metric_date DESC;
