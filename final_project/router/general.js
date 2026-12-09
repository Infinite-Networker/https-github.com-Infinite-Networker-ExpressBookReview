const express = require('express');
const books = require('./booksdb.js');

const public_users = express.Router();

/* ------------------------------------------------------------------ *
 *  Baseline implementation: the routes read the books object          *
 *  directly. A follow-up change converts them to use Axios.           *
 * ------------------------------------------------------------------ */

// Task 1: Get the list of all books
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const book = books[req.params.isbn];

  if (!book) {
    return res.status(404).json({ message: 'Book not found for the given ISBN' });
  }

  return res.status(200).send(JSON.stringify(book, null, 4));
});

// Task 3: Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  const result = Object.fromEntries(
    Object.entries(books).filter(([, book]) => book.author.toLowerCase() === author.toLowerCase())
  );

  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: 'No books found for the given author' });
  }

  return res.status(200).send(JSON.stringify(result, null, 4));
});

// Task 4: Get book details based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  const result = Object.fromEntries(
    Object.entries(books).filter(([, book]) => book.title.toLowerCase() === title.toLowerCase())
  );

  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: 'No books found for the given title' });
  }

  return res.status(200).send(JSON.stringify(result, null, 4));
});

// Task 5: Get the review for a given ISBN
public_users.get('/review/:isbn', function (req, res) {
  const book = books[req.params.isbn];

  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }

  return res.status(404).json({ message: 'Book not found for the given ISBN' });
});

module.exports.general = public_users;
