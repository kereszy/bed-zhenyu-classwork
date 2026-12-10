const Joi = require('joi');
const authorModel = require('../models/authorModel');

const authorIdSchema = Joi.number().integer().min(1).required();
const createAuthorSchema = Joi.object({
  id: Joi.number().integer().min(1).required(),
  name: Joi.string().trim().min(1).max(100).required(),
});
const updateAuthorSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
});

async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    return res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function getAuthorById(req, res) {
  const { error, value } = authorIdSchema.validate(req.params.id);
  if (error) return res.status(400).json({ error: 'Invalid author id' });

  try {
    const author = await authorModel.getAuthorById(value);
    if (author === null) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(author);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function createAuthor(req, res) {
  const { error, value } = createAuthorSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const author = await authorModel.createAuthor(value.id, value.name);
    return res.status(201).json(author);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function updateAuthor(req, res) {
  const idResult = authorIdSchema.validate(req.params.id);
  if (idResult.error) return res.status(400).json({ error: 'Invalid author id' });
  const bodyResult = updateAuthorSchema.validate(req.body);
  if (bodyResult.error) {
    return res.status(400).json({ error: bodyResult.error.details[0].message });
  }

  try {
    const author = await authorModel.updateAuthor(idResult.value, bodyResult.value.name);
    if (author === null) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(author);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function deleteAuthor(req, res) {
  const { error, value } = authorIdSchema.validate(req.params.id);
  if (error) return res.status(400).json({ error: 'Invalid author id' });

  try {
    const deleted = await authorModel.deleteAuthor(value);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};

