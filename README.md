# BED Zhenyu Classwork

MVC implementation of the bookstore API from the supplied BED labs. The app
uses Express, Joi, and SQL Server (`NPBookstore`).

## Setup

1. Install Node.js 18 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `DB_PASSWORD` for your local SQL Server
   login. `.env` is ignored by Git.
4. Start the server with `npm start`; it listens on port 3000 by default.
5. Run the controller tests with `npm test`.

The database must already contain the class `NPBookstore` schema and seed data.
Credentials are not included in this repository. Do not commit `.env`.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/authors` | List authors |
| GET | `/authors/:id` | Get one author |
| POST | `/authors` | Add an author |
| PUT | `/authors/:id` | Rename an author |
| DELETE | `/authors/:id` | Delete an author |
| GET | `/books` | List books; optional `?title=` substring search |
| GET | `/books/:isbn` | Get a book |
| POST | `/books` | Add a book and author link in one transaction |
| GET | `/books/:isbn/copies/:copyNo` | Get a copy |
| PUT | `/books/:isbn/copies/:copyNo` | Change a copy's rental rate |
| DELETE | `/books/:isbn/copies/:copyNo` | Delete a copy |
| PUT | `/books/:isbn/copies/:copyNo/rent` | Rent an available copy |
| PUT | `/books/:isbn/copies/:copyNo/return` | Return a rented copy |
| POST | `/books/:isbn/copies` | Add a copy |

## MVC layout

- `app.js`: middleware and route-to-controller wiring
- `controllers/`: request validation, model calls, and HTTP responses
- `models/`: parameterized SQL and plain database results

## Lab 11 Add a Copy outcomes

These are expected outcomes from the lab specification, not observations from
the class SQL Server. Run the class reset script and Postman collection to
record actual results in the course spreadsheet:

| Check | Expected status |
|---|---:|
| A1: add copy 3 | 201 |
| A2: add copy 3 again | 409 |
| A3: rental rate 1.00 | 400 |
| A4: ISBN `0000000099` | 404 |
| No request body | 400 |

