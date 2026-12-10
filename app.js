const express = require('express');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');
const authorController = require('./controllers/authorController');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'NPBookstore API' });
});

app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRentalRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);
app.post('/books/:isbn/copies', bookCopyController.createCopy);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!process.env.DB_PASSWORD) {
    console.error('DB_PASSWORD is required; copy .env.example to .env and set it locally');
    process.exitCode = 1;
  } else {
    app.listen(port, () => {
      console.log(`Listening on port ${port}`);
    });
  }
}

module.exports = app;

