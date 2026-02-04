// ==========================================
// KAUN BANEGA HAJARPATI - CONFIGURATION
// ==========================================
// Yahan se aap sab kuch customize kar sakte hain!

const CONFIG = {
    // ========== BRANDING ==========
    branding: {
        appName: "Kaun Banega Hajarpati",
        appShortName: "KBS",
        logoText: "CROREPATI", // Main logo text
        tagline: "Test Your Knowledge, Win Big!",
        footerText: "KAUN BANEGA"
    },

    // ========== THEME COLORS ==========
    colors: {
        primary: "#667eea",
        secondary: "#764ba2",
        accent: "#f093fb",
        gold: "#ffd700",
        success: "#38ef7d",
        error: "#f45c43",
        warning: "#ff6b6b",
        background: "#0a0a2e",
        text: "#ffffff"
    },

    // ========== QUIZ SETTINGS ==========
    quiz: {
        totalQuestions: 15,
        defaultTimeLimit: 30, // seconds per question
        showTimer: true,
        timerWarningAt: 10, // seconds
        autoSubmitOnTimeout: true
    },

    // ========== PRIZE MONEY (EDITABLE) ==========
    prizeStructure: [
        { level: 1, amount: 10, label: "10" },
        { level: 2, amount: 20, label: "20" },
        { level: 3, amount: 30, label: "30" },
        { level: 4, amount: 40, label: "40" },
        { level: 5, amount: 50, label: "50" },
        { level: 6, amount: 60, label: "60" },
        { level: 7, amount: 60, label: "60" },
        { level: 8, amount: 70, label: "70" },
        { level: 9, amount: 70, label: "70" },
        { level: 10, amount: 80, label: "80" },
        { level: 11, amount: 80, label: "80" },
        { level: 12, amount: 90, label: "90" },
        { level: 13, amount: 100, label: "100" },
        { level: 14, amount: 110, label: "110" },
        { level: 15, amount: 130, label: "130" }
    ],

    // Currency symbol
    currency: "₹",

    // ========== LIFELINE ICONS (CUSTOMIZABLE) ==========
    lifelines: {
        fiftyFifty: {
            name: "50-50",
            icon: "50:50",
            emoji: "⚖️",
            description: "Remove 2 wrong answers"
        },
        audience: {
            name: "Ask the Audience",
            icon: "👥",
            emoji: "📊",
            description: "See audience poll"
        },
        phone: {
            name: "Phone a Friend",
            icon: "📞",
            emoji: "☎️",
            description: "Call for help"
        },
        flip: {
            name: "Flip the Question",
            icon: "🔄",
            emoji: "↩️",
            description: "Skip this question"
        }
    },

    // ========== TIMER SETTINGS ==========
    timer: {
        showInSeconds: true,
        pulseAnimation: true,
        soundEnabled: true
    },

    // ========== AUDIO SETTINGS ==========
    audio: {
        backgroundMusicVolume: 0.3,
        thinkingMusicVolume: 0.2,
        effectsVolume: 1.0,
        autoPlay: true
    },

    // ========== UI CUSTOMIZATION ==========
    ui: {
        showPrizeLadder: true,
        showQuestionNumber: true,
        showWalkAwayButton: true,
        animationSpeed: 0.3, // seconds
        
        // Button styles
        buttonStyle: "gradient", // or "solid"
        buttonRounded: true,
        
        // Layout
        layout: "three-column", // or "single-column"
        
        // Effects
        showParticles: false,
        showConfetti: true,
        glowEffects: true
    },

    // ========== MESSAGES (CUSTOMIZABLE) ==========
    messages: {
        welcome: "Welcome to Kaun Banega Hajarpati!",
        correctAnswer: "Sahi Jawab! 🎉",
        wrongAnswer: "Galat Jawab! 😔",
        timeout: "Time Up! ⏰",
        winner: "🎉 Congratulations! You are the HAJARPATI! 🎉",
        quizComplete: "Quiz Complete!",
        quizQuit: "You chose to walk away.",
        
        // Lifeline messages
        fiftyFiftyUsed: "Two wrong answers have been removed!",
        audiencePollTitle: "Audience Poll Results",
        phoneFriendTitle: "Your friend suggests:",
        flipQuestionTitle: "Moving to next question..."
    },

    // ========== RANK BADGES ==========
    ranks: {
        first: { emoji: "🥇", color: "#FFD700", label: "1st" },
        second: { emoji: "🥈", color: "#C0C0C0", label: "2nd" },
        third: { emoji: "🥉", color: "#CD7F32", label: "3rd" }
    },

    // ========== SOCIAL/CONTACT ==========
    contact: {
        supportEmail: "support@kbs.com",
        websiteUrl: "https://kbs.com",
        facebook: "",
        twitter: "",
        instagram: ""
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
