// Check authentication on page load
window.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    await loadQuizzes();
});

// Check if user is authenticated
async function checkAuth() {
    try {
        const response = await fetch('/api/user');
        
        if (!response.ok) {
            window.location.href = 'index.html';
            return;
        }
        
        const user = await response.json();
        document.getElementById('user-name').textContent = `Welcome, ${user.fullName}`;
    } catch (error) {
        window.location.href = 'index.html';
    }
}

// Load available quizzes
async function loadQuizzes() {
    try {
        const response = await fetch('/api/quizzes');
        const quizzes = await response.json();
        
        const quizList = document.getElementById('quiz-list');
        quizList.innerHTML = '';
        
        if (quizzes.length === 0) {
            quizList.innerHTML = '<p style="color: white; text-align: center;">No quizzes available at the moment.</p>';
            return;
        }
        
        quizzes.forEach(quiz => {
            const quizCard = document.createElement('div');
            quizCard.className = 'quiz-card';
            quizCard.innerHTML = `
                <h3>${quiz.title}</h3>
                <p>${quiz.description}</p>
                <div class="quiz-meta">
                    <span>⏱️ ${quiz.time_limit} seconds per question</span><br>
                    <span>📝 15 Questions</span>
                </div>
                <button class="btn btn-primary" onclick="startQuiz(${quiz.id})">
                    Start Quiz
                </button>
            `;
            quizList.appendChild(quizCard);
        });
    } catch (error) {
        console.error('Failed to load quizzes:', error);
    }
}

// Start a quiz
async function startQuiz(quizId) {
    try {
        const response = await fetch('/api/quiz/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quiz_id: quizId })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store quiz data in sessionStorage
            sessionStorage.setItem('currentQuizId', quizId);
            sessionStorage.setItem('attemptId', data.attempt_id);
            window.location.href = 'quiz.html';
        } else {
            alert('Failed to start quiz. Please try again.');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Logout
async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = 'index.html';
    } catch (error) {
        window.location.href = 'index.html';
    }
}
