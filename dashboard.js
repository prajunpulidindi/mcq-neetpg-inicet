// Dashboard.js - Subject Management System

class SubjectManager {
    constructor() {
        this.subjects = this.loadSubjects();
        this.init();
    }

    // Initialize dashboard
    init() {
        this.displaySubjects();
        this.attachEventListeners();
    }

    // Load subjects from localStorage
    loadSubjects() {
        const stored = localStorage.getItem('mcq_subjects');
        return stored ? JSON.parse(stored) : this.getDefaultSubjects();
    }

    // Default subjects
    getDefaultSubjects() {
        return [
            {
                id: 1,
                name: 'Anatomy',
                icon: '🫀',
                description: 'Human body structure and organization',
                fileName: 'anatomy-mcq.html',
                totalQuestions: 100,
                questionsAttempted: 0,
                averageScore: 0,
                createdAt: new Date().toISOString(),
                status: 'active'
            },
            {
                id: 2,
                name: 'Biochemistry',
                icon: '⚗️',
                description: 'Chemical processes in living organisms',
                fileName: 'biochemistry-mcq.html',
                totalQuestions: 80,
                questionsAttempted: 0,
                averageScore: 0,
                createdAt: new Date().toISOString(),
                status: 'active'
            },
            {
                id: 3,
                name: 'Physiology',
                icon: '🧠',
                description: 'Functions of living organisms and parts',
                fileName: 'physiology-mcq.html',
                totalQuestions: 90,
                questionsAttempted: 0,
                averageScore: 0,
                createdAt: new Date().toISOString(),
                status: 'active'
            },
            {
                id: 4,
                name: 'Pharmacology',
                icon: '💊',
                description: 'Study of drugs and their effects',
                fileName: 'pharmacology-mcq.html',
                totalQuestions: 75,
                questionsAttempted: 0,
                averageScore: 0,
                createdAt: new Date().toISOString(),
                status: 'active'
            },
            {
                id: 5,
                name: 'Pathology',
                icon: '🔬',
                description: 'Study of diseases and their mechanisms',
                fileName: 'pathology-mcq.html',
                totalQuestions: 85,
                questionsAttempted: 0,
                averageScore: 0,
                createdAt: new Date().toISOString(),
                status: 'active'
            }
        ];
    }

    // Save subjects to localStorage
    saveSubjects() {
        localStorage.setItem('mcq_subjects', JSON.stringify(this.subjects));
    }

    // Display all subjects
    displaySubjects() {
        const grid = document.getElementById('subjectsGrid');
        const searchValue = document.getElementById('searchSubject')?.value.toLowerCase() || '';
        
        const filtered = this.subjects.filter(subject =>
            subject.name.toLowerCase().includes(searchValue) ||
            subject.description.toLowerCase().includes(searchValue)
        );

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="empty-state">No subjects found. Create one!</div>';
            return;
        }

