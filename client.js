const axios = require('axios');

const BASE = 'http://localhost:3000';

// Task 10: Get all books – Using async callback function
async function getAllBooksAsync(callback) {
  try {
    const res = await axios.get(`${BASE}/books`);
    callback(null, res.data);
  } catch (err) {
    callback(err);
  }
}

// Task 11: Search by ISBN – Using Promises
function getBookByISBN(isbn) {
  return axios.get(`${BASE}/books/isbn/${encodeURIComponent(isbn)}`).then(r => r.data);
}

// Task 12: Search by Author – Using async/await
async function getBooksByAuthor(author) {
  const res = await axios.get(`${BASE}/books/author/${encodeURIComponent(author)}`);
  return res.data;
}

// Task 13: Search by Title – Using Promises
function getBooksByTitle(title) {
  return axios.get(`${BASE}/books/title/${encodeURIComponent(title)}`).then(r => r.data);
}

// Small demo runner
async function demo() {
  console.log('\n--- Task 10 (async callback) ---');
  await new Promise((resolve) => {
    getAllBooksAsync((err, data) => {
      if (err) console.error('Error', err.message);
      else console.log('All books keys:', Object.keys(data));
      resolve();
    });
  });

  console.log('\n--- Task 11 (Promise ISBN) ---');
  getBookByISBN('9780143126560').then(b => console.log('Found title:', b.title)).catch(e => console.error(e.message));

  console.log('\n--- Task 12 (async/await Author) ---');
  try {
    const byAuthor = await getBooksByAuthor('Yuval');
    console.log('Books by author search count:', byAuthor.length);
  } catch (e) { console.error(e.message) }

  console.log('\n--- Task 13 (Promise Title) ---');
  getBooksByTitle('Alchemist').then(list => console.log('Found:', list.map(b => b.title))).catch(e => console.error(e.message));
}

if (require.main === module) demo();

module.exports = { getAllBooksAsync, getBookByISBN, getBooksByAuthor, getBooksByTitle };
