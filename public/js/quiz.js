// Quiz Game Logic
let currentQuizId;
let attemptId;
let questions = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let timerInterval;
let timeLeft;
let timeLimit;
let startTime;
let questionsAnswered = 0; // Track how many questions have been answered

// Helper function to show error messages
function showErrorMessage(message) {
    const existingError = document.querySelector('.error-toast');
    if (existingError) existingError.remove();
    
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.innerHTML = `
        <span>❌ ${message}</span>
    `;
    toast.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #f44336; color: white; padding: 15px 25px; border-radius: 8px; z-index: 10001; box-shadow: 0 4px 12px rgba(0,0,0,0.3); animation: slideIn 0.3s ease;';
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Load custom configuration if exists
let customConfig = null;
let customIcons = null;
try {
    const savedConfig = localStorage.getItem('kbs_custom_config');
    const savedIcons = localStorage.getItem('kbs_custom_icons');
    if (savedConfig) customConfig = JSON.parse(savedConfig);
    if (savedIcons) customIcons = JSON.parse(savedIcons);
} catch (e) {
    console.log('Using default configuration');
}

// Audio elements
let bgMusic;
let correctSound;
let wrongSound;
let thinkingSound;
let winnerSound;

// Initialize quiz on page load
window.addEventListener('DOMContentLoaded', async () => {
    currentQuizId = sessionStorage.getItem('currentQuizId');
    attemptId = sessionStorage.getItem('attemptId');
    
    console.log('Quiz initialized with:', { currentQuizId, attemptId });
    console.log('currentQuizId type:', typeof currentQuizId);
    console.log('attemptId type:', typeof attemptId);
    
    if (!currentQuizId || !attemptId) {
        console.error('Missing quiz data in sessionStorage');
        alert('Quiz session not found. Please start the quiz from the dashboard.');
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Initialize audio
    bgMusic = document.getElementById('bg-music');
    correctSound = document.getElementById('correct-sound');
    wrongSound = document.getElementById('wrong-sound');
    thinkingSound = document.getElementById('thinking-sound');
    winnerSound = new Audio('/audio/small-crowd-clapping-2-106993.mp3');
    if (winnerSound) winnerSound.volume = 0.5;
    
    // Start background music
    bgMusic.volume = 0.3;
    bgMusic.play().catch(() => {
        console.log('Auto-play blocked - user interaction needed');
    });
    
    await loadQuestions();
    if (questions && questions.length > 0) {
        displayQuestion();
    }
});

// Load all questions
async function loadQuestions() {
    try {
        console.log(`Fetching questions for quiz ID: ${currentQuizId}`);
        const response = await fetch(`/api/quiz/${currentQuizId}/questions`);
        
        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);
        
        // Check for authentication error
        if (response.status === 401) {
            throw new Error('Not authenticated - Please login first');
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            throw new Error(`Server error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Response data:', data);
        
        // Handle new response format with quiz details
        if (data.questions && Array.isArray(data.questions)) {
            questions = data.questions;
            const hasLifelines = data.has_lifelines;
            
            // Show/hide lifelines based on quiz settings
            const lifelineButtons = document.querySelectorAll('.lifeline');
            if (!hasLifelines) {
                lifelineButtons.forEach(btn => {
                    btn.style.display = 'none';
                });
                console.log('Lifelines disabled for this quiz');
            } else {
                lifelineButtons.forEach(btn => {
                    btn.style.display = 'block';
                });
                console.log('Lifelines enabled for this quiz');
            }
        } else if (Array.isArray(data)) {
            // Fallback for old API format
            questions = data;
        } else {
            console.error('Response is not valid:', data);
            throw new Error('Invalid response format from server');
        }
        
        console.log('Questions loaded:', questions);
        console.log('Number of questions:', questions ? questions.length : 0);
        
        if (questions.length === 0) {
            throw new Error('No questions found - Admin needs to add questions to this quiz');
        }
        
        timeLimit = 30; // Default time limit
        
        // Build prize ladder
        buildPrizeLadder();
    } catch (error) {
        console.error('Failed to load questions:', error);
        console.error('Error stack:', error.stack);
        
        // Show error modal instead of alert
        const errorModal = document.createElement('div');
        errorModal.className = 'modal active';
        errorModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>❌ Error Loading Quiz</h2>
                </div>
                <div class="modal-body">
                    <p><strong>Error: ${error.message}</strong></p>
                    <p style="margin-top: 15px;">Possible reasons:</p>
                    <ul style="color: #666; margin: 10px 0; padding-left: 20px; text-align: left;">
                        <li>The quiz has no questions - Admin needs to add questions</li>
                        <li>You are not logged in - Please login as a student</li>
                        <li>Your session has expired - Please login again</li>
                        <li>Network connection issue - Check your internet</li>
                    </ul>
                    <p style="margin-top: 15px; color: #f5576c;"><strong>Solution:</strong> Go to the home page and login as a student first, then select a quiz.</p>
                </div>
                <div class="modal-footer">
                    <button onclick="window.location.href='index.html'" class="btn btn-secondary">Go to Login</button>
                    <button onclick="window.location.href='dashboard.html'" class="btn btn-primary">Back to Dashboard</button>
                </div>
            </div>
        `;
        document.body.appendChild(errorModal);
    }
}

// Build prize ladder
function buildPrizeLadder() {
    const prizeList = document.getElementById('prize-list');
    prizeList.innerHTML = '';
    
    // Use custom configuration if available
    const currency = customConfig?.currency || '₹';
    
    // Default prize amounts (supports up to 20 questions)
    const defaultPrizes = [10, 20, 30, 40, 50, 60, 60, 70, 70, 80, 80, 90, 100, 110, 130, 150, 170, 200, 250, 300];
    
    // ALWAYS show maximum 15 questions in prize ladder
    // If 16 questions exist, 16th is backup for flip lifeline (hidden)
    const displayCount = Math.min(questions.length, 15);
    
    // Show only first 15 questions
    for (let i = 0; i < displayCount; i++) {
        const q = questions[i];
        const prizeItem = document.createElement('div');
        prizeItem.className = 'prize-item';
        prizeItem.id = `prize-${i}`;
        
        // Use correct prize amount
        let prizeDisplay = defaultPrizes[i] || q.prize_amount;
        if (customConfig?.prizeStructure && customConfig.prizeStructure[i]) {
            prizeDisplay = customConfig.prizeStructure[i].label;
        }
        
        prizeItem.innerHTML = `
            <strong>Q${i + 1}</strong><br>
            ${currency}${prizeDisplay}
        `;
        prizeList.appendChild(prizeItem);
    }
    
    console.log(`Prize ladder built: showing ${displayCount} questions out of ${questions.length} total`);
}

// Display current question
function displayQuestion() {
    console.log('displayQuestion called, index:', currentQuestionIndex);
    console.log('Questions answered:', questionsAnswered);
    console.log('Total questions:', questions.length);
    
    // Hide next button when displaying new question
    document.getElementById('next-btn').style.display = 'none';
    
    // Detect if 16th question is backup (always if 16 questions exist)
    const hasBackupQuestion = questions.length === 16;
    const mainQuestionCount = hasBackupQuestion ? 15 : questions.length;
    const isBackupQuestion = hasBackupQuestion && currentQuestionIndex === 15;
    
    // Check if quiz is completed (all main questions answered)
    if (questionsAnswered >= mainQuestionCount) {
        console.log(`Quiz completed - ${mainQuestionCount} questions answered`);
        completeQuiz('completed');
        return;
    }
    
    const question = questions[currentQuestionIndex];
    console.log('Displaying question:', question);
    
    if (!question) {
        console.error('Question is undefined!');
        return;
    }
    
    // Update question number
    const questionLabel = isBackupQuestion ? 
        `Question ${sessionStorage.getItem('flipFromQuestion') || '?'} (Flipped)` : 
        `Question ${currentQuestionIndex + 1}`;
    const totalLabel = isBackupQuestion ? '' : ` of ${mainQuestionCount}`;
    document.getElementById('question-number').textContent = questionLabel + totalLabel;
    
    // Update question text
    document.getElementById('question-text').textContent = question.question_text;
    
    // Update options
    document.getElementById('option-a').textContent = question.option_a;
    document.getElementById('option-b').textContent = question.option_b;
    document.getElementById('option-c').textContent = question.option_c;
    document.getElementById('option-d').textContent = question.option_d;
    
    console.log('Question displayed successfully');
    
    // Reset options
    document.querySelectorAll('.option').forEach(opt => {
        opt.classList.remove('selected', 'correct', 'wrong', 'disabled');
        opt.disabled = false;
    });
    
    // Highlight current prize
    document.querySelectorAll('.prize-item').forEach((item, index) => {
        item.classList.remove('active', 'completed');
        
        // For backup question, highlight the original question position
        const actualIndex = isBackupQuestion ? 
            parseInt(sessionStorage.getItem('flipFromQuestion') || '1') - 1 : 
            currentQuestionIndex;
        
        if (index < actualIndex) {
            item.classList.add('completed');
        } else if (index === actualIndex) {
            item.classList.add('active');
        }
    });
    
    // Reset selected answer
    selectedAnswer = null;
    document.getElementById('lock-btn').disabled = true;
    
    // Disable flip lifeline on last question
    const flipButton = document.getElementById('lifeline-flip');
    if (currentQuestionIndex >= questions.length - 1) {
        flipButton.disabled = true;
        flipButton.style.opacity = '0.5';
        flipButton.title = 'Cannot flip the last question';
    }
    
    // Start timer
    startTimer();
    
    // Play thinking music
    if (thinkingSound) {
        thinkingSound.volume = 0.2;
        thinkingSound.play().catch(() => {});
    }
}

// Start timer
function startTimer() {
    timeLeft = timeLimit;
    startTime = Date.now();
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 10) {
            document.getElementById('timer').classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeoutAnswer();
        }
    }, 1000);
}