        grid.innerHTML = filtered.map(subject => `
            <div class="subject-card" onclick="subjectManager.openSubject('${subject.fileName}')">
                <div class="card-icon">${subject.icon}</div>
                <h3>${subject.name}</h3>
                <p>${subject.description}</p>
                <div class="card-stats">
                    <div class="stat">
                        <span class="label">Questions:</span>
                        <span class="value">${subject.totalQuestions}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Avg Score:</span>
                        <span class="value">${subject.averageScore.toFixed(1)}%</span>
                    </div>
                </div>
                <div class="card-footer">
                    <button onclick="event.stopPropagation(); subjectManager.viewDetails('${subject.id}')" class="btn-small">View</button>
                    <button onclick="event.stopPropagation(); subjectManager.editSubject('${subject.id}')" class="btn-small">Edit</button>
                    <button onclick="event.stopPropagation(); subjectManager.deleteSubject('${subject.id}')" class="btn-small btn-delete">Delete</button>
                </div>
            </div>
        `).join('');
    }

    // Open subject MCQ
    openSubject(fileName) {
        window.location.href = `subjects/${fileName}`;
    }

    // View subject details
    viewDetails(subjectId) {
        const subject = this.subjects.find(s => s.id === parseInt(subjectId));
        if (!subject) return;

        const modal = document.getElementById('subjectModal');
        const details = document.getElementById('subjectDetails');

        details.innerHTML = `
            <div class="details-content">
                <h2>${subject.icon} ${subject.name}</h2>
                <p>${subject.description}</p>
                
                <div class="details-stats">
                    <div class="stat-item">
                        <label>Total Questions:</label>
                        <value>${subject.totalQuestions}</value>
                    </div>
                    <div class="stat-item">
                        <label>Questions Attempted:</label>
                        <value>${subject.questionsAttempted}</value>
                    </div>
                    <div class="stat-item">
                        <label>Average Score:</label>
                        <value>${subject.averageScore.toFixed(1)}%</value>
                    </div>
                    <div class="stat-item">
                        <label>Status:</label>
                        <value>${subject.status}</value>
                    </div>
                    <div class="stat-item">
                        <label>File:</label>
                        <value>${subject.fileName}</value>
                    </div>
                    <div class="stat-item">
                        <label>Created:</label>
                        <value>${new Date(subject.createdAt).toLocaleDateString()}</value>
                    </div>
                </div>
                
                <button onclick="subjectManager.openSubject('${subject.fileName}')" class="btn">Start Practice</button>
            </div>
        `;

        modal.style.display = 'block';
    }

    // Edit subject
    editSubject(subjectId) {
        const subject = this.subjects.find(s => s.id === parseInt(subjectId));
        if (!subject) return;

        document.getElementById('subjectName').value = subject.name;
        document.getElementById('subjectDescription').value = subject.description;
        document.getElementById('subjectIcon').value = subject.icon;
        document.getElementById('fileName').value = subject.fileName.replace('.html', '');
        document.getElementById('questionCount').value = subject.totalQuestions;

        // Store ID for update
        window.editingSubjectId = subjectId;

        const modal = document.getElementById('addSubjectModal');
        modal.querySelector('h2').textContent = 'Edit Subject';
        modal.querySelector('.btn-create').textContent = 'Update Subject';
        modal.style.display = 'block';
    }

    // Delete subject
    deleteSubject(subjectId) {
        if (!confirm('Are you sure you want to delete this subject?')) return;

        this.subjects = this.subjects.filter(s => s.id !== parseInt(subjectId));
        this.saveSubjects();
        this.displaySubjects();
    }

    // Create new subject
    createNewSubject() {
        const name = document.getElementById('subjectName').value.trim();
        const description = document.getElementById('subjectDescription').value.trim();
        const icon = document.getElementById('subjectIcon').value.trim();
        const fileName = document.getElementById('fileName').value.trim();
        const questionCount = parseInt(document.getElementById('questionCount').value);

        if (!name || !description || !fileName || !questionCount) {
            alert('Please fill all fields!');
            return;
        }

        const newSubject = {
            id: window.editingSubjectId ? parseInt(window.editingSubjectId) : Date.now(),
            name: name,
            description: description,
            icon: icon || '📖',
            fileName: fileName.endsWith('.html') ? fileName : `${fileName}.html`,
            totalQuestions: questionCount,
            questionsAttempted: 0,
            averageScore: 0,
            createdAt: new Date().toISOString(),
            status: 'active'
        };

        if (window.editingSubjectId) {
            // Update existing
            const index = this.subjects.findIndex(s => s.id === parseInt(window.editingSubjectId));
            this.subjects[index] = newSubject;
            window.editingSubjectId = null;
        } else {
            // Add new
            this.subjects.push(newSubject);
        }

        this.saveSubjects();
        this.displaySubjects();
        this.closeModal();

        alert(`✅ Subject "${name}" created successfully!\n\nNext step: Upload ${newSubject.fileName} file to "subjects/" folder`);
    }

    // Search subjects
    searchSubjects() {
        this.displaySubjects();
    }

    // Export subjects list
    exportSubjects() {
        const data = {
            subjects: this.subjects,
            exportDate: new Date().toISOString(),
            totalSubjects: this.subjects.length
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `subjects-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    // Import subjects
    importSubjects(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.subjects = data.subjects || [];
                    this.saveSubjects();
                    this.displaySubjects();
                    resolve(true);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // Get total statistics
    getStatistics() {
        return {
            totalSubjects: this.subjects.length,
            totalQuestions: this.subjects.reduce((sum, s) => sum + s.totalQuestions, 0),
            averageScore: this.subjects.length > 0 ?
                (this.subjects.reduce((sum, s) => sum + s.averageScore, 0) / this.subjects.length).toFixed(1) : 0,
            activeSubjects: this.subjects.filter(s => s.status === 'active').length
        };
    }
}

// Initialize
let subjectManager = new SubjectManager();

// Event Listeners
function attachEventListeners() {
    const searchInput = document.getElementById('searchSubject');
    if (searchInput) {
        searchInput.addEventListener('input', () => subjectManager.searchSubjects());
    }
}

function addNewSubject() {
    window.editingSubjectId = null;
    document.getElementById('subjectName').value = '';
    document.getElementById('subjectDescription').value = '';
    document.getElementById('subjectIcon').value = '📖';
    document.getElementById('fileName').value = '';
    document.getElementById('questionCount').value = 50;

    const modal = document.getElementById('addSubjectModal');
    modal.querySelector('h2').textContent = 'Add New Subject MCQ';
    modal.querySelector('.btn-create').textContent = 'Create Subject MCQ';
    modal.style.display = 'block';
}

function createNewSubject() {
    subjectManager.createNewSubject();
}

function closeModal() {
    document.getElementById('addSubjectModal').style.display = 'none';
}

function closeSubjectModal() {
    document.getElementById('subjectModal').style.display = 'none';
}

// Close modal on outside click
window.onclick = function(event) {
    const addModal = document.getElementById('addSubjectModal');
    const subjectModal = document.getElementById('subjectModal');
    
    if (event.target === addModal) addModal.style.display = 'none';
    if (event.target === subjectModal) subjectModal.style.display = 'none';
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', attachEventListeners);
