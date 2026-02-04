// Admin Panel Logic
let currentSection = 'quizzes';
let questionCount = 0;
let questionMode = 'individual';

// Initialize on page load
window.addEventListener('DOMContentLoaded', async () => {
    await loadAdminQuizzes();
    await loadQuizzesForReport();
});

// Toggle question input mode
window.showQuestionMode = function(mode) {
    questionMode = mode;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (mode === 'bulk') {
        document.getElementById('bulk-import-section').style.display = 'block';
        document.getElementById('individual-questions-section').style.display = 'none';
    } else {
        document.getElementById('bulk-import-section').style.display = 'none';
        document.getElementById('individual-questions-section').style.display = 'block';
    }
}

// Import bulk questions from CSV
window.importBulkQuestions = function() {
    const input = document.getElementById('bulk-questions-input').value.trim();
    if (!input) {
        showMessage('Please paste questions in CSV format', 'error');
        return;
    }
    
    const lines = input.split('\n').filter(line => line.trim() && !line.startsWith('Question,'));
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    questionCount = 0;
    
    // Default prize amounts (flexible for any number of questions)
    const prizeAmounts = [10, 20, 30, 40, 50, 60, 60, 70, 70, 80, 80, 90, 100, 110, 130, 150, 170, 200, 250, 300];
    
    lines.forEach((line, index) => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length < 6) return;
        
        questionCount++;
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-field';
        
        const question = parts[0] || '';
        const optA = parts[1] || '';
        const optB = parts[2] || '';
        const optC = parts[3] || '';
        const optD = parts[4] || '';
        const correct = (parts[5] || '').toUpperCase();
        const prize = parts[6] || prizeAmounts[index] || 1000;
        const difficulty = parts[7] || 'medium';
        
        questionDiv.innerHTML = `
            <h4>Question ${questionCount}</h4>
            <div class="form-group">
                <label>Question Text:</label>
                <textarea class="q-text" rows="2" required>${question}</textarea>
            </div>
            <div class="form-group options-grid">
                <div>
                    <label>Option A:</label>
                    <input type="text" class="q-opt-a" value="${optA}" required>
                </div>
                <div>
                    <label>Option B:</label>
                    <input type="text" class="q-opt-b" value="${optB}" required>
                </div>
                <div>
                    <label>Option C:</label>
                    <input type="text" class="q-opt-c" value="${optC}" required>
                </div>
                <div>
                    <label>Option D:</label>
                    <input type="text" class="q-opt-d" value="${optD}" required>
                </div>
            </div>
            <div class="form-group">
                <label>Correct Answer:</label>
                <select class="q-correct" required>
                    <option value="">Select correct answer</option>
                    <option value="A" ${correct === 'A' ? 'selected' : ''}>A</option>
                    <option value="B" ${correct === 'B' ? 'selected' : ''}>B</option>
                    <option value="C" ${correct === 'C' ? 'selected' : ''}>C</option>
                    <option value="D" ${correct === 'D' ? 'selected' : ''}>D</option>
                </select>
            </div>
            <div class="form-group">
                <label>Prize Amount:</label>
                <input type="number" class="q-prize" value="${prize}" required>
            </div>
            <div class="form-group">
                <label>Difficulty:</label>
                <select class="q-difficulty">
                    <option value="easy" ${difficulty === 'easy' ? 'selected' : ''}>Easy</option>
                    <option value="medium" ${difficulty === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="hard" ${difficulty === 'hard' ? 'selected' : ''}>Hard</option>
                </select>
            </div>
        `;
        
        container.appendChild(questionDiv);
    });
    
    if (questionCount > 0) {
        showMessage(`Imported ${questionCount} questions successfully!`, 'success');
        showQuestionMode('individual');
        document.querySelector('.tab-btn').click();
    } else {
        showMessage('No valid questions found. Check format.', 'error');
    }
}

