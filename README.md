# 🎯 KBC Quiz Game - Kaun Banega Hajarpati

Full-featured quiz application inspired by "Kaun Banega Crorepati" with admin panel, lifelines, and mobile-responsive design.

## ✨ Features

### Student Features
- User Registration & Login
- Multiple Quiz Selection
- 30-Second Timer per Question
- **3 Lifelines:**
  - 50-50 (Remove 2 wrong answers)
  - Audience Poll
  - Phone a Friend
  - Flip Question (change current question)
- Prize Ladder (10 to 130)
- Sound Effects & Background Music
- **Fully Responsive** (Mobile, Tablet, Desktop)

### Admin Features
- Secure Admin Panel
- Create/Edit/Delete Quizzes
- Bulk Question Import (CSV)
- Manual Question Entry
- User Management (Create/Delete Users)
- Quiz Reports & Leaderboard
- Delete Quiz Attempts

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
mysql -u root < database.sql
```

### 3. Configure Environment
Create `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=kbs_quiz
PORT=3000
SESSION_SECRET=your-random-secret-key
```

### 4. Start Server
```bash
npm start
```

### 5. Access Application
- **Student:** http://localhost:3000
- **Admin:** http://localhost:3000/admin-login.html

## 🔐 Default Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Sample Quiz:**
- "General Knowledge Quiz 1" with 15 questions

## 📁 Project Structure

```
kbs/
├── public/
│   ├── index.html          # Login/Register
│   ├── dashboard.html      # Quiz Selection
│   ├── quiz.html           # Quiz Interface
│   ├── admin-login.html    # Admin Login
│   ├── admin.html          # Admin Panel
│   ├── css/style.css       # All Styles
│   ├── js/
│   │   ├── auth.js         # Authentication
│   │   ├── dashboard.js    # Dashboard Logic
│   │   ├── quiz.js         # Game Logic
│   │   ├── admin.js        # Admin Functions
│   │   └── config.js       # Configuration
│   └── images/             # Logo, Banner
├── server.js               # Express Backend
├── database.sql            # DB Schema + Sample Data
├── package.json            # Dependencies
├── .env                    # Environment Config
└── README.md               # This File
```

## 🎮 How to Use

### For Students:
1. Register/Login at homepage
2. Select a quiz from dashboard
3. Answer 15 questions with timer
4. Use lifelines wisely
5. See your score and prize won

### For Admin:
1. Login at /admin-login.html
2. Create quizzes with questions
3. View reports and manage users
4. Delete quiz attempts if needed

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL/MariaDB
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Auth:** Express-session, bcryptjs
- **Mobile:** Responsive CSS (5 breakpoints)

## 📱 Mobile Responsive

- Desktop: 1920px+
- Laptop: 1366px - 1920px
- Tablet: 768px - 1024px
- Mobile: 360px - 768px
- Small: < 360px

## 🌐 Deployment

See **DEPLOYMENT.md** for detailed instructions:
- Render.com
- Railway.app
- Heroku
- VPS (Ubuntu)
- AWS/Azure

## ⚙️ Customization

Edit `public/js/config.js`:
```javascript
{
    currency: '',
    timeLimit: 30,
    prizeStructure: [
        { amount: 10, label: '10' },
        // ... 15 levels
    ]
}
```

## 🐛 Troubleshooting

**Database Error:**
```bash
mysql -u root -e \"CREATE DATABASE kbs_quiz;\"
mysql -u root kbs_quiz < database.sql
```

**Port in Use:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**No Questions:**
- Login to admin panel
- Create quiz with 15 questions

## 📝 License

MIT License - Free to use

## 🎯 Version

**v1.0.0** - Production Ready
