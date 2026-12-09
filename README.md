# Express Book Review

Final project for the Express Book Review assignment. The public routes in
[`final_project/router/general.js`](final_project/router/general.js) retrieve book
details by **ISBN**, **author**, **title**, and return the **complete book list**,
all through **Axios** using a mix of `async/await` and promise callbacks
(`.then()/.catch()`).

## Structure

```
package.json
final_project/
  index.js              # Express server, session + JWT wiring
  test.js               # smoke test for the Axios routes
  router/
    booksdb.js          # sample book database { isbn: { author, title, reviews } }
    general.js          # public routes (Axios implementation)
    auth_users.js       # register / login / add-update-delete review
```

## Endpoints in `general.js`

| Route | Method | Style | Description |
| --- | --- | --- | --- |
| `/` | GET | `async/await` | All books, via `await axios.get(...)` |
| `/isbn/:isbn` | GET | promise `.then()/.catch()` | Single book by ISBN |
| `/author/:author` | GET | `async/await` | Books by author, via `await axios.get(...)` then filtered |
| `/title/:title` | GET | promise `.then()/.catch()` | Books by title |
| `/review/:isbn` | GET | sync | Reviews for a book |

Every route sends a success response with the result and handles failure: a
not-found reply (`404`) when nothing matches, and an error branch (`500`) that
reports the error message.

### How Axios is used

`general.js` calls its own REST API through Axios rather than reading the
`books` object directly. The internal JSON endpoints (`/data`,
`/data/isbn/:isbn`, `/data/author/:author`, `/data/title/:title`) serve the raw
database so the public handlers can do the work with Axios:

```js
// async/await
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const allBooks = await getAllBooksAsync();          // await axios.get(...)
    const matchingBooks = /* filter by author */;
    if (Object.keys(matchingBooks).length === 0) {
      return res.status(404).json({ message: 'No books found for the given author' });
    }
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to retrieve books by author', error: error.message });
  }
});

// promise callbacks
public_users.get('/isbn/:isbn', function (req, res) {
  axios.get(`${BASE_URL}/data/isbn/${isbn}`)
    .then((response) => { /* send book or 404 */ })
    .catch((error) => { /* 404 when not found, otherwise 500 */ });
});
```

The Axios helpers are exposed for standalone use as well:
`getAllBooksAsync`, `getBooksByAuthorAsync`, `getBooksByTitleAsync`,
`getBookByISBNAsync`.

## Run

```bash
npm install
npm start          # http://localhost:5000
npm test           # smoke test for the Axios routes
```

`BASE_URL` / `PORT` can be overridden with environment variables.

## Example requests

```bash
curl http://localhost:5000/
curl http://localhost:5000/isbn/1
curl "http://localhost:5000/author/George%20Orwell"
curl "http://localhost:5000/title/Animal%20Farm"
curl http://localhost:5000/review/1
```
