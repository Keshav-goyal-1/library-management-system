const express = require('express');
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/borrow/:bookId
// @desc    Borrow a book
// @access  Private (User)
router.post('/:bookId', authenticate, authorize('user'), [
  body('dueDate').optional().isISO8601().withMessage('Due date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { bookId } = req.params;
    const { dueDate } = req.body;

    // Find the book
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book is available
    if (book.copiesAvailable <= 0) {
      return res.status(400).json({ message: 'No copies available for borrowing' });
    }

    // Check if user already borrowed this book
    const existingBorrow = book.borrowedBy.find(
      borrow => borrow.user.toString() === req.user._id.toString() && !borrow.returned
    );

    if (existingBorrow) {
      return res.status(400).json({ message: 'You have already borrowed this book' });
    }

    // Check user's borrowing limit (max 5 books)
    const userBorrowedBooks = await Book.countDocuments({
      'borrowedBy.user': req.user._id,
      'borrowedBy.returned': false
    });

    if (userBorrowedBooks >= 5) {
      return res.status(400).json({ message: 'You have reached the maximum borrowing limit (5 books)' });
    }

    // Calculate due date (default 14 days from now)
    const calculatedDueDate = dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    // Add borrow record to book
    book.borrowedBy.push({
      user: req.user._id,
      borrowedDate: new Date(),
      dueDate: calculatedDueDate,
      returned: false
    });

    // Decrease available copies
    book.copiesAvailable -= 1;

    await book.save();

    // Add borrow record to user
    req.user.borrowedBooks.push({
      book: book._id,
      borrowedDate: new Date(),
      dueDate: calculatedDueDate,
      returned: false
    });

    await req.user.save();

    res.json({
      message: 'Book borrowed successfully',
      borrowDetails: {
        book: {
          id: book._id,
          title: book.title,
          author: book.author
        },
        borrowedDate: new Date(),
        dueDate: calculatedDueDate
      }
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/borrow/return/:bookId
// @desc    Return a book
// @access  Private (User)
router.post('/return/:bookId', authenticate, authorize('user'), async (req, res) => {
  try {
    const { bookId } = req.params;

    // Find the book
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Find the borrow record
    const borrowRecord = book.borrowedBy.find(
      borrow => borrow.user.toString() === req.user._id.toString() && !borrow.returned
    );

    if (!borrowRecord) {
      return res.status(400).json({ message: 'You have not borrowed this book' });
    }

    // Mark as returned
    borrowRecord.returned = true;
    borrowRecord.returnedDate = new Date();

    // Increase available copies
    book.copiesAvailable += 1;

    await book.save();

    // Update user's borrow record
    const userBorrowRecord = req.user.borrowedBooks.find(
      borrow => borrow.book.toString() === bookId && !borrow.returned
    );

    if (userBorrowRecord) {
      userBorrowRecord.returned = true;
      userBorrowRecord.returnedDate = new Date();
      await req.user.save();
    }

    res.json({
      message: 'Book returned successfully',
      returnDetails: {
        book: {
          id: book._id,
          title: book.title,
          author: book.author
        },
        returnedDate: new Date()
      }
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/borrow/my-books
// @desc    Get user's borrowed books
// @access  Private (User)
router.get('/my-books', authenticate, authorize('user'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'borrowedBooks.book',
        select: 'title author genre isbn'
      });

    const activeBorrows = user.borrowedBooks.filter(borrow => !borrow.returned);
    const returnedBorrows = user.borrowedBooks.filter(borrow => borrow.returned);

    res.json({
      activeBorrows,
      returnedBorrows,
      totalActive: activeBorrows.length,
      totalReturned: returnedBorrows.length
    });
  } catch (error) {
    console.error('Get user books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/borrow/overdue
// @desc    Get overdue books
// @access  Private (User)
router.get('/overdue', authenticate, authorize('user'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'borrowedBooks.book',
        select: 'title author genre isbn'
      });

    const overdueBooks = user.borrowedBooks.filter(borrow => 
      !borrow.returned && new Date(borrow.dueDate) < new Date()
    );

    res.json({
      overdueBooks,
      count: overdueBooks.length
    });
  } catch (error) {
    console.error('Get overdue books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/borrow/all-borrows
// @desc    Get all borrows (Librarian/Admin)
// @access  Private (Librarian/Admin)
router.get('/all-borrows', authenticate, authorize('librarian', 'admin'), async (req, res) => {
  try {
    const { status = 'active', page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status === 'active') {
      filter['borrowedBy.returned'] = false;
    } else if (status === 'returned') {
      filter['borrowedBy.returned'] = true;
    }

    const books = await Book.find(filter)
      .populate('borrowedBy.user', 'name email')
      .sort({ 'borrowedBy.borrowedDate': -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Flatten borrow records
    const allBorrows = [];
    books.forEach(book => {
      book.borrowedBy.forEach(borrow => {
        if (status === 'all' || borrow.returned === (status === 'returned')) {
          allBorrows.push({
            _id: borrow._id,
            book: {
              id: book._id,
              title: book.title,
              author: book.author,
              isbn: book.isbn
            },
            user: borrow.user,
            borrowedDate: borrow.borrowedDate,
            dueDate: borrow.dueDate,
            returned: borrow.returned,
            returnedDate: borrow.returnedDate
          });
        }
      });
    });

    const total = allBorrows.length;
    const totalPages = Math.ceil(total / limit);

    res.json({
      borrows: allBorrows.slice(skip, skip + parseInt(limit)),
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalBorrows: total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all borrows error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/borrow/force-return/:borrowId
// @desc    Force return a book (Librarian/Admin)
// @access  Private (Librarian/Admin)
router.post('/force-return/:borrowId', authenticate, authorize('librarian', 'admin'), async (req, res) => {
  try {
    const { borrowId } = req.params;

    // Find the book with this borrow record
    const book = await Book.findOne({ 'borrowedBy._id': borrowId });
    if (!book) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    const borrowRecord = book.borrowedBy.id(borrowId);
    if (!borrowRecord || borrowRecord.returned) {
      return res.status(400).json({ message: 'Borrow record not found or already returned' });
    }

    // Mark as returned
    borrowRecord.returned = true;
    borrowRecord.returnedDate = new Date();

    // Increase available copies
    book.copiesAvailable += 1;

    await book.save();

    // Update user's borrow record
    const user = await User.findById(borrowRecord.user);
    if (user) {
      const userBorrowRecord = user.borrowedBooks.find(
        borrow => borrow.book.toString() === book._id.toString() && !borrow.returned
      );

      if (userBorrowRecord) {
        userBorrowRecord.returned = true;
        userBorrowRecord.returnedDate = new Date();
        await user.save();
      }
    }

    res.json({
      message: 'Book returned successfully',
      returnDetails: {
        book: {
          id: book._id,
          title: book.title,
          author: book.author
        },
        user: borrowRecord.user,
        returnedDate: new Date()
      }
    });
  } catch (error) {
    console.error('Force return book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
