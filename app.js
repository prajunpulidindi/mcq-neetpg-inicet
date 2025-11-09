// Initialize application
function initApp() {
    loadSettings();
    loadQuestions();
    displayQuestions();
    updateAnalytics('7');
}

// Settings Management
function saveSettings() {
    const settings = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        goal: document.getElementById('studyGoal').value
    };
    localStorage.setItem('userSettings', JSON.stringify(settings));
    alert('✅ Settings saved!');
}

function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('userSettings') || '{}');
    document.getElementById('userName').value = settings.name || '';
    document.getElementById('userEmail').value = settings.email || '';
    document.getElementById('studyGoal').value = settings.goal || '';
}

// Questions Management
function loadQuestions() {
    if (!localStorage.getItem('questions')) {
        const defaultQuestions = [
            {
                id: 1,
                text: "What is the normal blood pressure in adults?",
                options: ["100/60 mmHg", "120/80 mmHg", "140/90 mmHg", "150/100 mmHg"],
                correct: 1
            },
            {
                id: 2,
                text: "Which vitamin is synthesized in the skin?",
                options: ["Vitamin A", "Vitamin B12", "Vitamin D", "Vitamin E"],
                correct: 2
            }
        ];
        localStorage.setItem('questions', JSON.stringify(defaultQuestions));
    }
}

function displayQuestions() {
    const questions = JSON.parse(localStorage.getItem('questions') || '[]');
    const list = document.getElementById('questionsList');
    
    if (questions.length === 0) {
        list.innerHTML = '<div class="empty-state">No questions added yet. Create your first question!</div>';
        return;
    }

    list.innerHTML = questions.map((q, idx) => `
        <div class="question-item">
            <strong>${idx + 1}. ${q.text}</strong>
            <button class="delete-btn" onclick="deleteQuestion(${q.id})">Delete</button>
        </div>
    `).join('');
}

function addMoreOption() {
    const container = document.getElementById('optionsContainer');
    const optionCount = container.children.length;
    const newOption = document.createElement('div');
    newOption.className = 'form-group';
    newOption.innerHTML = `
        <label>Option ${optionCount + 1}:</label>
        <input type="text" class="option-input" placeholder="Enter option ${optionCount + 1}">
    `;
    container.appendChild(newOption);
}

function saveQuestion() {
    const questionText = document.getElementById('newQuestion').value;
    const optionInputs = document.querySelectorAll('.option-input');
    const options = Array.from(optionInputs).map(input => input.value).filter(v => v);

    if (!questionText || options.length < 2) {
        alert('Please enter a question and at least 2 options!');
        return;
    }

    const questions = JSON.parse(localStorage.getItem('questions') || '[]');
    const newQuestion = {
        id: Date.now(),
        text: questionText,
        options: options,
        correct: 0
    };

    questions.push(newQuestion);
    localStorage.setItem('questions', JSON.stringify(questions));
    
    document.getElementById('newQuestion').value = '';
    document.getElementById('optionsContainer').innerHTML = '';
    displayQuestions();
    alert('✅ Question added successfully!');
}

function deleteQuestion(id) {
    if (confirm('Are you sure you want to delete this question?')) {
        let questions = JSON.parse(localStorage.getItem('questions') || '[]');
        questions = questions.filter(q => q.id !== id);
        localStorage.setItem('questions', JSON.stringify(questions));
        displayQuestions();
    }
}

// Quiz Logic
function startQuiz() {
    const questions = JSON.parse(localStorage.getItem('questions') || '[]');
    if (questions.length === 0) {
        alert('Please add some questions first!');
        return;
    }

    const quizContent = document.getElementById('quizContent');
    const currentQuestion = Math.floor(Math.random() * questions.length);
    const q = questions[currentQuestion];
    
    let selectedAnswer = null;
    const timeLimit = 60;
    let timeLeft = timeLimit;

    const timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert('Time\'s up!');
            startQuiz();
        }
    }, 1000);

    function updateTimer() {
        const timerDiv = document.getElementById('timer');
        if (timerDiv) {
            timerDiv.textContent = timeLeft;
            timerDiv.className = 'timer';
            if (timeLeft <= 10) timerDiv.classList.add('danger');
            else if (timeLeft <= 20) timerDiv.classList.add('warning');
        }
    }

    quizContent.innerHTML = `
        <div class="question-card">
            <h3>Question ${currentQuestion + 1} of ${questions.length}</h3>
            <div id="timer" class="timer">${timeLeft}</div>
            <h2>${q.text}</h2>
            <div class="options">
                ${q.options.map((opt, idx) => `
                    <div class="option" onclick="selectOption(${idx}, this)">
                        ${String.fromCharCode(65 + idx)}. ${opt}
                    </div>
                `).join('')}
            </div>
            <div class="button-group">
                <button onclick="submitAnswer(${q.id}, ${currentQuestion}, ${questions.length})">Submit Answer</button>
                <button class="secondary-btn" onclick="skipQuestion()">Skip</button>
            </div>
        </div>
    `;

    window.selectOption = function(idx, element) {
        clearInterval(timerInterval);
        selectedAnswer = idx;
        document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
        element.classList.add('selected');
    };

    window.submitAnswer = function(qId, qIndex, total) {
        clearInterval(timerInterval);
        const q = questions.find(qu => qu.id === qId);
        
        if (selectedAnswer === null) {
            alert('Please select an answer!');
            return;
        }

        const correct = selectedAnswer === q.correct;
        const score = correct ? 100 : 0;

        saveTestResult({
            questionId: qId,
            answered: true,
            correct: correct,
            score: score,
            timestamp: new Date().toISOString()
        });

        showFeedback(q, selectedAnswer, correct, () => startQuiz());
    };

    window.skipQuestion = function() {
        clearInterval(timerInterval);
        startQuiz();
    };
}