// Update timer display
function updateTimerDisplay() {
    document.getElementById('timer').textContent = timeLeft;
}

// Select an option
function selectOption(option) {
    // Stop thinking music
    if (thinkingSound) {
        thinkingSound.pause();
        thinkingSound.currentTime = 0;
    }
    
    selectedAnswer = option;
    
    // Remove previous selection
    document.querySelectorAll('.option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    // Add selection to clicked option
    const selectedBtn = document.querySelector(`.option[data-option="${option}"]`);
    selectedBtn.classList.add('selected');
    
    // Enable lock button
    document.getElementById('lock-btn').disabled = false;
}

// Lock answer
async function lockAnswer() {
    if (!selectedAnswer) return;
    
    clearInterval(timerInterval);
    
    // Disable all options and lock button
    document.querySelectorAll('.option').forEach(opt => {
        opt.disabled = true;
    });
    document.getElementById('lock-btn').disabled = true;
    
    // Calculate time taken
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    
    // Submit answer
    const question = questions[currentQuestionIndex];
    
    // Check if this is backup question - use original question number for prize
    const isBackupQuestion = currentQuestionIndex === 15;
    const flipFromQuestionNum = sessionStorage.getItem('flipFromQuestion');
    const originalQuestionNumber = (isBackupQuestion && flipFromQuestionNum) ? parseInt(flipFromQuestionNum) : question.question_number;
    
    console.log(`Submitting Q${question.question_number}, prize will be from Q${originalQuestionNumber}`);
    
    try {
        const response = await fetch('/api/quiz/answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                attempt_id: attemptId,
                question_id: question.id,
                user_answer: selectedAnswer,
                time_taken: timeTaken,
                original_question_number: originalQuestionNumber
            })
        });
        
        const result = await response.json();
        
        // Show correct/wrong animation
        const selectedBtn = document.querySelector(`.option[data-option="${selectedAnswer}"]`);
        
        if (result.correct) {
            selectedBtn.classList.add('correct');
            if (correctSound) {
                correctSound.play().catch(() => {});
            }
            
            // Increment questions answered count
            questionsAnswered++;
            console.log('Questions answered now:', questionsAnswered);
            
            // Show Next Question button instead of auto-advance
            document.getElementById('next-btn').style.display = 'inline-block';
        } else {
            selectedBtn.classList.add('wrong');
            
            // Show correct answer
            const correctBtn = document.querySelector(`.option[data-option="${result.correctAnswer}"]`);
            correctBtn.classList.add('correct');
            
            if (wrongSound) {
                wrongSound.play().catch(() => {});
            }
            
            // End quiz after delay
            setTimeout(() => {
                completeQuiz('completed');
            }, 3000);
        }
    } catch (error) {
        console.error('Failed to submit answer:', error);
        console.error('Failed to submit answer:', error);
        showErrorMessage('Failed to submit answer. Please try again.');
    }
}