// Download CSV template
window.downloadTemplate = function() {
    const template = `Question,Option A,Option B,Option C,Option D,Correct,Prize,Difficulty
What is the capital of India?,New Delhi,Mumbai,Kolkata,Chennai,A,10,easy
Who wrote Ramayana?,Valmiki,Tulsidas,Kalidasa,Ved Vyasa,A,20,medium
Which planet is known as Red Planet?,Mars,Venus,Jupiter,Saturn,A,30,easy
Who is known as Father of Nation?,Mahatma Gandhi,Jawaharlal Nehru,Subhash Chandra Bose,Sardar Patel,A,40,easy
What is the chemical symbol for gold?,Au,Ag,Fe,Cu,A,50,medium
Who painted Mona Lisa?,Leonardo da Vinci,Pablo Picasso,Vincent van Gogh,Michelangelo,A,60,medium
What is the largest ocean?,Pacific Ocean,Atlantic Ocean,Indian Ocean,Arctic Ocean,A,60,medium
Who invented telephone?,Alexander Graham Bell,Thomas Edison,Nikola Tesla,Guglielmo Marconi,A,70,hard
What is the speed of light?,299792458 m/s,199792458 m/s,399792458 m/s,499792458 m/s,A,70,hard
Who wrote Gitanjali?,Rabindranath Tagore,Premchand,Bankim Chandra,R.K. Narayan,A,80,hard
What is the smallest prime number?,2,1,3,5,A,80,hard
Who discovered penicillin?,Alexander Fleming,Louis Pasteur,Marie Curie,Robert Koch,A,90,hard
What is the capital of Australia?,Canberra,Sydney,Melbourne,Perth,A,100,hard
Who wrote Theory of Relativity?,Albert Einstein,Isaac Newton,Stephen Hawking,Niels Bohr,A,110,hard
What is the largest planet in solar system?,Jupiter,Saturn,Neptune,Uranus,A,130,hard`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kbs-quiz-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    showMessage('Template downloaded! Fill and paste in bulk import.', 'success');
}