function showFeedback(question, selectedIdx, correct, callback) {
    const quizContent = document.getElementById('quizContent');
    quizContent.innerHTML = `
        <div class="question-card ${correct ? 'answered' : 'answered-wrong'}">
            <h3>${correct ? '✅ Correct!' : '❌ Wrong!'}</h3>
            <p><strong>Your Answer:</strong> ${question.options[selectedIdx]}</p>
            <p><strong>Correct Answer:</strong> ${question.options[question.correct]}</p>
            <button onclick="nextQuestion()">Next Question</button>
        </div>
    `;
    window.nextQuestion = callback;
}

function saveTestResult(result) {
    let results = JSON.parse(localStorage.getItem('testResults') || '[]');
    results.push(result);
    localStorage.setItem('testResults', JSON.stringify(results));
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');

    if (tabName === 'quiz') {
        startQuiz();
    }
}

// Analytics
function updateAnalytics(range) {
    const results = JSON.parse(localStorage.getItem('testResults') || '[]');
    const questions = JSON.parse(localStorage.getItem('questions') || '[]');
    
    let filteredResults = results;
    const now = new Date();

    if (range !== 'all') {
        const days = parseInt(range);
        const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        filteredResults = results.filter(r => new Date(r.timestamp) >= cutoffDate);
    }

    const totalTests = filteredResults.length;
    const avgScore = totalTests > 0 ? Math.round(filteredResults.reduce((sum, r) => sum + r.score, 0) / totalTests) : 0;
    const bestScore = totalTests > 0 ? Math.max(...filteredResults.map(r => r.score)) : 0;

    document.getElementById('totalTests').textContent = totalTests;
    document.getElementById('avgScore').textContent = avgScore + '%';
    document.getElementById('bestScore').textContent = bestScore + '%';
    document.getElementById('totalQuestions').textContent = questions.length;

    updateChart(filteredResults);
    displayRecentResults(filteredResults);

    // Update active button
    document.querySelectorAll('.range-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function updateChart(results) {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    if (window.performanceChartInstance) {
        window.performanceChartInstance.destroy();
    }

    const data = results.slice(-10).map(r => r.score);
    const labels = results.slice(-10).map((r, idx) => `Test ${idx + 1}`);

    window.performanceChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Score (%)',
                data: data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#667eea'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    title: { display: true, text: 'Score (%)' }
                }
            }
        }
    });
}

function displayRecentResults(results) {
    const container = document.getElementById('recentResults');
    if (results.length === 0) {
        container.innerHTML = '<div class="empty-state">No test results yet. Start a quiz!</div>';
        return;
    }

    container.innerHTML = results.slice(-5).reverse().map((r, idx) => `
        <div class="question-item">
            <div>
                <strong>Test ${idx + 1}</strong><br>
                <small>${new Date(r.timestamp).toLocaleDateString()} ${new Date(r.timestamp).toLocaleTimeString()}</small>
            </div>
            <div style="text-align: right;">
                <div style="font-size: 1.5em; font-weight: bold; color: ${r.correct ? '#4caf50' : '#f44336'};">
                    ${r.score}%
                </div>
                <small>${r.correct ? '✅ Correct' : '❌ Wrong'}</small>
            </div>
        </div>
    `).join('');
}

// Data Import/Export
function exportData() {
    const data = {
        settings: JSON.parse(localStorage.getItem('userSettings') || '{}'),
        questions: JSON.parse(localStorage.getItem('questions') || '[]'),
        testResults: JSON.parse(localStorage.getItem('testResults') || '[]'),
        exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mcq-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function importData() {
    document.getElementById('importFile').click();
}

function handleImport(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            localStorage.setItem('userSettings', JSON.stringify(data.settings || {}));
            localStorage.setItem('questions', JSON.stringify(data.questions || []));
            localStorage.setItem('testResults', JSON.stringify(data.testResults || []));
            alert('✅ Data imported successfully!');
            location.reload();
        } catch (err) {
            alert('❌ Error importing data: ' + err.message);
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (confirm('Are you sure? This will delete all data permanently!')) {
        localStorage.clear();
        alert('✅ All data cleared!');
        location.reload();
    }
}

// Initialize on load
window.addEventListener('load', initApp);