// Handle timeout
function timeoutAnswer() {
    document.querySelectorAll('.option').forEach(opt => {
        opt.disabled = true;
    });
    
    if (wrongSound) {
        wrongSound.play().catch(() => {});
    }
    
    setTimeout(() => {
        completeQuiz('completed');
    }, 2000);
}

// Use lifeline
async function useLifeline(type) {
    const button = document.getElementById(`lifeline-${type}`);
    if (button.disabled) return;
    
    button.disabled = true;
    
    const question = questions[currentQuestionIndex];
    
    try {
        const response = await fetch('/api/quiz/lifeline', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                attempt_id: attemptId,
                lifeline_type: type,
                question_id: question.id
            })
        });
        
        const data = await response.json();
        
        if (type === '5050') {
            // Remove two wrong options
            data.removedOptions.forEach(opt => {
                const optBtn = document.querySelector(`.option[data-option="${opt}"]`);
                optBtn.classList.add('disabled');
                optBtn.disabled = true;
            });
            showLifelineModal('50-50', 'Two wrong answers have been removed!');
        } else if (type === 'audience') {
            // Pause timer
            clearInterval(timerInterval);
            
            // Show audience poll
            const pollHtml = `
                <div class="audience-poll">
                    <div class="poll-bar">
                        <div class="poll-percentage">${data.poll.A}%</div>
                        <div class="poll-option">A</div>
                    </div>
                    <div class="poll-bar">
                        <div class="poll-percentage">${data.poll.B}%</div>
                        <div class="poll-option">B</div>
                    </div>
                    <div class="poll-bar">
                        <div class="poll-percentage">${data.poll.C}%</div>
                        <div class="poll-option">C</div>
                    </div>
                    <div class="poll-bar">
                        <div class="poll-percentage">${data.poll.D}%</div>
                        <div class="poll-option">D</div>
                    </div>
                </div>
            `;
            showLifelineModal('Ask the Audience', pollHtml);
        } else if (type === 'phone') {
            // Pause timer
            clearInterval(timerInterval);
            
            // Show friend's suggestion
            showLifelineModal('Phone a Friend', 
                `Your friend thinks the answer is <strong>${data.suggestion}</strong>`);
        } else if (type === 'flip') {
            // Flip question lifeline - load backup question (16th)
            const hasBackupQuestion = questions.length === 16;
            
            if (!hasBackupQuestion) {
                showLifelineModal('Flip the Question', 
                    '⚠️ Backup question not available! This quiz needs 16 questions (15 main + 1 backup) for flip lifeline.');
                button.disabled = false;
                setTimeout(() => closeLifelineModal(), 3000);
                return;
            }
            
            // Cannot flip on last main question (15th)
            if (currentQuestionIndex >= 14) {
                showLifelineModal('Flip the Question', 
                    'Cannot flip the last question!');
                button.disabled = false;
                setTimeout(() => closeLifelineModal(), 2000);
                return;
            }
            
            console.log('Flip lifeline activated - jumping to backup question (Q16)');
            
            showLifelineModal('Flip the Question', 
                'Loading backup question...');
            
            // Clear timer
            clearInterval(timerInterval);
            
            // Mark lifeline as used
            button.disabled = true;
            button.style.opacity = '0.5';
            
            // Save current question position for return
            sessionStorage.setItem('flipFromQuestion', currentQuestionIndex + 1);
            console.log('Saved flip position:', currentQuestionIndex + 1);
            
            setTimeout(() => {
                closeLifelineModal();
                // Jump to backup question (index 15)
                currentQuestionIndex = 15;
                displayQuestion();
            }, 1500);
        }
    } catch (error) {
        console.error('Failed to use lifeline:', error);
        button.disabled = false;
    }
}

