const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'kbh-db.cvoywksc8k1f.ap-south-1.rds.amazonaws.com', // From Step B
  user: 'admin', // Your username
  password: 'y^$!o0lWNVhO<]Vk', // Your password
  database: 'kbh-db' // You'll create this later
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Authentication middleware
const isAuthenticated = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Not authenticated' });
    }
};

const isAdmin = (req, res, next) => {
    if (req.session.adminId) {
        next();
    } else {
        res.status(401).json({ error: 'Admin access required' });
    }
};

// Routes

// Student Registration
app.post('/api/register', async (req, res) => {
    const { username, password, full_name, email } = req.body;
    
    if (!username || !password || !full_name || !email) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = 'INSERT INTO users (username, password, full_name, email) VALUES (?, ?, ?, ?)';
    db.query(sql, [username, hashedPassword, full_name, email], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Username or email already exists' });
            }
            return res.status(500).json({ error: 'Registration failed' });
        }
        res.json({ success: true, message: 'Registration successful' });
    });
});

// Student Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Login failed' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = results[0];
        const isValid = await bcrypt.compare(password, user.password);
        
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.fullName = user.full_name;
        
        res.json({ 
            success: true, 
            user: { 
                id: user.id, 
                username: user.username, 
                fullName: user.full_name 
            } 
        });
    });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    const sql = 'SELECT * FROM admins WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Login failed' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const admin = results[0];
        const isValid = await bcrypt.compare(password, admin.password);
        
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;
        
        res.json({ success: true, admin: { id: admin.id, username: admin.username } });
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Get current user
app.get('/api/user', isAuthenticated, (req, res) => {
    res.json({ 
        id: req.session.userId, 
        username: req.session.username,
        fullName: req.session.fullName
    });
});

// Get all active quizzes
app.get('/api/quizzes', isAuthenticated, (req, res) => {
    const sql = 'SELECT id, title, description, time_limit FROM quizzes WHERE is_active = 1';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch quizzes' });
        }
        res.json(results);
    });
});

// Get single quiz details
app.get('/api/quiz/:id', (req, res) => {
    const { id } = req.params;
    
    const sql = 'SELECT * FROM quizzes WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch quiz' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        res.json(results[0]);
    });
});

// Start a quiz
app.post('/api/quiz/start', isAuthenticated, (req, res) => {
    const { quiz_id } = req.body;
    const user_id = req.session.userId;
    
    const sql = 'INSERT INTO quiz_attempts (user_id, quiz_id) VALUES (?, ?)';
    db.query(sql, [user_id, quiz_id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to start quiz' });
        }
        res.json({ success: true, attempt_id: result.insertId });
    });
});

