-- Create Database
CREATE DATABASE IF NOT EXISTS kbs_quiz;
USE kbs_quiz;

-- Users Table (Students)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quizzes Table
CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    time_limit INT DEFAULT 30, -- seconds per question
    is_active BOOLEAN DEFAULT 1,
    has_lifelines BOOLEAN DEFAULT 1, -- Enable/disable lifelines for this quiz
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_number INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer CHAR(1) NOT NULL,
    prize_amount INT DEFAULT 0,
    difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_question (quiz_id, question_number)
);

-- Quiz Attempts Table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    quiz_id INT NOT NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    current_question INT DEFAULT 1,
    score INT DEFAULT 0,
    prize_won INT DEFAULT 0,
    lifeline_5050_used BOOLEAN DEFAULT 0,
    lifeline_audience_used BOOLEAN DEFAULT 0,
    lifeline_phone_used BOOLEAN DEFAULT 0,
    lifeline_flip_used BOOLEAN DEFAULT 0,
    status ENUM('in_progress', 'completed', 'quit') DEFAULT 'in_progress',
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
);

-- Quiz Answers Table
CREATE TABLE IF NOT EXISTS quiz_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    attempt_id INT NOT NULL,
    question_id INT NOT NULL,
    user_answer CHAR(1),
    is_correct BOOLEAN,
    time_taken INT, -- seconds
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id)
);

-- Insert default admin (username: admin, password: admin123)
INSERT INTO admins (username, password) VALUES 
('admin', '$2a$10$mxHzNVXlCdVt/Kb.TcaLl.6hwABvZJS8UWaSAl/kRBdcAJPdybjjm');

-- Sample Quiz Data
INSERT INTO quizzes (title, description, time_limit, created_by) VALUES
('General Knowledge Quiz 1', 'Test your general knowledge with 15 questions', 30, 1);

-- Sample Questions
INSERT INTO questions (quiz_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer, prize_amount, difficulty_level) VALUES
(1, 1, 'What is the capital of India?', 'Mumbai', 'New Delhi', 'Kolkata', 'Chennai', 'B', 10, 'easy'),
(1, 2, 'Who wrote the national anthem of India?', 'Rabindranath Tagore', 'Bankim Chandra Chatterjee', 'Sarojini Naidu', 'Subhash Chandra Bose', 'A', 20, 'easy'),
(1, 3, 'Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 30, 'easy'),
(1, 4, 'In which year did India gain independence?', '1945', '1946', '1947', '1948', 'C', 40, 'easy'),
(1, 5, 'What is the largest ocean on Earth?', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean', 'D', 50, 'medium'),
(1, 6, 'Who is known as the Father of the Nation in India?', 'Jawaharlal Nehru', 'Mahatma Gandhi', 'Sardar Patel', 'BR Ambedkar', 'B', 60, 'easy'),
(1, 7, 'What is the smallest prime number?', '0', '1', '2', '3', 'C', 60, 'medium'),
(1, 8, 'Which gas do plants absorb from the atmosphere?', 'Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen', 'C', 70, 'medium'),
(1, 9, 'What is the currency of Japan?', 'Yuan', 'Won', 'Yen', 'Ringgit', 'C', 70, 'medium'),
(1, 10, 'How many continents are there on Earth?', '5', '6', '7', '8', 'C', 80, 'medium'),
(1, 11, 'Who painted the Mona Lisa?', 'Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo', 'C', 80, 'medium'),
(1, 12, 'What is the hardest natural substance on Earth?', 'Gold', 'Iron', 'Diamond', 'Platinum', 'C', 90, 'hard'),
(1, 13, 'In which city is the Taj Mahal located?', 'Delhi', 'Jaipur', 'Agra', 'Lucknow', 'C', 100, 'medium'),
(1, 14, 'What is the speed of light in vacuum?', '3 x 10^8 m/s', '3 x 10^6 m/s', '3 x 10^7 m/s', '3 x 10^9 m/s', 'A', 110, 'hard'),
(1, 15, 'Who developed the theory of relativity?', 'Isaac Newton', 'Albert Einstein', 'Niels Bohr', 'Stephen Hawking', 'B', 130, 'medium'),
(1, 16, 'What is the national bird of India?', 'Parrot', 'Peacock', 'Eagle', 'Sparrow', 'B', 0, 'easy');
