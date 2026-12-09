const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');

const public_users = express.Router();

// Base URL of the REST API served by this same Express application.
// The server listens on PORT (default 5000), see index.js
const PORT = process.env.PORT || 5000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

/* ------------------------------------------------------------------ *
 *  Async helpers (Axios + async/await) used by the routes below.      *
 *  They fetch the raw data from the internal JSON endpoints, so the   *
 *  public routes never read the books object directly.                *
 * ------------------------------------------------------------------ */

// Retrieve the complete books object from the API
async function getAllBooksAsync() {
  const response = await axios.get(`${BASE_URL}/data`);
  return response.data;
}

// Retrieve the books written by a given author
async function getBooksByAuthorAsync(author) {
  const allBooks = await getAllBooksAsync();
  return Object.fromEntries(
    Object.entries(allBooks).filter(
      ([, book]) => book.author && book.author.toLowerCase() === author.toLowerCase()
    )
  );
}

// Retrieve the books whose title matches the given title
async function getBooksByTitleAsync(title) {
  const allBooks = await getAllBooksAsync();
  return Object.fromEntries(
    Object.entries(allBooks).filter(
      ([, book]) => book.title && book.title.toLowerCase() === title.toLowerCase()
    )
  );
}

// Retrieve the single book that matches the given ISBN
async function getBookByISBNAsync(isbn) {
  const response = await axios.get(`${BASE_URL}/data/isbn/${encodeURIComponent(isbn)}`);
  return response.data[isbn] || response.data;
}

/* ------------------------------------------------------------------ *
 *  Task 1: Get the list of all books (Axios + async/await)            *
 * ------------------------------------------------------------------ */
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getAllBooksAsync();

    if (!allBooks || Object.keys(allBooks).length === 0) {
      return res.status(404).json({ message: 'No books found' });
    }

    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to retrieve books', error: error.message });
  }
});

/* ------------------------------------------------------------------ *
 *  Task 2: Get book details based on ISBN (promise callbacks)         *
 * ------------------------------------------------------------------ */
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  axios
    .get(`${BASE_URL}/data/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => {
      const data = response.data || {};
      const book = data[isbn] || (data.author ? data : undefined);

      if (!book) {
        return res.status(404).json({ message: 'Book not found for the given ISBN' });
      }

      return res.status(200).send(JSON.stringify(book, null, 4));
    })
    .catch((error) => {
      // The upstream call rejects with 404 when the ISBN is unknown
      if (error.response && error.response.status === 404) {
        return res.status(404).json({ message: 'Book not found for the given ISBN' });
      }

      return res.status(500).json({ message: 'Unable to retrieve the book', error: error.message });
    });
});

/* ------------------------------------------------------------------ *
 *  Task 3: Get book details based on author (Axios + async/await)     *
 * ------------------------------------------------------------------ */
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;

  try {
    // Fetch every book through Axios, then filter by the author
    const allBooks = await getAllBooksAsync();

    const matchingBooks = Object.fromEntries(
      Object.entries(allBooks || {}).filter(
        ([, book]) => book.author && book.author.toLowerCase() === author.toLowerCase()
      )
    );

    if (Object.keys(matchingBooks).length === 0) {
      return res.status(404).json({ message: 'No books found for the given author' });
    }

    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to retrieve books by author', error: error.message });
  }
});

/* ------------------------------------------------------------------ *
 *  Task 4: Get book details based on title (promise callbacks)        *
 * ------------------------------------------------------------------ */
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;

  axios
    .get(`${BASE_URL}/data`)
    .then((response) => {
      const allBooks = response.data || {};

      const matchingBooks = Object.fromEntries(
        Object.entries(allBooks).filter(
          ([, book]) => book.title && book.title.toLowerCase() === title.toLowerCase()
        )
      );

      if (Object.keys(matchingBooks).length === 0) {
        return res.status(404).json({ message: 'No books found for the given title' });
      }

      return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
    })
    .catch((error) => {
      return res.status(500).json({ message: 'Unable to retrieve books by title', error: error.message });
    });
});

/* ------------------------------------------------------------------ *
 *  Task 5: Get the review for a given ISBN                            *
 * ------------------------------------------------------------------ */
public_users.get('/review/:isbn', function (req, res) {
  const book = books[req.params.isbn];

  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }

  return res.status(404).json({ message: 'Book not found for the given ISBN' });
});

/* ------------------------------------------------------------------ *
 *  Internal JSON data endpoints consumed by the Axios calls above.    *
 * ------------------------------------------------------------------ */
public_users.get('/data', function (req, res) {
  return res.status(200).json(books);
});

public_users.get('/data/author/:author', function (req, res) {
  const author = req.params.author;
  const result = Object.fromEntries(
    Object.entries(books).filter(([, book]) => book.author.toLowerCase() === author.toLowerCase())
  );

  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: 'No books found for the given author' });
  }

  return res.status(200).json(result);
});

public_users.get('/data/title/:title', function (req, res) {
  const title = req.params.title;
  const result = Object.fromEntries(
    Object.entries(books).filter(([, book]) => book.title.toLowerCase() === title.toLowerCase())
  );

  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: 'No books found for the given title' });
  }

  return res.status(200).json(result);
});

public_users.get('/data/isbn/:isbn', function (req, res) {
  const book = books[req.params.isbn];

  if (!book) {
    return res.status(404).json({ message: 'Book not found for the given ISBN' });
  }

  return res.status(200).json({ [req.params.isbn]: book });
});

module.exports.general = public_users;
module.exports.getAllBooksAsync = getAllBooksAsync;
module.exports.getBooksByAuthorAsync = getBooksByAuthorAsync;
module.exports.getBooksByTitleAsync = getBooksByTitleAsync;
module.exports.getBookByISBNAsync = getBookByISBNAsync;