// Get quiz questions (allow both authenticated users and admins)
app.get('/api/quiz/:quiz_id/questions', (req, res) => {
    // Check if user is authenticated (student) or admin
    if (!req.session.userId && !req.session.adminId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const { quiz_id } = req.params;
    
    console.log(`[API] Fetching questions for quiz_id: ${quiz_id}, user: ${req.session.userId || 'admin:' + req.session.adminId}`);
    
    // First get quiz details
    const quizSql = 'SELECT has_lifelines FROM quizzes WHERE id = ?';
    db.query(quizSql, [quiz_id], (err, quizResults) => {
        if (err || quizResults.length === 0) {
            console.error('[API] Error fetching quiz details:', err);
            return res.status(500).json({ error: 'Failed to fetch quiz details' });
        }
        
        const has_lifelines = quizResults[0].has_lifelines;
        
        // Get questions
        const sql = `SELECT id, question_number, question_text, option_a, option_b, option_c, option_d, prize_amount 
                     FROM questions WHERE quiz_id = ? ORDER BY question_number`;
        db.query(sql, [quiz_id], (err, results) => {
            if (err) {
                console.error('[API] Database error fetching questions:', err);
                return res.status(500).json({ error: 'Failed to fetch questions' });
            }
            console.log(`[API] Found ${results.length} questions for quiz_id: ${quiz_id}`);
            res.json({ questions: results, has_lifelines: Boolean(has_lifelines) });
        });
    });
});

// Submit answer
app.post('/api/quiz/answer', isAuthenticated, (req, res) => {
    const { attempt_id, question_id, user_answer, time_taken, original_question_number } = req.body;
    
    // Get correct answer
    // Correct prize amounts for 15 questions
    const correctPrizes = [10, 20, 30, 40, 50, 60, 60, 70, 70, 80, 80, 90, 100, 110, 130];
    
    const getAnswerSql = 'SELECT correct_answer, prize_amount, question_number FROM questions WHERE id = ?';
    db.query(getAnswerSql, [question_id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to check answer' });
        }
        
        const question = results[0];
        const is_correct = user_answer.toUpperCase() === question.correct_answer;
        
        // Use original_question_number if provided (flip question case), else use current question number
        const prizeQuestionNumber = original_question_number || question.question_number;
        const questionIndex = prizeQuestionNumber - 1;
        const actualPrize = (questionIndex >= 0 && questionIndex < 15) ? correctPrizes[questionIndex] : 0;
        
        console.log(`[PRIZE] Answering Q${question.question_number}, Prize from Q${prizeQuestionNumber} (index ${questionIndex}): ₹${actualPrize}`);
        
        // Save answer
        const saveSql = 'INSERT INTO quiz_answers (attempt_id, question_id, user_answer, is_correct, time_taken) VALUES (?, ?, ?, ?, ?)';
        db.query(saveSql, [attempt_id, question_id, user_answer, is_correct, time_taken], (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to save answer' });
            }
            
            // Update attempt
            if (is_correct) {
                const updateSql = 'UPDATE quiz_attempts SET current_question = current_question + 1, score = score + 1, prize_won = prize_won + ? WHERE id = ?';
                db.query(updateSql, [actualPrize, attempt_id], (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to update progress' });
                    }
                    res.json({ correct: true, prize: actualPrize });
                });
            } else {
                // Deduct wrong answer prize from total
                const penaltySql = 'UPDATE quiz_attempts SET prize_won = GREATEST(0, prize_won - ?) WHERE id = ?';
                db.query(penaltySql, [actualPrize, attempt_id], (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to apply penalty' });
                    }
                    console.log(`[PENALTY] Wrong answer on Q${question.question_number}, deducted ₹${actualPrize}`);
                    res.json({ correct: false, correctAnswer: question.correct_answer });
                });
            }
        });
    });
});

// Use lifeline
app.post('/api/quiz/lifeline', isAuthenticated, (req, res) => {
    const { attempt_id, lifeline_type, question_id } = req.body;
    
    let updateField = '';
    switch(lifeline_type) {
        case '5050':
            updateField = 'lifeline_5050_used';
            break;
        case 'audience':
            updateField = 'lifeline_audience_used';
            break;
        case 'phone':
            updateField = 'lifeline_phone_used';
            break;
        case 'flip':
            updateField = 'lifeline_flip_used';
            break;
        default:
            return res.status(400).json({ error: 'Invalid lifeline type' });
    }
    
    const sql = `UPDATE quiz_attempts SET ${updateField} = 1 WHERE id = ?`;
    db.query(sql, [attempt_id], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to use lifeline' });
        }
        
        // Get correct answer for lifeline help
        const getAnswerSql = 'SELECT correct_answer, option_a, option_b, option_c, option_d FROM questions WHERE id = ?';
        db.query(getAnswerSql, [question_id], (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to get lifeline help' });
            }
            
            const question = results[0];
            const correctAnswer = question.correct_answer;
            let lifelineData = {};
            
            if (lifeline_type === '5050') {
                // Remove 2 wrong answers
                const options = ['A', 'B', 'C', 'D'];
                const wrongOptions = options.filter(opt => opt !== correctAnswer);
                const toRemove = wrongOptions.sort(() => 0.5 - Math.random()).slice(0, 2);
                lifelineData = { removedOptions: toRemove };
            } else if (lifeline_type === 'audience') {
                // Simulate audience poll (correct answer gets highest percentage)
                const poll = { A: 0, B: 0, C: 0, D: 0 };
                poll[correctAnswer] = 45 + Math.floor(Math.random() * 25);
                const remaining = 100 - poll[correctAnswer];
                const options = ['A', 'B', 'C', 'D'].filter(opt => opt !== correctAnswer);
                options.forEach((opt, idx) => {
                    if (idx === options.length - 1) {
                        poll[opt] = remaining - poll[options[0]] - (poll[options[1]] || 0);
                    } else {
                        poll[opt] = Math.floor(Math.random() * remaining / 2);
                    }
                });
                lifelineData = { poll };
            } else if (lifeline_type === 'phone') {
                // Friend suggests correct answer with high probability
                const confidence = Math.random() > 0.2 ? correctAnswer : ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)];
                lifelineData = { suggestion: confidence };
            }
            
            res.json({ success: true, ...lifelineData });
        });
    });
});