// Show lifeline modal
function showLifelineModal(title, content) {
    document.getElementById('lifeline-title').textContent = title;
    document.getElementById('lifeline-content').innerHTML = content;
    document.getElementById('lifeline-modal').classList.add('active');
}

// Close lifeline modal
function closeLifelineModal() {
    document.getElementById('lifeline-modal').classList.remove('active');
    
    // Resume timer if it was paused (timeLeft > 0 means question is still active)
    if (timeLeft > 0 && !timerInterval) {
        startTimer();
    }
}

// Quit quiz
function quitQuiz() {
    const hasBackupQuestion = questions.length === 16;
    const mainQuestionCount = hasBackupQuestion ? 15 : questions.length;
    
    const message = `Do you want to quit the quiz?\n\nYour current progress:\n✓ Correct Answers: ${questionsAnswered}\n📊 Report will be generated with your current score.\n\nPress OK to quit and see your report.`;
    
    if (confirm(message)) {
        // Stop all sounds
        if (bgMusic) bgMusic.pause();
        if (thinkingSound) thinkingSound.pause();
        
        // Clear timer
        clearInterval(timerInterval);
        
        // Complete quiz as quit
        completeQuiz('quit');
    }
}

// Complete quiz
async function completeQuiz(status) {
    console.log('completeQuiz called with status:', status);
    console.log('Attempt ID:', attemptId);
    console.log('Questions answered:', questionsAnswered);
    
    // Clear timer first
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // Stop all audio
    if (bgMusic) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
    }
    if (thinkingSound) {
        thinkingSound.pause();
        thinkingSound.currentTime = 0;
    }
    
    // Disable all buttons
    document.querySelectorAll('.option').forEach(opt => {
        opt.disabled = true;
    });
    document.getElementById('lock-btn').disabled = true;
    
    try {
        // Save quiz completion
        console.log('Sending complete request...');
        const completeResponse = await fetch('/api/quiz/complete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                attempt_id: attemptId,
                status: status
            })
        });
        
        console.log('Complete response status:', completeResponse.status);
        
        if (!completeResponse.ok) {
            throw new Error('Failed to save quiz completion');
        }
        
        // Wait a bit for database to update
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Get attempt details
        console.log('Fetching attempt details...');
        const response = await fetch(`/api/quiz/attempt/${attemptId}`);
        console.log('Attempt response status:', response.status);
        
        if (!response.ok) {
            throw new Error('Failed to fetch attempt details');
        }
        
        const attempt = await response.json();
        console.log('Attempt data received:', attempt);
        
        // Show result
        showResult(attempt, status);
    } catch (error) {
        console.error('Failed to complete quiz:', error);
        console.error('Error saving quiz results:', error);
        showErrorMessage('Error saving quiz results. Please check your connection.');
        // Still show a basic result with current progress
        showResult({
            score: questionsAnswered,
            prize_won: 0,
            lifeline_5050_used: false,
            lifeline_audience_used: false,
            lifeline_phone_used: false,
            lifeline_flip_used: false
        }, status);
    }
}

