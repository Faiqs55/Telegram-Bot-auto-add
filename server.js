const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { initDb } = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as viewing engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Initialize Database
initDb();

// Routes
const authRoutes = require('./routes/auth');
const telegramRoutes = require('./routes/telegram');
const authenticateToken = require('./middleware/auth');
const db = require('./db');

app.use('/auth', authRoutes);
app.use('/telegram', telegramRoutes);

app.get('/login', (req, res) => {
    res.render('login');
});

app.get('/register', (req, res) => {
    res.render('register');
});

app.get('/dashboard', authenticateToken, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
        res.render('dashboard', { user: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading dashboard');
    }
});

app.get('/', (req, res) => {
    res.redirect('/dashboard');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