// Complete quiz
app.post('/api/quiz/complete', isAuthenticated, (req, res) => {
    const { attempt_id, status } = req.body;
    
    const sql = 'UPDATE quiz_attempts SET end_time = NOW(), status = ? WHERE id = ?';
    db.query(sql, [status, attempt_id], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to complete quiz' });
        }
        res.json({ success: true });
    });
});

// Get quiz attempt details
app.get('/api/quiz/attempt/:attempt_id', isAuthenticated, (req, res) => {
    const { attempt_id } = req.params;
    
    const sql = `SELECT qa.* FROM quiz_attempts qa WHERE qa.id = ?`;
    db.query(sql, [attempt_id], (err, results) => {
        if (err) {
            console.error('Error fetching attempt:', err);
            return res.status(500).json({ error: 'Failed to fetch attempt' });
        }
        if (!results || results.length === 0) {
            return res.status(404).json({ error: 'Attempt not found' });
        }
        res.json(results[0]);
    });
});

// Admin: Create Quiz
app.post('/api/admin/quiz', isAdmin, (req, res) => {
    const { title, description, time_limit, has_lifelines, questions } = req.body;
    const admin_id = req.session.adminId;
    
    const quizSql = 'INSERT INTO quizzes (title, description, time_limit, has_lifelines, created_by) VALUES (?, ?, ?, ?, ?)';
    db.query(quizSql, [title, description, time_limit, has_lifelines ? 1 : 0, admin_id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to create quiz' });
        }
        
        const quiz_id = result.insertId;
        
        // Insert questions
        if (questions && questions.length > 0) {
            const questionsSql = 'INSERT INTO questions (quiz_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer, prize_amount, difficulty_level) VALUES ?';
            const questionValues = questions.map((q, index) => [
                quiz_id, 
                index + 1, 
                q.question_text, 
                q.option_a, 
                q.option_b, 
                q.option_c, 
                q.option_d, 
                q.correct_answer, 
                q.prize_amount || 0,
                q.difficulty_level || 'medium'
            ]);
            
            db.query(questionsSql, [questionValues], (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to add questions' });
                }
                res.json({ success: true, quiz_id });
            });
        } else {
            res.json({ success: true, quiz_id });
        }
    });
});

// Admin: Get all quizzes
app.get('/api/admin/quizzes', isAdmin, (req, res) => {
    const sql = 'SELECT * FROM quizzes ORDER BY created_at DESC';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch quizzes' });
        }
        res.json(results);
    });
});

// Admin: Update quiz
app.put('/api/admin/quiz/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    const { title, description, time_limit, is_active, questions } = req.body;
    
    // Update quiz details
    const updateQuizSql = 'UPDATE quizzes SET title = ?, description = ?, time_limit = ?, is_active = ? WHERE id = ?';
    db.query(updateQuizSql, [title, description, time_limit, is_active, id], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to update quiz' });
        }
        
        // Delete existing questions
        const deleteQuestionsSql = 'DELETE FROM questions WHERE quiz_id = ?';
        db.query(deleteQuestionsSql, [id], (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to update questions' });
            }
            
            // Insert new questions
            if (questions && questions.length > 0) {
                const questionsSql = 'INSERT INTO questions (quiz_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer, prize_amount, difficulty_level) VALUES ?';
                const questionValues = questions.map((q, index) => [
                    id,
                    index + 1,
                    q.question_text,
                    q.option_a,
                    q.option_b,
                    q.option_c,
                    q.option_d,
                    q.correct_answer,
                    q.prize_amount || 0,
                    q.difficulty_level || 'medium'
                ]);
                
                db.query(questionsSql, [questionValues], (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to update questions' });
                    }
                    res.json({ success: true, message: 'Quiz updated successfully' });
                });
            } else {
                res.json({ success: true, message: 'Quiz updated successfully' });
            }
        });
    });
});