// Show result modal
function showResult(attempt, status) {
    const modal = document.getElementById('result-modal');
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    const stats = document.getElementById('result-stats');
    
    // Calculate main question count (excluding backup if 16 questions)
    const hasBackupQuestion = questions.length === 16;
    const mainQuestionCount = hasBackupQuestion ? 15 : questions.length;
    
    if (status === 'completed') {
        if (attempt.score === mainQuestionCount) {
            title.textContent = '🎉 Congratulations! 🎉';
            message.textContent = 'You are the HAJARPATI!';
            // Play winner sound
            if (winnerSound) {
                winnerSound.play().catch(() => console.log('Winner sound blocked'));
            }
        } else {
            title.textContent = 'Quiz Complete!';
            message.textContent = `You answered ${attempt.score} questions correctly!`;
        }
    } else if (status === 'quit') {
        title.textContent = '📋 Quiz Report';
        message.textContent = `You ended the quiz with ${attempt.score} correct answer${attempt.score !== 1 ? 's' : ''}.`;
    } else {
        title.textContent = 'Quiz Ended';
        message.textContent = 'The quiz has ended.';
    }
    
    stats.innerHTML = `
        <h3>Your Performance</h3>
        <p><strong>Correct Answers:</strong> ${attempt.score} / ${mainQuestionCount}</p>
        <p><strong>Prize Won:</strong> ₹${attempt.prize_won.toLocaleString()}</p>
        <p><strong>Lifelines Used:</strong></p>
        <ul style="text-align: left; display: inline-block;">
            <li>50-50: ${attempt.lifeline_5050_used ? '✓' : '✗'}</li>
            <li>Ask Audience: ${attempt.lifeline_audience_used ? '✓' : '✗'}</li>
            <li>Phone a Friend: ${attempt.lifeline_phone_used ? '✓' : '✗'}</li>
            <li>Flip Question: ${attempt.lifeline_flip_used ? '✓' : '✗'}</li>
        </ul>
    `;
    
    modal.style.display = 'flex';
}

// Go back to dashboard
function goToDashboard() {
    sessionStorage.removeItem('currentQuizId');
    sessionStorage.removeItem('attemptId');
    window.location.href = 'dashboard.html';
}

// Go to next question (manual button)
function goToNextQuestion() {
    // Hide next button
    document.getElementById('next-btn').style.display = 'none';
    
    // Check if this was backup question (16th)
    if (currentQuestionIndex === 15 && sessionStorage.getItem('flipFromQuestion')) {
        // After backup, skip the flipped question and continue
        const flipFrom = parseInt(sessionStorage.getItem('flipFromQuestion'));
        currentQuestionIndex = flipFrom; // Skip the flipped question, go to next
        console.log(`Returning from backup, skipping Q${flipFrom}, moving to Q${flipFrom + 1} (index ${currentQuestionIndex})`);
        sessionStorage.removeItem('flipFromQuestion');
    } else {
        currentQuestionIndex++;
    }
    displayQuestion();
}