// Show section
window.showSection = function(section) {
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`).classList.add('active');
    currentSection = section;
    
    if (section === 'quizzes') {
        loadAdminQuizzes();
    } else if (section === 'create') {
        initializeCreateForm();
    } else if (section === 'edit') {
        // Edit section is handled by editQuiz function
    } else if (section === 'reports') {
        loadQuizzesForReport();
    } else if (section === 'users') {
        loadUsers();
    }
}

// Load all quizzes for admin
async function loadAdminQuizzes() {
    try {
        const response = await fetch('/api/admin/quizzes');
        const quizzes = await response.json();
        
        const quizList = document.getElementById('admin-quiz-list');
        quizList.innerHTML = '';
        
        if (quizzes.length === 0) {
            quizList.innerHTML = '<p>No quizzes created yet.</p>';
            return;
        }
        
        quizzes.forEach(quiz => {
            const quizItem = document.createElement('div');
            quizItem.className = 'admin-quiz-item';
            quizItem.innerHTML = `
                <div class="quiz-header">
                    <div>
                        <h3>${quiz.title}</h3>
                        <p>${quiz.description}</p>
                    </div>
                    <div class="quiz-actions">
                        <button data-action="view" data-quiz-id="${quiz.id}" class="btn btn-info btn-sm">📄 View</button>
                        <button data-action="edit" data-quiz-id="${quiz.id}" class="btn btn-warning btn-sm">✏️ Edit</button>
                        <button data-action="delete" data-quiz-id="${quiz.id}" data-quiz-title="${quiz.title}" class="btn btn-danger btn-sm">🗑️ Delete</button>
                    </div>
                </div>
                <div class="quiz-info">
                    <span class="badge ${quiz.is_active ? 'badge-active' : 'badge-inactive'}">
                        ${quiz.is_active ? '✓ Active' : '✗ Inactive'}
                    </span>
                    <span><strong>Created:</strong> ${new Date(quiz.created_at).toLocaleString()}</span>
                    <span><strong>Time Limit:</strong> ${quiz.time_limit}s/question</span>
                    <span><strong>Questions:</strong> <span id="q-count-${quiz.id}">Loading...</span></span>
                </div>
            `;
            quizList.appendChild(quizItem);
            
            // Add event listeners
            const viewBtn = quizItem.querySelector('[data-action="view"]');
            const editBtn = quizItem.querySelector('[data-action="edit"]');
            const deleteBtn = quizItem.querySelector('[data-action="delete"]');
            
            viewBtn.addEventListener('click', () => window.viewQuiz(quiz.id));
            editBtn.addEventListener('click', () => window.editQuiz(quiz.id));
            deleteBtn.addEventListener('click', () => window.deleteQuiz(quiz.id, quiz.title));
            
            // Load question count
            fetch(`/api/quiz/${quiz.id}/questions`)
                .then(r => r.json())
                .then(questions => {
                    const countEl = document.getElementById(`q-count-${quiz.id}`);
                    if (countEl) countEl.textContent = questions.length;
                })
                .catch(() => {});
        });
    } catch (error) {
        console.error('Failed to load quizzes:', error);
    }
}

// View quiz details
window.viewQuiz = async function(quizId) {
    try {
        const response = await fetch(`/api/quiz/${quizId}`);
        const quiz = await response.json();
        
        const questionsResponse = await fetch(`/api/quiz/${quizId}/questions`);
        const questions = await questionsResponse.json();
        
        let questionsList = '';
        questions.forEach((q, index) => {
            questionsList += `
                <div class="question-view">
                    <h4>Question ${index + 1} - ₹${q.prize_amount.toLocaleString()}</h4>
                    <p class="question-text">${q.question_text}</p>
                    <div class="options-view">
                        <div class="option ${q.correct_answer === 'A' ? 'correct' : ''}">A) ${q.option_a}</div>
                        <div class="option ${q.correct_answer === 'B' ? 'correct' : ''}">B) ${q.option_b}</div>
                        <div class="option ${q.correct_answer === 'C' ? 'correct' : ''}">C) ${q.option_c}</div>
                        <div class="option ${q.correct_answer === 'D' ? 'correct' : ''}">D) ${q.option_d}</div>
                    </div>
                    <div class="question-meta">
                        <span class="badge badge-${q.difficulty_level}">${q.difficulty_level}</span>
                        <span>Correct: ${q.correct_answer}</span>
                    </div>
                </div>
            `;
        });
        
        const modal = `
            <div class="modal" id="view-modal">
                <div class="modal-content modal-large">
                    <div class="modal-header">
                        <h2>📄 ${quiz.title}</h2>
                        <button onclick="closeViewModal()" class="close-btn">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="quiz-details">
                            <p><strong>Description:</strong> ${quiz.description}</p>
                            <p><strong>Status:</strong> <span class="badge ${quiz.is_active ? 'badge-active' : 'badge-inactive'}">${quiz.is_active ? 'Active' : 'Inactive'}</span></p>
                            <p><strong>Time Limit:</strong> ${quiz.time_limit} seconds per question</p>
                            <p><strong>Total Questions:</strong> ${questions.length}</p>
                            <p><strong>Created:</strong> ${new Date(quiz.created_at).toLocaleString()}</p>
                        </div>
                        <hr>
                        <h3>Questions:</h3>
                        <div class="questions-list">
                            ${questionsList}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button onclick="editQuiz(${quizId})" class="btn btn-primary">✏️ Edit Quiz</button>
                        <button onclick="closeViewModal()" class="btn btn-secondary">Close</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    } catch (error) {
        showMessage('Failed to load quiz details', 'error');
    }
}

window.closeViewModal = function() {
    const modal = document.getElementById('view-modal');
    if (modal) modal.remove();
}