// Admin: Delete quiz
app.delete('/api/admin/quiz/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    
    // Delete in proper order due to foreign key constraints
    // 1. First get all attempt IDs for this quiz
    db.query('SELECT id FROM quiz_attempts WHERE quiz_id = ?', [id], (err, attempts) => {
        if (err) {
            console.error('Error fetching attempts:', err);
            return res.status(500).json({ error: 'Failed to delete quiz' });
        }
        
        // 2. Delete quiz_answers for these attempts (has CASCADE, but doing manually for safety)
        if (attempts.length > 0) {
            const attemptIds = attempts.map(a => a.id);
            db.query('DELETE FROM quiz_answers WHERE attempt_id IN (?)', [attemptIds], (err) => {
                if (err) {
                    console.error('Error deleting answers:', err);
                    return res.status(500).json({ error: 'Failed to delete quiz answers' });
                }
                
                // 3. Delete quiz_attempts
                db.query('DELETE FROM quiz_attempts WHERE quiz_id = ?', [id], (err) => {
                    if (err) {
                        console.error('Error deleting attempts:', err);
                        return res.status(500).json({ error: 'Failed to delete quiz attempts' });
                    }
                    
                    // 4. Delete questions (has CASCADE, but being explicit)
                    db.query('DELETE FROM questions WHERE quiz_id = ?', [id], (err) => {
                        if (err) {
                            console.error('Error deleting questions:', err);
                            return res.status(500).json({ error: 'Failed to delete questions' });
                        }
                        
                        // 5. Finally delete the quiz itself
                        db.query('DELETE FROM quizzes WHERE id = ?', [id], (err, result) => {
                            if (err) {
                                console.error('Error deleting quiz:', err);
                                return res.status(500).json({ error: 'Failed to delete quiz' });
                            }
                            
                            if (result.affectedRows === 0) {
                                return res.status(404).json({ error: 'Quiz not found' });
                            }
                            
                            res.json({ success: true, message: 'Quiz deleted successfully' });
                        });
                    });
                });
            });
        } else {
            // No attempts, directly delete questions and quiz
            db.query('DELETE FROM questions WHERE quiz_id = ?', [id], (err) => {
                if (err) {
                    console.error('Error deleting questions:', err);
                    return res.status(500).json({ error: 'Failed to delete questions' });
                }
                
                db.query('DELETE FROM quizzes WHERE id = ?', [id], (err, result) => {
                    if (err) {
                        console.error('Error deleting quiz:', err);
                        return res.status(500).json({ error: 'Failed to delete quiz' });
                    }
                    
                    if (result.affectedRows === 0) {
                        return res.status(404).json({ error: 'Quiz not found' });
                    }
                    
                    res.json({ success: true, message: 'Quiz deleted successfully' });
                });
            });
        }
    });
});

// Admin: Delete individual question
app.delete('/api/admin/question/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    
    // First check how many questions are in this quiz
    const checkSql = `SELECT quiz_id, 
                      (SELECT COUNT(*) FROM questions WHERE quiz_id = 
                       (SELECT quiz_id FROM questions WHERE id = ?)) as question_count 
                      FROM questions WHERE id = ?`;
    
    db.query(checkSql, [id, id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Question not found' });
        }
        
        const { quiz_id, question_count } = results[0];
        
        if (question_count <= 1) {
            return res.status(400).json({ error: 'Cannot delete the last question. Quiz must have at least one question.' });
        }
        
        // Delete the question
        const deleteSql = 'DELETE FROM questions WHERE id = ?';
        db.query(deleteSql, [id], (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete question' });
            }
            
            // Renumber remaining questions
            const renumberSql = `SET @num = 0; 
                                UPDATE questions 
                                SET question_number = (@num := @num + 1) 
                                WHERE quiz_id = ? 
                                ORDER BY question_number`;
            
            db.query(renumberSql, [quiz_id], (err) => {
                if (err) {
                    console.error('Failed to renumber questions:', err);
                }
                res.json({ success: true, message: 'Question deleted successfully' });
            });
        });
    });
});

