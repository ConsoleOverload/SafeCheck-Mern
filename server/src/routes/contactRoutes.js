const express = require('express');
const { getContacts, createContact, updateContact, deleteContact } = require('../controllers/contactController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Only student can manage contacts
router.use(protect);
router.use(restrictTo('student'));

router.route('/')
  .get(getContacts)
  .post(createContact);

router.route('/:id')
  .put(updateContact)
  .delete(deleteContact);

module.exports = router;