// Edit quiz
window.editQuiz = async function(quizId) {
    try {
        // Close view modal if open
        closeViewModal();
        
        const response = await fetch(`/api/quiz/${quizId}`);
        const quiz = await response.json();
        
        const questionsResponse = await fetch(`/api/quiz/${quizId}/questions`);
        const questions = await questionsResponse.json();
        
        // Populate form
        document.getElementById('edit-quiz-id').value = quiz.id;
        document.getElementById('edit-quiz-title').value = quiz.title;
        document.getElementById('edit-quiz-description').value = quiz.description;
        document.getElementById('edit-quiz-time-limit').value = quiz.time_limit;
        document.getElementById('edit-quiz-status').value = quiz.is_active ? '1' : '0';
        
        // Load questions
        const container = document.getElementById('edit-questions-container');
        container.innerHTML = '';
        
        questions.forEach((q, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'question-field';
            questionDiv.dataset.questionId = q.id;
            questionDiv.innerHTML = `
                <h4>Question ${index + 1}</h4>
                <div class="form-group">
                    <label>Question Text:</label>
                    <textarea class="eq-text" rows="2" required>${q.question_text}</textarea>
                </div>
                <div class="form-group options-grid">
                    <div>
                        <label>Option A:</label>
                        <input type="text" class="eq-opt-a" value="${q.option_a}" required>
                    </div>
                    <div>
                        <label>Option B:</label>
                        <input type="text" class="eq-opt-b" value="${q.option_b}" required>
                    </div>
                    <div>
                        <label>Option C:</label>
                        <input type="text" class="eq-opt-c" value="${q.option_c}" required>
                    </div>
                    <div>
                        <label>Option D:</label>
                        <input type="text" class="eq-opt-d" value="${q.option_d}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Correct Answer:</label>
                    <select class="eq-correct" required>
                        <option value="">Select correct answer</option>
                        <option value="A" ${q.correct_answer === 'A' ? 'selected' : ''}>A</option>
                        <option value="B" ${q.correct_answer === 'B' ? 'selected' : ''}>B</option>
                        <option value="C" ${q.correct_answer === 'C' ? 'selected' : ''}>C</option>
                        <option value="D" ${q.correct_answer === 'D' ? 'selected' : ''}>D</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Prize Amount:</label>
                    <input type="number" class="eq-prize" value="${q.prize_amount}" required>
                </div>
                <div class="form-group">
                    <label>Difficulty:</label>
                    <select class="eq-difficulty">
                        <option value="easy" ${q.difficulty_level === 'easy' ? 'selected' : ''}>Easy</option>
                        <option value="medium" ${q.difficulty_level === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="hard" ${q.difficulty_level === 'hard' ? 'selected' : ''}>Hard</option>
                    </select>
                </div>
            `;
            container.appendChild(questionDiv);
        });
        
        // Setup form submission
        document.getElementById('edit-quiz-form').onsubmit = handleEditQuiz;
        
        // Show edit section
        showSection('edit');
    } catch (error) {
        showMessage('Failed to load quiz for editing', 'error');
    }
}

// Add question field for edit form
window.addEditQuestionField = function() {
    const container = document.getElementById('edit-questions-container');
    const count = container.children.length + 1;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-field';
    questionDiv.innerHTML = `
        <h4>Question ${count}</h4>
        <div class="form-group">
            <label>Question Text:</label>
            <textarea class="eq-text" rows="2" required></textarea>
        </div>
        <div class="form-group options-grid">
            <div>
                <label>Option A:</label>
                <input type="text" class="eq-opt-a" required>
            </div>
            <div>
                <label>Option B:</label>
                <input type="text" class="eq-opt-b" required>
            </div>
            <div>
                <label>Option C:</label>
                <input type="text" class="eq-opt-c" required>
            </div>
            <div>
                <label>Option D:</label>
                <input type="text" class="eq-opt-d" required>
            </div>
        </div>
        <div class="form-group">
            <label>Correct Answer:</label>
            <select class="eq-correct" required>
                <option value="">Select correct answer</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
            </select>
        </div>
        <div class="form-group">
            <label>Prize Amount:</label>
            <input type="number" class="eq-prize" value="1000" required>
        </div>
        <div class="form-group">
            <label>Difficulty:</label>
            <select class="eq-difficulty">
                <option value="easy">Easy</option>
                <option value="medium" selected>Medium</option>
                <option value="hard">Hard</option>
            </select>
        </div>
    `;
    container.appendChild(questionDiv);
}

