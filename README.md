# Express Book Review

Final project for the Express Book Review assignment: a small REST API that
serves a book database and lets visitors look up books and reviews.

## Structure

```
package.json
final_project/
  index.js              # Express server, session + JWT wiring
  test.js               # smoke test for the public routes
  router/
    booksdb.js          # sample book database { isbn: { author, title, reviews } }
    general.js          # public routes
    auth_users.js       # register / login / add-update-delete review
```

## Endpoints in `general.js`

| Route | Method | Description |
| --- | --- | --- |
| `/` | GET | All books |
| `/isbn/:isbn` | GET | Single book by ISBN |
| `/author/:author` | GET | Books by author |
| `/title/:title` | GET | Books by title |
| `/review/:isbn` | GET | Reviews for a book |

## Run

```bash
npm install
npm start          # http://localhost:5000
npm test           # smoke test for the routes
```

`PORT` can be overridden with an environment variable.

## Example requests

```bash
curl http://localhost:5000/
curl http://localhost:5000/isbn/1
curl "http://localhost:5000/author/George%20Orwell"
curl "http://localhost:5000/title/Animal%20Farm"
curl http://localhost:5000/review/1
```
