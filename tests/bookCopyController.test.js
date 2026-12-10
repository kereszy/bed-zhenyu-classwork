const test = require('node:test');
const assert = require('node:assert/strict');
const bookModel = require('../models/bookModel');
const bookCopyModel = require('../models/bookCopyModel');
const controller = require('../controllers/bookCopyController');

function makeResponse() {
  return {
    statusCode: null,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
  };
}

function stub(t, target, key, implementation) {
  const original = target[key];
  target[key] = implementation;
  t.after(() => {
    target[key] = original;
  });
}

test('createCopy returns 400 for a missing body without querying models', async (t) => {
  let modelCalled = false;
  stub(t, bookModel, 'getBookByIsbn', async () => {
    modelCalled = true;
  });

  const res = makeResponse();
  await controller.createCopy({ params: { isbn: '0000000003' } }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(modelCalled, false);
});

test('createCopy rejects a rental rate below the database minimum', async (t) => {
  let modelCalled = false;
  stub(t, bookModel, 'getBookByIsbn', async () => {
    modelCalled = true;
  });

  const res = makeResponse();
  await controller.createCopy(
    {
      params: { isbn: '0000000003' },
      body: { copyNo: 4, rentalRate: 1 },
    },
    res,
  );

  assert.equal(res.statusCode, 400);
  assert.equal(modelCalled, false);
});

test('createCopy checks the book before looking for a duplicate', async (t) => {
  let copyLookupCalled = false;
  stub(t, bookModel, 'getBookByIsbn', async () => null);
  stub(t, bookCopyModel, 'getCopy', async () => {
    copyLookupCalled = true;
    return null;
  });

  const res = makeResponse();
  await controller.createCopy(
    {
      params: { isbn: '0000000099' },
      body: { copyNo: 1, rentalRate: 3 },
    },
    res,
  );

  assert.equal(res.statusCode, 404);
  assert.equal(copyLookupCalled, false);
});

test('createCopy returns 409 when the copy number is already present', async (t) => {
  stub(t, bookModel, 'getBookByIsbn', async () => ({ ISBN: '0000000003' }));
  stub(t, bookCopyModel, 'getCopy', async () => ({ CopyNo: 3 }));
  stub(t, bookCopyModel, 'addCopy', async () => {
    assert.fail('addCopy must not run for a duplicate');
  });

  const res = makeResponse();
  await controller.createCopy(
    {
      params: { isbn: '0000000003' },
      body: { copyNo: 3, rentalRate: 3 },
    },
    res,
  );

  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, { error: 'Copy already exists' });
});

test('createCopy returns the inserted row with status 201', async (t) => {
  const newCopy = {
    ISBN: '0000000003',
    CopyNo: 3,
    RentalRate: 3,
    Status: 'D',
    DateIn: 'today',
  };
  let addArgs;
  stub(t, bookModel, 'getBookByIsbn', async () => ({ ISBN: '0000000003' }));
  stub(t, bookCopyModel, 'getCopy', async () => null);
  stub(t, bookCopyModel, 'addCopy', async (...args) => {
    addArgs = args;
    return newCopy;
  });

  const res = makeResponse();
  await controller.createCopy(
    {
      params: { isbn: '0000000003' },
      body: { copyNo: '3', rentalRate: '3.00' },
    },
    res,
  );

  assert.equal(res.statusCode, 201);
  assert.deepEqual(addArgs, ['0000000003', 3, 3]);
  assert.deepEqual(res.body, newCopy);
});

test('rentCopy distinguishes a missing copy and an already rented copy', async (t) => {
  stub(t, bookCopyModel, 'checkAvailable', async () => null);
  const missing = makeResponse();
  await controller.rentCopy(
    { params: { isbn: '0000000003', copyNo: '9' } },
    missing,
  );
  assert.equal(missing.statusCode, 404);

  stub(t, bookCopyModel, 'checkAvailable', async () => false);
  const rented = makeResponse();
  await controller.rentCopy(
    { params: { isbn: '0000000003', copyNo: '1' } },
    rented,
  );
  assert.equal(rented.statusCode, 409);
});

