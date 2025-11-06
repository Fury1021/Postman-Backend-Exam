const express = require('express');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// simple session store (memory) for demo purposes
app.use(session({
  secret: 'dev-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

const BOOKS_FILE = path.join(__dirname, 'data', 'books.json');
const USERS = {}; // in-memory users: { username: { passwordHash } }
const JWT_SECRET = 'another-dev-secret';

function readBooks() {
  const raw = fs.readFileSync(BOOKS_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeBooks(obj) {
  fs.writeFileSync(BOOKS_FILE, JSON.stringify(obj, null, 2), 'utf8');
}

// ---- Public routes (General users) ----
// Task 1: Get the book list available in the shop.
app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

// Task 2: Get the books based on ISBN.
app.get('/books/isbn/:isbn', (req, res) => {
  const books = readBooks();
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
});

// Task 3: Get all books by Author.
app.get('/books/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  const books = Object.values(readBooks()).filter(b => b.author.toLowerCase().includes(author));
  res.json(books);
});

// Task 4: Get all books based on Title
app.get('/books/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();
  const books = Object.values(readBooks()).filter(b => b.title.toLowerCase().includes(title));
  res.json(books);
});

// Task 5: Get book Review.
app.get('/books/review/:isbn', (req, res) => {
  const books = readBooks();
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book.reviews || {});
});

// Task 6: Register New user
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });
  if (USERS[username]) return res.status(400).json({ message: 'User already exists' });
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  USERS[username] = { passwordHash: hash };
  res.json({ message: 'User registered' });
});

// Task 7: Login as a Registered user
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });
  const user = USERS[username];
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  // create session
  req.session.user = username;

  // issue JWT too
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ message: 'Login successful', token });
});

// Middleware to require both session and valid JWT
function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) return res.status(401).json({ message: 'Not logged in (session missing)' });
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ message: 'Authorization header (JWT) missing' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ message: 'Invalid auth format' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.username !== req.session.user) return res.status(401).json({ message: 'Token user mismatch' });
    req.user = payload.username;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Task 8: Add/Modify a book review (registered users only)
app.post('/auth/review/:isbn', requireAuth, (req, res) => {
  const isbn = req.params.isbn;
  const { review } = req.body;
  if (!review) return res.status(400).json({ message: 'review text required' });
  const books = readBooks();
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  book.reviews = book.reviews || {};
  book.reviews[req.user] = review; // add or modify
  writeBooks(books);
  res.json({ message: 'Review added/modified', reviews: book.reviews });
});

// Task 9: Delete book review added by that particular user
app.delete('/auth/review/:isbn', requireAuth, (req, res) => {
  const isbn = req.params.isbn;
  const books = readBooks();
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (!book.reviews || !book.reviews[req.user]) return res.status(404).json({ message: 'Review by user not found' });
  delete book.reviews[req.user];
  writeBooks(books);
  res.json({ message: 'Review deleted', reviews: book.reviews });
});

// Simple status
app.get('/', (req, res) => res.send('Book Review API running'));

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
