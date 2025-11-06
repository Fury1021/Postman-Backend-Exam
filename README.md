# Book Review API — Final Project

This project implements a server-side online book review application with session + JWT authentication and REST API endpoints. It also includes a Node client demonstrating async/await and Promises usage with Axios.

Files added:

- `server.js` — Express server with endpoints and auth.
- `data/books.json` — sample books and reviews.
- `client.js` — Node client with the 4 required methods.
- `package.json` — dependencies and scripts.

How to run

1. Install dependencies:

```powershell
cd "c:\Users\CAAP User\Documents\_DIO_CAAP_DOCUMENTS\Projects"
npm install
```

2. Start server:

```powershell
npm start
```

3. In another terminal, run client demo:

```powershell
node client.js
```

Endpoints

- GET /books — list all books (Task 1)
- GET /books/isbn/:isbn — get by ISBN (Task 2)
- GET /books/author/:author — search by author (Task 3)
- GET /books/title/:title — search by title (Task 4)
- GET /books/review/:isbn — get reviews for a book (Task 5)
- POST /register {username, password} — register (Task 6)
- POST /login {username, password} — login returns JWT and sets session (Task 7)
- POST /auth/review/:isbn {review} — add/modify review (requires session & Authorization: Bearer <token>) (Task 8)
- DELETE /auth/review/:isbn — delete review by logged user (Task 9)

Notes

- This project uses an in-memory users object and a file-based books.json for simplicity.
- For production, replace session store and persistent user storage.