// Admin: Get leaderboard/reports
app.get('/api/admin/reports/:quiz_id', isAdmin, (req, res) => {
    const { quiz_id } = req.params;
    
    // First get quiz details (total questions)
    const quizSql = 'SELECT id, title, (SELECT COUNT(*) FROM questions WHERE quiz_id = ?) as total_questions FROM quizzes WHERE id = ?';
    
    db.query(quizSql, [quiz_id, quiz_id], (err, quizResults) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch quiz details' });
        }
        
        if (quizResults.length === 0) {
            return res.json({ quiz: null, reports: [] });
        }
        
        const quizInfo = quizResults[0];
        
        const sql = `SELECT 
                        qa.id as attempt_id,
                        u.full_name, 
                        u.username,
                        qa.score,
                        qa.prize_won,
                        qa.start_time,
                        qa.end_time,
                        TIMESTAMPDIFF(SECOND, qa.start_time, qa.end_time) as time_taken,
                        qa.status
                     FROM quiz_attempts qa
                     JOIN users u ON qa.user_id = u.id
                     WHERE qa.quiz_id = ? AND qa.status IN ('completed', 'quit')
                     ORDER BY qa.prize_won DESC, qa.score DESC, qa.end_time ASC`;
        
        db.query(sql, [quiz_id], (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch reports' });
            }
            res.json({
                quiz: quizInfo,
                reports: results
            });
        });
    });
});

// Admin: Get all reports
app.get('/api/admin/all-reports', isAdmin, (req, res) => {
    const sql = `SELECT 
                    qa.id as attempt_id,
                    q.title as quiz_title,
                    qa.quiz_id,
                    u.full_name, 
                    u.username,
                    qa.score,
                    qa.prize_won,
                    qa.start_time,
                    qa.end_time,
                    TIMESTAMPDIFF(SECOND, qa.start_time, qa.end_time) as time_taken,
                    qa.status,
                    (SELECT COUNT(*) FROM questions WHERE quiz_id = qa.quiz_id) as total_questions
                 FROM quiz_attempts qa
                 JOIN users u ON qa.user_id = u.id
                 JOIN quizzes q ON qa.quiz_id = q.id
                 WHERE qa.status IN ('completed', 'quit')
                 ORDER BY qa.prize_won DESC, qa.score DESC, qa.end_time ASC`;
    
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch reports' });
        }
        res.json({ reports: results });
    });
});

// ==================== USER MANAGEMENT ====================

// Admin: Get all users
app.get('/api/admin/users', isAdmin, (req, res) => {
    const sql = 'SELECT id, username, full_name, email, created_at FROM users ORDER BY created_at DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch users' });
        }
        res.json(results);
    });
});

// Admin: Create new user
app.post('/api/admin/create-user', isAdmin, async (req, res) => {
    const { username, password, full_name, email } = req.body;
    
    if (!username || !password || !full_name || !email) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = 'INSERT INTO users (username, password, full_name, email) VALUES (?, ?, ?, ?)';
    db.query(sql, [username, hashedPassword, full_name, email], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Username or email already exists' });
            }
            return res.status(500).json({ error: 'Failed to create user' });
        }
        res.json({ success: true, message: 'User created successfully', userId: result.insertId });
    });
});

// Admin: Delete user
app.delete('/api/admin/user/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    
    // First delete all quiz attempts and answers for this user
    const deleteAnswersSql = 'DELETE qa FROM quiz_answers qa JOIN quiz_attempts qat ON qa.attempt_id = qat.id WHERE qat.user_id = ?';
    
    db.query(deleteAnswersSql, [id], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete user answers' });
        }
        
        // Delete quiz attempts
        const deleteAttemptsSql = 'DELETE FROM quiz_attempts WHERE user_id = ?';
        db.query(deleteAttemptsSql, [id], (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete user attempts' });
            }
            
            // Finally delete the user
            const deleteUserSql = 'DELETE FROM users WHERE id = ?';
            db.query(deleteUserSql, [id], (err, result) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to delete user' });
                }
                
                if (result.affectedRows === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }
                
                res.json({ success: true, message: 'User deleted successfully' });
            });
        });
    });
});

// Admin: Delete quiz attempt/report
app.delete('/api/admin/report/:attempt_id', isAdmin, (req, res) => {
    const { attempt_id } = req.params;
    
    // First delete quiz answers for this attempt
    const deleteAnswersSql = 'DELETE FROM quiz_answers WHERE attempt_id = ?';
    
    db.query(deleteAnswersSql, [attempt_id], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete quiz answers' });
        }
        
        // Delete the quiz attempt
        const deleteAttemptSql = 'DELETE FROM quiz_attempts WHERE id = ?';
        db.query(deleteAttemptSql, [attempt_id], (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete quiz attempt' });
            }
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Quiz attempt not found' });
            }
            
            res.json({ success: true, message: 'Report deleted successfully' });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