// Handle edit quiz submission
async function handleEditQuiz(event) {
    event.preventDefault();
    
    const quizId = document.getElementById('edit-quiz-id').value;
    const title = document.getElementById('edit-quiz-title').value;
    const description = document.getElementById('edit-quiz-description').value;
    const timeLimit = document.getElementById('edit-quiz-time-limit').value;
    const isActive = document.getElementById('edit-quiz-status').value;
    
    // Collect questions
    const questionFields = document.querySelectorAll('#edit-questions-container .question-field');
    const questions = [];
    
    questionFields.forEach((field, index) => {
        questions.push({
            id: field.dataset.questionId || null,
            question_text: field.querySelector('.eq-text').value,
            option_a: field.querySelector('.eq-opt-a').value,
            option_b: field.querySelector('.eq-opt-b').value,
            option_c: field.querySelector('.eq-opt-c').value,
            option_d: field.querySelector('.eq-opt-d').value,
            correct_answer: field.querySelector('.eq-correct').value,
            prize_amount: parseInt(field.querySelector('.eq-prize').value),
            difficulty_level: field.querySelector('.eq-difficulty').value
        });
    });
    
    if (questions.length < 1) {
        showMessage('Please add at least 1 question', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/quiz/${quizId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                description,
                time_limit: parseInt(timeLimit),
                is_active: parseInt(isActive),
                questions
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Quiz updated successfully!', 'success');
            setTimeout(() => {
                showSection('quizzes');
            }, 1500);
        } else {
            showMessage(data.error || 'Failed to update quiz', 'error');
        }
    } catch (error) {
        showMessage('Network error. Please try again.', 'error');
    }
}

// Delete quiz
window.deleteQuiz = async function(quizId, quizTitle) {
    // Create custom confirmation modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'delete-confirm-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>⚠️ Confirm Delete</h2>
            </div>
            <div class="modal-body">
                <p><strong>Are you sure you want to delete "${quizTitle}"?</strong></p>
                <p style="color: #d32f2f; margin-top: 15px;">⚠️ This will permanently delete:</p>
                <ul style="color: #666; margin: 10px 0; padding-left: 20px;">
                    <li>The quiz</li>
                    <li>All 15 questions</li>
                    <li>All student attempts</li>
                    <li>All reports and scores</li>
                </ul>
                <p style="color: #d32f2f; font-weight: 600; margin-top: 15px;">⚠️ This action cannot be undone!</p>
            </div>
            <div class="modal-footer">
                <button onclick="confirmDelete(${quizId})" class="btn btn-danger">🗑️ Yes, Delete</button>
                <button onclick="closeDeleteModal()" class="btn btn-secondary">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

window.closeDeleteModal = function() {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) modal.remove();
}

window.confirmDelete = async function(quizId) {
    closeDeleteModal();
    
    try {
        const response = await fetch(`/api/admin/quiz/${quizId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('✅ Quiz deleted successfully!', 'success');
            loadAdminQuizzes();
        } else {
            showMessage('❌ ' + (data.error || 'Failed to delete quiz'), 'error');
        }
    } catch (error) {
        showMessage('❌ Network error. Please try again.', 'error');
    }
}

// Initialize create form
function initializeCreateForm() {
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    questionCount = 0;
    
    // Add initial questions
    for (let i = 0; i < 15; i++) {
        addQuestionField();
    }
    
    // Set up form submission
    const form = document.getElementById('create-quiz-form');
    form.onsubmit = handleCreateQuiz;
}

// Add question field
window.addQuestionField = function() {
    questionCount++;
    const container = document.getElementById('questions-container');
    
    // Default prize amounts (can be customized)
    const prizeAmounts = [10, 20, 30, 40, 50, 60, 60, 70, 70, 80, 80, 90, 100, 110, 130, 150, 170, 200, 250, 300];
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-field';
    questionDiv.setAttribute('data-question-number', questionCount);
    questionDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <h4>Question ${questionCount}</h4>
            <button type="button" class="btn-delete-question" onclick="removeQuestionField(this)" style="background: #dc3545; color: white; border: none; padding: 5px 15px; border-radius: 4px; cursor: pointer;">🗑️ Delete</button>
        </div>
        <div class="form-group">
            <label>Question Text:</label>
            <textarea class="q-text" rows="2" required></textarea>
        </div>
        <div class="form-group options-grid">
            <div>
                <label>Option A:</label>
                <input type="text" class="q-opt-a" required>
            </div>
            <div>
                <label>Option B:</label>
                <input type="text" class="q-opt-b" required>
            </div>
            <div>
                <label>Option C:</label>
                <input type="text" class="q-opt-c" required>
            </div>
            <div>
                <label>Option D:</label>
                <input type="text" class="q-opt-d" required>
            </div>
        </div>
        <div class="form-group">
            <label>Correct Answer:</label>
            <select class="q-correct" required>
                <option value="">Select correct answer</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
            </select>
        </div>
        <div class="form-group">
            <label>Prize Amount:</label>
            <input type="number" class="q-prize" value="${prizeAmounts[questionCount - 1] || 0}" required>
        </div>
        <div class="form-group">
            <label>Difficulty:</label>
            <select class="q-difficulty">
                <option value="easy">Easy</option>
                <option value="medium" selected>Medium</option>
                <option value="hard">Hard</option>
            </select>
        </div>
    `;
    
    container.appendChild(questionDiv);
}

// Remove question field
window.removeQuestionField = function(button) {
    const questionDiv = button.closest('.question-field');
    if (document.querySelectorAll('.question-field').length <= 1) {
        showMessage('At least one question is required!', 'error');
        return;
    }
    questionDiv.remove();
    
    // Renumber remaining questions
    const questionFields = document.querySelectorAll('.question-field');
    questionCount = questionFields.length;
    questionFields.forEach((field, index) => {
        field.setAttribute('data-question-number', index + 1);
        const h4 = field.querySelector('h4');
        if (h4) h4.textContent = `Question ${index + 1}`;
    });
}

// Handle create quiz
async function handleCreateQuiz(event) {
    event.preventDefault();
    
    const title = document.getElementById('quiz-title').value;
    const description = document.getElementById('quiz-description').value;
    const timeLimit = document.getElementById('quiz-time-limit').value;
    const hasLifelines = document.getElementById('quiz-has-lifelines').checked;
    
    // Collect questions
    const questionFields = document.querySelectorAll('.question-field');
    const questions = [];
    
    questionFields.forEach((field, index) => {
        questions.push({
            question_text: field.querySelector('.q-text').value,
            option_a: field.querySelector('.q-opt-a').value,
            option_b: field.querySelector('.q-opt-b').value,
            option_c: field.querySelector('.q-opt-c').value,
            option_d: field.querySelector('.q-opt-d').value,
            correct_answer: field.querySelector('.q-correct').value,
            prize_amount: parseInt(field.querySelector('.q-prize').value),
            difficulty_level: field.querySelector('.q-difficulty').value
        });
    });
    
    if (questions.length < 1) {
        showMessage('Please add at least 1 question', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/admin/quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                description,
                time_limit: parseInt(timeLimit),
                has_lifelines: hasLifelines,
                questions
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Quiz created successfully!', 'success');
            setTimeout(() => {
                showSection('quizzes');
            }, 2000);
        } else {
            showMessage(data.error || 'Failed to create quiz', 'error');
        }
    } catch (error) {
        showMessage('Network error. Please try again.', 'error');
    }
}

// Load quizzes for report selection
async function loadQuizzesForReport() {
    try {
        const response = await fetch('/api/admin/quizzes');
        const quizzes = await response.json();
        
        const select = document.getElementById('report-quiz-select');
        select.innerHTML = '<option value="">-- All Quizzes --</option>';
        
        quizzes.forEach(quiz => {
            const option = document.createElement('option');
            option.value = quiz.id;
            option.textContent = quiz.title;
            select.appendChild(option);
        });
        
        // Load all reports by default
        loadReport();
    } catch (error) {
        console.error('Failed to load quizzes:', error);
    }
}

// Load report
window.loadReport = async function() {
    const quizId = document.getElementById('report-quiz-select').value;
    const reportData = document.getElementById('report-data');
    
    try {
        // Get custom currency from localStorage
        let currency = '₹';
        try {
            const customConfig = localStorage.getItem('kbs_custom_config');
            if (customConfig) {
                const config = JSON.parse(customConfig);
                currency = config.currency || '₹';
            }
        } catch (e) {
            console.log('Using default currency');
        }
        
        let response;
        let data;
        
        if (quizId) {
            response = await fetch(`/api/admin/reports/${quizId}`);
            data = await response.json();
            
            if (!data.quiz || data.reports.length === 0) {
                reportData.innerHTML = '<p>No completed quizzes yet.</p>';
                return;
            }
            
            const totalQuestions = data.quiz.total_questions;
            const reports = data.reports;
            
            // Create table for specific quiz
            let tableHtml = `
                <h3>${data.quiz.title} - Leaderboard</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Student Name</th>
                            <th>Username</th>
                            <th>Score</th>
                            <th>Prize Won</th>
                            <th>Time Taken</th>
                            <th>Completed At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            reports.forEach((report, index) => {
                const rank = index + 1;
                const rankClass = rank === 1 ? 'first' : rank === 2 ? 'second' : rank === 3 ? 'third' : '';
                const timeTaken = report.time_taken ? `${Math.floor(report.time_taken / 60)}m ${report.time_taken % 60}s` : 'N/A';
                
                tableHtml += `
                    <tr>
                        <td data-label="Rank"><span class="rank-badge ${rankClass}">${rank}</span></td>
                        <td data-label="Student">${report.full_name}</td>
                        <td data-label="Username">${report.username}</td>
                        <td data-label="Score">${report.score}/${totalQuestions}</td>
                        <td data-label="Prize Won">${currency}${report.prize_won.toLocaleString()}</td>
                        <td data-label="Time">${timeTaken}</td>
                        <td data-label="Completed">${new Date(report.end_time).toLocaleString()}</td>
                        <td data-label="Actions">
                            <button onclick="deleteReport(${report.attempt_id}, '${report.full_name}')" class="btn btn-danger btn-sm">🗑️</button>
                        </td>
                    </tr>
                `;
            });
            
            tableHtml += `
                    </tbody>
                </table>
            `;
            
            reportData.innerHTML = tableHtml;
            
        } else {
            response = await fetch('/api/admin/all-reports');
            data = await response.json();
            
            if (!data.reports || data.reports.length === 0) {
                reportData.innerHTML = '<p>No completed quizzes yet.</p>';
                return;
            }
            
            const reports = data.reports;
            
            // Create table for all quizzes
            let tableHtml = `
                <h3>All Quiz Reports</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Quiz</th>
                            <th>Student Name</th>
                            <th>Username</th>
                            <th>Score</th>
                            <th>Prize Won</th>
                            <th>Time Taken</th>
                            <th>Completed At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            reports.forEach((report, index) => {
                const rank = index + 1;
                const rankClass = rank === 1 ? 'first' : rank === 2 ? 'second' : rank === 3 ? 'third' : '';
                const timeTaken = report.time_taken ? `${Math.floor(report.time_taken / 60)}m ${report.time_taken % 60}s` : 'N/A';
                
                tableHtml += `
                    <tr>
                        <td data-label="Rank"><span class="rank-badge ${rankClass}">${rank}</span></td>
                        <td data-label="Quiz">${report.quiz_title}</td>
                        <td data-label="Student">${report.full_name}</td>
                        <td data-label="Username">${report.username}</td>
                        <td data-label="Score">${report.score}/${report.total_questions}</td>
                        <td data-label="Prize Won">${currency}${report.prize_won.toLocaleString()}</td>
                        <td data-label="Time">${timeTaken}</td>
                        <td data-label="Completed">${new Date(report.end_time).toLocaleString()}</td>
                        <td data-label="Actions">
                            <button onclick="deleteReport(${report.attempt_id}, '${report.full_name}')" class="btn btn-danger btn-sm">🗑️</button>
                        </td>
                    </tr>
                `;
            });
            
            tableHtml += `
                    </tbody>
                </table>
            `;
            
            reportData.innerHTML = tableHtml;
        }
    } catch (error) {
        console.error('Failed to load reports:', error);
        reportData.innerHTML = '<p>Failed to load reports.</p>';
    }
}

// ==================== USER MANAGEMENT ====================

// Load all users
async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users');
        const users = await response.json();
        
        const usersTable = document.getElementById('users-table');
        
        if (users.length === 0) {
            usersTable.innerHTML = '<p>No users found.</p>';
            return;
        }
        
        let tableHtml = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Username</th>
                        <th>Created At</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        users.forEach(user => {
            tableHtml += `
                <tr>
                    <td>${user.id}</td>
                    <td>${user.full_name}</td>
                    <td>${user.email}</td>
                    <td>${user.username}</td>
                    <td>${new Date(user.created_at).toLocaleString()}</td>
                    <td>
                        <button onclick="deleteUser(${user.id}, '${user.username}')" class="btn btn-danger btn-sm">🗑️ Delete</button>
                    </td>
                </tr>
            `;
        });
        
        tableHtml += `
                </tbody>
            </table>
        `;
        
        usersTable.innerHTML = tableHtml;
    } catch (error) {
        console.error('Failed to load users:', error);
        showMessage('Failed to load users', 'error');
    }
}

// Create new user
window.createUser = async function(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('new-full-name').value;
    const email = document.getElementById('new-email').value;
    const username = document.getElementById('new-username').value;
    const password = document.getElementById('new-password').value;
    
    try {
        const response = await fetch('/api/admin/create-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: fullName,
                email: email,
                username: username,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('User created successfully!', 'success');
            document.getElementById('create-user-form').reset();
            loadUsers();
        } else {
            showMessage(data.error || 'Failed to create user', 'error');
        }
    } catch (error) {
        console.error('Failed to create user:', error);
        showMessage('Failed to create user', 'error');
    }
}

// Delete user
window.deleteUser = async function(userId, username) {
    if (!confirm(`Are you sure you want to delete user "${username}"? This will also delete all their quiz attempts and scores.`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/user/${userId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('User deleted successfully', 'success');
            loadUsers();
        } else {
            showMessage(data.error || 'Failed to delete user', 'error');
        }
    } catch (error) {
        console.error('Failed to delete user:', error);
        showMessage('Failed to delete user', 'error');
    }
}

// ==================== REPORT MANAGEMENT ====================

// Delete report
window.deleteReport = async function(attemptId, userName) {
    if (!confirm(`Are you sure you want to delete ${userName}'s quiz attempt?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/report/${attemptId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Report deleted successfully', 'success');
            loadReport();
        } else {
            showMessage(data.error || 'Failed to delete report', 'error');
        }
    } catch (error) {
        console.error('Failed to delete report:', error);
        showMessage('Failed to delete report', 'error');
    }
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Admin logout
window.adminLogout = async function() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = 'admin-login.html';
    } catch (error) {
        window.location.href = 'admin-login.html';
    }
}
