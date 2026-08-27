const TrustedContact = require('../models/TrustedContact');
const User = require('../models/User');

// @desc    Get all trusted contacts for student
// @route   GET /api/contacts
// @access  Private (student)
exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await TrustedContact.find({ student: req.user._id });
    res.status(200).json({ success: true, count: contacts.length, data: contacts });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a trusted contact
// @route   POST /api/contacts
// @access  Private (student)
exports.createContact = async (req, res, next) => {
  const { name, email, relationship } = req.body;

  try {
    if (!name || !email || !relationship) {
      return res.status(400).json({ message: 'Please provide name, email, and relationship' });
    }

    const contact = await TrustedContact.create({
      student: req.user._id,
      name,
      email,
      relationship
    });

    // Add to User's list of contacts
    await User.findByIdAndUpdate(req.user._id, {
      $push: { trustedContacts: contact._id }
    });

    res.status(201).json({ success: true, data: contact });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trusted contact
// @route   PUT /api/contacts/:id
// @access  Private (student)
exports.updateContact = async (req, res, next) => {
  const { name, email, relationship } = req.body;

  try {
    let contact = await TrustedContact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    // Verify ownership (No IDOR)
    if (contact.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this contact' });
    }

    contact = await TrustedContact.findByIdAndUpdate(
      req.params.id,
      { name, email, relationship },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: contact });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete trusted contact
// @route   DELETE /api/contacts/:id
// @access  Private (student)
exports.deleteContact = async (req, res, next) => {
  try {
    const contact = await TrustedContact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    // Verify ownership
    if (contact.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this contact' });
    }

    // Delete contact
    await TrustedContact.findByIdAndDelete(req.params.id);

    // Pull from student user contacts list
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { trustedContacts: req.params.id }
    });

    res.status(200).json({ success: true, message: 'Contact removed successfully' });
  } catch (error) {
    next(error);
  }
};
